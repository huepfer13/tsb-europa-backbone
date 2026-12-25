/* ==========================================================================
   TSB Europa-Backbone – Stromverbund- & Sektorkopplungs-Simulation
   Deterministische DC-Leistungsfluss-Approximation (B-theta) für Baseline-HGÜ,
   380-kV-Kuppelleitungen und TSB-gekoppelte 525-kV-Kanten, gekoppelt mit dem
   Güterfluss aus js/simulation.js (TSB-Traktion, Portalkräne, MCS-Lader,
   Fahrweg-PV und Terminal-Batterien). Reines Vanilla JS (UMD), keine Builds.

   Ehrliche Bilanz "besser UND schlechter":
   - Konverter- und 380-kV-Engpässe schlagen auf Warn-Magenta um und weisen
     erzwungene Abregelung (Curtailment) aus.
   - N-1-Ausfälle von HGÜ-Kanten/Konvertern werden live umverteilt.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TSBPowerSimulation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var PRESETS = ['live', 'wind_north', 'solar_south', 'dunkelflaute'];
  var DEFAULT_OPTIONS = Object.freeze({
    redispatchCostEurPerMwh: 120.0,
    redispatchHoursPerYear: 1200.0,
    tractionKwhPerKm: 3.3,
    craneKwhPerTeu: 1.8,
    mcsShareOfServedTrucks: 0.12,
    mcsKwhPerTruck: 180.0,
    batteryUsableDod: 0.85,
    batteryBufferHours: 4.0,
    pvMwpPerKm: 1.0,
    converterInterfaceReactancePu: 0.02
  });

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function round(value, digits) {
    var f = Math.pow(10, digits == null ? 0 : digits);
    var r = Math.round((Number(value) + Number.EPSILON) * f) / f;
    return isFinite(r) ? r : 0;
  }

  function num(value, fallback) {
    if (value == null || value === '') return fallback != null ? fallback : 0;
    var n = Number(value);
    return isFinite(n) ? n : (fallback != null ? fallback : 0);
  }

  function mean(values) {
    if (!values.length) return 0;
    var sum = 0;
    for (var i = 0; i < values.length; i++) sum += values[i];
    return sum / values.length;
  }

  function powerLoadColor(loadPct) {
    if (loadPct > 100.05) return '#ff2d95';
    if (loadPct >= 85) return '#f59e0b';
    if (loadPct >= 60) return '#eab308';
    return '#10b981';
  }

  /* ------------------------------------------------------------------------
     Kleines lineares Gleichungssystem (Gauß mit Spaltenpivotisierung)
     ------------------------------------------------------------------------ */
  function solveLinearSystem(matrix, rhs) {
    var n = rhs.length;
    if (!n) return [];
    var a = matrix.map(function (row, i) { return row.slice().concat([rhs[i]]); });
    for (var col = 0; col < n; col++) {
      var pivot = col;
      for (var r = col + 1; r < n; r++) {
        if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
      }
      if (Math.abs(a[pivot][col]) < 1e-12) continue;
      if (pivot !== col) { var tmp = a[pivot]; a[pivot] = a[col]; a[col] = tmp; }
      var piv = a[col][col];
      for (var k = col; k <= n; k++) a[col][k] /= piv;
      for (var r2 = 0; r2 < n; r2++) {
        if (r2 === col) continue;
        var factor = a[r2][col];
        if (Math.abs(factor) < 1e-15) continue;
        for (var k2 = col; k2 <= n; k2++) a[r2][k2] -= factor * a[col][k2];
      }
    }
    var x = [];
    for (var i = 0; i < n; i++) x.push(isFinite(a[i][n]) ? a[i][n] : 0);
    return x;
  }

  /* ------------------------------------------------------------------------
     DC-Leistungsfluss (B-theta) je Zusammenhangskomponente
     edges: [{ id, from, to, capacity, x }]
     injections: { nodeId: GW } (positiv = Einspeisung/Überschuss)
     ------------------------------------------------------------------------ */
  function solveDcPower(nodeIds, edges, injectionsInput) {
    var injections = {};
    var i;
    for (i = 0; i < nodeIds.length; i++) injections[nodeIds[i]] = num(injectionsInput[nodeIds[i]], 0);

    var activeEdges = [];
    var adjacency = {};
    nodeIds.forEach(function (id) { adjacency[id] = []; });
    edges.forEach(function (edge) {
      if (!edge || !edge.from || !edge.to || edge.from === edge.to) return;
      if (adjacency[edge.from] === undefined || adjacency[edge.to] === undefined) return;
      var x = Math.abs(num(edge.x, 0.1)) < 1e-5 ? 0.1 : Math.abs(num(edge.x, 0.1));
      var copy = Object.assign({}, edge, { x: x, b: 1 / x });
      activeEdges.push(copy);
      adjacency[edge.from].push(copy);
      adjacency[edge.to].push(copy);
    });

    var visited = {};
    var flows = {};
    var theta = {};
    var islandImbalanceGw = 0;

    nodeIds.forEach(function (start) {
      if (visited[start]) return;
      var comp = [];
      var queue = [start];
      visited[start] = true;
      while (queue.length) {
        var cur = queue.shift();
        comp.push(cur);
        var nbrs = adjacency[cur] || [];
        for (var e = 0; e < nbrs.length; e++) {
          var other = nbrs[e].from === cur ? nbrs[e].to : nbrs[e].from;
          if (!visited[other]) { visited[other] = true; queue.push(other); }
        }
      }

      var compSet = {};
      comp.forEach(function (id) { compSet[id] = true; });
      var compEdges = activeEdges.filter(function (edge) { return compSet[edge.from] && compSet[edge.to]; });
      var pComp = {};
      var sumP = 0;
      comp.forEach(function (id) { pComp[id] = injections[id] || 0; sumP += pComp[id]; });

      // Insel-/Teilnetz-Bilanz ausgleichen (nicht ausgleichbarer Rest = Abregelung/Lastabwurf)
      if (Math.abs(sumP) > 1e-7) {
        islandImbalanceGw += Math.abs(sumP);
        comp.forEach(function (id) { pComp[id] -= sumP / comp.length; });
      }

      if (!compEdges.length) {
        comp.forEach(function (id) { theta[id] = 0; });
        return;
      }

      // Slack: Knoten mit größter Einspeisung (deterministisch)
      var slack = comp[0];
      comp.forEach(function (id) {
        if (Math.abs(pComp[id]) > Math.abs(pComp[slack]) + 1e-12) slack = id;
        else if (Math.abs(Math.abs(pComp[id]) - Math.abs(pComp[slack])) <= 1e-12 && id < slack) slack = id;
      });

      var unknowns = comp.filter(function (id) { return id !== slack; });
      var indexOf = {};
      unknowns.forEach(function (id, idx) { indexOf[id] = idx; });
      var m = unknowns.length;
      var matrix = [];
      for (var r = 0; r < m; r++) { matrix.push(new Array(m).fill(0)); }
      var rhs = unknowns.map(function (id) { return pComp[id]; });

      compEdges.forEach(function (edge) {
        var b = edge.b;
        var u = edge.from, v = edge.to;
        if (u !== slack) matrix[indexOf[u]][indexOf[u]] += b;
        if (v !== slack) matrix[indexOf[v]][indexOf[v]] += b;
        if (u !== slack && v !== slack) {
          matrix[indexOf[u]][indexOf[v]] -= b;
          matrix[indexOf[v]][indexOf[u]] -= b;
        }
      });

      var solved = solveLinearSystem(matrix, rhs);
      theta[slack] = 0;
      unknowns.forEach(function (id, idx) { theta[id] = isFinite(solved[idx]) ? solved[idx] : 0; });

      compEdges.forEach(function (edge) {
        var flow = edge.b * ((theta[edge.from] || 0) - (theta[edge.to] || 0));
        flows[edge.id] = isFinite(flow) ? flow : 0;
      });
    });

    return { flows: flows, theta: theta, islandImbalanceGw: islandImbalanceGw };
  }

  /* ------------------------------------------------------------------------
     Zonenbilanzen & Live-Snapshot
     ------------------------------------------------------------------------ */
  function normalizeScenarioNets(zoneNets, zones) {
    var out = {};
    var ids = zones.map(function (z) { return z.id; });
    var total = 0;
    ids.forEach(function (id) { out[id] = num(zoneNets ? zoneNets[id] : 0, 0); total += out[id]; });
    if (Math.abs(total) > 1e-9) {
      var weightSum = 0;
      ids.forEach(function (id) { weightSum += Math.abs(out[id]) + 1; });
      ids.forEach(function (id) { out[id] -= total * ((Math.abs(out[id]) + 1) / weightSum); });
    }
    return out;
  }

  function snapshotCountry(powerGrid, snapshot, code) {
    var lm = powerGrid.live_model || {};
    var fallback = (lm.fallback_countries || {})[code] || { wind_gw: 0, solar_gw: 0, net_export_gw: 0 };
    var src = null;
    if (snapshot && snapshot.countries && snapshot.countries[code]) src = snapshot.countries[code];
    else if (snapshot && (snapshot.wind_gw || snapshot.solar_gw || snapshot.net_export_gw)) {
      src = {
        wind_gw: snapshot.wind_gw ? snapshot.wind_gw[code] : null,
        solar_gw: snapshot.solar_gw ? snapshot.solar_gw[code] : null,
        net_export_gw: snapshot.net_export_gw ? snapshot.net_export_gw[code] : null
      };
    }
    var wind = num(src && src.wind_gw, num(fallback.wind_gw, 0));
    var solar = num(src && src.solar_gw, num(fallback.solar_gw, 0));
    var exportVal = src && src.net_export_gw != null ? Number(src.net_export_gw) : NaN;
    if (!isFinite(exportVal)) {
      exportVal = num(fallback.net_export_gw, 0) +
        (wind - num(fallback.wind_gw, 0)) * 0.6 +
        (solar - num(fallback.solar_gw, 0)) * 0.4;
    }
    return {
      wind_gw: wind,
      solar_gw: solar,
      net_export_gw: exportVal,
      status: (src && src.status) || (snapshot && snapshot.status) || 'fallback'
    };
  }

  function computeLiveZoneNets(powerGrid, snapshot) {
    var lm = powerGrid.live_model || {};
    var zones = powerGrid.zones || [];
    var zoneIds = zones.map(function (z) { return z.id; });
    var nets = {};
    zoneIds.forEach(function (id) { nets[id] = 0; });
    var bias = num(lm.distribution_bias, 0.18);
    var countryNets = {};
    Object.keys(lm.countries || {}).forEach(function (code) {
      var cfg = lm.countries[code] || {};
      var data = snapshotCountry(powerGrid, snapshot, code);
      var zoneWeights = cfg.zones || {};
      var windWeights = cfg.wind_weights || zoneWeights;
      var solarWeights = cfg.solar_weights || zoneWeights;
      var netTotal = 0;
      Object.keys(zoneWeights).forEach(function (zid) {
        var lw = num(zoneWeights[zid], 0);
        var ww = num(windWeights[zid], lw);
        var sw = num(solarWeights[zid], lw);
        var val = data.net_export_gw * lw +
          bias * (data.wind_gw * (ww - lw) + data.solar_gw * (sw - lw));
        if (nets[zid] === undefined) nets[zid] = 0;
        nets[zid] += val;
        netTotal += val;
      });
      countryNets[code] = { netTotalGw: netTotal, windGw: data.wind_gw, solarGw: data.solar_gw, netExportGw: data.net_export_gw, status: data.status };
    });

    var sumCountries = 0;
    Object.keys(nets).forEach(function (id) { sumCountries += nets[id]; });
    var restBase = lm.rest_zone_base_gw || {};
    var restIds = Object.keys(restBase).filter(function (id) { return nets[id] !== undefined; });
    restIds.forEach(function (id) { nets[id] = num(restBase[id], 0); });
    if (restIds.length && Math.abs(sumCountries) > 1e-9) {
      // Länder-Nettoexporte werden von den übrigen Zonen aufgenommen:
      // positive Exporte erhöhen die Defizite (bzw. senken Überschüsse) der Restzonen.
      var recvWeight = 0;
      restIds.forEach(function (id) {
        var v = nets[id];
        recvWeight += sumCountries > 0 ? Math.max(0, -v) : Math.max(0, v);
      });
      if (recvWeight < 1e-9) {
        restIds.forEach(function (id) { nets[id] -= sumCountries / restIds.length; });
      } else {
        restIds.forEach(function (id) {
          var v = nets[id];
          var w = sumCountries > 0 ? Math.max(0, -v) : Math.max(0, v);
          if (w > 0) nets[id] -= sumCountries * (w / recvWeight);
        });
      }
    }
    var normalized = normalizeScenarioNets(nets, zones);
    return { nets: normalized, countries: countryNets };
  }

  /* ------------------------------------------------------------------------
     Sektor-Kopplung: TSB-Last ↔ Fahrweg-PV + Terminal-Batterien
     ------------------------------------------------------------------------ */
  function computeSectorCoupling(powerGrid, freightSim, stageNum, preset, snapshot, failedConverters, params) {
    var tractionKwhPerKm = num(params.traction_kwh_per_km, DEFAULT_OPTIONS.tractionKwhPerKm);
    var craneKwhPerTeu = num(params.crane_kwh_per_teu, DEFAULT_OPTIONS.craneKwhPerTeu);
    var mcsShare = num(params.mcs_share_of_served_trucks, DEFAULT_OPTIONS.mcsShareOfServedTrucks);
    var mcsKwh = num(params.mcs_kwh_per_truck, DEFAULT_OPTIONS.mcsKwhPerTruck);
    var pvMwpPerKm = num(params.tsb_pv_mwp_per_km, DEFAULT_OPTIONS.pvMwpPerKm);
    var batteryDod = num(params.battery_usable_dod, DEFAULT_OPTIONS.batteryUsableDod);
    var bufferHours = Math.max(0.5, num(params.battery_buffer_hours, DEFAULT_OPTIONS.batteryBufferHours));

    var servedLkwDay = 0;
    var vehicleKmDay = 0;
    var connectedTeuDay = 0;
    var tsbKm = 0;

    if (freightSim) {
      var mws = freightSim.motorways || {};
      Object.keys(mws).forEach(function (id) { servedLkwDay += num(mws[id].servedLkw, 0); });
      var edges = freightSim.edges || {};
      Object.keys(edges).forEach(function (id) {
        var e = edges[id];
        vehicleKmDay += num(e.loadLkw, 0) * num(e.km, 0);
      });
      var terminals = freightSim.terminals || {};
      Object.keys(terminals).forEach(function (id) {
        var t = terminals[id];
        if (t && t.connected && !t.failed) connectedTeuDay += num(t.totalTeu, 0);
      });
      if (freightSim.kpis) tsbKm = num(freightSim.kpis.tsbKm, 0);
    }

    var tractionMw = (vehicleKmDay * tractionKwhPerKm) / 1000 / 24;
    var craneMw = (connectedTeuDay * craneKwhPerTeu) / 1000 / 24;
    var mcsMw = (servedLkwDay * mcsShare * mcsKwh) / 1000 / 24;
    var tsbLoadMw = tractionMw + craneMw + mcsMw;

    var pvCapacityFactor;
    if (preset === 'live') {
      var lm = powerGrid.live_model || {};
      var de = snapshotCountry(powerGrid, snapshot, 'de');
      var base = num(lm.pv_capacity_factor_base, 0.10);
      var divisor = Math.max(1, num(lm.pv_capacity_factor_divisor_gw, 45));
      pvCapacityFactor = clamp(base + de.solar_gw / divisor, 0.05, 0.75);
    } else {
      var sc = (powerGrid.scenarios || {})[preset] || {};
      pvCapacityFactor = clamp(num(sc.pv_capacity_factor, 0.2), 0.0, 1.0);
    }

    var pvCapacityMwp = tsbKm * pvMwpPerKm;
    var pvGenerationMw = pvCapacityMwp * pvCapacityFactor;

    var activeTsbConverters = (powerGrid.converters || []).filter(function (c) {
      return c.kind === 'tsb_multi_terminal' && num(c.stage, 0) <= stageNum && !failedConverters.has(c.id);
    });
    var batteryMwh = 0;
    activeTsbConverters.forEach(function (c) { batteryMwh += num(c.battery_mwh, 0); });
    var batteryPowerMw = (batteryMwh * batteryDod) / bufferHours;

    var directPvUsed = Math.min(tsbLoadMw, pvGenerationMw);
    var pvSurplusMw = Math.max(0, pvGenerationMw - directPvUsed);
    var deficitMw = Math.max(0, tsbLoadMw - directPvUsed);
    var batterySupportMw = Math.min(deficitMw, batteryPowerMw);
    var selfSupplyPct = tsbLoadMw > 0 ? clamp(((directPvUsed + batterySupportMw) / tsbLoadMw) * 100, 0, 100) : 0;

    return {
      servedLkwDay: servedLkwDay,
      vehicleKmDay: vehicleKmDay,
      connectedTeuDay: connectedTeuDay,
      activeTsbKm: tsbKm,
      pvCapacityMwp: pvCapacityMwp,
      pvCapacityFactor: pvCapacityFactor,
      pvGenerationMw: pvGenerationMw,
      directPvUsedMw: directPvUsed,
      pvSurplusMw: pvSurplusMw,
      batteryMwh: batteryMwh,
      batteryPowerMw: batteryPowerMw,
      batterySupportMw: batterySupportMw,
      tractionMw: tractionMw,
      craneMw: craneMw,
      mcsMw: mcsMw,
      tsbLoadMw: tsbLoadMw,
      selfSupplyPct: selfSupplyPct,
      sectorNetInjectionGw: (pvGenerationMw - tsbLoadMw) / 1000,
      activeTsbConverters: activeTsbConverters
    };
  }

  /* ------------------------------------------------------------------------
     Netzweite Ausführung (mit/ohne TSB-Kanten)
     ------------------------------------------------------------------------ */
  function buildAndSolve(powerGrid, stageNum, injections, failedEdges, failedConverters, includeTsbEdges, params) {
    var converters = powerGrid.converters || [];
    var ifaceX = Math.max(0.005, num(params.converter_interface_reactance_pu, DEFAULT_OPTIONS.converterInterfaceReactancePu));
    var activeConverters = [];
    converters.forEach(function (c) {
      var active = c.kind === 'tsb_multi_terminal' ? num(c.stage, 0) <= stageNum : true;
      if (active && !failedConverters.has(c.id)) activeConverters.push(c);
    });
    var activeConvMap = {};
    activeConverters.forEach(function (c) { activeConvMap[c.id] = c; });

    var nodeIds = (powerGrid.zones || []).map(function (z) { return z.id; });
    activeConverters.forEach(function (c) { nodeIds.push(c.id); });

    var solveEdges = [];
    var displayEdges = [];

    // Konverter-Interfaces (Knoten ↔ Zone)
    activeConverters.forEach(function (c) {
      solveEdges.push({
        id: 'iface:' + c.id, from: c.id, to: c.zone,
        capacity: num(c.converter_gw, 1), x: ifaceX / Math.max(0.1, num(c.converter_gw, 1)), kind: 'converter_interface'
      });
    });

    // Baseline-HGÜ
    (powerGrid.hvdc_edges || []).forEach(function (e) {
      var blocked = failedConverters.has(e.from) || failedConverters.has(e.to);
      var failed = failedEdges.has(e.id) || blocked;
      var endpointsActive = activeConvMap[e.from] && activeConvMap[e.to];
      var meta = {
        id: e.id, type: 'hvdc', stage: 0, from: e.from, to: e.to,
        name_de: e.name_de, name_en: e.name_en,
        capacityGw: num(e.capacity_gw, 1), voltageKv: num(e.voltage_kv, 525),
        km: num(e.km, 0), statusPlanned: e.status || 'existing', role: 'baseline_hvdc', coupling: false,
        coords: e.coords || [], sourceIds: e.source_ids || ['src_21', 'src_22'],
        capacityRangeGw: e.capacity_range_gw || null, pvMwpPerKm: 0, networkRef: null,
        failed: !!failed, blockedByConverter: !!blocked && !failedEdges.has(e.id), included: !!endpointsActive
      };
      displayEdges.push(meta);
      if (!failed && endpointsActive) {
        solveEdges.push({ id: e.id, from: e.from, to: e.to, capacity: meta.capacityGw, x: num(e.reactance_pu, 0.15) / Math.max(0.1, meta.capacityGw), kind: 'hvdc' });
      }
    });

    // 380-kV-AC-Kuppelleitungen und Backbone
    (powerGrid.ac_edges || []).forEach(function (e) {
      var failed = failedEdges.has(e.id);
      var meta = {
        id: e.id, type: 'ac_380kv', stage: 0, from: e.from, to: e.to,
        name_de: e.name_de, name_en: e.name_en,
        capacityGw: num(e.capacity_gw, 1), voltageKv: num(e.voltage_kv, 380),
        km: num(e.km, 0), statusPlanned: e.role || 'ac_380kv', role: e.role || 'ac_380kv',
        coupling: !!e.coupling, coords: e.coords || [], sourceIds: e.source_ids || ['src_21', 'src_22'],
        capacityRangeGw: null, pvMwpPerKm: 0, networkRef: null,
        failed: !!failed, blockedByConverter: false, included: true
      };
      displayEdges.push(meta);
      if (!failed && injections[e.from] !== undefined && injections[e.to] !== undefined) {
        solveEdges.push({ id: e.id, from: e.from, to: e.to, capacity: meta.capacityGw, x: num(e.reactance_pu, 0.25) / Math.max(0.1, meta.capacityGw), kind: 'ac_380kv' });
      }
    });

    // TSB-gekoppelte 525-kV-HGÜ-Kanten (nur aktive Stufen; optional ohne TSB für Redispatch-Gegenszenario)
    (powerGrid.tsb_hvdc_edges || []).forEach(function (e) {
      if (num(e.stage, 0) > stageNum) return;
      var blocked = failedConverters.has(e.from) || failedConverters.has(e.to);
      var failed = failedEdges.has(e.id) || blocked;
      var endpointsActive = activeConvMap[e.from] && activeConvMap[e.to];
      var meta = {
        id: e.id, type: 'tsb_hvdc', stage: num(e.stage, 0), from: e.from, to: e.to,
        name_de: e.name_de, name_en: e.name_en, short: e.short || '',
        capacityGw: num(e.hvdc_capacity_gw, 2.0), voltageKv: num(e.voltage_kv, 525),
        km: num(e.km, 0), statusPlanned: 'tsb_planned', role: 'tsb_hvdc', coupling: false,
        coords: e.coords || [], sourceIds: e.source_ids || ['src_18', 'src_21', 'src_22'],
        capacityRangeGw: null, pvMwpPerKm: num(e.pv_mwp_per_km, 1.0), networkRef: e.network_ref || null,
        failed: !!failed, blockedByConverter: !!blocked && !failedEdges.has(e.id), included: !!endpointsActive
      };
      displayEdges.push(meta);
      if (includeTsbEdges && !failed && endpointsActive) {
        solveEdges.push({ id: e.id, from: e.from, to: e.to, capacity: meta.capacityGw, x: num(e.reactance_pu, 0.12) / Math.max(0.1, meta.capacityGw), kind: 'tsb_hvdc' });
      }
    });

    // Gesamtbilanz: Zonen gleichen den Sektor-Nettoeffekt aus
    var nodeInjections = {};
    nodeIds.forEach(function (id) { nodeInjections[id] = num(injections[id], 0); });
    var total = 0;
    nodeIds.forEach(function (id) { total += nodeInjections[id]; });
    if (Math.abs(total) > 1e-9) {
      var zoneIds = (powerGrid.zones || []).map(function (z) { return z.id; });
      var weightSum = 0;
      zoneIds.forEach(function (id) { weightSum += Math.abs(nodeInjections[id] || 0) + 1; });
      zoneIds.forEach(function (id) { nodeInjections[id] = (nodeInjections[id] || 0) - total * ((Math.abs(nodeInjections[id] || 0) + 1) / weightSum); });
    }

    var solved = solveDcPower(nodeIds, solveEdges, nodeInjections);

    // Kantenergebnisse
    var edgeResults = {};
    var edgeList = [];
    var converterCurtailGw = 0;
    var edgeCurtailGw = 0;
    var overloadedEdgeExcess = [];
    var overloadedCoupling = 0;
    var overloadedAc = 0;
    var overloadedHvdc = 0;
    var overloadedTsb = 0;
    var hvdcUtil = [];
    var acUtil = [];
    var tsbTransferGw = 0;
    var hvdcTransferGw = 0;

    displayEdges.forEach(function (meta) {
      var rawFlow = (!meta.failed && meta.included) ? num(solved.flows[meta.id], 0) : 0;
      var absFlow = Math.abs(rawFlow);
      var capacity = meta.capacityGw > 0 ? meta.capacityGw : 1;
      var loadPct = (absFlow / capacity) * 100;
      var overloaded = !meta.failed && meta.included && loadPct > 100.05;
      var excessGw = overloaded ? Math.max(0, absFlow - meta.capacityGw) : 0;
      if (overloaded) overloadedEdgeExcess.push({ type: meta.type, from: meta.from, to: meta.to, excessGw: excessGw });
      if (overloaded) {
        if (meta.type === 'tsb_hvdc') overloadedTsb++;
        else if (meta.type === 'hvdc') overloadedHvdc++;
        else {
          overloadedAc++;
          if (meta.coupling) overloadedCoupling++;
        }
      }
      if (!meta.failed && meta.included) {
        if (meta.type === 'hvdc' || meta.type === 'tsb_hvdc') hvdcUtil.push(loadPct);
        if (meta.type === 'ac_380kv') acUtil.push(loadPct);
      }
      if (!meta.failed && meta.included) {
        if (meta.type === 'tsb_hvdc') { tsbTransferGw += absFlow; hvdcTransferGw += absFlow; }
        else if (meta.type === 'hvdc') hvdcTransferGw += absFlow;
      }
      var result = {
        id: meta.id, name_de: meta.name_de, name_en: meta.name_en, short: meta.short || '',
        type: meta.type, role: meta.role, stage: meta.stage, from: meta.from, to: meta.to,
        capacityGw: round(meta.capacityGw, 2), capacityRangeGw: meta.capacityRangeGw,
        voltageKv: meta.voltageKv, km: round(meta.km, 0), networkRef: meta.networkRef,
        pvMwpPerKm: meta.pvMwpPerKm, pvCapacityMwp: round(meta.km * meta.pvMwpPerKm, 1),
        coupling: !!meta.coupling, statusPlanned: meta.statusPlanned,
        flowGw: round(rawFlow, 3), absFlowGw: round(absFlow, 3),
        loadPct: round(loadPct, 1), utilizationPct: round(loadPct, 1),
        overloaded: overloaded, failed: !!meta.failed, blockedByConverter: !!meta.blockedByConverter,
        included: !!meta.included, curtailmentMw: round(excessGw * 1000, 1),
        coords: meta.coords, sourceIds: meta.sourceIds
      };
      edgeResults[meta.id] = result;
      edgeList.push(result);
    });

    // Konverterergebnisse (inkl. ausgefallener Konverter für Karte/Popup)
    var converterResults = {};
    var converterList = [];
    var overloadedConverters = 0;
    converters.forEach(function (c) {
      var active = c.kind === 'tsb_multi_terminal' ? num(c.stage, 0) <= stageNum : true;
      if (!active) return;
      var failed = failedConverters.has(c.id);
      var rawFlow = 0;
      if (!failed) {
        var iface = solved.flows['iface:' + c.id];
        rawFlow = Math.abs(num(iface, 0));
      }
      var cap = Math.max(0.01, num(c.converter_gw, 1));
      var loadPct = (rawFlow / cap) * 100;
      var overloaded = !failed && loadPct > 100.05;
      var excessGw = overloaded ? Math.max(0, rawFlow - cap) : 0;
      if (overloaded) { overloadedConverters++; converterCurtailGw += excessGw; }
      var result = {
        id: c.id, name_de: c.name_de, name_en: c.name_en, kind: c.kind, stage: num(c.stage, 0),
        zone: c.zone, terminalId: c.terminal_id || null, coords: c.coords,
        converterGw: round(cap, 2), batteryMwh: round(num(c.battery_mwh, 0), 0),
        throughputGw: round(rawFlow, 3), loadPct: round(loadPct, 1), utilizationPct: round(loadPct, 1),
        overloaded: overloaded, failed: !!failed, included: !failed,
        curtailmentMw: round(excessGw * 1000, 1),
        sourceIds: c.source_ids || ['src_21', 'src_22']
      };
      converterResults[c.id] = result;
      converterList.push(result);
    });

    // Doppelzählung vermeiden: Hängt eine überlastete HGÜ-/TSB-Kante an einem
    // bereits gesättigten Konverter, ist der Engpass dort schon erfasst.
    overloadedEdgeExcess.forEach(function (item) {
      if (item.type !== 'ac_380kv') {
        var cf = converterResults[item.from];
        var ct = converterResults[item.to];
        if ((cf && cf.overloaded) || (ct && ct.overloaded)) return;
      }
      edgeCurtailGw += item.excessGw;
    });
    var curtailmentMw = (converterCurtailGw + edgeCurtailGw + solved.islandImbalanceGw) * 1000;
    var congestionGw = converterCurtailGw + edgeCurtailGw + solved.islandImbalanceGw;
    var overloadedHvdcTotal = overloadedHvdc + overloadedTsb;

    return {
      edgeResults: edgeResults,
      edgeList: edgeList,
      converterResults: converterResults,
      converterList: converterList,
      flows: solved.flows,
      theta: solved.theta,
      nodeInjections: nodeInjections,
      summary: {
        avgHvdcUtilizationPct: round(mean(hvdcUtil), 1),
        avgAcUtilizationPct: round(mean(acUtil), 1),
        curtailmentMw: round(curtailmentMw, 1),
        converterCurtailmentMw: round(converterCurtailGw * 1000, 1),
        edgeCurtailmentMw: round(edgeCurtailGw * 1000, 1),
        islandImbalanceMw: round(solved.islandImbalanceGw * 1000, 1),
        congestionGw: round(congestionGw, 4),
        overloadedConverters: overloadedConverters,
        overloadedAcEdges: overloadedAc,
        overloadedCouplingEdges: overloadedCoupling,
        overloadedHvdcEdges: overloadedHvdc,
        overloadedTsbEdges: overloadedTsb,
        overloadedCount: overloadedConverters + overloadedCoupling,
        overloadedAnyCount: overloadedConverters + overloadedAc + overloadedHvdc + overloadedTsb,
        tsbTransferGw: round(tsbTransferGw, 2),
        hvdcTransferGw: round(hvdcTransferGw, 2)
      }
    };
  }

  /* ------------------------------------------------------------------------
     Hauptsimulation
     ------------------------------------------------------------------------ */
  function run(powerGrid, freightSim, stage, presetInput, liveSnapshot, failuresInput, options) {
    if (!powerGrid || !Array.isArray(powerGrid.zones)) {
      return null;
    }
    var stageNum = clamp(Math.round(num(stage, 0)), 0, 9);
    var preset = PRESETS.indexOf(presetInput) !== -1 ? presetInput : 'live';
    var snapshot = liveSnapshot && liveSnapshot.power_snapshot ? liveSnapshot.power_snapshot : null;
    var failures = failuresInput || {};
    var failedEdges = new Set((failures.powerEdges || failures.edges && failures.edges.filter(function (x) { return typeof x === 'string' && x.indexOf('power:') === 0; }).map(function (x) { return x.slice(6); }) || []));
    var failedConverters = new Set((failures.powerConverters || failures.converters || []).map(function (x) {
      return typeof x === 'string' && x.indexOf('converter:') === 0 ? x.slice(10) : x;
    }));
    var params = Object.assign({}, DEFAULT_OPTIONS, powerGrid.model_parameters || {}, options || {});

    var sector = computeSectorCoupling(powerGrid, freightSim, stageNum, preset, snapshot, failedConverters, params);

    // Zonen-Einspeisungen je Szenario
    var zoneNets;
    var liveCountryInfo = null;
    if (preset === 'live') {
      var liveCalc = computeLiveZoneNets(powerGrid, snapshot);
      zoneNets = liveCalc.nets;
      liveCountryInfo = liveCalc.countries;
    } else {
      var scenario = (powerGrid.scenarios || {})[preset] || {};
      zoneNets = normalizeScenarioNets(scenario.zone_net_gw || {}, powerGrid.zones || []);
    }

    // Sektor-Nettoeffekt auf aktive TSB-Konverter verteilen (gekoppelte Sektorkopplung)
    var converterInjections = {};
    var sectorUncoupledMw = 0;
    var convs = sector.activeTsbConverters || [];
    if (convs.length && Math.abs(sector.sectorNetInjectionGw) > 1e-9) {
      var capSum = 0;
      convs.forEach(function (c) { capSum += num(c.converter_gw, 1); });
      convs.forEach(function (c) {
        converterInjections[c.id] = sector.sectorNetInjectionGw * (num(c.converter_gw, 1) / Math.max(0.01, capSum));
      });
    } else if (Math.abs(sector.sectorNetInjectionGw) > 1e-9) {
      // Keine aktiven TSB-Konverter: Überschuss nicht abführbar / Last am Süd-Knoten
      if (sector.sectorNetInjectionGw > 0) sectorUncoupledMw = sector.sectorNetInjectionGw * 1000;
      if (zoneNets.DE_S !== undefined) zoneNets.DE_S += sector.sectorNetInjectionGw;
    }

    var injections = {};
    Object.keys(zoneNets).forEach(function (id) { injections[id] = zoneNets[id]; });
    Object.keys(converterInjections).forEach(function (id) { injections[id] = converterInjections[id]; });

    var main = buildAndSolve(powerGrid, stageNum, injections, failedEdges, failedConverters, true, params);
    var counterfactual = buildAndSolve(powerGrid, stageNum, injections, failedEdges, failedConverters, false, params);

    var reliefGw = counterfactual.summary.congestionGw - main.summary.congestionGw;
    var reliefMioEur = reliefGw * 1000 * num(params.redispatch_cost_eur_per_mwh, DEFAULT_OPTIONS.redispatchCostEurPerMwh) *
      num(params.redispatch_hours_per_year, DEFAULT_OPTIONS.redispatchHoursPerYear) / 1e6;

    // Zusatz-Abregelung, falls Sektorüberschuss ohne aktiven Konverter nicht abführbar ist
    var curtailmentMw = main.summary.curtailmentMw + sectorUncoupledMw;

    // Maximal belastete Kante / Konverter für Detailanzeige
    var maxEdge = null;
    main.edgeList.forEach(function (e) {
      if (e.failed) return;
      if (!maxEdge || e.loadPct > maxEdge.loadPct) maxEdge = e;
    });
    var maxConverter = null;
    main.converterList.forEach(function (c) {
      if (c.failed) return;
      if (!maxConverter || c.loadPct > maxConverter.loadPct) maxConverter = c;
    });

    var kpis = {
      avgHvdcUtilizationPct: main.summary.avgHvdcUtilizationPct,
      avgAcUtilizationPct: main.summary.avgAcUtilizationPct,
      selfSupplyPct: round(sector.selfSupplyPct, 1),
      curtailmentMw: round(curtailmentMw, 1),
      converterCurtailmentMw: main.summary.converterCurtailmentMw,
      edgeCurtailmentMw: main.summary.edgeCurtailmentMw,
      sectorUncoupledMw: round(sectorUncoupledMw, 1),
      overloadedConverters: main.summary.overloadedConverters,
      overloadedAcEdges: main.summary.overloadedAcEdges,
      overloadedCouplingEdges: main.summary.overloadedCouplingEdges,
      overloadedHvdcEdges: main.summary.overloadedHvdcEdges,
      overloadedTsbEdges: main.summary.overloadedTsbEdges,
      overloadedCount: main.summary.overloadedCount,
      overloadedAnyCount: main.summary.overloadedAnyCount,
      redispatchReliefGw: round(reliefGw, 3),
      redispatchReliefMioEur: round(reliefMioEur, 1),
      tsbLoadMw: round(sector.tsbLoadMw, 1),
      tractionMw: round(sector.tractionMw, 1),
      craneMw: round(sector.craneMw, 1),
      mcsMw: round(sector.mcsMw, 1),
      pvCapacityMwp: round(sector.pvCapacityMwp, 1),
      pvGenerationMw: round(sector.pvGenerationMw, 1),
      directPvUsedMw: round(sector.directPvUsedMw, 1),
      pvSurplusMw: round(sector.pvSurplusMw, 1),
      pvCapacityFactor: round(sector.pvCapacityFactor, 3),
      batteryMwh: round(sector.batteryMwh, 0),
      batterySupportMw: round(sector.batterySupportMw, 1),
      tsbTransferGw: main.summary.tsbTransferGw,
      hvdcTransferGw: main.summary.hvdcTransferGw,
      activeTsbKm: round(sector.activeTsbKm, 1),
      activeTsbConverters: (sector.activeTsbConverters || []).length,
      activeHvdcEdges: main.edgeList.filter(function (e) { return (e.type === 'hvdc' || e.type === 'tsb_hvdc') && !e.failed; }).length,
      activeAcEdges: main.edgeList.filter(function (e) { return e.type === 'ac_380kv' && !e.failed; }).length
    };

    var snapshotSummary = null;
    if (snapshot) {
      var cs = snapshot.countries || {};
      var getC = function (code) {
        if (cs[code]) return cs[code];
        return {
          wind_gw: snapshot.wind_gw ? snapshot.wind_gw[code] : null,
          solar_gw: snapshot.solar_gw ? snapshot.solar_gw[code] : null,
          net_export_gw: snapshot.net_export_gw ? snapshot.net_export_gw[code] : null
        };
      };
      snapshotSummary = {
        generatedAt: snapshot.generated_at || null,
        status: snapshot.status || 'fallback',
        source: snapshot.source || null,
        de: getC('de'),
        countries: cs
      };
    }

    return {
      version: VERSION,
      preset: preset,
      stage: stageNum,
      year: freightSim ? freightSim.year : null,
      snapshot: snapshotSummary,
      liveCountries: liveCountryInfo,
      sector: {
        servedLkwDay: round(sector.servedLkwDay, 0),
        vehicleKmDay: round(sector.vehicleKmDay, 0),
        connectedTeuDay: round(sector.connectedTeuDay, 0),
        activeTsbKm: round(sector.activeTsbKm, 1),
        pvCapacityMwp: round(sector.pvCapacityMwp, 1),
        pvCapacityFactor: round(sector.pvCapacityFactor, 3),
        pvGenerationMw: round(sector.pvGenerationMw, 1),
        directPvUsedMw: round(sector.directPvUsedMw, 1),
        pvSurplusMw: round(sector.pvSurplusMw, 1),
        batteryMwh: round(sector.batteryMwh, 0),
        batteryPowerMw: round(sector.batteryPowerMw, 1),
        batterySupportMw: round(sector.batterySupportMw, 1),
        tractionMw: round(sector.tractionMw, 1),
        craneMw: round(sector.craneMw, 1),
        mcsMw: round(sector.mcsMw, 1),
        tsbLoadMw: round(sector.tsbLoadMw, 1),
        selfSupplyPct: round(sector.selfSupplyPct, 1),
        sectorNetInjectionGw: round(sector.sectorNetInjectionGw, 3)
      },
      kpis: kpis,
      maxEdgeId: maxEdge ? maxEdge.id : null,
      maxConverterId: maxConverter ? maxConverter.id : null,
      edges: main.edgeResults,
      edgeList: main.edgeList,
      converters: main.converterResults,
      converterList: main.converterList,
      nodeInjections: main.nodeInjections,
      counterfactual: { congestionGw: counterfactual.summary.congestionGw, curtailmentMw: counterfactual.summary.curtailmentMw },
      failures: {
        powerEdges: Array.from(failedEdges),
        powerConverters: Array.from(failedConverters)
      },
      sources: powerGrid.source_ids || ['src_18', 'src_20', 'src_21', 'src_22']
    };
  }

  return {
    VERSION: VERSION,
    PRESETS: PRESETS,
    DEFAULT_OPTIONS: DEFAULT_OPTIONS,
    run: run,
    powerLoadColor: powerLoadColor,
    solveDcPower: solveDcPower
  };
});

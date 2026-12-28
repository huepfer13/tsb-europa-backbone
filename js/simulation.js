/* ==========================================================================
   TSB Europa-Backbone – Simulations-Engine
   Deterministische Graphen-, Backpressure-, Rebound- und Gravitationslogik.
   Reines Vanilla JS (UMD: Browser + Node-Tests), keine Abhängigkeiten.

   Leitidee: "besser UND schlechter"
   - Trichter-Effekt bei Teilausbau (Verteilverkehr an Leaf-Terminals)
   - Terminal-Sättigung mit Rückleitung des Überschusses auf Autobahnen
   - Rebound-Effekt (einstellbare Nachfrage-Elastizität)
   - N-1-Störungstest (Ausfall von TSB-Kanten und Terminals)
   - Gravitations-/Pull-Modell auf NUTS-2-Regionen
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TSBSimulation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var TEU_PER_LKW = 1.5; // 1 LKW-Äquivalent (Container/Wechselbrücke) ≈ 1,5 TEU
  var FUNNEL_RATES = { leaf: 0.30, deg2: 0.12 }; // Trichter-Effekt an Endknoten
  var PULL_RADIUS_KM = 250; // <250-km-E-LKW-Regel (Szenario-Schwelle)
  var PULL_TRANSITION_HALF_WIDTH_KM = 50; // weiche Cosinus-Rampe 200–300 km um 250 km
  var DEFAULT_SETTINGS = Object.freeze({
    goodsGrowthPct: 0,
    tsbShiftPct: 60,
    terminalThroughputPct: 100,
    reboundElasticityPct: 10,
    useLiveSnapshot: true
  });

  /* ------------------------------------------------------------------------
     Geometrie-Helfer
     ------------------------------------------------------------------------ */

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function round(value, digits) {
    var f = Math.pow(10, digits || 0);
    return Math.round(value * f) / f;
  }

  function haversineKm(a, b) {
    var R = 6371.0088;
    var lat1 = (a[0] * Math.PI) / 180;
    var lat2 = (b[0] * Math.PI) / 180;
    var dLat = lat2 - lat1;
    var dLon = ((b[1] - a[1]) * Math.PI) / 180;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }

  function segmentLengthKm(a, b) {
    return haversineKm(a, b);
  }

  // Projiziert einen Punkt lokal (equirectangular) auf ein Segment und liefert
  // den minimalen Abstand in km.
  function pointToSegmentKm(p, a, b) {
    var latRef = ((p[0] + a[0] + b[0]) / 3) * (Math.PI / 180);
    var kx = 111.32 * Math.cos(latRef);
    var ky = 110.574;
    var px = p[1] * kx, py = p[0] * ky;
    var ax = a[1] * kx, ay = a[0] * ky;
    var bx = b[1] * kx, by = b[0] * ky;
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = len2 > 1e-12 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
    t = clamp(t, 0, 1);
    var cx = ax + t * dx, cy = ay + t * dy;
    return Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
  }

  function pointToPolylineKm(p, coords) {
    if (!coords || coords.length === 0) return Infinity;
    if (coords.length === 1) return haversineKm(p, coords[0]);
    var best = Infinity;
    for (var i = 0; i < coords.length - 1; i++) {
      var d = pointToSegmentKm(p, coords[i], coords[i + 1]);
      if (d < best) best = d;
    }
    return best;
  }

  // Erzeugt äquidistante Stützpunkte (max. ~80 km Abstand) inkl. Endpunkte.
  function samplePolyline(coords, maxStepKm) {
    var step = maxStepKm || 80;
    var out = [];
    if (!coords || !coords.length) return out;
    out.push(coords[0]);
    for (var i = 0; i < coords.length - 1; i++) {
      var a = coords[i], b = coords[i + 1];
      var len = haversineKm(a, b);
      var parts = Math.max(1, Math.ceil(len / step));
      for (var k = 1; k <= parts; k++) {
        var t = k / parts;
        var p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (k === parts && i < coords.length - 2) continue; // gemeinsamen Knoten nicht doppeln
        out.push(p);
      }
    }
    return out;
  }

  function meanPointToPolylineKm(coordsA, coordsB) {
    var pts = samplePolyline(coordsA, 70);
    if (!pts.length) return Infinity;
    var sum = 0;
    for (var i = 0; i < pts.length; i++) sum += pointToPolylineKm(pts[i], coordsB);
    return sum / pts.length;
  }

  function polylineSimilarityKm(coordsA, coordsB) {
    return (meanPointToPolylineKm(coordsA, coordsB) + meanPointToPolylineKm(coordsB, coordsA)) / 2;
  }

  /* ------------------------------------------------------------------------
     Katalog: Knoten & physikalische Kanten je Ausbaustufe
     ------------------------------------------------------------------------ */

  var catalogCache = new WeakMap();

  function nodeKeyForCoord(coord, data, terminalByCoord) {
    // exakter oder sehr naher Terminal-Knoten (Toleranz ~1 km)
    var bestId = null;
    var bestD = Infinity;
    for (var i = 0; i < data.terminals.length; i++) {
      var t = data.terminals[i];
      var d = haversineKm(coord, t.coords);
      if (d < bestD) { bestD = d; bestId = t.id; }
    }
    if (bestD <= 3) return bestId;
    return 'geo:' + coord[1].toFixed(3) + ',' + coord[0].toFixed(3);
  }

  // Physikalisch hergeleitete TSB-Cargo-Kantenkapazität aus der Fahrzeugleistung (src_01):
  // 180 Container/h und Richtung × 24 h × 2 Richtungen = 8.640 Container/Tag;
  // 1 LKW-Äquivalent = 1,5 TEU => 5.760 LKW-Äquivalente/Tag je Doppelspur (tracks = 1).
  // Ein expliziter Spur-Faktor (tracks) kann pro Kante/Member gesetzt werden; eine
  // versteckte Längenabhängigkeit gibt es nicht mehr.
  var TSB_CONTAINERS_PER_HOUR_DIRECTION = 180;
  var TSB_OPERATING_HOURS_PER_DAY = 24;
  var TSB_DIRECTIONS = 2;
  function edgeCapacityLkw(km, tracks) {
    var trackCount = Math.max(1, Number(tracks) || 1);
    return Math.round((TSB_CONTAINERS_PER_HOUR_DIRECTION * TSB_OPERATING_HOURS_PER_DAY * TSB_DIRECTIONS) / TEU_PER_LKW * trackCount);
  }

  function buildCatalog(data, stage) {
    var stageNum = clamp(Number(stage) || 0, 0, data.network.stages.length - 1);
    var cacheForData = catalogCache.get(data);
    if (!cacheForData) {
      cacheForData = new Map();
      catalogCache.set(data, cacheForData);
    }
    if (cacheForData.has(stageNum)) return cacheForData.get(stageNum);

    var byId = new Map();
    var byRef = new Map();

    function resolveNode(coord) {
      return nodeKeyForCoord(coord, data, null);
    }

    function addMember(member) {
      var from = resolveNode(member.coords[0]);
      var to = resolveNode(member.coords[member.coords.length - 1]);
      if (from === to) return;
      var key = [from, to].sort().join('|');
      var edge = byId.get(key);
      if (!edge) {
        edge = {
          id: key,
          from: from,
          to: to,
          refs: [],
          members: [],
          coords: member.coords,
          color: member.color || '#fbbf24',
          kind: member.kind,
          step: member.step,
          km: 0,
          tracks: 1,
          capacityLkw: 0,
          label: member.label || key,
          layer: null
        };
        byId.set(key, edge);
      }
      edge.refs.push(member.ref);
      edge.members.push(member);
      if (Number(member.tracks) > 0) {
        edge.tracks = Math.max(edge.tracks, Math.max(1, Number(member.tracks)));
      }
      byRef.set(member.ref, key);

      // Priorität für die Darstellung/Kennzahl: Pilot > Querstrebe > Rautenkante
      var priority = { pilot: 3, brace: 2, cell: 1 };
      if (priority[member.kind] > priority[edge.kind] ||
          (priority[member.kind] === priority[edge.kind] && member.km > edge.km)) {
        edge.coords = member.coords;
        edge.color = member.color || edge.color;
        edge.kind = member.kind;
        edge.label = member.label || edge.label;
        edge.km = member.km;
        edge.layer = member.layer || null;
      }
      if (member.step < edge.step) edge.step = member.step;
    }

    // 1. Aktive Pilottrassen
    data.network.pilots.forEach(function (p) {
      if (p.step > stageNum) return;
      addMember({
        ref: 'pilot:' + p.id,
        kind: 'pilot',
        layer: p.id,
        label: p.name,
        color: p.color,
        coords: p.coords,
        km: p.km || polylineLengthKm(p.coords),
        step: p.step
      });
    });

    // 2. Aktive Querstreben & Zubringer
    data.network.crossBraces.forEach(function (b) {
      if (b.step > stageNum) return;
      addMember({
        ref: 'brace:' + b.id,
        kind: 'brace',
        layer: b.id,
        label: b.name,
        color: '#fbbf24',
        coords: b.coords,
        km: b.km || polylineLengthKm(b.coords),
        step: b.step
      });
    });

    // 3. Aktive Makro-Rauten: jede Ringschluss-Kante ist einzeln störbar (N-1)
    data.network.cells.forEach(function (c) {
      if (c.step > stageNum) return;
      for (var i = 0; i < c.coords.length - 1; i++) {
        var seg = [c.coords[i], c.coords[i + 1]];
        var segKm = haversineKm(c.coords[i], c.coords[i + 1]);
        addMember({
          ref: 'cell:' + c.id + ':' + i,
          kind: 'cell',
          layer: c.id,
          label: c.name + ' · Kante ' + (i + 1),
          color: c.color,
          coords: seg,
          km: round(segKm, 1),
          step: c.step
        });
      }
    });

    var edges = Array.from(byId.values());
    var adjacency = new Map();
    edges.forEach(function (edge) {
      edge.km = Math.max(1, round(edge.km, 1));
      edge.capacityLkw = edgeCapacityLkw(edge.km, edge.tracks || 1);
      if (!adjacency.has(edge.from)) adjacency.set(edge.from, []);
      if (!adjacency.has(edge.to)) adjacency.set(edge.to, []);
      adjacency.get(edge.from).push(edge);
      adjacency.get(edge.to).push(edge);
    });

    // Terminal-Grade im aktiven Netz (für Trichter-Effekt)
    var degree = {};
    data.terminals.forEach(function (t) { degree[t.id] = 0; });
    edges.forEach(function (edge) {
      if (degree[edge.from] !== undefined) degree[edge.from]++;
      if (degree[edge.to] !== undefined) degree[edge.to]++;
    });

    // Nächstgelegene Autobahnen je Terminal (für Verteil- & Backpressure-Verkehr)
    var adjacentHighways = {};
    data.terminals.forEach(function (t) {
      var list = data.highways.map(function (hw) {
        return { id: hw.id, distanceKm: pointToPolylineKm(t.coords, hw.coords) };
      }).sort(function (a, b) {
        return a.distanceKm - b.distanceKm || a.id.localeCompare(b.id);
      });
      adjacentHighways[t.id] = list.slice(0, 2).map(function (x) {
        return { id: x.id, distanceKm: round(x.distanceKm, 1) };
      });
    });

    var catalog = {
      stage: stageNum,
      edges: edges,
      byId: byId,
      byRef: byRef,
      adjacency: adjacency,
      degree: degree,
      adjacentHighways: adjacentHighways,
      terminalIds: data.terminals.map(function (t) { return t.id; })
    };
    cacheForData.set(stageNum, catalog);
    return catalog;
  }

  function polylineLengthKm(coords) {
    var sum = 0;
    for (var i = 0; i < coords.length - 1; i++) sum += haversineKm(coords[i], coords[i + 1]);
    return round(sum, 1);
  }

  /* ------------------------------------------------------------------------
     Nachfrage-, Live- & Rebound-Parameter
     ------------------------------------------------------------------------ */

  function loadColor(loadPct) {
    if (loadPct > 115) return '#ff0055';
    if (loadPct >= 100) return '#ef4444';
    if (loadPct >= 85) return '#f59e0b';
    if (loadPct >= 70) return '#eab308';
    return '#10b981';
  }

  function loadLabel(loadPct) {
    if (loadPct > 115) return 'Kollaps (>115 %)';
    if (loadPct >= 100) return 'Überlastet';
    if (loadPct >= 85) return 'Hoch belastet';
    if (loadPct >= 70) return 'Normalisiert';
    return 'Flüssig / entlastet';
  }

  function normalizeSettings(settings) {
    var s = settings || {};
    return {
      goodsGrowthPct: clamp(Number(s.goodsGrowthPct != null ? s.goodsGrowthPct : DEFAULT_SETTINGS.goodsGrowthPct), -20, 60),
      tsbShiftPct: clamp(Number(s.tsbShiftPct != null ? s.tsbShiftPct : DEFAULT_SETTINGS.tsbShiftPct), 20, 85),
      terminalThroughputPct: clamp(Number(s.terminalThroughputPct != null ? s.terminalThroughputPct : DEFAULT_SETTINGS.terminalThroughputPct), 60, 150),
      reboundElasticityPct: clamp(Number(s.reboundElasticityPct != null ? s.reboundElasticityPct : DEFAULT_SETTINGS.reboundElasticityPct), 0, 40),
      useLiveSnapshot: s.useLiveSnapshot !== false
    };
  }

  function corridorLiveFactor(liveSnapshot, highwayId) {
    if (!liveSnapshot || !liveSnapshot.corridors) return { factor: 1, status: 'none', generatedAt: null };
    var c = liveSnapshot.corridors[highwayId];
    if (!c || typeof c.damping_factor !== 'number') return { factor: 1, status: 'none', generatedAt: liveSnapshot.generated_at || null };
    return {
      factor: clamp(c.damping_factor, 0.70, 1.0),
      status: c.status || 'ok',
      generatedAt: liveSnapshot.generated_at || null,
      liveStatus: liveSnapshot.status || null
    };
  }

  /* ------------------------------------------------------------------------
     Routing (Dijkstra über physikalische Kanten)
     ------------------------------------------------------------------------ */

  function findShortestPath(catalog, from, to, usableEdge, failedTerminals, penaltyByEdge) {
    if (failedTerminals.has(from) || failedTerminals.has(to)) return null;
    if (from === to) return [];
    var dist = new Map();
    var prev = new Map();
    var visited = new Set();
    dist.set(from, 0);
    var queue = [{ node: from, d: 0 }];
    while (queue.length) {
      // einfache deterministische Auswahl (Graph ist klein)
      var bestIdx = 0;
      for (var i = 1; i < queue.length; i++) {
        if (queue[i].d < queue[bestIdx].d ||
            (queue[i].d === queue[bestIdx].d && queue[i].node < queue[bestIdx].node)) bestIdx = i;
      }
      var current = queue.splice(bestIdx, 1)[0];
      if (visited.has(current.node)) continue;
      visited.add(current.node);
      if (current.node === to) break;
      var adj = catalog.adjacency.get(current.node) || [];
      for (var j = 0; j < adj.length; j++) {
        var edge = adj[j];
        if (!usableEdge(edge)) continue;
        var other = edge.from === current.node ? edge.to : edge.from;
        if (visited.has(other) || failedTerminals.has(other)) continue;
        var cost = edge.km * (penaltyByEdge && penaltyByEdge.has(edge.id) ? 1.6 : 1.0);
        var nd = current.d + cost;
        if (nd < (dist.has(other) ? dist.get(other) : Infinity)) {
          dist.set(other, nd);
          prev.set(other, { node: current.node, edge: edge });
          queue.push({ node: other, d: nd });
        }
      }
    }
    if (!prev.has(to)) return null;
    var path = [];
    var cur = to;
    var guard = 0;
    while (cur !== from && guard++ < 1000) {
      var step = prev.get(cur);
      if (!step) return null;
      path.unshift(step.edge);
      cur = step.node;
    }
    return cur === from ? path : null;
  }

  /* ------------------------------------------------------------------------
     Hauptsimulation
     ------------------------------------------------------------------------ */

  function run(data, stage, settingsInput, failuresInput, liveSnapshot) {
    var stageNum = clamp(Number(stage) || 0, 0, data.network.stages.length - 1);
    var stageInfo = data.network.stages[stageNum];
    var year = stageInfo.year;
    var settings = normalizeSettings(settingsInput);
    var catalog = buildCatalog(data, stageNum);
    var terminalById = {};
    data.terminals.forEach(function (t) { terminalById[t.id] = t; });
    var highwayById = {};
    data.highways.forEach(function (h) { highwayById[h.id] = h; });

    // Störungen normalisieren (Layer-Referenzen -> physikalische Kanten)
    var failures = failuresInput || {};
    var failedTerminals = new Set((failures.terminals || []).filter(function (id) {
      return terminalById[id] !== undefined;
    }));
    var failedEdgeIds = new Set();
    (failures.edges || []).forEach(function (ref) {
      var id = catalog.byRef.get(ref) || (catalog.byId.has(ref) ? ref : null);
      if (id) failedEdgeIds.add(id);
    });

    function edgeFailed(edge) {
      return failedEdgeIds.has(edge.id) || failedTerminals.has(edge.from) || failedTerminals.has(edge.to);
    }
    function edgeUsable(edge) {
      return !edgeFailed(edge);
    }

    var demandFactor = 1 + settings.goodsGrowthPct / 100;
    var shiftScale = settings.tsbShiftPct / 60;
    var throughputFactor = settings.terminalThroughputPct / 100;
    var reboundRate = settings.reboundElasticityPct / 100;

    // 1. Nachfrage & ungestörte Referenz je Autobahn.
    // M7-Framing: reliefRules (data/highways.json) und tsbShiftPct sind exogene
    // Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl-
    // oder Elastizitaetsmodell. Geprueft werden deterministisch Routing, Buendelung,
    // Engpaesse und Backpressure fuer diese Vorgaben.
    var highwayDemand = {};
    data.highways.forEach(function (hw) {
      var live = corridorLiveFactor(liveSnapshot, hw.id);
      var liveFactor = settings.useLiveSnapshot ? live.factor : 1.0;
      var growth = Math.pow(1 + hw.annualGrowth, year - 2026) * demandFactor;
      var noTsbLkw = Math.round(hw.baseLkw * growth);
      var noTsbLoad = Math.round(hw.baseLoad2026 * growth / liveFactor);
      var baseRelief = 0;
      hw.reliefRules.forEach(function (rule) {
        if (rule.step <= stageNum) baseRelief += rule.pct;
      });
      baseRelief = Math.min(0.75, baseRelief);
      var nominalRelief = Math.min(0.85, baseRelief * shiftScale);
      var requestLkw = Math.round(noTsbLkw * nominalRelief);
      highwayDemand[hw.id] = {
        hw: hw,
        liveFactor: liveFactor,
        liveStatus: live.status,
        growth: growth,
        noTsbLkw: noTsbLkw,
        noTsbLoad: noTsbLoad,
        baseRelief: baseRelief,
        nominalRelief: nominalRelief,
        requestLkw: requestLkw,
        anchorEdgeId: null,
        anchorDistanceKm: null
      };
    });

    // 2. Ankerkante je Autobahn: nächste aktive TSB-Kante (geometrische Nähe).
    //    Die kalibrierte Entlastungsregel bestimmt die Menge, die Graphenstruktur
    //    bestimmt den Weg (Ankerkante bzw. N-1-Umleitung). Die Ankerwahl hängt
    //    bewusst NICHT von Störungen ab, damit ein Ausfall derselben Kante eine
    //    echte Umleitung oder einen Rückfall auf die Autobahn auslöst.
    data.highways.forEach(function (hw) {
      var demand = highwayDemand[hw.id];
      if (demand.requestLkw <= 0 || !catalog.edges.length) return;
      var best = null;
      var bestDist = Infinity;
      for (var i = 0; i < catalog.edges.length; i++) {
        var edge = catalog.edges[i];
        var d = polylineSimilarityKm(hw.coords, edge.coords);
        if (d < bestDist - 1e-9 ||
            (Math.abs(d - bestDist) <= 1e-9 && best && edge.id < best.id)) {
          bestDist = d;
          best = edge;
        }
      }
      if (best) {
        demand.anchorEdgeId = best.id;
        demand.anchorDistanceKm = round(bestDist, 1);
      }
    });

    // 3. Flüsse initial auf Ankerkanten legen; bei Ausfall N-1-Umleitung
    var usableLookup = new Set(catalog.edges.filter(function (edge) {
      return edgeUsable(edge);
    }).map(function (e) { return e.id; }));
    function isUsableCached(edge) { return usableLookup.has(edge.id); }

    var flows = [];
    data.highways.forEach(function (hw) {
      var demand = highwayDemand[hw.id];
      if (demand.requestLkw <= 0) return;
      var flow = {
        highwayId: hw.id,
        requestLkw: demand.requestLkw,
        servedLkw: 0,
        spilledLkw: 0,
        path: [],
        anchorEdgeId: demand.anchorEdgeId,
        anchorFrom: null,
        anchorTo: null,
        routeType: 'none'
      };
      if (!demand.anchorEdgeId) {
        flow.spilledLkw = demand.requestLkw;
        flows.push(flow);
        return;
      }
      var anchor = catalog.byId.get(demand.anchorEdgeId);
      flow.anchorFrom = anchor.from;
      flow.anchorTo = anchor.to;
      if (isUsableCached(anchor)) {
        flow.path = [anchor];
        flow.servedLkw = demand.requestLkw;
        flow.routeType = 'anchor';
        flows.push(flow);
        return;
      }
      // Ankerkante ausgefallen: Umleitung über Nachbarkanten der Raute(n)
      if (!failedTerminals.has(anchor.from) && !failedTerminals.has(anchor.to)) {
        var alt = findShortestPath(catalog, anchor.from, anchor.to, isUsableCached, failedTerminals, null);
        if (alt && alt.length) {
          flow.path = alt;
          flow.servedLkw = demand.requestLkw;
          flow.routeType = 'rerouted';
          flows.push(flow);
          return;
        }
      }
      flow.spilledLkw = demand.requestLkw;
      flow.routeType = 'spilled';
      flows.push(flow);
    });

    // 4. Kantenkapazitäten: Überlauf wird iterativ proportional abgebaut
    //    (nicht verlagerbarer Anteil fällt auf die Autobahn zurück).
    var overloadedEver = new Set();
    function computeEdgeLoads() {
      var loads = new Map();
      flows.forEach(function (flow) {
        if (flow.servedLkw <= 0) return;
        flow.path.forEach(function (edge) {
          loads.set(edge.id, (loads.get(edge.id) || 0) + flow.servedLkw);
        });
      });
      return loads;
    }
    for (var pass = 0; pass < 10; pass++) {
      var loadsNow = computeEdgeLoads();
      var overEdges = [];
      catalog.edges.forEach(function (edge) {
        var load = loadsNow.get(edge.id) || 0;
        if (load > edge.capacityLkw + 0.5) overEdges.push({ edge: edge, load: load });
      });
      if (!overEdges.length) break;
      overEdges.forEach(function (item) {
        overloadedEver.add(item.edge.id);
        var ratio = item.edge.capacityLkw / item.load;
        flows.forEach(function (flow) {
          if (flow.servedLkw <= 0 || flow.path.indexOf(item.edge) === -1) return;
          var delta = flow.servedLkw * (1 - ratio);
          flow.servedLkw = Math.max(0, flow.servedLkw - delta);
          flow.spilledLkw += delta;
        });
      });
    }
    var finalLoads = computeEdgeLoads();
    // Etwaige Rundungsreste strikt auf Kapazität begrenzen
    catalog.edges.forEach(function (edge) {
      var load = finalLoads.get(edge.id) || 0;
      if (load > edge.capacityLkw + 0.01) {
        var ratio = edge.capacityLkw / load;
        flows.forEach(function (flow) {
          if (flow.servedLkw <= 0 || flow.path.indexOf(edge) === -1) return;
          var delta = flow.servedLkw * (1 - ratio);
          flow.servedLkw = Math.max(0, flow.servedLkw - delta);
          flow.spilledLkw += delta;
        });
      }
    });
    finalLoads = computeEdgeLoads();

    // 5. Terminal-Zufluss (je Endpunkt 0,5 × Flow in TEU) & Backpressure
    var terminalInflowTeu = {};
    catalog.terminalIds.forEach(function (id) { terminalInflowTeu[id] = 0; });
    flows.forEach(function (flow) {
      if (flow.servedLkw <= 0) return;
      [flow.anchorFrom, flow.anchorTo].forEach(function (nodeId) {
        if (terminalInflowTeu[nodeId] !== undefined) {
          terminalInflowTeu[nodeId] += flow.servedLkw * TEU_PER_LKW * 0.5;
        }
      });
    });

    function addToHighway(bucket, highwayId, amount) {
      if (!highwayId || !bucket) return;
      bucket[highwayId] = (bucket[highwayId] || 0) + amount;
    }
    function distributeToAdjacent(bucket, terminalId, amount, skipHighwayId) {
      if (!(amount > 0)) return;
      var adj = catalog.adjacentHighways[terminalId] || [];
      if (!adj.length) return;
      var candidates = adj.filter(function (x) { return x.id !== skipHighwayId; });
      if (!candidates.length) candidates = adj;
      if (candidates.length === 1) {
        addToHighway(bucket, candidates[0].id, amount);
      } else {
        addToHighway(bucket, candidates[0].id, amount * 0.6);
        addToHighway(bucket, candidates[1].id, amount * 0.4);
      }
    }

    // 5a. Backpressure: Überschuss wird auf angrenzende Autobahnen zurückgeleitet
    var backpressureExtraLkw = {};
    var terminalResults = {};
    var backpressureCount = 0;
    var failedTerminalCount = 0;
    data.terminals.forEach(function (t) {
      var inflowTeu = terminalInflowTeu[t.id] || 0;
      var baselineTeu = Number(t.baseline_teu_day != null ? t.baseline_teu_day : 0);
      var maxTeu = Number(t.max_teu_day != null ? t.max_teu_day : 0);
      var capacityTeu = maxTeu * throughputFactor;
      var totalTeu = baselineTeu + inflowTeu;
      var active = stageNum >= t.connectStage;
      var failed = failedTerminals.has(t.id);
      var connected = active && !failed;
      var utilizationPct = capacityTeu > 0 ? (totalTeu / capacityTeu) * 100 : 0;
      var backpressure = connected && totalTeu > capacityTeu + 0.001;
      var excessTeu = backpressure ? totalTeu - capacityTeu : 0;
      var excessLkw = excessTeu / TEU_PER_LKW;
      var degree = catalog.degree[t.id] || 0;
      var status = failed ? 'failed' : backpressure ? 'overloaded' : connected ? 'connected' : 'unconnected';
      if (failed) failedTerminalCount++;
      if (backpressure) {
        backpressureCount++;
        distributeToAdjacent(backpressureExtraLkw, t.id, excessLkw, null);
      }
      terminalResults[t.id] = {
        id: t.id,
        name: t.name,
        shortName: t.shortName,
        connected: connected,
        failed: failed,
        backpressure: backpressure,
        status: status,
        degree: degree,
        baselineTeu: round(baselineTeu, 0),
        inflowTeu: round(inflowTeu, 0),
        totalTeu: round(totalTeu, 0),
        capacityTeu: round(capacityTeu, 0),
        utilizationPct: round(utilizationPct, 1),
        excessTeu: round(excessTeu, 0),
        excessLkw: round(excessLkw, 0)
      };
    });

    // 5b. Trichter-Effekt: Endknoten mit geringer Netzanbindung erzeugen
    //     Verteilverkehr auf den angrenzenden Autobahnen.
    var funnelExtraLkw = {};
    flows.forEach(function (flow) {
      if (flow.servedLkw <= 0 || !flow.anchorTo) return;
      var terminal = terminalById[flow.anchorTo];
      if (!terminal) return;
      var deg = catalog.degree[flow.anchorTo] || 0;
      var rate = deg <= 1 ? FUNNEL_RATES.leaf : deg === 2 ? FUNNEL_RATES.deg2 : 0;
      if (rate <= 0) return;
      var funnel = flow.servedLkw * rate;
      flow.funnelLkw = funnel;
      distributeToAdjacent(funnelExtraLkw, flow.anchorTo, funnel, flow.highwayId);
    });

    // 5c. Rebound: ein Teil der freiwerdenden Kapazität füllt sich mit Neuverkehr
    var reboundExtraLkw = {};
    flows.forEach(function (flow) {
      if (flow.servedLkw <= 0) return;
      var rebound = flow.servedLkw * reboundRate;
      flow.reboundLkw = rebound;
      addToHighway(reboundExtraLkw, flow.highwayId, rebound);
    });

    // 6. Autobahn-Ergebnisse
    var motorwayResults = {};
    var improved = 0, worsened = 0, unchanged = 0;
    var totalSaved = 0, sumNoTsb = 0, sumWithTsb = 0, sumWithTsbLkw = 0;
    var totalFunnel = 0, totalRebound = 0, totalBackpressure = 0, totalSpilled = 0;

    data.highways.forEach(function (hw) {
      var d = highwayDemand[hw.id];
      var flow = flows.find(function (f) { return f.highwayId === hw.id; });
      var served = flow ? flow.servedLkw : 0;
      var spilled = flow ? (d.requestLkw - served) : 0;
      var funnel = funnelExtraLkw[hw.id] || 0;
      var rebound = reboundExtraLkw[hw.id] || 0;
      var bp = backpressureExtraLkw[hw.id] || 0;
      var extra = funnel + rebound + bp;
      var withTsbLkw = Math.max(0, Math.round(d.noTsbLkw - served + extra));
      var withTsbLoad = d.noTsbLkw > 0 ? Math.round(d.noTsbLoad * (withTsbLkw / d.noTsbLkw)) : 0;
      var savedLkw = d.noTsbLkw - withTsbLkw;
      var deltaLoad = withTsbLoad - d.noTsbLoad;
      var trend = deltaLoad <= -1 ? 'improved' : deltaLoad >= 1 ? 'worsened' : 'unchanged';
      if (trend === 'improved') improved++;
      else if (trend === 'worsened') worsened++;
      else unchanged++;

      totalSaved += savedLkw;
      sumNoTsb += d.noTsbLoad;
      sumWithTsb += withTsbLoad;
      sumWithTsbLkw += withTsbLkw;
      totalFunnel += funnel;
      totalRebound += rebound;
      totalBackpressure += bp;
      totalSpilled += spilled;

      motorwayResults[hw.id] = {
        id: hw.id,
        name: hw.name,
        year: year,
        noTsbLkw: d.noTsbLkw,
        noTsbLoad: d.noTsbLoad,
        withTsbLkw: withTsbLkw,
        withTsbLoad: withTsbLoad,
        savedLkw: savedLkw,
        requestedShiftLkw: d.requestLkw,
        servedLkw: round(served, 0),
        spilledLkw: round(spilled, 0),
        funnelLkw: round(funnel, 0),
        reboundLkw: round(rebound, 0),
        backpressureLkw: round(bp, 0),
        extraRoadLkw: round(extra, 0),
        liveDamping: d.liveFactor,
        liveStatus: d.liveStatus,
        baseReliefPct: round(d.baseRelief * 100, 0),
        nominalReliefPct: round(d.nominalRelief * 100, 0),
        effectiveReliefPct: d.noTsbLkw > 0 ? round((savedLkw / d.noTsbLkw) * 100, 0) : 0,
        deltaLoad: deltaLoad,
        trend: trend,
        anchorEdgeId: d.anchorEdgeId,
        anchorDistanceKm: d.anchorDistanceKm,
        routeType: flow ? flow.routeType : 'none',
        color: loadColor(withTsbLoad),
        statusLabel: loadLabel(withTsbLoad),
        noTsbColor: loadColor(d.noTsbLoad),
        noTsbStatusLabel: loadLabel(d.noTsbLoad)
      };
    });

    // 7. Kanten-Ergebnisse
    var edgeResults = {};
    var overloadedEdges = 0;
    var failedEdges = 0;
    var carriedBy = {};
    flows.forEach(function (flow) {
      if (flow.servedLkw <= 0) return;
      flow.path.forEach(function (edge) {
        if (!carriedBy[edge.id]) carriedBy[edge.id] = [];
        if (carriedBy[edge.id].indexOf(flow.highwayId) === -1) carriedBy[edge.id].push(flow.highwayId);
      });
    });
    catalog.edges.forEach(function (edge) {
      var failed = failedEdgeIds.has(edge.id) || failedTerminals.has(edge.from) || failedTerminals.has(edge.to);
      var load = finalLoads.get(edge.id) || 0;
      var utilizationPct = edge.capacityLkw > 0 ? (load / edge.capacityLkw) * 100 : 0;
      var overloaded = overloadedEver.has(edge.id);
      if (overloaded) overloadedEdges++;
      if (failed) failedEdges++;
      edgeResults[edge.id] = {
        id: edge.id,
        from: edge.from,
        to: edge.to,
        kind: edge.kind,
        layer: edge.layer,
        refs: edge.refs.slice(),
        label: edge.label,
        color: edge.color,
        km: edge.km,
        tracks: edge.tracks || 1,
        capacityLkw: edge.capacityLkw,
        loadLkw: round(load, 0),
        utilizationPct: round(utilizationPct, 1),
        failed: failed,
        explicitlyFailed: failedEdgeIds.has(edge.id),
        blockedByTerminal: !failedEdgeIds.has(edge.id) && failed,
        overloaded: overloaded,
        carriedBy: carriedBy[edge.id] || [],
        coords: edge.coords
      };
    });

    var totalTerminals = data.terminals.length;
    var connectedTerminals = data.terminals.filter(function (t) {
      return terminalResults[t.id] && terminalResults[t.id].connected;
    }).length;
    var coreTerminals = data.terminals.filter(function (t) {
      return !t.tier || t.tier === 'core';
    });
    var totalCoreTerminals = coreTerminals.length;
    var connectedCoreTerminals = coreTerminals.filter(function (t) {
      return terminalResults[t.id] && terminalResults[t.id].connected;
    }).length;

    // 8. TSB-km der aktiven Ebene (Baunetz, unabhängig von Störungen)
    var tsbKm =
      data.network.pilots.filter(function (p) { return p.step <= stageNum; }).reduce(function (a, p) { return a + p.km; }, 0) +
      data.network.cells.filter(function (c) { return c.step <= stageNum; }).reduce(function (a, c) { return a + c.km; }, 0) +
      data.network.crossBraces.filter(function (b) { return b.step <= stageNum; }).reduce(function (a, b) { return a + b.km; }, 0);

    var avgNoTsb = Math.round(sumNoTsb / data.highways.length);
    var avgWithTsb = Math.round(sumWithTsb / data.highways.length);
    var activePilots = data.network.pilots.filter(function (p) { return p.step <= stageNum; }).length;
    var activeCells = data.network.cells.filter(function (c) { return c.step <= stageNum; }).length;
    var activeBraces = data.network.crossBraces.filter(function (b) { return b.step <= stageNum; }).length;

    return {
      version: VERSION,
      stage: stageNum,
      year: year,
      period: stageInfo.labelYear,
      stageTitle: stageInfo.title,
      settings: settings,
      teuPerLkw: TEU_PER_LKW,
      capacity_semantics: {
        theoretical_upper_bound_lkw_per_day: 5760,
        operational_sensitivity_lkw_per_day: 4032,
        operational_sensitivity_availability_factor: 0.70,
        note: '[Modellannahme] 5.760 LKW-Aeq./Tag je Doppelspur ist theoretische Obergrenze (180 Container/h·Richtung × 24 h × 2 / 1,5 TEU) ohne Wartung, Stationszeiten und Ein-/Ausfaedeln; entspricht P0-1-Kapazitaetsdeckel. Realistische Betriebssensitivitaet 70 % = 4.032 LKW-Aeq./Tag (Wartungsfenster, Nacht-/Wochenendtaeler, Weichenverluste).'
      },
      n1_semantics: {
        label: 'topologische Ring-Konnektivitaet (topologische N-1-Konnektivitaet, keine kapazitative N-1-Sicherheit)',
        capacity_reserve_note: 'Beispiel MW2 (DRS|PRG) Stufe 5: 5.760 von 12.508 LKW/Tag bedient, 6.748 gespillt; Kapazitaet 5.760 LKW-Aeq./Tag je Doppelspur, keine zusaetzliche Reserve.'
      },
      live_damping_semantics: {
        mode: 'heuristic_coverage',
        covered_motorways_de: 13,
        covered_corridors: '9/18',
        heuristic_api_mapped_corridors: 9,
        model_extrapolated_corridors: 9,
        heuristic_band_pct: [-10, 10],
        extrapolation_band_pct: [-15, 15],
        sensitivity_band_pct: [-15, 15],
        kpi_sensitivity_band_pct: [-15, 15],
        worst_case_damping_factor_rule: 'corridor_factor * 0.85 (Extrapolation) bzw. 0.90 (heuristisch), begrenzt auf [0.70, 1.00]',
        note: '9 Korridore mit heuristischer API-Zuordnung (13 DE-Autobahnen, nicht kalibriert, Band +/-10 %); 9 Korridore Modell-Extrapolation (Band +/-15 %). KPI/Worst-Case-Sensitivitaet bis +/-15 %; kein Korridor ohne coverage_source.'
      },
      nuts_pull_label: 'illustrative_heuristic',
      hypotheses_status: {
        H1: 'anecdotal_question_requires_falsification',
        H2: 'open_research_question_unvalidated_design_assumption',
        H3: 'design_assumption_circular',
        H4: 'design_assumption_circular'
      },
      live: {
        enabled: settings.useLiveSnapshot,
        generatedAt: liveSnapshot ? liveSnapshot.generated_at || null : null,
        status: liveSnapshot ? liveSnapshot.status || null : null,
        source: liveSnapshot ? liveSnapshot.source || null : null
      },
      kpis: {
        tsbKm: tsbKm,
        savedLkwPerDay: totalSaved,
        avgLoadNoTsb: avgNoTsb,
        avgLoadWithTsb: avgWithTsb,
        connectedTerminals: connectedTerminals,
        totalTerminals: totalTerminals,
        connectedCoreTerminals: connectedCoreTerminals,
        totalCoreTerminals: totalCoreTerminals,
        improvedMotorways: improved,
        worsenedMotorways: worsened,
        unchangedMotorways: unchanged,
        backpressureTerminals: backpressureCount,
        failedTerminals: failedTerminalCount,
        overloadedEdges: overloadedEdges,
        failedEdges: failedEdges,
        activePilots: activePilots,
        activeCells: activeCells,
        activeBraces: activeBraces,
        funnelLkwPerDay: Math.round(totalFunnel),
        reboundLkwPerDay: Math.round(totalRebound),
        backpressureLkwPerDay: Math.round(totalBackpressure),
        spilledLkwPerDay: Math.round(totalSpilled),
        totalNoTsbLkw: data.highways.reduce(function (a, h) { return a + motorwayResults[h.id].noTsbLkw; }, 0),
        totalWithTsbLkw: sumWithTsbLkw,
        totalWithTsbLoadSum: sumWithTsb
      },
      motorways: motorwayResults,
      terminals: terminalResults,
      edges: edgeResults,
      failures: {
        edges: Array.from(failedEdgeIds),
        terminals: Array.from(failedTerminals),
        edgeRefsRequested: (failures.edges || []).slice()
      }
    };
  }

  /* ------------------------------------------------------------------------
     Gravitations-/Pull-Modell für NUTS-2-Regionen
     ------------------------------------------------------------------------ */

  function smoothProximityWeight(d, radiusKm, halfWidthKm) {
    var radius = radiusKm == null ? PULL_RADIUS_KM : radiusKm;
    var half = halfWidthKm == null ? PULL_TRANSITION_HALF_WIDTH_KM : halfWidthKm;
    if (!isFinite(d)) return 0;
    if (d <= radius - half) return 1;
    if (d >= radius + half) return 0;
    var t = (d - (radius - half)) / (2 * half);
    return 0.5 * (1 + Math.cos(Math.PI * t));
  }

  function hasGdpPps(p) {
    if (!p || p.gdp_pps === null || p.gdp_pps === undefined || p.gdp_pps === '') return false;
    var n = Number(p.gdp_pps);
    return isFinite(n) && n > 0;
  }

  function computeProsperity(nutsGeoJSON, simResult, data) {
    var features = (nutsGeoJSON && nutsGeoJSON.features) || [];
    var hubs = data.terminals.filter(function (t) {
      var ts = simResult.terminals[t.id];
      return ts && ts.connected && !ts.failed;
    }).map(function (t) {
      return {
        id: t.id,
        name: t.name,
        shortName: t.shortName,
        coords: t.coords,
        weight: (t.isSuperHub ? 1.75 : 1.0) * (0.6 + 0.4 * (t.pressure / 5)),
        inflowTeu: simResult.terminals[t.id].inflowTeu
      };
    });
    // Regionale Wirtschaftskraft am Hub (nächstgelegene NUTS-2-Region MIT gdp_pps).
    // no_data-Regionen werden auch hier nicht still auf g = 100 gesetzt.
    hubs.forEach(function (hub) {
      var bestG = null;
      var bestD = Infinity;
      for (var i = 0; i < features.length; i++) {
        var p = features[i].properties || {};
        if (!p.centroid || !hasGdpPps(p)) continue;
        var d = haversineKm(hub.coords, p.centroid);
        if (d < bestD) { bestD = d; bestG = Number(p.gdp_pps); }
      }
      hub.localGdp = bestG != null ? bestG : 100;
      hub.localGdpSource = bestG != null ? 'nearest_nuts_gdp_pps' : 'neutral_fallback_no_data';
    });

    var maturity = hubs.length / Math.max(1, data.terminals.length);
    var regions = {};
    var counts = { pull: 0, neutral: 0, sog: 0, unclassified: 0 };
    var deltaSum = 0;
    var classifiedCount = 0;
    var dataCount = 0;
    var noDataCount = 0;

    features.forEach(function (feature) {
      var p = feature.properties || {};
      var id = p.nuts_id || p.NUTS_ID;
      if (!id) return;
      var hasGdp = hasGdpPps(p);
      var g = hasGdp ? Number(p.gdp_pps) : null;
      var centroid = p.centroid;
      var dists = [];
      var d1 = null;
      var d2 = Infinity;
      var nearest = null;
      var second = null;
      if (centroid && hubs.length) {
        dists = hubs.map(function (hub) {
          return { hub: hub, d: haversineKm(centroid, hub.coords) };
        }).sort(function (a, b) {
          return a.d - b.d || a.hub.id.localeCompare(b.hub.id);
        });
        d1 = dists[0].d;
        d2 = dists.length > 1 ? dists[1].d : Infinity;
        nearest = dists[0].hub;
        second = dists.length > 1 ? dists[1].hub : null;
      }

      if (!hasGdp) {
        noDataCount++;
        counts.unclassified++;
        regions[id] = {
          nuts_id: id,
          name: p.name || id,
          country: p.country || p.country_code || '',
          gdp_pps: null,
          year: p.gdp_year || null,
          data_status: 'no_data',
          classification: 'unclassified',
          delta: null,
          unit: 'PPS-Indexpunkte',
          effect_type: 'level_effect',
          note: 'Kein BIP/KKS-Wert (no_data): Region nicht klassifiziert und aus der Klassifikationsstatistik ausgeschlossen.',
          distanceKm: d1 != null ? round(d1, 0) : null,
          nearestHub: nearest ? nearest.id : null,
          nearestHubName: nearest ? nearest.name : null,
          secondDistanceKm: isFinite(d2) ? round(d2, 0) : null,
          secondHub: second ? second.id : null,
          secondHubName: second ? second.name : null,
          networkMass: 0,
          proximityWeight: d1 != null ? round(smoothProximityWeight(d1), 4) : null,
          within250km: d1 != null ? d1 <= PULL_RADIUS_KM : false,
          betweenHubs: false
        };
        return;
      }

      dataCount++;
      if (!centroid) {
        regions[id] = {
          nuts_id: id, delta: 0, classification: 'neutral', data_status: 'ok', gdp_pps: round(g, 1), year: p.gdp_year || null,
          unit: 'PPS-Indexpunkte', effect_type: 'level_effect',
          distanceKm: null, nearestHub: null, nearestHubName: null, secondDistanceKm: null, secondHub: null,
          secondHubName: null, networkMass: 0, note: 'Keine Geometrie'
        };
        counts.neutral++;
        classifiedCount++;
        return;
      }

      if (!dists.length) {
        regions[id] = {
          nuts_id: id,
          name: p.name || id,
          country: p.country || p.country_code || '',
          delta: 0,
          classification: 'neutral',
          data_status: 'ok',
          gdp_pps: round(g, 1),
          year: p.gdp_year || null,
          unit: 'PPS-Indexpunkte',
          effect_type: 'level_effect',
          distanceKm: null,
          nearestHub: null,
          nearestHubName: null,
          secondDistanceKm: null,
          secondHub: null,
          secondHubName: null,
          networkMass: 0,
          note: 'Noch kein TSB-Hub in dieser Ausbaustufe aktiv.'
        };
        counts.neutral++;
        classifiedCount++;
        return;
      }

      // Erreichbare Wirtschaftsmasse im verbundenen TSB-Netz (normiert)
      var massSum = 0;
      var weightSum = 0;
      dists.forEach(function (item) {
        var w = item.hub.weight;
        var eco = clamp(item.hub.localGdp / 100, 0.4, 1.8);
        massSum += w * eco * Math.exp(-item.d / 600);
        weightSum += w;
      });
      var networkMass = weightSum > 0 ? massSum / weightSum : 0;
      var massAmp = 0.45 + 0.55 * Math.min(1, networkMass * 1.9);
      var catchup = clamp((130 - g) / 50, 0.35, 1.6);
      var stageScale = 0.40 + 0.60 * maturity;

      // Stetige Uebergangsfunktion um 250 km (Cosinus-Rampe 200–300 km):
      // kein Sprung zwischen Innen- und Aussenast; Niveau-Effekt in PPS-Indexpunkten.
      var nearWeight = smoothProximityWeight(d1);
      var access = clamp(1 - 0.5 * (d1 / PULL_RADIUS_KM), 0.35, 1.0);
      var localBonus = d1 <= 75 ? 1.0 : 0.85;
      var positive = 22 * access * localBonus * catchup * massAmp * stageScale;
      var betweenPenalty = 0;
      if (d1 > 90 && d2 <= PULL_RADIUS_KM + PULL_TRANSITION_HALF_WIDTH_KM) {
        var secondInside = 1 - smoothProximityWeight(d2);
        betweenPenalty = 4.5 * maturity * Math.max(0, 1 - Math.min(1, (d2 - d1) / PULL_RADIUS_KM)) * secondInside;
      }
      var far = clamp((d1 - PULL_RADIUS_KM) / 500, 0, 1);
      var gFactor = 0.65 + 0.35 * Math.min(1.5, g / 110);
      var negative = 20 * far * maturity * gFactor * (0.55 + 0.45 * massAmp);
      var rawDelta = nearWeight * (positive - betweenPenalty) - (1 - nearWeight) * negative;
      var delta = round(clamp(rawDelta, -25, 25), 1);
      var classification;
      var note;
      if (delta >= 4) {
        classification = 'pull';
        note = 'Aufhol-Impuls: im 250-km-E-LKW-Radius eines aktiven TSB-Hubs; erreichbare Wirtschaftsmasse und Kaufkraftniveau verstärken den Pull-Effekt (PPS-Indexpunkte, Niveau-Effekt – keine Wachstumsrate).';
      } else if (delta <= -3) {
        classification = 'sog';
        if (d1 > 90 && d2 <= PULL_RADIUS_KM + PULL_TRANSITION_HALF_WIDTH_KM) {
          note = 'Transitregion zwischen zwei Hubs ohne eigenen Anschluss: der Pull-Effekt versickert teilweise (leichter Sog; PPS-Indexpunkte, Niveau-Effekt).';
        } else {
          note = 'Außerhalb des 250-km-Radius: abgehängte Randlage ohne eigenen TSB-Anschluss – relativer Wettbewerbsnachteil (Strohhalm-Effekt; PPS-Indexpunkte, Niveau-Effekt).';
        }
      } else {
        classification = 'neutral';
        if (d1 > 90 && d2 <= PULL_RADIUS_KM + PULL_TRANSITION_HALF_WIDTH_KM) {
          note = 'Zwischen zwei TSB-Hubs ohne eigenen nahen Anschluss: Impuls und Sog heben sich nahezu auf (PPS-Indexpunkte, Niveau-Effekt).';
        } else if (d1 > PULL_RADIUS_KM) {
          note = 'Außerhalb des 250-km-Radius, aber Netzwerk noch im Aufbau – bislang nur geringer Sog (PPS-Indexpunkte, Niveau-Effekt).';
        } else {
          note = 'Im Einzugsbereich eines TSB-Hubs, aber ohne dominanten Zusatzimpuls (PPS-Indexpunkte, Niveau-Effekt).';
        }
      }
      counts[classification]++;
      classifiedCount++;
      deltaSum += delta;

      regions[id] = {
        nuts_id: id,
        name: p.name || id,
        country: p.country || p.country_code || '',
        gdp_pps: round(g, 1),
        year: p.gdp_year || null,
        data_status: 'ok',
        delta: delta,
        classification: classification,
        unit: 'PPS-Indexpunkte',
        effect_type: 'level_effect',
        note: note,
        distanceKm: round(d1, 0),
        nearestHub: nearest.id,
        nearestHubName: nearest.name,
        secondDistanceKm: isFinite(d2) ? round(d2, 0) : null,
        secondHub: second ? second.id : null,
        secondHubName: second ? second.name : null,
        networkMass: round(networkMass, 3),
        massAmp: round(massAmp, 3),
        proximityWeight: round(nearWeight, 4),
        within250km: d1 <= PULL_RADIUS_KM,
        betweenHubs: d1 > 90 && d2 <= PULL_RADIUS_KM + PULL_TRANSITION_HALF_WIDTH_KM
      };
    });

    var ids = Object.keys(regions);
    return {
      regions: regions,
      summary: {
        activeHubs: hubs.length,
        maturity: round(maturity, 3),
        pullRegions: counts.pull,
        neutralRegions: counts.neutral,
        sogRegions: counts.sog,
        unclassifiedRegions: counts.unclassified,
        classifiedRegions: classifiedCount,
        dataRegions: dataCount,
        noDataRegions: noDataCount,
        totalRegions: ids.length,
        avgDelta: classifiedCount ? round(deltaSum / classifiedCount, 2) : 0,
        radiusKm: PULL_RADIUS_KM,
        transitionHalfWidthKm: PULL_TRANSITION_HALF_WIDTH_KM,
        deltaUnit: 'PPS-Indexpunkte',
        effectType: 'level_effect',
        note: 'Klassifikationsbasis nur Regionen mit BIP/KKS-Wert (n = ' + classifiedCount + ' von ' + ids.length + '); no_data-Regionen sind unclassified und aus der Statistik ausgeschlossen. Delta in PPS-Indexpunkten (Niveau-Effekt), keine Wachstumsrate.'
      }
    };
  }


  /* ------------------------------------------------------------------------
     Europa-Erweiterung: 100-Hub-Netz & Korridor-Solver
     Additive Schicht auf dem kanonischen 41-Terminal-Modell. Die Kernstufen
     0–9 und ihre Kennzahlen bleiben unverändert; die Erweiterung bewertet
     alle 41 Kern- und 39 Ausbau-Hubs sowie spielbare Korridor-Hypothesen
     deterministisch. Alle Parameter sind [Modellannahme].
     ------------------------------------------------------------------------ */

  function isExpansionHub(hub) {
    return !!(hub && (hub.tier === 'expansion' || hub.expansion === true));
  }

  function isForwarderHub(hub) {
    return !!(hub && (hub.tier === 'forwarder' || (hub.forwarder && hub.tier !== 'core' && hub.tier !== 'expansion')));
  }

  function isTop100Hub(hub) {
    return !!(hub && (hub.tier === 'top100' || hub.top100_rank !== undefined));
  }

  function isSupportHub(hub) {
    return !!(hub && (hub.tier === 'support' || hub.support_id !== undefined));
  }

  function isMegaHub(hub) {
    return !!(hub && (hub.tier === 'mega' || hub.mega_id !== undefined));
  }

  function isNewHub(hub) {
    return isExpansionHub(hub) || isForwarderHub(hub) || isTop100Hub(hub) || isSupportHub(hub) || isMegaHub(hub);
  }

  function mergeTerminals(coreTerminals, expansionTerminals) {
    var core = Array.isArray(coreTerminals) ? coreTerminals : [];
    var expansion = Array.isArray(expansionTerminals) ? expansionTerminals : [];
    var seen = {};
    var out = [];
    core.concat(expansion).forEach(function (h) {
      if (!h || typeof h.id !== 'string') return;
      if (seen[h.id]) throw new Error('mergeTerminals: doppelte Hub-ID ' + h.id);
      seen[h.id] = true;
      out.push(h);
    });
    return out;
  }

  function europeRules(world) {
    return (world && (world.model || world.solver_model || world.rules)) || {};
  }

  function europeHubMap(world) {
    var map = {};
    ((world && world.hubs) || []).forEach(function (h) { map[h.id] = h; });
    return map;
  }

  function europeRouteCoords(hubA, hubB, route) {
    if (Array.isArray(route.coords) && route.coords.length >= 2) return route.coords;
    var coords = [hubA.coords];
    (route.via || []).forEach(function (pt) { coords.push(pt); });
    coords.push(hubB.coords);
    return coords;
  }

  function europeRouteLengthKm(route, coords) {
    if (typeof route.km === 'number' && isFinite(route.km) && route.km > 0) return round(route.km, 1);
    return polylineLengthKm(coords);
  }

  function computeEuropeRouteEcon(route, hubA, hubB, lengthKm, rules, served, opts) {
    var isSea = route.mode === 'sea_link';
    var includeNodeCapex = !opts || opts.includeNodeCapex !== false;
    var newHubCount = (isNewHub(hubA) ? 1 : 0) + (isNewHub(hubB) ? 1 : 0);
    var capexPerKm = Number(rules.capex_mio_per_km) || 22.5;
    var nodeCost = Number(rules.node_cost_mio_eur) || 150;
    var riskPct = Number(rules.risk_buffer_pct);
    if (!isFinite(riskPct)) riskPct = 25;
    var opexPct = Number(rules.opex_pct_capex);
    if (!isFinite(opexPct)) opexPct = 2.2;
    var operatingDays = Number(rules.operating_days) || 350;
    var tripsYear = served * operatingDays;
    var baseCapex;
    var capex;
    var lineBaseCapex;
    var nodeBaseCapex = 0;
    var opex;
    var revenue;
    var annualBenefit;
    var energyCost = 0;
    if (isSea) {
      var seaCapex = route.capex_mio_eur !== undefined
        ? Number(route.capex_mio_eur)
        : (Number(rules.sea_link_capex_mio_eur) || 90);
      lineBaseCapex = seaCapex;
      nodeBaseCapex = includeNodeCapex ? newHubCount * nodeCost : 0;
      baseCapex = lineBaseCapex + nodeBaseCapex;
      capex = lineBaseCapex + nodeBaseCapex * (1 + riskPct / 100);
      var seaOpexPerKm = Number(rules.sea_link_opex_eur_per_truck_km);
      if (!isFinite(seaOpexPerKm)) seaOpexPerKm = 0.35;
      var seaExtPerKm = Number(rules.sea_link_external_eur_per_truck_km);
      if (!isFinite(seaExtPerKm)) seaExtPerKm = 0.05;
      opex = baseCapex * (opexPct / 100) + tripsYear * lengthKm * seaOpexPerKm / 1e6;
      revenue = tripsYear * lengthKm * (Number(rules.route_price_eur_per_truck_km) || 0.26) / 1e6;
      annualBenefit = tripsYear * lengthKm * seaExtPerKm / 1e6;
    } else {
      var terrain = Number(route.terrain_factor) || 1.0;
      lineBaseCapex = lengthKm * capexPerKm * terrain;
      nodeBaseCapex = includeNodeCapex ? newHubCount * nodeCost : 0;
      baseCapex = lineBaseCapex + nodeBaseCapex;
      capex = baseCapex * (1 + riskPct / 100);
      var traction = Number(rules.traction_kwh_per_km);
      if (!isFinite(traction)) traction = 3.3;
      var aux = Number(rules.auxiliary_pct);
      if (!isFinite(aux)) aux = 15;
      var elPrice = Number(rules.electricity_price_eur_per_kwh);
      if (!isFinite(elPrice)) elPrice = 0.14;
      energyCost = tripsYear * lengthKm * traction * (1 + aux / 100) * elPrice / 1e6;
      opex = baseCapex * (opexPct / 100) + energyCost;
      revenue = tripsYear * lengthKm * (Number(rules.route_price_eur_per_truck_km) || 0.26) / 1e6;
      var co2Factor = Number(rules.co2_factor_t_per_truck_km);
      if (!isFinite(co2Factor)) co2Factor = 0.00072;
      var co2Price = Number(rules.co2_price_eur_per_t);
      if (!isFinite(co2Price)) co2Price = 300;
      var extFactor = Number(rules.external_cost_eur_per_truck_km);
      if (!isFinite(extFactor)) extFactor = 0.12;
      annualBenefit = tripsYear * lengthKm * (co2Factor * co2Price + extFactor) / 1e6;
    }
    var horizon = Number(rules.horizon_years) || 60;
    var rate = Number(rules.discount_rate);
    if (!isFinite(rate)) rate = 0.018;
    var pvFactor = rate === 0 ? horizon : (1 - Math.pow(1 + rate, -horizon)) / rate;
    var pvBenefits = annualBenefit * pvFactor;
    var pvCosts = capex + opex * pvFactor;
    var nki = pvBenefits - pvCosts;
    var bcr = pvCosts > 0 ? pvBenefits / pvCosts : 0;
    var operatingResult = revenue - opex;
    return {
      capex_mio_eur: round(capex, 1),
      base_capex_mio_eur: round(baseCapex, 1),
      line_base_capex_mio_eur: round(lineBaseCapex, 1),
      node_base_capex_mio_eur: round(nodeBaseCapex, 1),
      line_capex_mio_eur: round(lineBaseCapex * (isSea ? 1 : (1 + riskPct / 100)), 1),
      node_capex_mio_eur: round(nodeBaseCapex * (1 + riskPct / 100), 1),
      annual_opex_mio_eur: round(opex, 2),
      energy_cost_mio_eur: round(energyCost, 2),
      annual_revenue_mio_eur: round(revenue, 2),
      annual_public_benefit_mio_eur: round(annualBenefit, 2),
      annual_operating_result_mio_eur: round(operatingResult, 2),
      pv_benefits_mio_eur: round(pvBenefits, 1),
      pv_costs_mio_eur: round(pvCosts, 1),
      nki_mio_eur: round(nki, 1),
      bcr: round(bcr, 4),
      pv_factor: round(pvFactor, 4),
      new_hubs_connected: newHubCount
    };
  }

  function evaluateEuropeRoute(world, route, rules, options) {
    var hubMap = world && world._hubMap ? world._hubMap : europeHubMap(world);
    var hubA = hubMap[route.from];
    var hubB = hubMap[route.to];
    if (!hubA || !hubB) throw new Error('Europe-Route ' + route.id + ': unbekannter Hub');
    var coords = europeRouteCoords(hubA, hubB, route);
    var lengthKm = europeRouteLengthKm(route, coords);
    var isSea = route.mode === 'sea_link';
    var capture = Number(route.capture_share);
    if (!isFinite(capture) || capture <= 0) capture = isSea ? 0.05 : 0.20;
    var demandA = Number(hubA.baseline_teu_day || 0) + Number(hubA.generator_teu_day || 0);
    var demandB = Number(hubB.baseline_teu_day || 0) + Number(hubB.generator_teu_day || 0);
    var potentialTrucks = Math.round((demandA + demandB) * capture / TEU_PER_LKW);
    var shiftPct = options && isFinite(Number(options.shiftPct)) ? Number(options.shiftPct) : Number(rules.default_shift_pct || 60);
    var requested = Math.round(potentialTrucks * (shiftPct / 100));
    var capacity = isSea
      ? (Number(route.capacity_trucks_per_day) || Number(rules.sea_link_capacity_trucks_per_day) || 1200)
      : (Number(route.capacity_trucks_per_day) || Number(rules.capacity_trucks_per_day) || 5760);
    var served = Math.min(requested, capacity);
    var spilled = Math.max(0, requested - served);
    var econ = computeEuropeRouteEcon(route, hubA, hubB, lengthKm, rules, served);
    var utilTarget = Number(rules.utilization_target_trucks_day) || 1800;
    var bcrRef = Number(rules.bcr_reference) || 0.30;
    var weights = rules.priority_weights || {};
    var wUtil = isFinite(Number(weights.capacity_utilization)) ? Number(weights.capacity_utilization) : 0.35;
    var wBcr = isFinite(Number(weights.public_bcr)) ? Number(weights.public_bcr) : 0.30;
    var wConn = isFinite(Number(weights.new_hub_connection)) ? Number(weights.new_hub_connection) : 0.20;
    var wRev = isFinite(Number(weights.revenue_coverage)) ? Number(weights.revenue_coverage) : 0.15;
    var utilComponent = clamp(served / utilTarget, 0, 1);
    var bcrComponent = clamp(econ.bcr / bcrRef, 0, 1);
    var connComponent = econ.new_hubs_connected / 2;
    var revComponent = clamp(econ.annual_revenue_mio_eur / Math.max(1e-9, econ.annual_opex_mio_eur), 0, 1);
    var score = round(
      wUtil * utilComponent + wBcr * bcrComponent + wConn * connComponent + wRev * revComponent,
      3
    );
    var thresholds = rules.thresholds || {};
    var priScore = Number(thresholds.prioritize_min_score);
    if (!isFinite(priScore)) priScore = 0.34;
    var priServed = Number(thresholds.prioritize_min_served_trucks_day);
    if (!isFinite(priServed)) priServed = 220;
    var condScore = Number(thresholds.conditional_min_score);
    if (!isFinite(condScore)) condScore = 0.18;
    var condServed = Number(thresholds.conditional_min_served_trucks_day);
    if (!isFinite(condServed)) condServed = 60;
    // Ehrlichkeitsgrenze: "priorisiert" setzt einen nicht-negativen volkswirtschaftlichen Saldo (NKI >= 0 / BCR >= 1) voraus.
    var economicViable = econ.nki_mio_eur >= 0 && econ.bcr >= 1;
    var economicStatus = economicViable ? 'positive_nki' : 'negative_nki';
    var economicWarning = economicViable ? null : 'negative_nki';
    var verdict = 'not_prioritized';
    if (economicViable && score >= priScore && served >= priServed) verdict = 'prioritize';
    else if (score >= condScore && served >= condServed) verdict = 'conditional';
    var hubInflow = round(served * TEU_PER_LKW * 0.5, 0);
    return {
      id: route.id,
      name: route.name,
      chapter: route.chapter,
      from: route.from,
      to: route.to,
      from_name: hubA.shortName || hubA.name,
      to_name: hubB.shortName || hubB.name,
      from_tier: isExpansionHub(hubA) ? 'expansion' : (isForwarderHub(hubA) ? 'forwarder' : (isTop100Hub(hubA) ? 'top100' : (isSupportHub(hubA) ? 'support' : (isMegaHub(hubA) ? 'mega' : 'core')))),
      to_tier: isExpansionHub(hubB) ? 'expansion' : (isForwarderHub(hubB) ? 'forwarder' : (isTop100Hub(hubB) ? 'top100' : (isSupportHub(hubB) ? 'support' : (isMegaHub(hubB) ? 'mega' : 'core')))),
      mode: route.mode || 'land',
      terrain_factor: Number(route.terrain_factor) || 1.0,
      coords: coords,
      length_km: round(lengthKm, 1),
      capture_share: capture,
      shift_pct: shiftPct,
      potential_trucks_day: potentialTrucks,
      requested_trucks_day: requested,
      capacity_trucks_day: capacity,
      served_trucks_day: served,
      spilled_trucks_day: spilled,
      hub_inflow_teu_day: hubInflow,
      priority_score: score,
      priority_components: {
        capacity_utilization: round(utilComponent, 3),
        public_bcr: round(bcrComponent, 3),
        new_hub_connection: round(connComponent, 3),
        revenue_coverage: round(revComponent, 3)
      },
      verdict: verdict,
      economic_viable: economicViable,
      economic_status: economicStatus,
      economic_warning: economicWarning,
      source_ids: route.source_ids || [],
      note: route.note || '',
      econ: econ
    };
  }

  function flattenEuropeRoute(routeResult) {
    var out = {};
    Object.keys(routeResult).forEach(function (k) {
      if (k === 'econ') out[k] = routeResult.econ;
      else if (k === 'priority_components') out[k] = routeResult.priority_components;
      else out[k] = routeResult[k];
    });
    // Keep commonly queried economic fields at top-level for UI/tests.
    if (routeResult.econ) {
      ['capex_mio_eur', 'base_capex_mio_eur', 'line_base_capex_mio_eur', 'node_base_capex_mio_eur',
        'line_capex_mio_eur', 'node_capex_mio_eur', 'annual_opex_mio_eur', 'annual_revenue_mio_eur',
        'annual_public_benefit_mio_eur', 'annual_operating_result_mio_eur', 'nki_mio_eur', 'bcr',
        'pv_benefits_mio_eur', 'pv_costs_mio_eur', 'new_hubs_connected'].forEach(function (k) {
        out[k] = routeResult.econ[k];
      });
    }
    return out;
  }

  function solveEuropeRoutes(world, options) {
    if (!world || !Array.isArray(world.hubs) || !Array.isArray(world.routes)) {
      throw new Error('solveEuropeRoutes: world mit hubs/routes erforderlich');
    }
    var rules = europeRules(world);
    var hubMap = europeHubMap(world);
    var worldWithMap = { hubs: world.hubs, _hubMap: hubMap };
    var results = world.routes.map(function (route) {
      return flattenEuropeRoute(evaluateEuropeRoute(worldWithMap, route, rules, options));
    });
    results.sort(function (a, b) {
      if (b.priority_score !== a.priority_score) return b.priority_score - a.priority_score;
      if (b.served_trucks_day !== a.served_trucks_day) return b.served_trucks_day - a.served_trucks_day;
      return a.id < b.id ? -1 : (a.id > b.id ? 1 : 0);
    });
    results.forEach(function (r, idx) { r.rank = idx + 1; });
    var counts = { prioritize: 0, conditional: 0, not_prioritized: 0 };
    results.forEach(function (r) { counts[r.verdict] = (counts[r.verdict] || 0) + 1; });
    var economicViableCount = results.filter(function (r) { return r.economic_viable === true; }).length;
    var suggested = results.filter(function (r) { return r.served_trucks_day > 0 && r.verdict !== 'not_prioritized'; })
      .slice(0, 8).map(function (r) { return r.id; });
    var suggestedRoutes = results.filter(function (r) { return suggested.indexOf(r.id) !== -1; });
    var suggestedAnyEconomicWarning = suggestedRoutes.some(function (r) { return r.economic_warning === 'negative_nki'; });
    return {
      schema_version: '1.0.0',
      hubs_total: world.hubs.length,
      core_hubs: world.hubs.filter(function (h) { return !isNewHub(h); }).length,
      expansion_hubs: world.hubs.filter(isExpansionHub).length,
      forwarder_hubs: world.hubs.filter(isForwarderHub).length,
      top100_hubs: world.hubs.filter(isTop100Hub).length,
      support_hubs: world.hubs.filter(isSupportHub).length,
      mega_hubs: world.hubs.filter(isMegaHub).length,
      routes_total: results.length,
      counts_by_verdict: counts,
      economic_viable_count: economicViableCount,
      suggested_route_ids: suggested,
      suggestion_warning: suggestedAnyEconomicWarning
        ? 'Auslastungs-/Anschlusspriorisierung, keine Wirtschaftlichkeitsempfehlung: vorgeschlagene Routen haben negativen Saldo (NKI < 0).'
        : null,
      verdict_definition: 'prioritize nur bei NKI >= 0 und BCR >= 1; conditional = Auslastungs-/Anschlussscore ohne Wirtschaftlichkeitsfreigabe; not_prioritized = unter Schwellenwert.',
      ranked_routes: results
    };
  }

  function evaluateEuropeNetwork(world, selectedRouteIds, options) {
    if (!world || !Array.isArray(world.hubs) || !Array.isArray(world.routes)) {
      throw new Error('evaluateEuropeNetwork: world mit hubs/routes erforderlich');
    }
    var rules = europeRules(world);
    var hubMap = europeHubMap(world);
    var throughputPct = options && isFinite(Number(options.terminalThroughputPct))
      ? Number(options.terminalThroughputPct) : 100;
    var throughputFactor = throughputPct / 100;
    var routeById = {};
    var individual = {};
    var worldWithMap = { hubs: world.hubs, _hubMap: hubMap };
    world.routes.forEach(function (route) {
      routeById[route.id] = route;
      individual[route.id] = evaluateEuropeRoute(worldWithMap, route, rules, options);
    });
    var rawSelected = Array.isArray(selectedRouteIds) ? selectedRouteIds : [];
    var selectedIds = [];
    rawSelected.forEach(function (id) {
      if (!routeById[id]) throw new Error('evaluateEuropeNetwork: unbekannte Route ' + id);
      if (selectedIds.indexOf(id) === -1) selectedIds.push(id);
    });
    // Demand allocation: each hub's demand pool is shared across its selected incident routes, so
    // the same hub throughput is not counted in full on every route. Then cap by route capacity.
    var hubDemandTrucks = {};
    var hubRawRequestSum = {};
    world.hubs.forEach(function (h) {
      hubDemandTrucks[h.id] = Math.max(0, (Number(h.baseline_teu_day || 0) + Number(h.generator_teu_day || 0)) / TEU_PER_LKW);
      hubRawRequestSum[h.id] = 0;
    });
    selectedIds.forEach(function (id) {
      var r = routeById[id];
      var raw = individual[id].requested_trucks_day;
      hubRawRequestSum[r.from] += raw;
      hubRawRequestSum[r.to] += raw;
    });
    var routeDemandAllocation = {};
    var effective = {};
    selectedIds.forEach(function (id) {
      var r = routeById[id];
      var raw = individual[id].requested_trucks_day;
      var scaleA = hubRawRequestSum[r.from] > 0 ? Math.min(1, hubDemandTrucks[r.from] / hubRawRequestSum[r.from]) : 1;
      var scaleB = hubRawRequestSum[r.to] > 0 ? Math.min(1, hubDemandTrucks[r.to] / hubRawRequestSum[r.to]) : 1;
      var allocatedRequested = Math.max(0, Math.round(raw * Math.min(scaleA, scaleB)));
      var served0 = Math.min(allocatedRequested, individual[id].capacity_trucks_day);
      routeDemandAllocation[id] = {
        standalone_requested_trucks_day: raw,
        allocated_requested_trucks_day: allocatedRequested,
        demand_scale: round(Math.min(scaleA, scaleB), 4)
      };
      effective[id] = served0;
    });
    function computeHubInflow() {
      var inflow = {};
      world.hubs.forEach(function (h) { inflow[h.id] = 0; });
      selectedIds.forEach(function (id) {
        var r = routeById[id];
        var teu = effective[id] * TEU_PER_LKW * 0.5;
        inflow[r.from] = (inflow[r.from] || 0) + teu;
        inflow[r.to] = (inflow[r.to] || 0) + teu;
      });
      return inflow;
    }
    var hubInflow = computeHubInflow();
    for (var iter = 0; iter < 10; iter++) {
      var scales = {};
      var changed = false;
      world.hubs.forEach(function (h) {
        var cap = Number(h.max_teu_day || 0) * throughputFactor;
        var base = Number(h.baseline_teu_day || 0) + Number(h.generator_teu_day || 0);
        var headroom = Math.max(0, cap - base);
        var inflow = hubInflow[h.id] || 0;
        if (inflow > headroom + 1e-9 && inflow > 0) {
          scales[h.id] = headroom / inflow;
          changed = true;
        } else {
          scales[h.id] = 1;
        }
      });
      if (!changed) break;
      selectedIds.forEach(function (id) {
        var r = routeById[id];
        var sc = Math.min(scales[r.from] !== undefined ? scales[r.from] : 1, scales[r.to] !== undefined ? scales[r.to] : 1);
        effective[id] = effective[id] * sc;
      });
      hubInflow = computeHubInflow();
    }
    // Compute per-route network econ with effective served volumes.
    var routeResults = {};
    var routeIncidences = {};
    var hubIncidentSelected = {};
    world.hubs.forEach(function (h) { hubIncidentSelected[h.id] = []; });
    var totalCapex = 0;
    var totalOpex = 0;
    var totalRevenue = 0;
    var totalBenefit = 0;
    var totalPvBenefits = 0;
    var totalPvCosts = 0;
    var totalRequested = 0;
    var totalServed = 0;
    var totalSpilled = 0;
    var uniqueNodeHubIds = new Set();
    selectedIds.forEach(function (id) {
      var r = routeById[id];
      var base = individual[id];
      var allocation = routeDemandAllocation[id];
      var hubA = hubMap[r.from];
      var hubB = hubMap[r.to];
      var served = Math.max(0, Math.min(allocation.allocated_requested_trucks_day, base.capacity_trucks_day, Math.round(effective[id] || 0)));
      var spilled = Math.max(0, allocation.allocated_requested_trucks_day - served);
      var econ = computeEuropeRouteEcon(r, hubA, hubB, base.length_km, rules, served, { includeNodeCapex: false });
      if (isNewHub(hubA)) uniqueNodeHubIds.add(hubA.id);
      if (isNewHub(hubB)) uniqueNodeHubIds.add(hubB.id);
      var rec = {
        id: r.id,
        selected: true,
        standalone_requested_trucks_day: allocation.standalone_requested_trucks_day,
        demand_scale: allocation.demand_scale,
        requested_trucks_day: allocation.allocated_requested_trucks_day,
        network_served_trucks_day: served,
        network_spilled_trucks_day: spilled,
        hub_inflow_teu_day: round(served * TEU_PER_LKW * 0.5, 0),
        capacity_trucks_day: base.capacity_trucks_day,
        length_km: base.length_km,
        verdict: base.verdict,
        economic_viable: base.economic_viable,
        economic_warning: base.economic_warning,
        priority_score: base.priority_score,
        econ: econ
      };
      routeResults[r.id] = rec;
      hubIncidentSelected[r.from].push(r.id);
      hubIncidentSelected[r.to].push(r.id);
      totalCapex += econ.capex_mio_eur;
      totalOpex += econ.annual_opex_mio_eur;
      totalRevenue += econ.annual_revenue_mio_eur;
      totalBenefit += econ.annual_public_benefit_mio_eur;
      totalPvBenefits += econ.pv_benefits_mio_eur;
      totalRequested += allocation.allocated_requested_trucks_day;
      totalServed += served;
      totalSpilled += spilled;
      void routeIncidences;
    });
    // Node capex/opex once per unique new hub (land/guideway routes), not per route.
    var rulesForNode = rules;
    var nodeCost = Number(rulesForNode.node_cost_mio_eur) || 150;
    var riskPct = Number(rulesForNode.risk_buffer_pct);
    if (!isFinite(riskPct)) riskPct = 25;
    var opexPct = Number(rulesForNode.opex_pct_capex);
    if (!isFinite(opexPct)) opexPct = 2.2;
    var pvFactor = Number(rulesForNode.horizon_years) === 0 ? 0 : (Number(rulesForNode.horizon_years) || 60);
    var rate = Number(rulesForNode.discount_rate);
    if (!isFinite(rate)) rate = 0.018;
    pvFactor = rate === 0 ? pvFactor : (1 - Math.pow(1 + rate, -pvFactor)) / rate;
    var uniqueNodeBaseCapex = uniqueNodeHubIds.size * nodeCost;
    var uniqueNodeCapex = uniqueNodeBaseCapex * (1 + riskPct / 100);
    var uniqueNodeOpex = uniqueNodeBaseCapex * (opexPct / 100);
    totalCapex += uniqueNodeCapex;
    totalOpex += uniqueNodeOpex;
    totalPvCosts = totalCapex + totalOpex * pvFactor;
    var networkNki = totalPvBenefits - totalPvCosts;
    var networkBcr = totalPvCosts > 0 ? totalPvBenefits / totalPvCosts : 0;
    // Attach unselected route summaries (individual values) for UI completeness.
    world.routes.forEach(function (route) {
      if (routeResults[route.id]) return;
      var b = individual[route.id];
      routeResults[route.id] = {
        id: route.id,
        selected: false,
        standalone_requested_trucks_day: b.requested_trucks_day,
        demand_scale: 0,
        requested_trucks_day: 0,
        network_served_trucks_day: 0,
        network_spilled_trucks_day: 0,
        hub_inflow_teu_day: b.hub_inflow_teu_day,
        capacity_trucks_day: b.capacity_trucks_day,
        length_km: b.length_km,
        verdict: b.verdict,
        priority_score: b.priority_score,
        econ: b.econ
      };
    });
    var hubsOut = {};
    var connectedHubs = 0;
    var connectedExpansion = 0;
    var connectedForwarder = 0;
    var connectedTop100 = 0;
    var connectedSupport = 0;
    var connectedMega = 0;
    var connectedCore = 0;
    var connectedNew = 0;
    var backpressureHubIds = [];
    var unconnectedCoreIds = [];
    var unconnectedExpansionIds = [];
    var unconnectedForwarderIds = [];
    var unconnectedTop100Ids = [];
    var unconnectedSupportIds = [];
    var unconnectedMegaIds = [];
    var redundantExpansionIds = [];
    var redundantForwarderIds = [];
    var redundantTop100Ids = [];
    var redundantSupportIds = [];
    var redundantMegaIds = [];
    var singlePointExpansionIds = [];
    var singlePointForwarderIds = [];
    var singlePointTop100Ids = [];
    var singlePointSupportIds = [];
    var singlePointMegaIds = [];
    world.hubs.forEach(function (h) {
      var expansion = isExpansionHub(h);
      var forwarder = isForwarderHub(h);
      var top100 = isTop100Hub(h);
      var support = isSupportHub(h);
      var mega = isMegaHub(h);
      var newHub = isNewHub(h);
      var incident = hubIncidentSelected[h.id] || [];
      var connected = incident.length > 0;
      var cap = Number(h.max_teu_day || 0) * throughputFactor;
      var baselineTeu = Number(h.baseline_teu_day || 0);
      var generatorTeu = Number(h.generator_teu_day || 0);
      var base = baselineTeu + generatorTeu;
      var inflow = hubInflow[h.id] || 0;
      var total = base + inflow;
      var util = cap > 0 ? (total / cap) * 100 : 0;
      var backpressure = connected && total > cap + 1e-6;
      if (connected) connectedHubs += 1;
      if (newHub && connected) connectedNew += 1;
      if (expansion && connected) connectedExpansion += 1;
      if (forwarder && connected) connectedForwarder += 1;
      if (top100 && connected) connectedTop100 += 1;
      if (support && connected) connectedSupport += 1;
      if (mega && connected) connectedMega += 1;
      if (!newHub && connected) connectedCore += 1;
      if (!newHub && !connected) unconnectedCoreIds.push(h.id);
      if (expansion && !connected) unconnectedExpansionIds.push(h.id);
      if (forwarder && !connected) unconnectedForwarderIds.push(h.id);
      if (top100 && !connected) unconnectedTop100Ids.push(h.id);
      if (support && !connected) unconnectedSupportIds.push(h.id);
      if (mega && !connected) unconnectedMegaIds.push(h.id);
      if (expansion && connected && incident.length >= 2) redundantExpansionIds.push(h.id);
      if (forwarder && connected && incident.length >= 2) redundantForwarderIds.push(h.id);
      if (top100 && connected && incident.length >= 2) redundantTop100Ids.push(h.id);
      if (support && connected && incident.length >= 2) redundantSupportIds.push(h.id);
      if (mega && connected && incident.length >= 2) redundantMegaIds.push(h.id);
      if (expansion && connected && incident.length === 1) singlePointExpansionIds.push(h.id);
      if (forwarder && connected && incident.length === 1) singlePointForwarderIds.push(h.id);
      if (top100 && connected && incident.length === 1) singlePointTop100Ids.push(h.id);
      if (support && connected && incident.length === 1) singlePointSupportIds.push(h.id);
      if (mega && connected && incident.length === 1) singlePointMegaIds.push(h.id);
      if (backpressure) backpressureHubIds.push(h.id);
      hubsOut[h.id] = {
        id: h.id,
        name: h.name,
        shortName: h.shortName,
        country: h.country,
        tier: expansion ? 'expansion' : (forwarder ? 'forwarder' : (top100 ? 'top100' : (support ? 'support' : (mega ? 'mega' : 'core')))),
        forwarder: h.forwarder || null,
        top100_rank: h.top100_rank || null,
        top100_cluster: h.top100_cluster || null,
        top100_ranks: h.top100_ranks || null,
        support_id: h.support_id || null,
        mega_id: h.mega_id || null,
        hub_type: h.hub_type || null,
        mega_cluster_ids: h.mega_cluster_ids || null,
        rationale: h.rationale || null,
        chapter: h.chapter || null,
        connected: connected,
        degree: incident.length,
        baseline_teu_day: round(baselineTeu, 0),
        generator_trucks_day: round(Number(h.generator_trucks_day || 0), 0),
        generator_teu_day: round(generatorTeu, 0),
        base_demand_teu_day: round(base, 0),
        inflow_teu_day: round(inflow, 0),
        total_teu_day: round(total, 0),
        capacity_teu_day: round(cap, 0),
        utilization_pct: round(util, 1),
        headroom_teu_day: round(Math.max(0, cap - base), 0),
        backpressure: backpressure,
        excess_teu_day: backpressure ? round(total - cap, 0) : 0
      };
    });
    // Regionale Anschlüsse: Großlager/Industrien gelten als angeschlossen, wenn einer ihrer zwei Träger-Hubs am Netz hängt.
    var generatorList = (world.large_generators && Array.isArray(world.large_generators.generators))
      ? world.large_generators.generators : [];
    var genTotal = generatorList.length;
    var genConnected = 0;
    var genTrucksTotal = 0;
    var genTrucksConnected = 0;
    var genByCategory = {};
    generatorList.forEach(function (g) {
      var trucks = Math.max(0, Math.round(Number(g.trucks_per_day) || 0));
      genTrucksTotal += trucks;
      var cat = g.category || 'other';
      if (!genByCategory[cat]) genByCategory[cat] = { total: 0, connected: 0, trucks_total: 0, trucks_connected: 0 };
      genByCategory[cat].total += 1;
      genByCategory[cat].trucks_total += trucks;
      var linked = Array.isArray(g.linked_hub_ids) ? g.linked_hub_ids : (g.primary_hub_id ? [g.primary_hub_id] : []);
      var anyConnected = linked.some(function (id) { return hubsOut[id] && hubsOut[id].connected; });
      if (anyConnected) {
        genConnected += 1;
        genTrucksConnected += trucks;
        genByCategory[cat].connected += 1;
        genByCategory[cat].trucks_connected += trucks;
      }
    });
    var regionalFeeders = {
      generators_total: genTotal,
      generators_connected: genConnected,
      trucks_total_day: genTrucksTotal,
      trucks_connected_day: genTrucksConnected,
      feeder_share_pct: genTrucksTotal > 0 ? round((genTrucksConnected / genTrucksTotal) * 100, 1) : 0,
      by_category: genByCategory,
      note: 'Regionale Zu-/Abbringer: 60 % Primär-Hub, 40 % Sekundär-Hub; angeschlossen, sobald einer der Träger-Hubs am Netz hängt.'
    };
    // Lkw-Zwangs-Korridore: Entlastungswirkung der gewählten Korridor-Hypothesen.
    var forcedInput = (world.truck_forced_corridors && Array.isArray(world.truck_forced_corridors.corridors))
      ? world.truck_forced_corridors.corridors : [];
    var forcedOut = forcedInput.map(function (c) {
      var cRoutes = Array.isArray(c.route_ids) ? c.route_ids : [];
      var selectedCorridorRoutes = cRoutes.filter(function (id) { return selectedIds.indexOf(id) !== -1; });
      var servedSum = 0;
      selectedCorridorRoutes.forEach(function (id) {
        if (routeResults[id]) servedSum += Number(routeResults[id].network_served_trucks_day || 0);
      });
      var flow = Math.max(0, Number(c.truck_flow_day) || 0);
      var maxShare = Math.max(0, Number(c.max_relief_share_pct) || 0);
      var reliefPotential = Math.round(flow * maxShare / 100);
      var relieved = Math.min(reliefPotential, servedSum);
      var residual = Math.max(0, flow - relieved);
      var readiness = reliefPotential > 0 ? round((relieved / reliefPotential) * 100, 1) : 0;
      var corridorHubIds = Array.isArray(c.hub_ids) ? c.hub_ids : [];
      var connectedCorridorHubs = corridorHubIds.filter(function (id) { return hubsOut[id] && hubsOut[id].connected; }).length;
      return {
        id: c.id,
        order: c.order,
        name: c.name,
        relation: c.relation,
        countries: c.countries,
        color: c.color,
        truck_flow_day: flow,
        annual_trucks: c.annual_trucks || null,
        pressure_index: c.pressure_index,
        truck_forced_share_pct: c.truck_forced_share_pct,
        max_relief_share_pct: maxShare,
        rail_waterway_problem: c.rail_waterway_problem,
        main_problem: c.main_problem,
        alternatives: c.alternatives || [],
        route_ids: cRoutes.slice(),
        selected_route_ids: selectedCorridorRoutes,
        hub_ids: corridorHubIds.slice(),
        corridor_hubs_total: corridorHubIds.length,
        corridor_hubs_connected: connectedCorridorHubs,
        relief_potential_trucks_day: reliefPotential,
        relieved_trucks_day: relieved,
        residual_trucks_day: residual,
        readiness_pct: readiness,
        pressure_after_index: flow > 0 ? round((Number(c.pressure_index) || 0) * (1 - relieved / flow), 1) : 0
      };
    });
    var forcedFlowTotal = forcedOut.reduce(function (s, c) { return s + c.truck_flow_day; }, 0);
    var forcedRelievedTotal = forcedOut.reduce(function (s, c) { return s + c.relieved_trucks_day; }, 0);
    var criticalRoutes = [];
    selectedIds.forEach(function (id) {
      var r = routeById[id];
      var a = hubsOut[r.from];
      var b = hubsOut[r.to];
      var critical = (a.tier !== 'core' && a.degree === 1) || (b.tier !== 'core' && b.degree === 1);
      if (critical) criticalRoutes.push(id);
    });
    var expansionConnected = connectedExpansion;
    var forwarderConnected = connectedForwarder;
    var top100Connected = connectedTop100;
    var redundantNewCount = redundantExpansionIds.length + redundantForwarderIds.length + redundantTop100Ids.length + redundantSupportIds.length + redundantMegaIds.length;
    var singlePointNewCount = singlePointExpansionIds.length + singlePointForwarderIds.length + singlePointTop100Ids.length + singlePointSupportIds.length + singlePointMegaIds.length;
    return {
      schema_version: '1.0.0',
      selected_route_ids: selectedIds,
      hubs_total: world.hubs.length,
      core_hubs: world.hubs.filter(function (h) { return !isNewHub(h); }).length,
      expansion_hubs: world.hubs.filter(isExpansionHub).length,
      forwarder_hubs: world.hubs.filter(isForwarderHub).length,
      top100_hubs: world.hubs.filter(isTop100Hub).length,
      support_hubs: world.hubs.filter(isSupportHub).length,
      mega_hubs: world.hubs.filter(isMegaHub).length,
      connected_hubs: connectedHubs,
      base_core_hubs: world.hubs.filter(function (h) { return !isNewHub(h); }).length,
      connected_core_hubs: connectedCore,
      connected_expansion_hubs: connectedExpansion,
      connected_forwarder_hubs: connectedForwarder,
      connected_top100_hubs: connectedTop100,
      connected_support_hubs: connectedSupport,
      connected_mega_hubs: connectedMega,
      connected_new_hubs: connectedNew,
      unconnected_core_hub_ids: unconnectedCoreIds,
      unconnected_expansion_hub_ids: unconnectedExpansionIds,
      unconnected_forwarder_hub_ids: unconnectedForwarderIds,
      unconnected_top100_hub_ids: unconnectedTop100Ids,
      unconnected_support_hub_ids: unconnectedSupportIds,
      unconnected_mega_hub_ids: unconnectedMegaIds,
      redundant_expansion_hub_ids: redundantExpansionIds,
      redundant_forwarder_hub_ids: redundantForwarderIds,
      redundant_top100_hub_ids: redundantTop100Ids,
      redundant_support_hub_ids: redundantSupportIds,
      redundant_mega_hub_ids: redundantMegaIds,
      single_point_expansion_hub_ids: singlePointExpansionIds,
      single_point_forwarder_hub_ids: singlePointForwarderIds,
      single_point_top100_hub_ids: singlePointTop100Ids,
      single_point_support_hub_ids: singlePointSupportIds,
      single_point_mega_hub_ids: singlePointMegaIds,
      critical_route_ids: criticalRoutes,
      backpressure_hub_ids: backpressureHubIds,
      regional_feeders: regionalFeeders,
      truck_forced_corridors: forcedOut,
      kpis: {
        selected_routes: selectedIds.length,
        network_requested_trucks_day: totalRequested,
        network_served_trucks_day: totalServed,
        network_spilled_trucks_day: totalSpilled,
        total_capex_mio_eur: round(totalCapex, 1),
        unique_node_capex_mio_eur: round(uniqueNodeCapex, 1),
        unique_node_count: uniqueNodeHubIds.size,
        total_annual_opex_mio_eur: round(totalOpex, 1),
        total_annual_revenue_mio_eur: round(totalRevenue, 1),
        total_annual_public_benefit_mio_eur: round(totalBenefit, 1),
        total_annual_operating_result_mio_eur: round(totalRevenue - totalOpex, 1),
        pv_benefits_mio_eur: round(totalPvBenefits, 1),
        pv_costs_mio_eur: round(totalPvCosts, 1),
        nki_mio_eur: round(networkNki, 1),
        bcr: round(networkBcr, 4),
        connected_hubs: connectedHubs,
        connected_expansion_hubs: connectedExpansion,
        connected_forwarder_hubs: connectedForwarder,
        connected_top100_hubs: connectedTop100,
        connected_support_hubs: connectedSupport,
        connected_mega_hubs: connectedMega,
        connected_new_hubs: connectedNew,
        n1_redundant_expansion_hubs: redundantExpansionIds.length,
        n1_redundant_forwarder_hubs: redundantForwarderIds.length,
        n1_redundant_top100_hubs: redundantTop100Ids.length,
        n1_redundant_support_hubs: redundantSupportIds.length,
        n1_redundant_mega_hubs: redundantMegaIds.length,
        n1_single_point_expansion_hubs: singlePointExpansionIds.length,
        n1_single_point_forwarder_hubs: singlePointForwarderIds.length,
        n1_single_point_top100_hubs: singlePointTop100Ids.length,
        n1_single_point_support_hubs: singlePointSupportIds.length,
        n1_single_point_mega_hubs: singlePointMegaIds.length,
        n1_redundant_new_hubs: redundantNewCount,
        n1_single_point_new_hubs: singlePointNewCount,
        n1_redundancy_share_pct: connectedNew > 0 ? round((redundantNewCount / connectedNew) * 100, 1) : 0,
        critical_routes_count: criticalRoutes.length,
        backpressure_hubs_count: backpressureHubIds.length,
        truck_forced_corridors_total: forcedOut.length,
        truck_forced_truck_flow_day: forcedFlowTotal,
        truck_forced_relieved_trucks_day: forcedRelievedTotal,
        truck_forced_relief_share_pct: forcedFlowTotal > 0 ? round((forcedRelievedTotal / forcedFlowTotal) * 100, 1) : 0,
        connected_generators: genConnected,
        generators_total: genTotal,
        generator_trucks_total_day: genTrucksTotal,
        generator_trucks_connected_day: genTrucksConnected,
        regional_feeder_share_pct: regionalFeeders.feeder_share_pct,
        hub_utilization_avg_pct: round(
          Object.keys(hubsOut).reduce(function (sum, id) { return sum + hubsOut[id].utilization_pct; }, 0) / Math.max(1, Object.keys(hubsOut).length),
          1
        )
      },
      routes: routeResults,
      route_details: selectedIds.map(function (id) { return flattenEuropeRoute(individual[id]); }),
      hubs: hubsOut
    };
  }

  return {
    VERSION: VERSION,
    TEU_PER_LKW: TEU_PER_LKW,
    PULL_RADIUS_KM: PULL_RADIUS_KM,
    PULL_TRANSITION_HALF_WIDTH_KM: PULL_TRANSITION_HALF_WIDTH_KM,
    DEFAULT_SETTINGS: DEFAULT_SETTINGS,
    haversineKm: haversineKm,
    edgeCapacityLkw: edgeCapacityLkw,
    smoothProximityWeight: smoothProximityWeight,
    buildCatalog: buildCatalog,
    run: run,
    mergeTerminals: mergeTerminals,
    evaluateEuropeRoute: evaluateEuropeRoute,
    solveEuropeRoutes: solveEuropeRoutes,
    evaluateEuropeNetwork: evaluateEuropeNetwork,
    computeProsperity: computeProsperity,
    loadColor: loadColor,
    loadLabel: loadLabel
  };
});

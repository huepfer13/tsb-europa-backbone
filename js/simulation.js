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
        note: '[Modellannahme] 5.760 LKW-Aeq./Tag je Doppelspur ist theoretische Obergrenze (180 Container/h·Richtung × 24 h × 2 / 1,5 TEU) ohne Wartung, Stationszeiten und Ein-/Ausfaedeln; entspricht P0-1-Kapazitaetsdeckel.'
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
    computeProsperity: computeProsperity,
    loadColor: loadColor,
    loadLabel: loadLabel
  };
});

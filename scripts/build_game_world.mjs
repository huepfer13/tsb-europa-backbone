#!/usr/bin/env node
// Deterministic generator for data/game_world.json (Europa-Backbone mit Kern-, Erweiterungs-, Speditions-, Top-100-, Stützpunkt- und Industrie-/Großlagerschicht).
// Merges the canonical 41 core terminals with the 39 expansion hubs and the
// playable corridor hypotheses, then runs the deterministic route solver from
// js/simulation.js. Usage: node scripts/build_game_world.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const SIM = require(path.join(ROOT, 'js/simulation.js'));

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const round = (v, d) => {
  if (!Number.isFinite(v)) throw new Error(`Nicht-endlicher Wert: ${v}`);
  const r = Number(v.toFixed(d));
  return Object.is(r, -0) ? 0 : r;
};
const canon = (obj) => {
  if (Array.isArray(obj)) return obj.map(canon);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).sort()) out[k] = canon(obj[k]);
    return out;
  }
  return obj;
};

function routeCoords(hubA, hubB, route) {
  return [hubA.coords].concat(route.via || [], [hubB.coords]);
}

function polylineKm(coords) {
  let sum = 0;
  for (let i = 0; i < coords.length - 1; i += 1) sum += SIM.haversineKm(coords[i], coords[i + 1]);
  return round(sum, 1);
}

function requireRecordSources(records, label) {
  if (!Array.isArray(records)) throw new Error(`${label}: Liste fehlt`);
  records.forEach((rec, idx) => {
    if (!rec || !Array.isArray(rec.source_ids) || rec.source_ids.length === 0) {
      throw new Error(`${label}[${idx}] ${rec && rec.id ? rec.id : ''}: source_ids fehlt (jeder kuratierte Datensatz braucht Quellenbindung)`);
    }
    if (rec.curated_model_assumption !== true) {
      throw new Error(`${label}[${idx}] ${rec.id || ''}: curated_model_assumption=true fehlt`);
    }
  });
}

export function buildGameWorld() {
  const core = readJson('data/terminals.json');
  const expansion = readJson('data/terminals_expansion.json');
  const forwarderHubs = readJson('data/forwarder_hubs.json');
  const top100 = readJson('data/logistics_top100.json');
  const supportData = readJson('data/support_points.json');
  const campusData = readJson('data/forwarder_campuses.json');
  const generatorsData = readJson('data/large_generators.json');
  const megaData = readJson('data/mega_clusters.json');
  const forcedData = readJson('data/truck_forced_corridors.json');
  const routeData = readJson('data/europe_routes.json');
  const network = readJson('data/tsb_network.json');
  const highways = readJson('data/highways.json');

  if (!Array.isArray(core) || core.length !== 41) throw new Error('Kernbestand muss 41 Terminals enthalten');
  if (!Array.isArray(expansion) || expansion.length !== 39) throw new Error('Erweiterung muss 39 Hubs enthalten');
  requireRecordSources(expansion, 'terminals_expansion');
  requireRecordSources(forwarderHubs, 'forwarder_hubs');
  requireRecordSources(top100.sites, 'logistics_top100.sites');
  requireRecordSources(supportData.support_points, 'support_points');
  requireRecordSources(campusData.campuses, 'forwarder_campuses');
  requireRecordSources(megaData.hubs, 'mega_clusters.hubs');
  requireRecordSources(generatorsData.generators, 'large_generators');
  requireRecordSources(forcedData.corridors, 'truck_forced_corridors.corridors');
  requireRecordSources(forcedData.routes, 'truck_forced_corridors.routes');
  requireRecordSources(megaData.strategic_networks || [], 'mega_clusters.strategic_networks');
  if (!Array.isArray(forwarderHubs) || forwarderHubs.length !== 20) throw new Error('Speditionsschicht muss 20 Hubs enthalten');
  if (!forcedData || !Array.isArray(forcedData.corridors) || forcedData.corridors.length !== 6) throw new Error('Lkw-Zwangs-Korridor-Layer muss 6 Korridore enthalten');
  if (!Array.isArray(forcedData.routes) || forcedData.routes.length !== 11) throw new Error('Lkw-Zwangs-Korridor-Layer muss 11 Korridorrouten enthalten');
  if (!forcedData.chapter || !forcedData.chapter.id) throw new Error('Lkw-Zwangs-Korridor-Layer braucht ein Kapitel');
  if (!top100 || !Array.isArray(top100.sites) || top100.sites.length !== 100) throw new Error('Top-100-Liste muss 100 Standorte enthalten');
  if (!Array.isArray(top100.clusters) || top100.clusters.length !== 5) throw new Error('Top-100-Liste muss 5 strategische Cluster enthalten');
  const baseMerged = SIM.mergeTerminals(SIM.mergeTerminals(core, expansion), forwarderHubs);
  if (baseMerged.length !== 100) throw new Error(`Erwartet 100 Basis-Hubs, erhalten ${baseMerged.length}`);

  const hubs = baseMerged.map((h) => {
    const isExpansion = expansion.some((e) => e.id === h.id);
    const isForwarder = forwarderHubs.some((e) => e.id === h.id);
    const copy = JSON.parse(JSON.stringify(h));
    copy.tier = isExpansion ? 'expansion' : (isForwarder ? 'forwarder' : 'core');
    if (!isExpansion && !isForwarder) {
      if (!copy.source_ids) copy.source_ids = ['src_15'];
    }
    return copy;
  });
  const baseHubById = new Map(hubs.map((h) => [h.id, h]));
  const forbiddenCountries = new Set(['RU', 'BY']);
  const clusterById = new Map(top100.clusters.map((c) => [c.id, c]));
  const top100Base = {
    cluster_land_de: { base: 900, max: 7000, pressure: 4, capture: 0.18 },
    cluster_land_intl: { base: 850, max: 6500, pressure: 4, capture: 0.18 },
    cluster_multimodal: { base: 1400, max: 9500, pressure: 5, capture: 0.20 },
    cluster_seaport: { base: 5000, max: 26000, pressure: 5, capture: 0.22 },
    cluster_aircargo: { base: 1600, max: 10000, pressure: 5, capture: 0.12 }
  };
  const top100Sites = [];
  const newTop100Hubs = [];
  const rankSet = new Set();
  for (const site of top100.sites) {
    if (!Number.isInteger(site.rank) || site.rank < 1 || site.rank > 100 || rankSet.has(site.rank)) {
      throw new Error(`Top-100: ungültiger/doppelter Rang ${site.rank}`);
    }
    rankSet.add(site.rank);
    if (!clusterById.has(site.cluster)) throw new Error(`Top-100 ${site.rank}: unbekannter Cluster ${site.cluster}`);
    if (forbiddenCountries.has(site.country)) throw new Error(`Top-100 ${site.rank}: ausgeschlossenes Land ${site.country}`);
    let hubId = site.linked_hub_id || null;
    if (hubId) {
      if (!baseHubById.has(hubId)) throw new Error(`Top-100 ${site.rank}: linked_hub_id ${hubId} unbekannt`);
    } else {
      hubId = `TOP${String(site.rank).padStart(3, '0')}`;
      const cfg = top100Base[site.cluster];
      const scale = 1.25 - (site.rank - 1) / 400;
      const baseline = Math.round(cfg.base * scale);
      const maxTeu = Math.round(cfg.max * scale);
      const newHub = {
        id: hubId,
        name: site.name,
        shortName: site.city,
        terminalType: site.cluster === 'cluster_seaport' ? 'seehafen' : 'kv_bahnhof',
        pressure: cfg.pressure,
        capacityText: `${baseline} TEU/Tag Basis · ${maxTeu} TEU/Tag max [Modellannahme]`,
        baseline_teu_day: baseline,
        max_teu_day: maxTeu,
        connectStage: 12,
        country: site.country,
        coords: site.coords.slice(),
        tier: 'top100',
        chapter: site.cluster_chapter,
        top100_id: site.id,
        top100_rank: site.rank,
        top100_cluster: site.cluster,
        role: `Top-100 #${site.rank} · ${clusterById.get(site.cluster).title_key}`,
        capacity_note: '[Modellannahme] Aus der Top-100-Kuratierung abgeleiteter Standort; Kapazität/Umschlag ohne Gewähr.',
        source_ids: ['src_15']
      };
      hubs.push(newHub);
      newTop100Hubs.push(newHub);
    }
    const linked = baseHubById.get(hubId);
    if (linked) {
      if (!Array.isArray(linked.top100_ranks)) linked.top100_ranks = [];
      linked.top100_ranks.push(site.rank);
      linked.top100_ranks.sort((a, b) => a - b);
      if (!Array.isArray(linked.top100_clusters)) linked.top100_clusters = [];
      if (!linked.top100_clusters.includes(site.cluster)) linked.top100_clusters.push(site.cluster);
      linked.top100_clusters.sort();
    }
    top100Sites.push({
      rank: site.rank,
      id: site.id,
      name: site.name,
      city: site.city,
      country: site.country,
      cluster: site.cluster,
      cluster_chapter: site.cluster_chapter,
      operators: site.operators,
      coords: site.coords,
      hub_id: hubId,
      linked_existing_hub: !!site.linked_hub_id,
      source_note: site.source_note,
      source_ids: site.source_ids.slice(),
      curated_model_assumption: site.curated_model_assumption !== false
    });
  }
  top100Sites.sort((a, b) => a.rank - b.rank);
  const hubById = new Map(hubs.map((h) => [h.id, h]));
  const baseHubs = hubs.filter((h) => !newTop100Hubs.some((n) => n.id === h.id));
  function nearestBaseHubs(hub, count) {
    return baseHubs.slice()
      .map((b) => ({ hub: b, d: SIM.haversineKm(hub.coords, b.coords) }))
      .sort((a, b) => a.d - b.d || a.hub.id.localeCompare(b.hub.id))
      .slice(0, count);
  }
  const top100Routes = [];
  for (const hub of newTop100Hubs) {
    const site = top100Sites.find((s) => s.hub_id === hub.id);
    const cfg = top100Base[site.cluster];
    const nearest = nearestBaseHubs(hub, 2);
    for (const n of nearest) {
      const target = n.hub;
      const routeId = `T${String(site.rank).padStart(3, '0')}_TO_${target.id}`;
      const coords = [hub.coords.slice(), target.coords.slice()];
      top100Routes.push({
        id: routeId,
        name: `Top-100 #${site.rank}: ${site.city} – ${target.shortName || target.id}`,
        chapter: site.cluster_chapter,
        from: hub.id,
        to: target.id,
        via: [],
        coords,
        km: round(polylineKm(coords), 1),
        mode: 'land',
        terrain_factor: 1.0,
        capture_share: cfg.capture,
        source_ids: ['src_15'],
        note: '[Modellannahme] Zu-/Abbringer-Hypothese von einem Top-100-Hotspot zum nächstgelegenen Basis-Hub; Standort/Genehmigung offen.',
        top100_rank: site.rank,
        top100_cluster: site.cluster
      });
    }
  }

  // Regionale Stützpunkte: Lückenfüller an Achsen und Grenzräumen, jeweils mit zwei Zu-/Abbringern.
  if (!supportData || !Array.isArray(supportData.support_points) || supportData.support_points.length !== 25) {
    throw new Error('Stützpunkt-Layer muss 25 Punkte enthalten');
  }
  if (!supportData.chapter || !supportData.chapter.id) throw new Error('Stützpunkt-Layer braucht ein Kapitel');
  const supportAnchors = hubs.slice();
  const newSupportHubs = [];
  const supportRoutes = [];
  const supportPointsOut = [];
  supportData.support_points.forEach((sp, idx) => {
    if (forbiddenCountries.has(sp.country)) throw new Error(`Stützpunkt ${sp.id}: ausgeschlossenes Land ${sp.country}`);
    if (hubById.has(sp.id)) throw new Error(`Stützpunkt-ID kollidiert: ${sp.id}`);
    const baseline = Math.round(600 + Number(sp.pressure || 3) * 100);
    const maxTeu = baseline * 7;
    const newHub = {
      id: sp.id,
      name: sp.name,
      shortName: sp.city,
      terminalType: 'kv_bahnhof',
      pressure: Number(sp.pressure) || 3,
      capacityText: `${baseline} TEU/Tag Basis · ${maxTeu} TEU/Tag max [Modellannahme]`,
      baseline_teu_day: baseline,
      max_teu_day: maxTeu,
      connectStage: 13,
      country: sp.country,
      coords: sp.coords.slice(),
      tier: 'support',
      chapter: supportData.chapter.id,
      support_id: sp.id,
      rationale: sp.rationale,
      role: sp.role || 'Netz-Stützpunkt',
      capacity_note: '[Modellannahme] Regionaler Stützpunkt zur Lücken-/Redundanzschließung; Kapazität/Umschlag ohne Gewähr.',
      source_ids: sp.source_ids || ['src_15', 'src_tent_reg_2024_1679']
    };
    hubs.push(newHub);
    newSupportHubs.push(newHub);
    supportPointsOut.push({
      id: sp.id, name: sp.name, city: sp.city, country: sp.country, hub_id: sp.id,
      pressure: sp.pressure, rationale: sp.rationale, role: sp.role, coords: sp.coords
    });
    const nearest = supportAnchors.slice()
      .map((b) => ({ hub: b, d: SIM.haversineKm(sp.coords, b.coords) }))
      .sort((a, b) => a.d - b.d || a.hub.id.localeCompare(b.hub.id))
      .slice(0, 2);
    nearest.forEach((n) => {
      const target = n.hub;
      const coords = [newHub.coords.slice(), target.coords.slice()];
      supportRoutes.push({
        id: `S${String(idx + 1).padStart(2, '0')}_TO_${target.id}`,
        name: `Stützpunkt ${sp.city} – ${target.shortName || target.id}`,
        chapter: supportData.chapter.id,
        from: newHub.id,
        to: target.id,
        via: [],
        coords,
        km: round(polylineKm(coords), 1),
        mode: 'land',
        terrain_factor: 1.0,
        capture_share: 0.14,
        source_ids: sp.source_ids || ['src_15', 'src_tent_reg_2024_1679'],
        note: sp.rationale,
        support_id: sp.id
      });
    });
  });
  for (const n of newSupportHubs) hubById.set(n.id, n);
  // Mega-Cluster und Bahn-/Eurohub-Knoten (Dachser-Eurohubs, DB Cargo, Seehäfen).
  if (!megaData || !Array.isArray(megaData.hubs) || megaData.hubs.length !== 11) throw new Error('Mega-Cluster-Layer muss 11 Hubs enthalten');
  if (!Array.isArray(megaData.clusters) || megaData.clusters.length !== 8) throw new Error('Mega-Cluster-Layer muss 8 Cluster enthalten');
  if (!megaData.chapter || !megaData.chapter.id) throw new Error('Mega-Cluster-Layer braucht ein Kapitel');
  const megaAnchors = hubs.slice();
  const newMegaHubs = [];
  const megaRoutes = [];
  const megaBase = { rail_yard: { base: 1400, max: 9000 }, eurohub: { base: 1100, max: 7500 }, seaport: { base: 4200, max: 24000 } };
  megaData.hubs.forEach((mh, idx) => {
    if (forbiddenCountries.has(mh.country)) throw new Error(`Mega-Hub ${mh.id}: ausgeschlossenes Land ${mh.country}`);
    if (hubById.has(mh.id)) throw new Error(`Mega-Hub-ID kollidiert: ${mh.id}`);
    const cfg = megaBase[mh.hub_type] || megaBase.rail_yard;
    const scale = 1.15 - idx / 100;
    const baseline = Math.round(cfg.base * scale);
    const maxTeu = Math.round(cfg.max * scale);
    const newHub = {
      id: mh.id,
      name: mh.name,
      shortName: mh.shortName,
      terminalType: mh.terminalType,
      hub_type: mh.hub_type,
      pressure: Number(mh.pressure) || 4,
      capacityText: `${baseline} TEU/Tag Basis · ${maxTeu} TEU/Tag max [Modellannahme]`,
      baseline_teu_day: baseline,
      max_teu_day: maxTeu,
      connectStage: 14,
      country: mh.country,
      coords: mh.coords.slice(),
      tier: 'mega',
      chapter: megaData.chapter.id,
      mega_id: mh.id,
      rationale: mh.rationale,
      role: mh.role || mh.hub_type,
      capacity_note: mh.capacity_note || '[Modellannahme] Mega-/Bahn-/Hafenknoten; Kapazität ohne Gewähr.',
      source_ids: mh.source_ids || ['src_15', 'src_tent_reg_2024_1679']
    };
    hubs.push(newHub);
    newMegaHubs.push(newHub);
    hubById.set(newHub.id, newHub);
    const nearest = megaAnchors.slice()
      .map((b) => ({ hub: b, d: SIM.haversineKm(newHub.coords, b.coords) }))
      .sort((a, b) => a.d - b.d || a.hub.id.localeCompare(b.hub.id))
      .slice(0, 2);
    nearest.forEach((n) => {
      const target = n.hub;
      const coords = [newHub.coords.slice(), target.coords.slice()];
      megaRoutes.push({
        id: `M${String(idx + 1).padStart(2, '0')}_TO_${target.id}`,
        name: `Mega-Cluster: ${mh.shortName} – ${target.shortName || target.id}`,
        chapter: megaData.chapter.id,
        from: newHub.id,
        to: target.id,
        via: [],
        coords,
        km: round(polylineKm(coords), 1),
        mode: 'land',
        terrain_factor: 1.0,
        capture_share: mh.hub_type === 'seaport' ? 0.20 : 0.17,
        source_ids: mh.source_ids || ['src_15', 'src_tent_reg_2024_1679'],
        note: mh.rationale,
        mega_id: mh.id
      });
    });
  });
  // Mega-Cluster-Referenzen validieren und anreichern.
  const megaClustersOut = (megaData.clusters || []).map((c) => {
    const hubIds = [];
    for (const hid of c.hub_ids || []) {
      if (!hubById.has(hid)) throw new Error(`Mega-Cluster ${c.id}: unbekannter Hub ${hid}`);
      if (!hubIds.includes(hid)) hubIds.push(hid);
    }
    return {
      id: c.id, order: c.order, name: c.name, color: c.color, role: c.role,
      forwarders: (c.forwarders || []).slice(), hub_ids: hubIds,
      hub_names: hubIds.map((id) => hubById.get(id).shortName || hubById.get(id).name)
    };
  });
  for (const c of megaClustersOut) {
    for (const hid of c.hub_ids) {
      const hub = hubById.get(hid);
      if (!Array.isArray(hub.mega_cluster_ids)) hub.mega_cluster_ids = [];
      if (!hub.mega_cluster_ids.includes(c.id)) hub.mega_cluster_ids.push(c.id);
      hub.mega_cluster_ids.sort();
    }
  }
  const strategicNetworks = (megaData.strategic_networks || []).map((sn) => {
    for (const hid of sn.hub_ids || []) {
      if (!hubById.has(hid)) throw new Error(`Strategisches Netzwerk ${sn.id}: unbekannter Hub ${hid}`);
    }
    return { id: sn.id, operator: sn.operator, hub_ids: (sn.hub_ids || []).slice(), note: sn.note, source_ids: (sn.source_ids || []).slice(), source_note: sn.source_note || null };
  });


  for (const h of hubs) {
    if (forbiddenCountries.has(h.country)) throw new Error(`Ausgeschlossenes Land ${h.country} in Hub ${h.id}`);
    if (!Array.isArray(h.coords) || h.coords.length !== 2) throw new Error(`Ungültige Koordinaten bei ${h.id}`);
  }

  const chapterDefs = new Map((routeData.chapters || []).concat(top100.chapters || [], [supportData.chapter], [megaData.chapter], [forcedData.chapter]).map((c) => [c.id, c]));
  const routes = (routeData.routes || []).concat(top100Routes, supportRoutes, megaRoutes, forcedData.routes).map((r) => {
    const a = hubById.get(r.from);
    const b = hubById.get(r.to);
    if (!a || !b) throw new Error(`Route ${r.id}: Endpunkt fehlt (${r.from}/${r.to})`);
    if (!chapterDefs.has(r.chapter)) throw new Error(`Route ${r.id}: unbekanntes Kapitel ${r.chapter}`);
    const coords = routeCoords(a, b, r);
    const km = r.km !== undefined ? Number(r.km) : polylineKm(coords);
    if (!(km > 0)) throw new Error(`Route ${r.id}: Länge ungültig`);
    const out = JSON.parse(JSON.stringify(r));
    out.coords = coords;
    out.km = round(km, 1);
    return out;
  });

  // Lkw-Zwangs-Korridore validieren und mit Routen/Hubs verknüpfen.
  const routeIdSet = new Set(routes.map((r) => r.id));
  const forcedCorridorsOut = (forcedData.corridors || []).map((c) => {
    for (const rid of c.route_ids || []) {
      if (!routeIdSet.has(rid)) throw new Error(`Lkw-Zwangs-Korridor ${c.id}: Route ${rid} fehlt`);
    }
    for (const hid of c.hub_ids || []) {
      if (!hubById.has(hid)) throw new Error(`Lkw-Zwangs-Korridor ${c.id}: Hub ${hid} fehlt`);
    }
    const firstRoute = routes.find((r) => (c.route_ids || []).includes(r.id));
    return {
      id: c.id, order: c.order, name: c.name, relation: c.relation, countries: c.countries,
      color: c.color, truck_flow_day: c.truck_flow_day,
      annual_trucks: c.annual_trucks || null,
      pressure_index: c.pressure_index,
      truck_forced_share_pct: c.truck_forced_share_pct,
      max_relief_share_pct: c.max_relief_share_pct,
      rail_waterway_problem: c.rail_waterway_problem,
      main_problem: c.main_problem,
      route_ids: (c.route_ids || []).slice(),
      hub_ids: (c.hub_ids || []).slice(),
      hub_names: (c.hub_ids || []).map((id) => (hubById.get(id) || {}).shortName || id),
      alternatives: (c.alternatives || []).slice(),
      coords: firstRoute ? firstRoute.coords : [],
      source_note: c.source_note || forcedData.source_note,
      source_ids: (c.source_ids || []).slice(),
      curated_model_assumption: c.curated_model_assumption !== false
    };
  });

  for (const [chapterId, def] of chapterDefs.entries()) {
    const chapterRoutes = routes.filter((r) => r.chapter === chapterId);
    if (!chapterRoutes.length) throw new Error(`Kapitel ${chapterId} enthält keine Route`);
    void def;
  }
  const coveredExpansion = new Set();
  for (const r of routes) {
    for (const id of [r.from, r.to]) {
      const h = hubById.get(id);
      if (h && h.tier !== 'core') coveredExpansion.add(id);
    }
  }
  const uncovered = expansion.concat(forwarderHubs).filter((h) => !coveredExpansion.has(h.id)).map((h) => h.id);
  if (uncovered.length) throw new Error(`Erweiterungs-/Speditionshubs ohne Route: ${uncovered.join(', ')}`);
  const uncoveredTop = newTop100Hubs.filter((h) => !coveredExpansion.has(h.id)).map((h) => h.id);
  if (uncoveredTop.length) throw new Error(`Top-100-Hubs ohne Route: ${uncoveredTop.join(', ')}`);
  const uncoveredSupport = newSupportHubs.filter((h) => !coveredExpansion.has(h.id)).map((h) => h.id);
  if (uncoveredSupport.length) throw new Error(`Stützpunkte ohne Route: ${uncoveredSupport.join(', ')}`);
  const uncoveredMega = newMegaHubs.filter((h) => !coveredExpansion.has(h.id)).map((h) => h.id);
  if (uncoveredMega.length) throw new Error(`Mega-Hubs ohne Route: ${uncoveredMega.join(', ')}`);

  const chapters = (routeData.chapters || []).concat(top100.chapters || [], [supportData.chapter], [megaData.chapter], [forcedData.chapter]).slice().sort((a, b) => a.order - b.order).map((c) => {
    const chapterRoutes = routes.filter((r) => r.chapter === c.id);
    const hubIds = Array.from(new Set(chapterRoutes.flatMap((r) => [r.from, r.to]))).sort();
    return {
      id: c.id,
      order: c.order,
      title_key: c.title_key,
      description_key: c.description_key,
      route_ids: chapterRoutes.map((r) => r.id),
      hub_ids: hubIds
    };
  });

  // Speditions-Campusse: gebündelte Standorte mehrerer Speditionen/Logistikparks.
  if (!campusData || !Array.isArray(campusData.campuses) || campusData.campuses.length !== 26) {
    throw new Error('Campus-Layer muss 26 Speditions-Campusse enthalten');
  }
  const top100ByRank = new Map(top100Sites.map((s) => [s.rank, s]));
  const campusesOut = (campusData.campuses || []).map((c) => {
    const hubIds = [];
    for (const rank of c.site_ranks || []) {
      const site = top100ByRank.get(rank);
      if (!site) throw new Error(`Campus ${c.id}: Top-100-Rang ${rank} fehlt`);
      if (!hubIds.includes(site.hub_id)) hubIds.push(site.hub_id);
    }
    for (const hid of c.extra_hub_ids || []) {
      if (!hubById.has(hid)) throw new Error(`Campus ${c.id}: unbekannter Hub ${hid}`);
      if (!hubIds.includes(hid)) hubIds.push(hid);
    }
    if (!hubIds.length) throw new Error(`Campus ${c.id}: keine Hubs verlinkt`);
    const firstHub = hubById.get(hubIds[0]);
    const coords = firstHub && firstHub.coords ? firstHub.coords.slice() : null;
    return {
      id: c.id,
      name: c.name,
      city: c.city,
      country: c.country,
      type: c.type,
      coords,
      hub_ids: hubIds,
      site_ranks: (c.site_ranks || []).slice(),
      forwarders: (c.forwarders || []).slice(),
      role: c.role,
      source_ids: c.source_ids || ['src_15']
    };
  });

  // Großlager, Amazon-Standorte und Industrien: Nachfrage-/Druckanker mit regionalen Anschlüssen an die zwei nächstgelegenen Hubs.
  if (!generatorsData || !Array.isArray(generatorsData.generators) || generatorsData.generators.length !== 50) {
    throw new Error('Großlager-/Industrie-Layer muss 50 Anker enthalten');
  }
  const generatorAnchors = hubs.slice();
  const generatorsOut = generatorsData.generators.map((g) => {
    if (forbiddenCountries.has(g.country)) throw new Error(`Generator ${g.id}: ausgeschlossenes Land ${g.country}`);
    const trucks = Math.round(Number(g.trucks_per_day) || 0);
    if (!(trucks > 0)) throw new Error(`Generator ${g.id}: trucks_per_day ungültig`);
    const nearest = generatorAnchors.slice()
      .map((h) => ({ hub: h, d: SIM.haversineKm(g.coords, h.coords) }))
      .sort((a, b) => a.d - b.d || a.hub.id.localeCompare(b.hub.id))
      .slice(0, 2);
    const split = [0.6, 0.4];
    const linkedIds = nearest.map((n) => n.hub.id);
    const feeders = nearest.map((n, idx) => {
      const share = split[idx];
      const hub = n.hub;
      const allocTrucks = Math.round(trucks * share);
      if (!Array.isArray(hub.generator_ids)) hub.generator_ids = [];
      hub.generator_ids.push(g.id);
      hub.generator_trucks_day = Math.round((hub.generator_trucks_day || 0) + allocTrucks);
      hub.generator_teu_day = Math.round((hub.generator_teu_day || 0) + allocTrucks * 1.5);
      return {
        hub_id: hub.id,
        hub_name: hub.shortName || hub.name,
        share,
        trucks_per_day: allocTrucks,
        distance_km: round(n.d, 1)
      };
    });
    return {
      id: g.id,
      category: g.category,
      name: g.name,
      operator: g.operator,
      city: g.city,
      country: g.country,
      coords: g.coords.slice(),
      trucks_per_day: trucks,
      note: g.note,
      source_ids: g.source_ids || ['src_15'],
      primary_hub_id: linkedIds[0],
      linked_hub_ids: linkedIds,
      regional_feeders: feeders
    };
  });
  for (const h of hubs) {
    if (h.generator_ids) h.generator_ids.sort();
    if (h.generator_trucks_day !== undefined) {
      h.generator_trucks_day = Math.round(h.generator_trucks_day);
      h.generator_teu_day = Math.round((h.generator_teu_day || 0));
    }
  }
  const generatorCategoryCounts = {};
  generatorsOut.forEach((g) => { generatorCategoryCounts[g.category] = (generatorCategoryCounts[g.category] || 0) + 1; });

  const world = {
    schema_version: '1.0.0',
    world_id: 'europa_backbone_195_v2',
    status: 'Additive Europa-Backbone-Spielwelt: 195 Hubs, 275 Routen, 15 Kapitel (Basis 74 + Top-100/Stützpunkt/Mega/Industrie/Zwangs-Korridor); [Modellannahme].',
    provenance: {
      generated_at_utc: '2026-12-27T00:00:00Z',
      generator: 'scripts/build_game_world.mjs',
      inputs: [
        'data/terminals.json',
        'data/terminals_expansion.json',
        'data/forwarder_hubs.json',
        'data/logistics_top100.json',
        'data/support_points.json',
        'data/forwarder_campuses.json',
        'data/large_generators.json',
        'data/mega_clusters.json',
        'data/truck_forced_corridors.json',
        'data/europe_routes.json',
        'data/tsb_network.json',
        'data/highways.json'
      ],
      core_hubs_source: 'data/terminals.json (41 Kern-Terminals, unverändert)',
      expansion_hubs_source: 'data/terminals_expansion.json (39 Erweiterungshubs, additiv)',
      forwarder_hubs_source: 'data/forwarder_hubs.json (20 kuratierte Speditions-/Kontraktlogistik-Umschlagplätze, additiv)',
      top100_source: 'data/logistics_top100.json (Top-100 Speditions-/Logistik-Hubs, 5 Cluster, nutzerseitige Kuratierung 2026-12-27)',
      support_source: 'data/support_points.json (25 regionale Stützpunkte zur Lücken-/Redundanzschließung)',
      campus_source: 'data/forwarder_campuses.json (26 Speditions-Campusse/Logistikparks mit Mehrspeditionsnutzung)',
      generator_source: 'data/large_generators.json (50 Amazon-/Großlager-/Industrie-Nachfrageanker der Region)',
      mega_source: 'data/mega_clusters.json (8 Mega-Cluster, Dachser-Eurohubs, DB-Cargo-Knoten und Seehäfen)',
      forced_corridor_source: 'data/truck_forced_corridors.json (6 kritische Lkw-Zwangs-Korridore mit 11 Entlastungshypothesen)',
      model_note: `${routeData.status} Gesamtspielwelt: ${routes.length} Routen, ${hubs.length} Hubs; alle neuen Layer sind additiv ([Modellannahme]).`
    },
    model: routeData.solver_model,
    hub_summary: {
      total: hubs.length,
      core: hubs.filter((h) => h.tier === 'core').length,
      expansion: hubs.filter((h) => h.tier === 'expansion').length,
      forwarder: hubs.filter((h) => h.tier === 'forwarder').length,
      top100: hubs.filter((h) => h.tier === 'top100').length,
      top100_sites: top100Sites.length,
      top100_linked_existing: top100Sites.filter((s) => s.linked_existing_hub).length,
      top100_clusters: top100.clusters.map((c) => ({ id: c.id, sites: top100Sites.filter((s) => s.cluster === c.id).length, new_hubs: newTop100Hubs.filter((h) => h.top100_cluster === c.id).length })),
      support: hubs.filter((h) => h.tier === 'support').length,
      mega: hubs.filter((h) => h.tier === 'mega').length,
      mega_clusters: megaClustersOut.length,
      truck_forced_corridors: forcedCorridorsOut.length,
      truck_forced_routes: routes.filter((r) => r.chapter === forcedData.chapter.id).length,
      truck_forced_truck_flow_day: forcedCorridorsOut.reduce((s, c) => s + c.truck_flow_day, 0),
      forwarder_campuses: campusesOut.length,
      large_generators: generatorsOut.length,
      large_generator_categories: generatorCategoryCounts,
      large_generator_trucks_day: generatorsOut.reduce((sum, g) => sum + g.trucks_per_day, 0),
      countries: Array.from(new Set(hubs.map((h) => h.country))).length,
      core_countries: Array.from(new Set(hubs.filter((h) => h.tier === 'core').map((h) => h.country))).length,
      expansion_countries: Array.from(new Set(hubs.filter((h) => h.tier === 'expansion').map((h) => h.country))).length,
      forwarder_companies: Array.from(new Set(hubs.filter((h) => h.tier === 'forwarder').map((h) => h.forwarder).filter(Boolean))),
      types: {
        seehafen: hubs.filter((h) => h.terminalType === 'seehafen').length,
        kv_bahnhof: hubs.filter((h) => h.terminalType === 'kv_bahnhof').length,
        binnenhafen: hubs.filter((h) => h.terminalType === 'binnenhafen').length,
        autobahn_hub: hubs.filter((h) => h.terminalType === 'autobahn_hub').length
      },
      excluded_countries: ['RU', 'BY']
    },
    chapters,
    top100: {
      schema_version: top100.schema_version,
      title: top100.title,
      status: top100.status,
      source_note: top100.source_note,
      clusters: top100.clusters,
      chapters: top100.chapters,
      sites: top100Sites
    },
    support_points: {
      schema_version: supportData.schema_version,
      status: supportData.status,
      source_note: supportData.source_note,
      chapter: supportData.chapter,
      support_points: supportPointsOut
    },
    forwarder_campuses: {
      schema_version: campusData.schema_version,
      status: campusData.status,
      source_note: campusData.source_note,
      campuses: campusesOut
    },
    large_generators: {
      schema_version: generatorsData.schema_version,
      title: generatorsData.title,
      status: generatorsData.status,
      source_note: generatorsData.source_note,
      categories: generatorsData.categories,
      generators: generatorsOut
    },
    mega_clusters: {
      schema_version: megaData.schema_version,
      title: megaData.title,
      status: megaData.status,
      source_note: megaData.source_note,
      chapter: megaData.chapter,
      clusters: megaClustersOut,
      strategic_networks: strategicNetworks,
      hubs: newMegaHubs.map((h) => ({ id: h.id, hub_id: h.id, name: h.name, shortName: h.shortName, country: h.country, hub_type: h.hub_type, coords: h.coords, rationale: h.rationale }))
    },
    truck_forced_corridors: {
      schema_version: forcedData.schema_version,
      title: forcedData.title,
      status: forcedData.status,
      source_note: forcedData.source_note,
      chapter: forcedData.chapter,
      corridors: forcedCorridorsOut
    },
    routes,
    hubs
  };

  const solver = SIM.solveEuropeRoutes(world);
  world.solver_summary = {
    schema_version: solver.schema_version,
    hubs_total: solver.hubs_total,
    core_hubs: solver.core_hubs,
    expansion_hubs: solver.expansion_hubs,
    forwarder_hubs: solver.forwarder_hubs,
    top100_hubs: solver.top100_hubs,
    support_hubs: solver.support_hubs,
    mega_hubs: solver.mega_hubs,
    routes_total: solver.routes_total,
    counts_by_verdict: solver.counts_by_verdict,
    economic_viable_count: solver.economic_viable_count,
    suggested_route_ids: solver.suggested_route_ids,
    suggestion_warning: solver.suggestion_warning,
    verdict_definition: solver.verdict_definition,
    ranked_routes: solver.ranked_routes.map((r) => ({
      id: r.id,
      rank: r.rank,
      name: r.name,
      chapter: r.chapter,
      from: r.from,
      to: r.to,
      mode: r.mode,
      length_km: r.length_km,
      priority_score: r.priority_score,
      verdict: r.verdict,
      economic_viable: r.economic_viable,
      economic_warning: r.economic_warning,
      requested_trucks_day: r.requested_trucks_day,
      served_trucks_day: r.served_trucks_day,
      spilled_trucks_day: r.spilled_trucks_day,
      capex_mio_eur: r.capex_mio_eur,
      annual_opex_mio_eur: r.annual_opex_mio_eur,
      annual_revenue_mio_eur: r.annual_revenue_mio_eur,
      annual_public_benefit_mio_eur: r.annual_public_benefit_mio_eur,
      nki_mio_eur: r.nki_mio_eur,
      bcr: r.bcr,
      new_hubs_connected: r.new_hubs_connected,
      from_tier: r.from_tier,
      to_tier: r.to_tier
    })),
    forwarder_companies: Array.from(new Set(hubs.filter((h) => h.tier === 'forwarder').map((h) => h.forwarder).filter(Boolean)))
  };
  // Keep the existing TSB core network and highways as traceable metadata only;
  // they are not mutated by the expansion layer.
  world.core_network_snapshot = {
    stages: network.stages.length,
    pilots: network.pilots.length,
    cells: network.cells.length,
    cross_braces: network.crossBraces.length,
    motorways: highways.length,
    note: 'Kanonischer Kern bleibt unverändert (10 Ausbaustufen, 41 Kern-Hubs, 11 Pilottrassen); Erweiterungs-, Speditions-, Top-100-, Stützpunkt- und Großlager-/Industrieschicht sind additiv.'
  };
  return canon(world);
}

function main() {
  const check = process.argv.includes('--check');
  const world = buildGameWorld();
  const text = JSON.stringify(world, null, 2) + '\n';
  const outPath = path.join(ROOT, 'data/game_world.json');
  const summary = `OK: data/game_world.json (${world.hub_summary.total} Hubs: ${world.hub_summary.core} Kern + ${world.hub_summary.expansion} Erweiterung + ${world.hub_summary.forwarder} Spedition + ${world.hub_summary.top100} Top-100 + ${world.hub_summary.support} Stützpunkte + ${world.hub_summary.mega} Mega/Bahn; ${world.hub_summary.top100_sites} Top-100-Standorte, ${world.hub_summary.forwarder_campuses} Campusse, ${world.hub_summary.mega_clusters} Mega-Cluster, ${world.hub_summary.truck_forced_corridors} Lkw-Zwangs-Korridore, ${world.hub_summary.large_generators} Großlager/Industrieanker, ${world.hub_summary.countries} Länder, ${world.routes.length} Routen; Solver: ${world.solver_summary.counts_by_verdict.prioritize} priorisiert / ${world.solver_summary.counts_by_verdict.conditional} bedingt / ${world.solver_summary.counts_by_verdict.not_prioritized} nicht priorisiert)`;
  if (check) {
    if (!fs.existsSync(outPath) || fs.readFileSync(outPath, 'utf8') !== text) {
      console.error('FEHLER: data/game_world.json weicht von der deterministischen Generator-Ausgabe ab');
      process.exit(1);
    }
    console.log(summary);
    return;
  }
  fs.writeFileSync(outPath, text, 'utf8');
  console.log(summary.replace('OK: data/game_world.json', 'GESCHRIEBEN: data/game_world.json'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
}

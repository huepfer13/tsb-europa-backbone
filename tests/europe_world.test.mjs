import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const SIM = require('../js/simulation.js');

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

test('Europa-Basis: 41 Kern + 39 Erweiterung = 80 geografische Hubs (plus 20 Speditionshubs = 100) ohne RU/BY', () => {
  const core = readJson('data/terminals.json');
  const expansion = readJson('data/terminals_expansion.json');
  assert.equal(core.length, 41, 'kanonischer Kern bleibt 41 Terminals');
  assert.equal(expansion.length, 39, 'Erweiterung enthält 39 Hubs');
  const merged = SIM.mergeTerminals(core, expansion);
  assert.equal(merged.length, 80);
  const ids = new Set(merged.map((h) => h.id));
  assert.equal(ids.size, 80, 'alle Hub-IDs eindeutig');
  for (const h of expansion) {
    assert.ok(h.id && h.name && h.shortName);
    assert.ok(['seehafen', 'kv_bahnhof', 'binnenhafen', 'autobahn_hub'].includes(h.terminalType));
    assert.ok(h.coords.length === 2 && h.coords[0] > 34 && h.coords[0] < 65 && h.coords[1] > -12 && h.coords[1] < 34, `${h.id}: Koordinaten in Europa`);
    assert.ok(h.max_teu_day > h.baseline_teu_day && h.baseline_teu_day >= 0);
    assert.ok(!['RU', 'BY'].includes(h.country), `${h.id}: kein RU/BY`);
    assert.ok(Array.isArray(h.source_ids) && h.source_ids.length > 0);
    assert.equal(h.tier, 'expansion');
    assert.equal(h.connectStage, 10, 'additiv außerhalb der kanonischen Stufen 0–9');
  }
  assert.throws(() => SIM.mergeTerminals(core, [core[0]]), /doppelte Hub-ID/);
});

test('Top-100-Speditionsnetz: 100 Standorte in 5 Clustern, 41 auf bestehenden Hubs, 59 neue Hubs', () => {
  const top100 = readJson('data/logistics_top100.json');
  assert.equal(top100.sites.length, 100);
  assert.equal(top100.clusters.length, 5);
  assert.deepEqual(top100.sites.map((s) => s.rank), Array.from({ length: 100 }, (_, i) => i + 1));
  const clusterCounts = {};
  for (const c of top100.clusters) clusterCounts[c.id] = 0;
  for (const site of top100.sites) {
    assert.ok(clusterCounts[site.cluster] !== undefined, `${site.id}: gueltiger Cluster`);
    clusterCounts[site.cluster] += 1;
    assert.ok(site.coords.length === 2 && site.coords[0] > 34 && site.coords[0] < 65);
    assert.ok(!['RU', 'BY'].includes(site.country));
    assert.ok(Array.isArray(site.operators) && site.operators.length > 0);
    assert.ok(site.source_note.includes('Modellannahme'));
  }
  assert.deepEqual(clusterCounts, {
    cluster_land_de: 20, cluster_land_intl: 25, cluster_multimodal: 25, cluster_seaport: 15, cluster_aircargo: 15
  });
  const world = readJson('data/game_world.json');
  assert.equal(world.top100.sites.length, 100);
  assert.equal(world.hub_summary.top100, 59);
  assert.equal(world.hub_summary.top100_linked_existing, 41);
  assert.equal(world.hub_summary.top100_sites, 100);
  const hubIds = new Set(world.hubs.map((h) => h.id));
  for (const site of world.top100.sites) {
    assert.ok(hubIds.has(site.hub_id), `${site.id}: Hub ${site.hub_id} existiert`);
    const hub = world.hubs.find((h) => h.id === site.hub_id);
    if (site.linked_existing_hub) {
      assert.ok(Array.isArray(hub.top100_ranks) && hub.top100_ranks.includes(site.rank));
    } else {
      assert.equal(hub.tier, 'top100');
      assert.equal(hub.top100_rank, site.rank);
      assert.ok(world.routes.some((r) => r.from === hub.id || r.to === hub.id));
    }
  }
  assert.equal(world.chapters.filter((c) => c.id.startsWith('chap_top100_')).length, 5);
});

test('Speditions-Campusse, 25 regionale Stützpunkte, 8 Mega-Cluster und 11 Bahn-/Hafen-/Eurohub-Knoten', () => {
  const world = readJson('data/game_world.json');
  const campuses = readJson('data/forwarder_campuses.json');
  assert.equal(campuses.campuses.length, 26);
  assert.equal(world.forwarder_campuses.campuses.length, 26);
  const hubIds = new Set(world.hubs.map((h) => h.id));
  for (const c of world.forwarder_campuses.campuses) {
    assert.ok(c.hub_ids.length >= 1, `${c.id}: mindestens ein Hub`);
    for (const id of c.hub_ids) assert.ok(hubIds.has(id), `${c.id}: Hub ${id} existiert`);
    assert.ok(c.forwarders.length >= 2, `${c.id}: mehrere Speditionen gebündelt`);
  }
  const bavarian = world.forwarder_campuses.campuses.find((c) => c.id === 'CAMP_GVZ_NUERNBERG_FEUCHT');
  assert.ok(bavarian && bavarian.hub_ids.includes('NUE'));
  assert.ok(bavarian.forwarders.includes('Dachser') && bavarian.forwarders.includes('DSV'));

  const support = readJson('data/support_points.json');
  assert.equal(support.support_points.length, 25);
  assert.equal(world.hub_summary.support, 25);
  for (const sp of world.support_points.support_points) {
    const hub = world.hubs.find((h) => h.id === sp.id);
    assert.ok(hub && hub.tier === 'support');
    assert.ok(hub.rationale && hub.rationale.length > 20);
    assert.ok(!['RU', 'BY'].includes(hub.country));
    assert.ok(world.routes.some((r) => r.from === hub.id || r.to === hub.id), `${sp.id}: spielbare Route`);
  }

  const mega = readJson('data/mega_clusters.json');
  assert.equal(mega.hubs.length, 11);
  assert.equal(mega.clusters.length, 8);
  assert.equal(world.hub_summary.mega, 11);
  assert.equal(world.hub_summary.mega_clusters, 8);
  assert.equal(world.mega_clusters.clusters.length, 8);
  const ids = new Set(world.hubs.map((h) => h.id));
  const clusterHubIds = [];
  for (const c of world.mega_clusters.clusters) {
    assert.ok(c.color && c.name && c.hub_ids.length >= 7);
    for (const id of c.hub_ids) {
      assert.ok(ids.has(id), `${c.id}: Hub ${id} existiert`);
      clusterHubIds.push(id);
    }
  }
  assert.equal(clusterHubIds.length, 65, '65 Kern-Hubs in den 8 Mega-Clustern');
  assert.equal(new Set(clusterHubIds).size, 65, '65 Cluster-Hubs sind eindeutig');
  for (const id of ['TOP009', 'TOP011', 'TOP013', 'TOP036']) assert.ok(ids.has(id), `${id}: eigener Hub statt Zusammenlegung`);
  for (const sn of world.mega_clusters.strategic_networks) {
    for (const id of sn.hub_ids) assert.ok(ids.has(id));
  }
  const lozorno = world.hubs.find((h) => h.id === 'MEGA_LOZORNO');
  assert.ok(lozorno && lozorno.tier === 'mega' && lozorno.mega_cluster_ids.includes('cluster_ost_mitteleuropa'));
  const dachser = world.mega_clusters.strategic_networks.find((s) => s.id === 'dachser_eurohubs');
  assert.deepEqual(dachser.hub_ids.slice().sort(), ['MEGA_COMBRONDE', 'MEGA_LOZORNO', 'SPD_ERLENSEE', 'TOP002']);
  const dbCargo = world.mega_clusters.strategic_networks.find((s) => s.id === 'db_cargo_hubs');
  for (const id of ['MEGA_MASCHEN', 'MEGA_KIJFHOEK', 'MEGA_MANNHEIM', 'STR', 'MEGA_HAGEN_VORHALLE', 'MEGA_KOELN_GREMBERG', 'MEGA_SEDDIN', 'MEGA_HALLE_SAALE']) {
    assert.ok(dbCargo.hub_ids.includes(id), `DB-Cargo-Knoten ${id}`);
  }
});

test('Amazon, Großlager und Industrien: 50 Nachfrageanker mit regionalen Anschlüssen an zwei Hubs', () => {
  const data = readJson('data/large_generators.json');
  assert.equal(data.generators.length, 50);
  const counts = {};
  for (const g of data.generators) counts[g.category] = (counts[g.category] || 0) + 1;
  assert.deepEqual(counts, { amazon_fc: 18, big_box: 8, automotive: 7, chemical: 5, steel: 5, pharma: 3, electronics: 2, aerospace: 2 });
  const world = readJson('data/game_world.json');
  const gens = world.large_generators.generators;
  assert.equal(gens.length, 50);
  assert.equal(world.hub_summary.large_generators, 50);
  assert.equal(world.hub_summary.large_generator_trucks_day, 37800);
  const hubIds = new Set(world.hubs.map((h) => h.id));
  for (const g of gens) {
    assert.equal(g.linked_hub_ids.length, 2, `${g.id}: zwei regionale Träger-Hubs`);
    assert.equal(g.regional_feeders.length, 2);
    for (const id of g.linked_hub_ids) assert.ok(hubIds.has(id), `${g.id}: Hub ${id} existiert`);
    assert.ok(g.trucks_per_day > 0);
    assert.ok(g.note.includes('Modellannahme'));
    const sum = g.regional_feeders.reduce((s, f) => s + f.trucks_per_day, 0);
    assert.ok(Math.abs(sum - g.trucks_per_day) <= 2, `${g.id}: Regionalverteilung 60/40`);
  }
  const amazon = gens.filter((g) => g.category === 'amazon_fc');
  assert.equal(amazon.length, 18);
  assert.ok(amazon.some((g) => g.name.includes('Bad Hersfeld')));
  const badHersfeld = amazon.find((g) => g.name.includes('Bad Hersfeld'));
  assert.ok(badHersfeld.linked_hub_ids.includes('TOP001') || badHersfeld.linked_hub_ids.includes('TOP006') || badHersfeld.linked_hub_ids.includes('NUE') || badHersfeld.regional_feeders.every((f) => f.distance_km < 80));
  // Großlager-/Industrieanker erhöhen die Nachfrage an ihren Träger-Hubs.
  const hubWithGen = world.hubs.find((h) => Array.isArray(h.generator_ids) && h.generator_ids.length > 0);
  assert.ok(hubWithGen.generator_trucks_day > 0 && hubWithGen.generator_teu_day > 0);
});

test('game_world.json Generator ist deterministisch und liefert 195 Hubs mit 275 Korridoren', () => {
  const out = execFileSync(process.execPath, ['scripts/build_game_world.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
  assert.match(out, /OK: data\/game_world\.json \(195 Hubs: 41 Kern \+ 39 Erweiterung \+ 20 Spedition \+ 59 Top-100 \+ 25 Stützpunkte \+ 11 Mega\/Bahn/);
  assert.match(out, /100 Top-100-Standorte, 26 Campusse, 8 Mega-Cluster, 6 Lkw-Zwangs-Korridore, 50 Großlager\/Industrieanker, 36 Länder, 275 Routen/);
  const world = readJson('data/game_world.json');
  assert.equal(world.schema_version, '1.0.0');
  assert.equal(world.world_id, 'europa_backbone_195_v2');
  assert.equal(world.hubs.length, 195);
  assert.equal(world.hub_summary.total, 195);
  assert.equal(world.hub_summary.core, 41);
  assert.equal(world.hub_summary.expansion, 39);
  assert.equal(world.hub_summary.forwarder, 20);
  assert.equal(world.hub_summary.top100, 59);
  assert.equal(world.hub_summary.support, 25);
  assert.equal(world.hub_summary.mega, 11);
  assert.equal(world.routes.length, 275);
  assert.equal(world.chapters.length, 15);
  assert.equal(world.solver_summary.routes_total, 275);
  const hubIds = new Set(world.hubs.map((h) => h.id));
  const covered = new Set();
  const routeIds = new Set();
  for (const r of world.routes) {
    assert.ok(!routeIds.has(r.id), `doppelte Route ${r.id}`);
    routeIds.add(r.id);
    assert.ok(hubIds.has(r.from) && hubIds.has(r.to), `${r.id}: Endpunkte vorhanden`);
    assert.ok(Number.isFinite(r.km) && r.km > 0, `${r.id}: Länge endlich`);
    assert.ok(r.coords.length >= 2, `${r.id}: Koordinaten`);
    assert.ok(['land', 'sea_link'].includes(r.mode));
    covered.add(r.from);
    covered.add(r.to);
  }
  const unconnectedHubs = world.hubs.filter((h) => !covered.has(h.id)).map((h) => h.id);
  assert.deepEqual(unconnectedHubs, [], `Unverbundene Hubs gefunden: ${unconnectedHubs.join(', ')}`);
  const counts = world.solver_summary.counts_by_verdict;
  assert.equal((counts.prioritize || 0) + (counts.conditional || 0) + (counts.not_prioritized || 0), 275);
  assert.equal(world.solver_summary.ranked_routes.length, 275);
  const ranked = world.solver_summary.ranked_routes;
  for (let i = 1; i < ranked.length; i += 1) {
    assert.ok(ranked[i - 1].priority_score >= ranked[i].priority_score, 'Ranking nach Prioritäts-Score sortiert');
  }
  assert.ok(counts.conditional > 0 && counts.not_prioritized > 0, 'Solver liefert eine echte Bandbreite statt Einheitsurteil');
  assert.equal(world.solver_summary.economic_viable_count, 0, 'Keine Route erreicht aktuell NKI >= 0 und BCR >= 1');
  assert.equal(counts.prioritize, 0, 'Ohne positive Wirtschaftlichkeit keine Priorisierung');
  assert.ok(world.solver_summary.suggestion_warning, 'Empfehlung warnt vor negativem Saldo');
  assert.equal(world.core_network_snapshot.stages, 10);
  assert.equal(world.core_network_snapshot.pilots, 11);
  assert.deepEqual(world.hub_summary.excluded_countries, ['RU', 'BY']);
  assert.ok(!world.hubs.some((h) => ['RU', 'BY'].includes(h.country)));
});

test('Korridor-Solver bewertet alle 275 Routen deterministisch; Priorisierung nur bei positiver Wirtschaftlichkeit', () => {
  const world = readJson('data/game_world.json');
  const a = SIM.solveEuropeRoutes(world);
  const b = SIM.solveEuropeRoutes(world);
  assert.deepEqual(a, b, 'Solver-Ergebnis bit-identisch');
  assert.equal(a.hubs_total, 195);
  assert.equal(a.core_hubs, 41);
  assert.equal(a.expansion_hubs, 39);
  assert.equal(a.forwarder_hubs, 20);
  assert.equal(a.top100_hubs, 59);
  assert.equal(a.support_hubs, 25);
  assert.equal(a.mega_hubs, 11);
  assert.equal(a.routes_total, 275);
  assert.equal(a.ranked_routes.length, 275);
  assert.ok(a.suggested_route_ids.length > 0 && a.suggested_route_ids.length <= 8);
  assert.ok(a.suggestion_warning && /negativen Saldo/.test(a.suggestion_warning));
  const suggestedSet = new Set(a.suggested_route_ids);
  for (const route of a.ranked_routes) {
    assert.ok(Number.isFinite(route.priority_score) && route.priority_score >= 0 && route.priority_score <= 1);
    assert.ok(Number.isFinite(route.served_trucks_day) && route.served_trucks_day >= 0);
    assert.ok(Number.isFinite(route.capex_mio_eur) && route.capex_mio_eur >= 0);
    assert.ok(Number.isFinite(route.annual_opex_mio_eur) && route.annual_opex_mio_eur >= 0);
    assert.ok(Number.isFinite(route.bcr) && route.bcr >= 0);
    assert.ok(route.served_trucks_day <= route.requested_trucks_day);
    assert.ok(['prioritize', 'conditional', 'not_prioritized'].includes(route.verdict));
    assert.equal(route.economic_viable, route.nki_mio_eur >= 0 && route.bcr >= 1);
    if (route.verdict === 'prioritize') assert.equal(route.economic_viable, true, 'prioritize setzt NKI >= 0 und BCR >= 1 voraus');
    assert.notEqual(route.verdict, 'prioritize', 'keine Route ist derzeit wirtschaftlich tragfähig');
    if (suggestedSet.has(route.id)) assert.notEqual(route.verdict, 'not_prioritized');
  }
  const forwarderRoutes = a.ranked_routes.filter((r) => r.chapter === 'chap_forwarder');
  assert.equal(forwarderRoutes.length, 22);
  assert.ok(forwarderRoutes.some((r) => r.mode === 'land'));
  assert.equal(a.ranked_routes.filter((r) => r.chapter === 'chap_mega_hubs').length, 22);
  assert.equal(a.ranked_routes.filter((r) => r.chapter === 'chap_support').length, 50);
  // Jede Route bleibt spielbar, auch nicht priorisierte; keine Route wird aus der Liste entfernt.
  assert.ok(a.ranked_routes.some((r) => r.verdict === 'not_prioritized' && r.chapter === 'chap_forwarder'));
});

test('6 kritische Lkw-Zwangs-Korridore: Infrastrukturlücken und Entlastungswirkung sind modelliert', () => {
  const data = readJson('data/truck_forced_corridors.json');
  assert.equal(data.corridors.length, 6);
  assert.equal(data.routes.length, 11);
  const world = readJson('data/game_world.json');
  assert.equal(world.truck_forced_corridors.corridors.length, 6);
  assert.equal(world.hub_summary.truck_forced_corridors, 6);
  assert.equal(world.hub_summary.truck_forced_routes, 11);
  const hubIds = new Set(world.hubs.map((h) => h.id));
  const routeIds = new Set(world.routes.map((r) => r.id));
  for (const c of world.truck_forced_corridors.corridors) {
    assert.ok(c.truck_flow_day > 0 && c.pressure_index >= 0 && c.pressure_index <= 100);
    assert.ok(c.rail_waterway_problem && c.rail_waterway_problem.length > 20);
    assert.ok(c.route_ids.length >= 1);
    for (const rid of c.route_ids) assert.ok(routeIds.has(rid), `${c.id}: Route ${rid}`);
    for (const hid of c.hub_ids) assert.ok(hubIds.has(hid), `${c.id}: Hub ${hid}`);
    for (const ctry of c.countries) assert.ok(!['RU', 'BY'].includes(ctry));
    assert.ok(c.coords.length >= 2, `${c.id}: Kartenpolyline`);
  }
  const empty = SIM.evaluateEuropeNetwork(world, []);
  assert.equal(empty.truck_forced_corridors.length, 6);
  assert.ok(empty.truck_forced_corridors.every((c) => c.relieved_trucks_day === 0));
  assert.equal(empty.kpis.truck_forced_relieved_trucks_day, 0);
  const brennerBefore = empty.truck_forced_corridors.find((c) => c.id === 'TF02_BRENNER');
  const partial = SIM.evaluateEuropeNetwork(world, ['ZF03_MUC_VRN']);
  const brennerAfter = partial.truck_forced_corridors.find((c) => c.id === 'TF02_BRENNER');
  assert.ok(brennerAfter.relieved_trucks_day > 0, 'Brenner-Korridor wird durch die München–Verona-Hypothese entlastet');
  assert.ok(brennerAfter.residual_trucks_day < brennerBefore.residual_trucks_day);
  assert.ok(brennerAfter.readiness_pct > 0 && brennerAfter.readiness_pct <= 100);
  assert.ok(partial.kpis.truck_forced_relieved_trucks_day > 0);
  // Jede der 6 Relationen bleibt als spielbare Hypothese erhalten; keine normative Sperre.
  assert.ok(world.routes.filter((r) => r.chapter === 'chap_truck_forced').length === 11);
  assert.equal(world.hub_summary.truck_forced_truck_flow_day, 11500 + 6900 + 13500 + 12500 + 10500 + 19000);
});

test('Netzwerksimulation: 195 Hubs, regionale Industrieanschlüsse, Backpressure und N-1-Redundanz', () => {
  const world = readJson('data/game_world.json');
  const empty = SIM.evaluateEuropeNetwork(world, []);
  assert.equal(empty.hubs_total, 195);
  assert.equal(empty.base_core_hubs, 41);
  assert.equal(empty.connected_hubs, 0, 'ohne gewählte Route ist kein Hub angeschlossen');
  assert.equal(empty.connected_core_hubs, 0);
  assert.equal(empty.connected_expansion_hubs, 0);
  assert.equal(empty.connected_forwarder_hubs, 0);
  assert.equal(empty.connected_top100_hubs, 0);
  assert.equal(empty.connected_support_hubs, 0);
  assert.equal(empty.connected_mega_hubs, 0);
  assert.equal(empty.unconnected_expansion_hub_ids.length, 39);
  assert.equal(empty.unconnected_forwarder_hub_ids.length, 20);
  assert.equal(empty.unconnected_top100_hub_ids.length, 59);
  assert.equal(empty.unconnected_support_hub_ids.length, 25);
  assert.equal(empty.unconnected_mega_hub_ids.length, 11);
  assert.equal(empty.kpis.network_served_trucks_day, 0);
  assert.equal(empty.regional_feeders.generators_total, 50);
  assert.equal(empty.regional_feeders.generators_connected, 0);
  assert.equal(empty.regional_feeders.feeder_share_pct, 0);

  const one = SIM.evaluateEuropeNetwork(world, ['F04_NEUSS_ANR']);
  assert.equal(one.connected_hubs, 2);
  assert.equal(one.connected_core_hubs, 1);
  assert.equal(one.connected_forwarder_hubs, 1);
  assert.equal(one.connected_expansion_hubs, 0);
  assert.ok(one.kpis.network_served_trucks_day > 0);
  assert.ok(one.kpis.total_capex_mio_eur > 0);
  assert.equal(one.routes.F04_NEUSS_ANR.selected, true);
  assert.equal(one.routes.F04_NEUSS_ANR.network_served_trucks_day, one.kpis.network_served_trucks_day);
  // Knoten-CAPEX wird genau einmal pro eindeutigem neuem Hub bilanziert.
  const rules = world.europe_rules || {};
  assert.equal(one.kpis.unique_node_count, 1);
  assert.equal(one.kpis.unique_node_capex_mio_eur, 187.5, '150 Mio. € × 1,25 Risikopuffer');

  const two = SIM.evaluateEuropeNetwork(world, ['N01_OSL_GOT', 'N02_GOT_MAL']);
  assert.equal(two.connected_expansion_hubs, 3, 'OSL, GOT, MAL verbunden');
  assert.equal(two.kpis.unique_node_count, 3, 'GOT wird nur einmal als neuer Knoten gezählt');
  assert.equal(two.kpis.unique_node_capex_mio_eur, 562.5, '3 eindeutige Knoten × 150 × 1,25');
  const lineCapexSum = Object.values(two.routes)
    .filter((r) => r.selected)
    .reduce((s, r) => s + r.econ.line_capex_mio_eur, 0);
  assert.ok(Math.abs(two.kpis.total_capex_mio_eur - (lineCapexSum + two.kpis.unique_node_capex_mio_eur)) < 1,
    'Netz-CAPEX = Summe Linien-CAPEX + eindeutige Knoten-CAPEX');
  assert.ok(two.redundant_expansion_hub_ids.includes('GOT'), 'GOT hat Zweitroute');
  assert.ok(two.single_point_expansion_hub_ids.includes('OSL'));
  assert.ok(two.single_point_expansion_hub_ids.includes('MAL'));
  assert.ok(two.critical_route_ids.length === 2);

  const all = SIM.evaluateEuropeNetwork(world, world.routes.map((r) => r.id));
  // Alle 195 Hubs inkl. Kern-Hub Pilsen-Nýřany (PLZ) sind angebunden.
  assert.equal(all.connected_hubs, 195);
  assert.equal(all.connected_core_hubs, 41);
  assert.deepEqual(all.unconnected_core_hub_ids, []);
  assert.equal(all.kpis.unique_node_count, 154);
  assert.equal(all.kpis.unique_node_capex_mio_eur, 28875, '154 eindeutige neue Hubs × 150 × 1,25');
  assert.ok(all.kpis.network_served_trucks_day > 0);
  assert.ok(all.kpis.network_requested_trucks_day >= all.kpis.network_served_trucks_day);
  // Nachfragekonservierung: die Summe der zugeteilten Hub-Zuflüsse übersteigt nicht den Hub-Nachfragepool.
  const totalHubDemandTeu = world.hubs.reduce((s, h) => s + Number(h.baseline_teu_day || 0) + Number(h.generator_teu_day || 0), 0);
  const totalHubInflowTeu = world.hubs.reduce((s, h) => s + Number(all.hubs[h.id].inflow_teu_day || 0), 0);
  assert.ok(totalHubInflowTeu > 0 && totalHubInflowTeu <= totalHubDemandTeu, 'Hub-Nachfrage wird nicht mehrfach als Netzdurchsatz gezählt');
  for (const h of world.hubs) {
    const hres = all.hubs[h.id];
    assert.ok(hres.total_teu_day <= hres.capacity_teu_day + 0.2, `${h.id}: Kapazitätsdeckel eingehalten`);
    assert.ok(hres.inflow_teu_day <= (Number(h.baseline_teu_day || 0) + Number(h.generator_teu_day || 0)) + 1, `${h.id}: Zufluss <= Nachfragepool`);
  }
  // Synthetischer Engpass: ein auf 1 TEU Headroom begrenzter Hub löst Kapazitätsdeckel/Spill aus, ohne zu überlaufen.
  const tight = JSON.parse(JSON.stringify(world));
  const anr = tight.hubs.find((h) => h.id === 'ANR');
  anr.max_teu_day = Number(anr.baseline_teu_day || 0) + Number(anr.generator_teu_day || 0) + 1;
  const bottleneck = SIM.evaluateEuropeNetwork(tight, tight.routes.map((r) => r.id));
  assert.equal(bottleneck.hubs.ANR.headroom_teu_day, 1);
  assert.ok(bottleneck.hubs.ANR.total_teu_day <= bottleneck.hubs.ANR.capacity_teu_day + 0.2);
  assert.equal(bottleneck.hubs.ANR.backpressure, false, 'Backpressure wird durch Kapazitätsdeckel verhindert');
  assert.ok(bottleneck.kpis.network_spilled_trucks_day > 0, 'Nicht bedienbare Nachfrage wird als Spill ausgewiesen');
  assert.equal(all.connected_expansion_hubs, 39);
  assert.equal(all.connected_forwarder_hubs, 20);
  assert.equal(all.connected_top100_hubs, 59);
  assert.equal(all.connected_support_hubs, 25);
  assert.equal(all.connected_mega_hubs, 11);
  assert.equal(all.unconnected_expansion_hub_ids.length + all.unconnected_forwarder_hub_ids.length + all.unconnected_top100_hub_ids.length + all.unconnected_support_hub_ids.length + all.unconnected_mega_hub_ids.length, 0);
  assert.ok(all.kpis.network_served_trucks_day > 0);
  assert.ok(all.kpis.network_spilled_trucks_day >= 0);
  assert.equal(all.regional_feeders.generators_connected, 50);
  assert.equal(all.regional_feeders.feeder_share_pct, 100);
  assert.equal(all.kpis.n1_redundant_new_hubs + all.kpis.n1_single_point_new_hubs, 154);
  // Regionaler Industrieanker wird angeschlossen, sobald einer seiner Träger-Hubs am Netz ist.
  const gen = world.large_generators.generators[0];
  assert.equal(gen.regional_feeders.length, 2);
  assert.ok(gen.regional_feeders[0].hub_id);
  assert.ok(all.kpis.regional_feeder_share_pct >= 100);
  assert.deepEqual(SIM.evaluateEuropeNetwork(world, world.routes.map((r) => r.id)), all, 'Netzwerkbewertung deterministisch');
  assert.throws(() => SIM.evaluateEuropeNetwork(world, ['UNBEKANNT']), /unbekannte Route/);
});

test('Simulations-Engine bleibt mit 80/100/195 Hubs kompatibel zum kanonischen 41-Kern-Netz', () => {
  const core = readJson('data/terminals.json');
  const expansion = readJson('data/terminals_expansion.json');
  const forwarders = readJson('data/forwarder_hubs.json');
  const world = readJson('data/game_world.json');
  const network = readJson('data/tsb_network.json');
  const highways = readJson('data/highways.json');
  const live = readJson('data/live_snapshot.json');
  const base = SIM.run({ terminals: core, highways, network }, 9, SIM.DEFAULT_SETTINGS, { edges: [], terminals: [] }, live);
  const with80 = SIM.run({ terminals: SIM.mergeTerminals(core, expansion), highways, network }, 9, SIM.DEFAULT_SETTINGS, { edges: [], terminals: [] }, live);
  const with100 = SIM.run({ terminals: SIM.mergeTerminals(SIM.mergeTerminals(core, expansion), forwarders), highways, network }, 9, SIM.DEFAULT_SETTINGS, { edges: [], terminals: [] }, live);
  const with195 = SIM.run({ terminals: world.hubs, highways, network }, 9, SIM.DEFAULT_SETTINGS, { edges: [], terminals: [] }, live);
  assert.equal(base.kpis.savedLkwPerDay, 90202);
  assert.equal(with80.kpis.totalTerminals, 80);
  assert.equal(with80.kpis.connectedTerminals, 41);
  assert.equal(with80.kpis.savedLkwPerDay, base.kpis.savedLkwPerDay);
  assert.equal(with100.kpis.totalTerminals, 100);
  assert.equal(with100.kpis.connectedTerminals, 41);
  assert.equal(with100.kpis.savedLkwPerDay, base.kpis.savedLkwPerDay);
  assert.equal(with195.kpis.totalTerminals, 195);
  assert.equal(with195.kpis.connectedTerminals, 41);
  assert.equal(with195.kpis.totalCoreTerminals, 41);
  assert.equal(with195.kpis.connectedCoreTerminals, 41);
  assert.equal(with195.kpis.savedLkwPerDay, base.kpis.savedLkwPerDay);
  assert.equal(with195.kpis.spilledLkwPerDay, base.kpis.spilledLkwPerDay);
  assert.equal(Object.keys(with195.edges).sort().join(','), Object.keys(base.edges).sort().join(','));
});

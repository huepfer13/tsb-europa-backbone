#!/usr/bin/env node
/**
 * Zero-Trust-Verifier für Community-Läufe (feat/v2.2-free-campaign).
 * Verwendung:
 *   node scripts/verify_community_run.mjs --input path/to/submission.json
 *   node scripts/verify_community_run.mjs --input path/to/submission.json --write-index
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MAX_BYTES = 32 * 1024;
const MAX_ACTIONS = 120;
const NUMERIC_TOLERANCE = 1e-2;
const ID_RE = /^[a-z0-9][a-z0-9_-]{1,47}$/;
const COMMIT_RE = /^[0-9a-f]{40}$/;
const ALLOWED_TOP_KEYS = new Set(["schema_version", "engine_commit", "seed", "actions", "claimed_summary"]);
const ALLOWED_ANCHORS = new Set(["port", "rail_freight", "concrete_plant"]);
const ALLOWED_COMMODITIES = new Set(["h2", "co2", "mixed_row"]);
const ALLOWED_KKS = new Set(["not_started", "in_review", "verified"]);
const ALLOWED_RISK_LEVELS = new Set(["low", "moderate", "elevated"]);
const ALLOWED_FLAGS = new Set([
  "waste_heat_distance_over_30km",
  "h2_row_kks_pending_before_fid",
  "h2_row_coupled_to_core_permitting",
  "dark_fiber_length_capped",
  "h2_row_length_capped"
]);

function fail(message, details = []) {
  console.error(`FAIL: ${message}`);
  for (const d of details) console.error(`  - ${d}`);
  process.exit(1);
}

function parseArgs(argv) {
  const args = {
    input: null,
    indexPath: path.join(ROOT, "data", "community_runs_index.json"),
    writeIndex: false,
    verifyCommit: null,
    engineModule: path.join(ROOT, "js", "evaluate_free_build.mjs")
  };
  for (let i = 2; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--input" && argv[i + 1]) args.input = path.resolve(argv[++i]);
    else if (token === "--index" && argv[i + 1]) args.indexPath = path.resolve(argv[++i]);
    else if (token === "--engine" && argv[i + 1]) args.engineModule = path.resolve(argv[++i]);
    else if (token === "--verify-commit") {
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        args.verifyCommit = next.toLowerCase();
        i += 1;
      } else {
        args.verifyCommit = "HEAD";
      }
    }
    else if (token === "--write-index") args.writeIndex = true;
    else fail(`Unbekanntes Argument: ${token}`);
  }
  if (!args.input) fail("Bitte --input <pfad/zur/datei.json> angeben.");
  return args;
}

function assertOnlyKeys(obj, allowed, label, errors) {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    errors.push(`${label} muss ein JSON-Objekt sein.`);
    return false;
  }
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) errors.push(`${label}: unzulässiges Feld '${key}' (additionalProperties: false).`);
  }
  return true;
}

function assertFiniteNumber(val, min, max, label, errors) {
  if (typeof val !== "number" || !Number.isFinite(val) || val < min || val > max) {
    errors.push(`${label} muss eine Zahl im Bereich [${min}, ${max}] sein.`);
    return false;
  }
  return true;
}

function validateSubmission(payload) {
  const errors = [];
  if (!assertOnlyKeys(payload, ALLOWED_TOP_KEYS, "root", errors)) return errors;
  if (payload.schema_version !== "2.2.0") errors.push("schema_version muss exakt '2.2.0' sein.");
  if (typeof payload.engine_commit !== "string" || !COMMIT_RE.test(payload.engine_commit)) {
    errors.push("engine_commit muss ein voller Hex-Git-SHA (40 Zeichen) sein.");
  }
  if (typeof payload.seed !== "number" || !Number.isInteger(payload.seed) || payload.seed < 0 || payload.seed > 4294967295) {
    errors.push("seed muss eine Ganzzahl zwischen 0 und 4294967295 sein.");
  }
  if (!Array.isArray(payload.actions) || payload.actions.length < 1 || payload.actions.length > MAX_ACTIONS) {
    errors.push(`actions muss ein Array mit 1 bis ${MAX_ACTIONS} Einträgen sein.`);
  } else {
    const declaredHubs = new Set();
    const seenHubActions = new Set();
    const seenCorridorPairs = new Set();
    for (const action of payload.actions) {
      if (action && action.type === "build_hub" && typeof action.hubId === "string") declaredHubs.add(action.hubId);
    }
    payload.actions.forEach((action, idx) => {
      const label = `actions[${idx}]`;
      if (typeof action !== "object" || action === null || Array.isArray(action)) {
        errors.push(`${label} muss ein Objekt sein.`);
        return;
      }
      switch (action.type) {
        case "build_hub":
          assertOnlyKeys(action, new Set(["type", "hubId"]), label, errors);
          if (typeof action.hubId !== "string" || !ID_RE.test(action.hubId)) errors.push(`${label}.hubId ist ungültig.`);
          else if (seenHubActions.has(action.hubId)) errors.push(`${label}: doppelter build_hub für '${action.hubId}'.`);
          else seenHubActions.add(action.hubId);
          break;
        case "build_corridor": {
          assertOnlyKeys(action, new Set(["type", "fromHubId", "toHubId"]), label, errors);
          if (typeof action.fromHubId !== "string" || !ID_RE.test(action.fromHubId)) errors.push(`${label}.fromHubId ist ungültig.`);
          if (typeof action.toHubId !== "string" || !ID_RE.test(action.toHubId)) errors.push(`${label}.toHubId ist ungültig.`);
          if (action.fromHubId === action.toHubId) errors.push(`${label}: Selbstschleife fromHubId==toHubId ist unzulässig.`);
          if (typeof action.fromHubId === "string" && typeof action.toHubId === "string") {
            for (const [field, hid] of [["fromHubId", action.fromHubId], ["toHubId", action.toHubId]]) {
              if (ID_RE.test(hid) && !declaredHubs.has(hid)) errors.push(`${label}.${field}: Hub '${hid}' wurde nicht über build_hub deklariert.`);
            }
            const key = [action.fromHubId, action.toHubId].sort().join("|");
            if (seenCorridorPairs.has(key)) errors.push(`${label}: doppelte (gerichtungsunabhängige) build_corridor-Action ${action.fromHubId}<->${action.toHubId}.`);
            else seenCorridorPairs.add(key);
          }
          break;
        }
        case "set_logistics_anchor":
          assertOnlyKeys(action, new Set(["type", "hubId", "anchor"]), label, errors);
          if (typeof action.hubId !== "string" || !ID_RE.test(action.hubId)) errors.push(`${label}.hubId ist ungültig.`);
          else if (!declaredHubs.has(action.hubId)) errors.push(`${label}.hubId: Hub '${action.hubId}' wurde nicht über build_hub deklariert.`);
          if (!ALLOWED_ANCHORS.has(action.anchor)) errors.push(`${label}.anchor muss port, rail_freight oder concrete_plant sein.`);
          break;
        case "toggle_dark_fiber":
          assertOnlyKeys(action, new Set(["type", "enabled", "activeLengthKm", "contractedIruShare"]), label, errors);
          if (typeof action.enabled !== "boolean") errors.push(`${label}.enabled muss boolean sein.`);
          if ("activeLengthKm" in action) assertFiniteNumber(action.activeLengthKm, 0, 20000, `${label}.activeLengthKm`, errors);
          assertFiniteNumber(action.contractedIruShare, 0, 1, `${label}.contractedIruShare`, errors);
          break;
        case "set_waste_heat_station":
          assertOnlyKeys(action, new Set(["type", "hubId", "enabled", "localNetworkDistanceKm", "offtakeContracted"]), label, errors);
          if (typeof action.hubId !== "string" || !ID_RE.test(action.hubId)) errors.push(`${label}.hubId ist ungültig.`);
          else if (!declaredHubs.has(action.hubId)) errors.push(`${label}.hubId: Hub '${action.hubId}' wurde nicht über build_hub deklariert.`);
          if (typeof action.enabled !== "boolean") errors.push(`${label}.enabled muss boolean sein.`);
          assertFiniteNumber(action.localNetworkDistanceKm, 0, 100, `${label}.localNetworkDistanceKm`, errors);
          if (typeof action.offtakeContracted !== "boolean") errors.push(`${label}.offtakeContracted muss boolean sein.`);
          break;
        case "reserve_h2_row":
          assertOnlyKeys(action, new Set(["type", "enabled", "reservedLengthKm", "commodity", "externalFidConfirmed", "decoupledPermitting", "kksAssessmentStatus"]), label, errors);
          if (typeof action.enabled !== "boolean") errors.push(`${label}.enabled muss boolean sein.`);
          assertFiniteNumber(action.reservedLengthKm, 0, 20000, `${label}.reservedLengthKm`, errors);
          if (!ALLOWED_COMMODITIES.has(action.commodity)) errors.push(`${label}.commodity ist ungültig.`);
          if (typeof action.decoupledPermitting !== "boolean") errors.push(`${label}.decoupledPermitting muss boolean sein.`);
          if ("externalFidConfirmed" in action && typeof action.externalFidConfirmed !== "boolean") errors.push(`${label}.externalFidConfirmed muss boolean sein.`);
          if ("kksAssessmentStatus" in action && !ALLOWED_KKS.has(action.kksAssessmentStatus)) errors.push(`${label}.kksAssessmentStatus ist ungültig.`);
          break;
        default:
          errors.push(`${label}.type '${action.type}' ist nicht erlaubt.`);
      }
    });
  }

  const cs = payload.claimed_summary;
  if (assertOnlyKeys(cs, new Set(["bankability", "system_impact", "regional_pull", "execution_readiness"]), "claimed_summary", errors)) {
    if (assertOnlyKeys(cs.bankability, new Set(["dscr_base", "dscr_opt", "base_dscr_unchanged", "debt_sizing_basis", "multi_utility_opt_delta_mio_y"]), "claimed_summary.bankability", errors)) {
      assertFiniteNumber(cs.bankability.dscr_base, 0, 100, "bankability.dscr_base", errors);
      assertFiniteNumber(cs.bankability.dscr_opt, 0, 100, "bankability.dscr_opt", errors);
      if (cs.bankability.base_dscr_unchanged !== true) errors.push("claimed_summary.bankability.base_dscr_unchanged muss true sein.");
      if (cs.bankability.debt_sizing_basis !== "base_only") errors.push("claimed_summary.bankability.debt_sizing_basis muss 'base_only' sein.");
      if ("multi_utility_opt_delta_mio_y" in cs.bankability) assertFiniteNumber(cs.bankability.multi_utility_opt_delta_mio_y, 0, 1000, "bankability.multi_utility_opt_delta_mio_y", errors);
    }
    if (assertOnlyKeys(cs.system_impact, new Set(["trucks_shifted_per_day", "hvdc_transit_gw", "included_in_core_freight_and_power"]), "claimed_summary.system_impact", errors)) {
      assertFiniteNumber(cs.system_impact.trucks_shifted_per_day, 0, 500000, "system_impact.trucks_shifted_per_day", errors);
      assertFiniteNumber(cs.system_impact.hvdc_transit_gw, 0, 500, "system_impact.hvdc_transit_gw", errors);
      if (cs.system_impact.included_in_core_freight_and_power !== false) errors.push("system_impact.included_in_core_freight_and_power muss false sein.");
    }
    if (assertOnlyKeys(cs.regional_pull, new Set(["connected_hub_count", "catchup_hub_count", "drain_hub_count", "additional_hub_pull_included"]), "claimed_summary.regional_pull", errors)) {
      for (const key of ["connected_hub_count", "catchup_hub_count", "drain_hub_count"]) {
        const val = cs.regional_pull[key];
        if (!Number.isInteger(val) || val < 0 || val > 250) errors.push(`regional_pull.${key} muss eine Ganzzahl im Bereich [0, 250] sein.`);
      }
      if (cs.regional_pull.additional_hub_pull_included !== false) errors.push("regional_pull.additional_hub_pull_included muss false sein.");
    }
    if (assertOnlyKeys(cs.execution_readiness, new Set(["permitting_risk_level", "decoupled_from_core_build", "blocking_flags"]), "claimed_summary.execution_readiness", errors)) {
      if (!ALLOWED_RISK_LEVELS.has(cs.execution_readiness.permitting_risk_level)) errors.push("execution_readiness.permitting_risk_level ist ungültig.");
      if (typeof cs.execution_readiness.decoupled_from_core_build !== "boolean") errors.push("execution_readiness.decoupled_from_core_build muss boolean sein.");
      if (!Array.isArray(cs.execution_readiness.blocking_flags)) errors.push("execution_readiness.blocking_flags muss ein Array sein.");
      else for (const flag of cs.execution_readiness.blocking_flags) if (!ALLOWED_FLAGS.has(flag)) errors.push(`Unzulässiges blocking_flag: '${flag}'.`);
    }
  }
  return errors;
}

function canonicalStringify(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function computeRunId(payload) {
  const hashBasis = { schema_version: payload.schema_version, engine_commit: payload.engine_commit, seed: payload.seed, actions: payload.actions };
  return crypto.createHash("sha256").update(canonicalStringify(hashBasis), "utf8").digest("hex");
}

function compareSummary(claimed, actual) {
  const diffs = [];
  const checkNum = (name, c, a) => {
    if (typeof a !== "number" || !Number.isFinite(a) || Math.abs(c - a) > NUMERIC_TOLERANCE) diffs.push(`${name}: claimed=${c}, computed=${a}`);
  };
  checkNum("bankability.dscr_base", claimed.bankability.dscr_base, actual.axes.bankability.multiUtility.dscrBase);
  checkNum("bankability.dscr_opt", claimed.bankability.dscr_opt, actual.axes.bankability.multiUtility.dscrOpt);
  checkNum("system_impact.trucks_shifted_per_day", claimed.system_impact.trucks_shifted_per_day, actual.axes.systemImpact.trucksShiftedPerDay);
  checkNum("system_impact.hvdc_transit_gw", claimed.system_impact.hvdc_transit_gw, actual.axes.systemImpact.hvdcTransitGw);
  const checkInt = (name, c, a) => {
    if (!Number.isInteger(c) || c !== a) diffs.push(`${name}: claimed=${c}, computed=${a}`);
  };
  checkInt("regional_pull.connected_hub_count", claimed.regional_pull.connected_hub_count, actual.axes.regionalPull.connectedHubCount);
  checkInt("regional_pull.catchup_hub_count", claimed.regional_pull.catchup_hub_count, actual.axes.regionalPull.catchupHubCount);
  checkInt("regional_pull.drain_hub_count", claimed.regional_pull.drain_hub_count, actual.axes.regionalPull.drainHubCount);
  if (claimed.execution_readiness.permitting_risk_level !== actual.axes.executionReadiness.multiUtility.permittingRiskLevel) {
    diffs.push(`execution_readiness.permitting_risk_level: claimed=${claimed.execution_readiness.permitting_risk_level}, computed=${actual.axes.executionReadiness.multiUtility.permittingRiskLevel}`);
  }
  if (claimed.execution_readiness.decoupled_from_core_build !== actual.axes.executionReadiness.multiUtility.decoupledFromCoreBuild) {
    diffs.push(`execution_readiness.decoupled_from_core_build: claimed=${claimed.execution_readiness.decoupled_from_core_build}, computed=${actual.axes.executionReadiness.multiUtility.decoupledFromCoreBuild}`);
  }
  if ("multi_utility_opt_delta_mio_y" in claimed.bankability) {
    checkNum("bankability.multi_utility_opt_delta_mio_y", claimed.bankability.multi_utility_opt_delta_mio_y, actual.axes.bankability.multiUtility.cfadsOptDeltaMioPerYear);
  }
  if (actual.multiUtilityInvariants?.baseDscrExcludesWasteHeatAndRow !== true) diffs.push("Invariante verletzt: baseDscrExcludesWasteHeatAndRow !== true");
  if (actual.multiUtilityInvariants?.coreEnpvUnchanged !== true) diffs.push("Invariante verletzt: coreEnpvUnchanged !== true");
  if (actual.multiUtilityInvariants?.noDoubleCountedHubPull !== true) diffs.push("Invariante verletzt: noDoubleCountedHubPull !== true");
  if (actual.axes.bankability.multiUtility.spvIsolationStatus !== "isolated") diffs.push("SPV-Isolation verletzt.");
  const cFlags = [...claimed.execution_readiness.blocking_flags].sort().join(",");
  const aFlags = [...(actual.axes.executionReadiness.multiUtility.blockingFlags || [])].sort().join(",");
  if (cFlags !== aFlags) diffs.push(`blocking_flags: claimed=[${cFlags}], computed=[${aFlags}]`);
  return diffs;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!fs.existsSync(args.input)) fail(`Eingabedatei nicht gefunden: ${args.input}`);
  const raw = fs.readFileSync(args.input);
  if (raw.length > MAX_BYTES) fail(`Datei überschreitet das 32-KB-Limit (${raw.length} Bytes).`);
  let payload;
  try { payload = JSON.parse(raw.toString("utf8")); } catch (err) { fail(`Ungültiges JSON: ${err.message}`); }
  const schemaErrors = validateSubmission(payload);
  if (schemaErrors.length > 0) fail("Schema-Validierung fehlgeschlagen", schemaErrors);
  if (args.verifyCommit !== null) {
    let expectedCommit = args.verifyCommit;
    if (expectedCommit === "HEAD") {
      try {
        expectedCommit = execFileSync("git", ["-C", ROOT, "rev-parse", "HEAD"], {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"]
        }).trim().toLowerCase();
      } catch (err) {
        fail("--verify-commit: Git-HEAD konnte nicht ermittelt werden.");
      }
    }
    if (!COMMIT_RE.test(expectedCommit)) fail("--verify-commit muss ein voller 40-stelliger Hex-Git-SHA (oder HEAD) sein.");
    if (payload.engine_commit !== expectedCommit) {
      fail("engine_commit stimmt nicht mit dem geprüften Engine-Commit überein", [
        `payload.engine_commit=${payload.engine_commit}`,
        `verify_commit=${expectedCommit}`
      ]);
    }
  } else {
    console.error("HINWEIS: --verify-commit nicht gesetzt; engine_commit wird nur syntaktisch geprüft (lokal/Smoke).");
  }
  const runId = computeRunId(payload);
  let index = { schema_version: "2.2.0", runs: [] };
  if (fs.existsSync(args.indexPath)) {
    index = JSON.parse(fs.readFileSync(args.indexPath, "utf8"));
    if (index.runs.some((r) => r.run_id === runId)) fail(`Duplikat erkannt: run_id ${runId} ist bereits in ${path.basename(args.indexPath)} verzeichnet.`);
  }
  if (!fs.existsSync(args.engineModule)) fail(`Engine-Modul fehlt: ${args.engineModule}`);
  const { evaluateFreeBuildPlan, buildEngineInputFromActions } = await import(args.engineModule);
  if (typeof evaluateFreeBuildPlan !== "function") fail(`Export 'evaluateFreeBuildPlan' fehlt in ${args.engineModule}`);
  if (typeof buildEngineInputFromActions !== "function") fail(`Export 'buildEngineInputFromActions' fehlt in ${args.engineModule}`);
  let powerGridStatus = "pending_offline_run";
  try {
    const surrogate = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "calibration_surrogate.json"), "utf8"));
    if (typeof surrogate?.power_grid_pypsa?.status === "string") powerGridStatus = surrogate.power_grid_pypsa.status;
  } catch { /* fail-safe default */ }
  const engineInput = buildEngineInputFromActions(payload.actions, payload.seed, powerGridStatus);
  const actual = evaluateFreeBuildPlan(engineInput);
  const diffs = compareSummary(payload.claimed_summary, actual);
  if (diffs.length > 0) fail("Nachrechnung weicht von claimed_summary ab", diffs);
  const record = {
    run_id: runId,
    engine_commit: payload.engine_commit,
    seed: payload.seed,
    action_count: payload.actions.length,
    verified_at: new Date().toISOString(),
    engine_commit_verified: args.verifyCommit !== null,
    verifier_schema: "community_run/2.2.0-hardened",
    summary: {
      dscr_base: actual.axes.bankability.multiUtility.dscrBase,
      dscr_opt: actual.axes.bankability.multiUtility.dscrOpt,
      trucks_shifted_per_day: actual.axes.systemImpact.trucksShiftedPerDay,
      hvdc_transit_gw: actual.axes.systemImpact.hvdcTransitGw,
      permitting_risk_level: actual.axes.executionReadiness.multiUtility.permittingRiskLevel,
      decoupled_from_core_build: actual.axes.executionReadiness.multiUtility.decoupledFromCoreBuild
    }
  };
  if (args.writeIndex) {
    index.runs.push(record);
    fs.mkdirSync(path.dirname(args.indexPath), { recursive: true });
    fs.writeFileSync(args.indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");
  }
  console.log(JSON.stringify({
    status: "verified",
    run_id: runId,
    wrote_index: args.writeIndex,
    engine_commit_verified: args.verifyCommit !== null,
    regional_pull: actual.axes.regionalPull,
    permitting_risk_level: actual.axes.executionReadiness.multiUtility.permittingRiskLevel
  }, null, 2));
}
main().catch((err) => fail(`Unerwarteter Verifier-Fehler: ${err.message}`));

#!/usr/bin/env python3
"""Fail-closed tests for the 23-zone PyPSA overlay (stdlib-only unless heavy deps exist)."""
from __future__ import annotations

import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PYDIR = ROOT / "calibration" / "pypsa"
MANIFEST = PYDIR / "input_manifest.json"
INPUTS = PYDIR / "inputs"


class PyPSA23ZoneTests(unittest.TestCase):
    def test_exporter_dry_run_works_without_pypsa(self):
        proc = subprocess.run(
            [sys.executable, str(PYDIR / "export_surrogate.py"), "--dry-run"],
            cwd=str(ROOT), capture_output=True, text=True, timeout=60,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertIn("export_surrogate.py --dry-run", proc.stdout)

    def test_surrogate_validator_accepts_live_ssot(self):
        proc = subprocess.run(
            ["node", "scripts/validate_calibration_surrogate.mjs", "--check"],
            cwd=str(ROOT), capture_output=True, text=True, timeout=60,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + proc.stdout)
        self.assertIn("power_grid_pypsa=", proc.stdout)

    def test_exporter_default_paths_point_to_outputs_dir(self):
        sys.path.insert(0, str(PYDIR))
        import export_surrogate  # noqa: E402
        self.assertEqual(export_surrogate.DEFAULT_BASELINE.relative_to(ROOT).as_posix(), "calibration/pypsa/outputs/baseline_nep.nc")
        self.assertEqual(export_surrogate.DEFAULT_JOINT.relative_to(ROOT).as_posix(), "calibration/pypsa/outputs/joint_tsb_stage5.nc")

    def test_fallback_joint_band_is_ordered_for_both_savings_signs(self):
        sys.path.insert(0, str(PYDIR))
        import export_surrogate  # noqa: E402
        for baseline, joint in [(120.0, 100.0), (100.0, 120.0), (100.0, 100.0)]:
            j_min, j_max = export_surrogate._fallback_joint_band(baseline, joint, 20.0)
            self.assertLessEqual(j_min, joint)
            self.assertLessEqual(joint, j_max)
            savings_min = baseline - j_max
            savings_base = baseline - joint
            savings_max = baseline - j_min
            self.assertLessEqual(savings_min, savings_base)
            self.assertLessEqual(savings_base, savings_max)
            self.assertAlmostEqual(savings_max - savings_base, abs(savings_base) * 0.2)
            self.assertAlmostEqual(savings_base - savings_min, abs(savings_base) * 0.2)

    def test_n1_screening_does_not_silently_skip_failed_contingencies(self):
        try:
            import pandas  # noqa: F401
            import numpy  # noqa: F401
            import pypsa  # noqa: F401
        except ImportError:
            self.skipTest("pypsa/pandas fehlen in System-Python")
        sys.path.insert(0, str(PYDIR))
        import run_23zone_8760h as run  # noqa: E402
        grid = {"ac_edges": [{"id": "ac_de_ch", "coupling": True}], "hvdc_edges": [], "converters": []}
        orig_build = run.build_network
        orig_solve = run.solve_lopf
        import pandas as pd
        class FakeNetwork:
            lines = pd.DataFrame({"s_nom": [100.0]}, index=["ac_de_ch"])
        def fake_build(*args, **kwargs):
            return FakeNetwork(), {}
        def boom(*args, **kwargs):
            raise RuntimeError("synthetic solver failure")
        run.build_network = fake_build
        run.solve_lopf = boom
        try:
            with self.assertRaisesRegex(RuntimeError, "N-1-Screening unvollstaendig.*synthetic solver failure"):
                run.run_n1_screening(grid, {}, "baseline_nep", 5, set())
        finally:
            run.build_network = orig_build
            run.solve_lopf = orig_solve

    def test_schema_declares_power_grid_pypsa_fail_closed(self):
        schema = json.loads((ROOT / "schemas" / "calibration_surrogate.v1.schema.json").read_text(encoding="utf-8"))
        block = schema["properties"]["power_grid_pypsa"]
        self.assertEqual(block["properties"]["model_class"]["const"], "pypsa_23zone_overlay")
        self.assertEqual(block["properties"]["scope"]["const"], "23_zone_8760h_dc_lopf_not_full_pypsa_eur")
        self.assertIn("interpretation", schema["properties"]["traffic_baulos0_sumo"]["required"])

    def test_manifest_verification_if_inputs_present(self):
        if not MANIFEST.exists():
            self.skipTest("input_manifest.json fehlt")
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        missing = [e["rel_path"] for e in manifest.get("files", {}).values() if not (PYDIR / e["rel_path"]).exists()]
        if missing:
            self.skipTest(f"Rohinputs nicht lokal vorhanden (git-ignored): {len(missing)} Dateien")
        proc = subprocess.run(
            [sys.executable, str(PYDIR / "fetch_inputs.py"), "--verify-only"],
            cwd=str(ROOT), capture_output=True, text=True, timeout=60,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + proc.stdout)
        self.assertIn("VERIFY OK", proc.stdout)

    def test_zone_mapping_covers_all_23_zones(self):
        try:
            import numpy  # noqa: F401
            import pandas  # noqa: F401
        except ImportError:
            self.skipTest("numpy/pandas fehlen in System-Python (nur .venv-pypsa)")
        sys.path.insert(0, str(PYDIR))
        import zone_mapping as zm  # noqa: E402
        grid = json.loads((ROOT / "data" / "power_grid.json").read_text(encoding="utf-8"))
        weights = zm._extract_zone_weights(grid)
        self.assertEqual(set(weights.keys()), {z["id"] for z in grid["zones"]})
        self.assertEqual(len(weights), 23)
        self.assertEqual(weights["DE_S"][0], "DE")
        self.assertEqual(weights["IT_N"][0], "IT")

    def test_23zone_dry_run_and_mini_lopf_if_venv_ready(self):
        if not MANIFEST.exists():
            self.skipTest("input_manifest.json fehlt")
        manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
        if any(not (PYDIR / e["rel_path"]).exists() for e in manifest.get("files", {}).values()):
            self.skipTest("Rohinputs fehlen lokal (git-ignored)")
        try:
            import pypsa  # noqa: F401
            import xarray  # noqa: F401
        except ImportError:
            self.skipTest("pypsa/xarray fehlen in System-Python (nur .venv-pypsa)")
        proc = subprocess.run(
            [sys.executable, str(PYDIR / "run_23zone_8760h.py"), "--dry-run"],
            cwd=str(ROOT), capture_output=True, text=True, timeout=180,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr + proc.stdout)
        self.assertIn("DRY-RUN OK: 23 Zonen", proc.stdout)

        # Mini-LOPF mit 24 Snapshots (kein voller 8760-h-Solve im Unit-Test)
        sys.path.insert(0, str(PYDIR))
        import run_23zone_8760h as run  # noqa: E402
        import warnings
        warnings.filterwarnings("ignore")
        grid = json.loads((ROOT / "data" / "power_grid.json").read_text(encoding="utf-8"))
        inputs = run.load_2019_inputs(grid, manifest, PYDIR)
        self.assertEqual(run.HIGHS_OPTIONS["threads"], 1, "OOM-Härtung: threads=1")
        snapshots = run._snapshots()[:24]
        net, meta = run.build_network(grid, inputs, mode="joint_tsb_stage5", stage=5, snapshots=snapshots)
        self.assertIn("converter_link_map", meta)
        obj = run.solve_lopf(
            net, "mini-joint-net", grid=grid,
            link_map=meta["converter_link_map"], enforce_converter_limits=True,
        )
        self.assertGreater(obj, 0.0)
        gen_gwh = float(net.generators_t.p.sum().sum()) / 1000.0
        load_gwh = float(net.loads_t.p_set.sum().sum()) / 1000.0
        self.assertGreaterEqual(gen_gwh + 1e-6, load_gwh, "links must not create energy")
        self.assertGreater(float(run.compute_curtailment_gwh(net)), 0.0)
        conv_loading = run.compute_converter_loading_series(net, grid, meta["converter_link_map"])
        self.assertLessEqual(float(conv_loading.max()), 100.0 + 1e-6, "converter_gw cap must bind")

        # Kupferplatten-Marktlauf: zwei gerichtete Links dürfen keine Energie erzeugen.
        market, _ = run.build_network(grid, inputs, mode="baseline_nep", stage=5,
                                      copperplate=True, snapshots=snapshots)
        market_obj = run.solve_lopf(market, "mini-baseline-market", enforce_converter_limits=False)
        self.assertGreater(market_obj, 0.0)
        market_gen = float(market.generators_t.p.sum().sum())
        market_load = float(market.loads_t.p_set.sum().sum())
        self.assertGreaterEqual(market_gen + 1.0, market_load, "copperplate links must not create energy")
        self.assertLess(abs(market_gen - market_load) / max(market_load, 1.0), 1e-3)


if __name__ == "__main__":
    unittest.main()

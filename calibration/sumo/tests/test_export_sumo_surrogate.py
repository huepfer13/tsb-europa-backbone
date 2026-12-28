"""Stdlib unit tests for the SUMO XML parser/sanity checks (review M5)."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export_sumo_surrogate as exporter  # noqa: E402


SUMMARY_OK = """<?xml version="1.0" encoding="UTF-8"?>
<summary>
  <step time="50.00" loaded="4" inserted="3" running="2" waiting="1" ended="1" arrived="1" teleports="0"/>
  <step time="100.00" loaded="4" inserted="3" running="1" waiting="1" ended="2" arrived="2" teleports="0"/>
</summary>
"""

TRIPINFO_OK = """<?xml version="1.0" encoding="UTF-8"?>
<tripinfo>
  <tripinfo id="car_1" vType="car" depart="0" departDelay="0" arrival="20" duration="20" routeLength="500" timeLoss="1"/>
  <tripinfo id="truck_done" vType="truck" depart="0" departDelay="2" arrival="50" duration="500" routeLength="10000" timeLoss="10"/>
  <tripinfo id="truck_running" vType="truck" depart="0" departDelay="1" arrival="-1" duration="100" routeLength="5000" timeLoss="5"/>
  <tripinfo id="truck_waiting" vType="truck" depart="-1" departDelay="50" arrival="-1" duration="0" routeLength="0" timeLoss="0"/>
</tripinfo>
"""

DETECTORS_OK = """<?xml version="1.0" encoding="UTF-8"?>
<detector>
  <interval id="det_9753_l0" begin="0" end="100" nVehContrib="400"/>
  <interval id="det_9753_l1" begin="0" end="100" nVehContrib="100"/>
</detector>
"""


class ParserTests(unittest.TestCase):
    def _write_run(self, root: Path, tripinfo: str = TRIPINFO_OK, summary: str = SUMMARY_OK) -> Path:
        root.mkdir(parents=True, exist_ok=True)
        (root / "summary.xml").write_text(summary, encoding="utf-8")
        (root / "tripinfo.xml").write_text(tripinfo, encoding="utf-8")
        (root / "detectors.xml").write_text(DETECTORS_OK, encoding="utf-8")
        return root

    def test_loaded_trucks_include_running_and_waiting_not_only_completed(self):
        with tempfile.TemporaryDirectory() as tmp:
            run = self._write_run(Path(tmp) / "run")
            metrics = exporter._parse_sumo_run(run)
            self.assertEqual(metrics["summary_loaded_day"], 3456)  # 4 vehicles * 864
            self.assertEqual(metrics["trucks_loaded_day"], 2592)  # 3 trucks * 864, incl. unfinished/waiting
            self.assertEqual(metrics["truck_completed_share_pct"], 33.33)
            self.assertEqual(metrics["truck_completed_day"], 864)
            self.assertEqual(metrics["truck_running_day"], 864)
            self.assertEqual(metrics["truck_waiting_day"], 864)
            self.assertEqual(metrics["truck_delay_hours_day"], 16.32)  # (timeLoss+departDelay) over all 3 trucks
            self.assertEqual(metrics["truck_mean_speed_kmh"], 72.0)  # completed trip only
            self.assertEqual(metrics["insertion_queue_max_trucks"], 1)
            self.assertEqual(metrics["detector_by_station"], {"9753": 500.0})

    def test_incomplete_tripinfo_fails_closed(self):
        broken = "\n".join(line for line in TRIPINFO_OK.splitlines() if "truck_waiting" not in line)
        with tempfile.TemporaryDirectory() as tmp:
            run = self._write_run(Path(tmp) / "run", tripinfo=broken)
            with self.assertRaises(ValueError) as ctx:
                exporter._parse_sumo_run(run)
            self.assertIn("tripinfo unvollständig", str(ctx.exception))

    def test_detector_sanity_checks_baseline_reference_tolerance(self):
        config = {
            "calibration_stations": [
                {"bast_id": "9753", "highway": "A6", "dtv_kfz_24h": 450.0},
            ]
        }
        metrics = {"baseline_0pct": {"detector_by_station": {"9753": 500.0}}}
        exporter.validate_detector_sanity(metrics, config)
        metrics["baseline_0pct"]["detector_by_station"]["9753"] = 100.0
        with self.assertRaises(ValueError):
            exporter.validate_detector_sanity(metrics, config)


if __name__ == "__main__":
    unittest.main()

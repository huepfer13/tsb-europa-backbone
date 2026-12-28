"""Stdlib unit tests for deterministic SUMO network post-processing helpers."""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build_network as builder  # noqa: E402


NET_FIXTURE = """<?xml version="1.0" encoding="UTF-8"?>
<net>
  <edge id="ramp" type="highway.motorway_link"/>
  <edge id="main" type="highway.motorway"/>
  <edge id="target" type="highway.motorway"/>
  <edge id="other" type="highway.motorway"/>
  <connection from="ramp" to="target" fromLane="0" toLane="0" dir="s" state="m"/>
  <connection from="main" to="target" fromLane="0" toLane="0" dir="s" state="M"/>
  <connection from="ramp" to="other" fromLane="1" toLane="0" dir="l" state="m"/>
</net>
"""


class BuildNetworkTests(unittest.TestCase):
    def test_straight_motorway_minor_connection_becomes_zipper(self):
        with tempfile.TemporaryDirectory() as tmp:
            net = Path(tmp) / "net.xml"
            net.write_text(NET_FIXTURE, encoding="utf-8")
            patched = builder.apply_motorway_zipper_merges(net)
            text = net.read_text(encoding="utf-8")
            self.assertEqual(patched, 1)
            self.assertIn('from="ramp" to="target" fromLane="0" toLane="0" dir="s" state="Z"', text)
            self.assertIn('from="main" to="target" fromLane="0" toLane="0" dir="s" state="M"', text)
            self.assertIn('from="ramp" to="other" fromLane="1" toLane="0" dir="l" state="m"', text)

    def test_connection_overrides_add_second_feed_lane_for_funnel(self):
        net_fixture = """<?xml version="1.0" encoding="UTF-8"?>
<net>
  <edge id="a"><lane id="a_0"/><lane id="a_1"/></edge>
  <edge id="b"><lane id="b_0"/><lane id="b_1"/></edge>
  <edge id="c"><lane id="c_0"/><lane id="c_1"/></edge>
  <connection from="a" to="b" fromLane="0" toLane="0"/>
  <connection from="a" to="b" fromLane="0" toLane="1"/>
  <connection from="b" to="c" fromLane="0" toLane="0"/>
  <connection from="b" to="c" fromLane="1" toLane="1"/>
</net>
"""
        with tempfile.TemporaryDirectory() as tmp:
            net = Path(tmp) / "net.xml"
            net.write_text(net_fixture, encoding="utf-8")
            overrides = builder.compute_connection_overrides(net, {"r": ["a", "b", "c"]})
            self.assertEqual(overrides, [{"from": "a", "to": "b", "fromLane": "1", "toLane": "1"}])
            out = Path(tmp) / "overrides.xml"
            builder.write_connection_overrides(out, overrides)
            self.assertIn('<connection from="a" to="b" fromLane="1" toLane="1"/>', out.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()

#!/usr/bin/env python3
"""Live-Stromdaten-Collector für den TSB Europa-Backbone (Fraunhofer ISE Energy-Charts).

Zieht API-Key-frei die aktuelle Wind-/Solar-Erzeugung (GW) für de, cz, pl, fr,
nl, at und ch über https://api.energy-charts.info/public_power?country=<cc>
sowie grenzüberschreitende Flüsse über https://api.energy-charts.info/cbet?country=de.

Das Ergebnis wird als Objekt `power_snapshot` in data/live_snapshot.json
geschrieben, ohne die bestehenden Autobahn-Daten zu überschreiben. Nur
Python-Standardbibliothek. Robuster Timeout-/Offline-Fallback auf plausible
Modellannahmen mit status="fallback".

Aufruf:
    python3 scripts/fetch_live_power.py
    python3 scripts/fetch_live_power.py --offline   # nur Fallback schreiben
"""

from __future__ import annotations

import argparse
import json
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

API_BASE = "https://api.energy-charts.info"
SOURCE_LABEL = "Fraunhofer ISE Energy-Charts API (public_power, cbet) – offene Daten ohne API-Key"
ATTRIBUTION = "Fraunhofer ISE / Energy-Charts.info – öffentliche Stromerzeugungs- und Grenzhandelsdaten"
USER_AGENT = "TSB-Europa-Backbone-PowerCollector/1.0 (+https://github.com/)"
COUNTRIES = ["de", "cz", "pl", "fr", "nl", "at", "ch"]
COUNTRY_NAMES = {
    "de": "Deutschland", "cz": "Tschechien", "pl": "Polen", "fr": "Frankreich",
    "nl": "Niederlande", "at": "Österreich", "ch": "Schweiz",
}
# Plausible Fallback-Werte [Modellannahme] für Offline/API-Ausfall (GW)
FALLBACK_COUNTRIES: dict[str, dict[str, float]] = {
    "de": {"wind_gw": 18.5, "solar_gw": 9.0, "net_export_gw": 3.2},
    "cz": {"wind_gw": 0.6, "solar_gw": 1.8, "net_export_gw": -1.1},
    "pl": {"wind_gw": 2.2, "solar_gw": 3.5, "net_export_gw": 0.8},
    "fr": {"wind_gw": 6.5, "solar_gw": 5.0, "net_export_gw": 2.0},
    "nl": {"wind_gw": 4.5, "solar_gw": 2.8, "net_export_gw": 1.2},
    "at": {"wind_gw": 1.2, "solar_gw": 1.5, "net_export_gw": -0.4},
    "ch": {"wind_gw": 0.2, "solar_gw": 1.2, "net_export_gw": -1.5},
}
METHOD = (
    "Energy-Charts public_power (MW) wird je Land zu Wind- (onshore+offshore) und "
    "Solar-GW aufsummiert (letzter gültiger Zeitpunkt); cbet?country=de liefert "
    "grenzüberschreitende Flüsse, daraus Nettoexport je Nachbarland. Bei Timeout/Fehler "
    "oder --offline werden plausible Fallback-Werte [Modellannahme] mit status=fallback geschrieben."
)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def repo_root() -> Path:
    return Path(__file__).resolve().parent.parent


def fetch_json(url: str, timeout: float) -> Any:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        charset = response.headers.get_content_charset() or "utf-8"
        payload = response.read().decode(charset, errors="replace")
    return json.loads(payload)


def latest_number(values: Any) -> float | None:
    """Liefert den letzten gültigen Zahlenwert einer Zeitreihe (oder Zahl direkt)."""
    if isinstance(values, (int, float)) and not isinstance(values, bool):
        return float(values)
    if isinstance(values, dict):
        # Manche Antworten liefern {"data": [...]} oder {"values": [...]}
        for key in ("data", "values", "value", "latest"):
            if key in values:
                val = latest_number(values[key])
                if val is not None:
                    return val
        return None
    if isinstance(values, list):
        for item in reversed(values):
            val = latest_number(item)
            if val is not None:
                return val
    return None


def series_entries(payload: Any) -> list[tuple[str, Any]]:
    """Normalisiert verschiedene Energy-Charts-Antwortformen zu (Name, Zeitreihe)-Paaren."""
    out: list[tuple[str, Any]] = []
    if isinstance(payload, list):
        for item in payload:
            if isinstance(item, dict):
                name = item.get("name") or item.get("type") or item.get("label") or ""
                data = item.get("data")
                if data is None:
                    data = item.get("values")
                if data is None:
                    data = item.get("series")
                if data is not None:
                    out.append((str(name), data))
        if not out and payload and all(isinstance(x, dict) for x in payload):
            # Liste von {name: series}-Objekten
            for item in payload:
                for k, v in item.items():
                    if k.lower() not in ("unix_seconds", "time", "timestamp"):
                        out.append((str(k), v))
        return out
    if not isinstance(payload, dict):
        return out
    for container_key in ("production_types", "productionTypes", "series", "data", "public_power"):
        container = payload.get(container_key)
        if isinstance(container, list):
            out.extend(series_entries(container))
            if out:
                return out
        elif isinstance(container, dict):
            # Entweder {Name: [Werte]} oder {Name: {"data": [...]}}
            for k, v in container.items():
                if isinstance(v, list) and v and all(isinstance(x, (int, float, type(None))) for x in v[:20]):
                    out.append((str(k), v))
                elif isinstance(v, dict) and ("data" in v or "values" in v):
                    out.append((str(k), v.get("data", v.get("values"))))
            if out:
                return out
    # Fallback: Serie direkt unter Schlüsselnamen
    for k, v in payload.items():
        if k.lower() in ("unix_seconds", "time", "timestamp", "unit", "name"):
            continue
        if isinstance(v, list) and v and all(isinstance(x, (int, float, type(None))) for x in v[:20]):
            out.append((str(k), v))
        elif isinstance(v, dict) and ("data" in v or "values" in v):
            out.append((str(k), v.get("data", v.get("values"))))
    return out


def parse_public_power(payload: Any, country: str) -> tuple[float, float]:
    """Extrahiert Wind- und Solar-Erzeugung in GW aus einer public_power-Antwort."""
    entries = series_entries(payload)
    unit = ""
    if isinstance(payload, dict):
        unit = str(payload.get("unit") or "").lower()
    divide = 1.0 if unit == "gw" else 1000.0  # Energy-Charts public_power liefert MW

    wind_sum = 0.0
    solar_sum = 0.0
    wind_hits = 0
    solar_hits = 0
    for name, values in entries:
        lname = name.lower()
        val = latest_number(values)
        if val is None:
            continue
        if "wind" in lname:
            wind_sum += max(0.0, val)
            wind_hits += 1
        elif "solar" in lname or "photovolta" in lname or lname.strip() in ("pv", "sonne"):
            solar_sum += max(0.0, val)
            solar_hits += 1
    if wind_hits == 0 and solar_hits == 0:
        raise ValueError(f"Keine Wind-/Solar-Zeitreihen in public_power für {country}")
    return round(wind_sum / divide, 2), round(solar_sum / divide, 2)


def parse_cbet(payload: Any) -> dict[str, Any]:
    """Robuste, konservative Extraktion grenzüberschreitender Flüsse aus cbet?country=de.

    Liefert {"ok": bool, "neighbor_net_from_de_gw": {cc: GW}, "exchanges": [...]}.
    Positive Werte = Fluss von DE zum Nachbarland (DE exportiert).
    """
    flows: dict[str, float] = {}
    exchanges: list[dict[str, Any]] = []

    def add_flow(country_code: str | None, export_val: float | None, import_val: float | None) -> None:
        if export_val is None and import_val is None:
            return
        net = (export_val or 0.0) - (import_val or 0.0)
        cc = (country_code or "").strip().lower()
        if cc in COUNTRY_NAMES and cc != "de":
            flows[cc] = flows.get(cc, 0.0) + net
        exchanges.append({"country": cc or "unknown", "net_de_export_gw": round(net, 3)})

    def walk(obj: Any, inherited_country: str | None = None) -> None:
        if isinstance(obj, list):
            for item in obj:
                walk(item, inherited_country)
            return
        if not isinstance(obj, dict):
            return
        # Länderkennung aus verschiedenen Schlüsseln
        cc = inherited_country
        for key in ("country", "country_code", "countryCode", "neighbor", "code", "id", "name"):
            val = obj.get(key)
            if isinstance(val, str) and val.strip().lower() in COUNTRY_NAMES:
                cc = val.strip().lower()
                break
        # Variante A: Export-/Import-Zeitreihen im selben Objekt
        exp_key = next((k for k in obj if "export" in k.lower() and "net" not in k.lower()), None)
        imp_key = next((k for k in obj if "import" in k.lower() and "net" not in k.lower()), None)
        if exp_key is not None or imp_key is not None:
            exp_val = latest_number(obj.get(exp_key)) if exp_key is not None else 0.0
            imp_val = latest_number(obj.get(imp_key)) if imp_key is not None else 0.0
            add_flow(cc, exp_val, imp_val)
            return
        # Variante B: direkte Nettoexport-Felder
        for k, v in obj.items():
            lk = k.lower()
            if "net_export" in lk or "netexport" in lk:
                val = latest_number(v)
                if val is not None:
                    add_flow(cc, val, 0.0)
                    return
        # Variante C: verschachtelte Länder-Dicts {at: {...}, cz: {...}}
        for k, v in obj.items():
            if isinstance(v, (dict, list)):
                child_country = k.strip().lower() if isinstance(k, str) and k.strip().lower() in COUNTRY_NAMES else cc
                walk(v, child_country)

    try:
        walk(payload)
    except Exception:  # noqa: BLE001 – Parser darf nie hart abbrechen
        pass

    # Falls Export/Import in MW geliefert wurden, auf GW normieren (plausible Größenordnung)
    if flows and max(abs(v) for v in flows.values()) > 100:
        flows = {k: v / 1000.0 for k, v in flows.items()}
        for ex in exchanges:
            ex["net_de_export_gw"] = round(ex.get("net_de_export_gw", 0.0) / 1000.0, 3)

    return {
        "ok": bool(flows),
        "neighbor_net_from_de_gw": {k: round(v, 3) for k, v in flows.items()},
        "exchanges": exchanges[:20],
    }


def build_power_snapshot(
    timeout: float = 8.0,
    offline: bool = False,
    generated_at: str | None = None,
) -> dict[str, Any]:
    generated = generated_at or utc_now_iso()
    countries: dict[str, dict[str, Any]] = {}
    errors: list[str] = []
    cbet_info: dict[str, Any] = {"status": "fallback", "neighbor_net_from_de_gw": {}, "exchanges": [], "errors": []}

    if offline:
        errors.append("offline-Modus: keine Netzabfrage")
    else:
        # 1) Grenzhandel cbet?country=de
        try:
            cbet_payload = fetch_json(f"{API_BASE}/cbet?country=de", timeout)
            parsed_cbet = parse_cbet(cbet_payload)
            if parsed_cbet["ok"]:
                cbet_info = {
                    "status": "ok",
                    "neighbor_net_from_de_gw": parsed_cbet["neighbor_net_from_de_gw"],
                    "exchanges": parsed_cbet["exchanges"],
                    "errors": [],
                }
            else:
                cbet_info["errors"] = ["cbet-Antwort ohne verwertbare Export-/Import-Flüsse"]
        except Exception as exc:  # noqa: BLE001
            cbet_info["errors"] = [f"cbet: {type(exc).__name__}: {exc}"[:180]]

        # 2) Wind/Solar je Land
        for cc in COUNTRIES:
            fallback = FALLBACK_COUNTRIES[cc]
            entry: dict[str, Any] = {
                "code": cc.upper(),
                "name": COUNTRY_NAMES[cc],
                "wind_gw": fallback["wind_gw"],
                "solar_gw": fallback["solar_gw"],
                "net_export_gw": fallback["net_export_gw"],
                "status": "fallback",
                "errors": [],
            }
            try:
                payload = fetch_json(f"{API_BASE}/public_power?country={cc}", timeout)
                wind_gw, solar_gw = parse_public_power(payload, cc)
                entry["wind_gw"] = wind_gw
                entry["solar_gw"] = solar_gw
                entry["status"] = "ok"
            except Exception as exc:  # noqa: BLE001
                msg = f"public_power[{cc}]: {type(exc).__name__}: {exc}"[:180]
                entry["errors"].append(msg)
                errors.append(msg)
            countries[cc] = entry

    # Nettoexporte aus cbet auf Nachbarländer übertragen (Vorzeichen: DE-Export = negativer Nettoexport des Nachbarn)
    neighbor_flows = cbet_info.get("neighbor_net_from_de_gw", {})
    if neighbor_flows:
        for cc, entry in countries.items():
            if cc in neighbor_flows and entry.get("status") == "ok":
                entry["net_export_gw"] = round(-neighbor_flows[cc], 2)
                entry["net_export_source"] = "cbet?country=de"
            elif entry.get("status") == "ok" and "net_export_source" not in entry:
                entry["net_export_source"] = "fallback_modellannahme"
    else:
        for entry in countries.values():
            if entry.get("status") == "ok":
                entry.setdefault("net_export_source", "fallback_modellannahme")
    for cc in COUNTRIES:
        if cc not in countries:
            fallback = FALLBACK_COUNTRIES[cc]
            countries[cc] = {
                "code": cc.upper(), "name": COUNTRY_NAMES[cc],
                "wind_gw": fallback["wind_gw"], "solar_gw": fallback["solar_gw"],
                "net_export_gw": fallback["net_export_gw"], "status": "fallback",
                "errors": ["offline-Modus" if offline else "nicht abgefragt"],
                "net_export_source": "fallback_modellannahme",
            }

    power_ok = all(countries[cc]["status"] == "ok" for cc in COUNTRIES)
    overall = "ok" if (power_ok and cbet_info.get("status") == "ok" and not offline) else "fallback"
    if offline:
        errors.append("Fallback-Werte [Modellannahme] verwendet")

    # de-Nettoexport: bevorzugt Summe der cbet-Nachbarflüsse, sonst Länderwert
    de_export = countries["de"]["net_export_gw"]
    if neighbor_flows:
        de_export = round(sum(neighbor_flows.values()), 2)
        if countries["de"].get("status") == "ok":
            countries["de"]["net_export_gw"] = de_export
            countries["de"]["net_export_source"] = "cbet?country=de"

    snapshot: dict[str, Any] = {
        "schema_version": "1.0",
        "generated_at": generated,
        "source": SOURCE_LABEL,
        "api_base": API_BASE,
        "attribution": ATTRIBUTION,
        "status": overall,
        "method": METHOD,
        "countries": countries,
        "wind_gw": {cc: countries[cc]["wind_gw"] for cc in COUNTRIES},
        "solar_gw": {cc: countries[cc]["solar_gw"] for cc in COUNTRIES},
        "net_export_gw": {cc: countries[cc]["net_export_gw"] for cc in COUNTRIES},
        "cbet": cbet_info,
        "summary": {
            "countries_total": len(COUNTRIES),
            "countries_ok": sum(1 for cc in COUNTRIES if countries[cc]["status"] == "ok"),
            "countries_fallback": sum(1 for cc in COUNTRIES if countries[cc]["status"] != "ok"),
            "wind_total_gw": round(sum(countries[cc]["wind_gw"] for cc in COUNTRIES), 2),
            "solar_total_gw": round(sum(countries[cc]["solar_gw"] for cc in COUNTRIES), 2),
            "net_export_de_gw": round(de_export, 2),
            "offline": bool(offline),
        },
        "errors": errors[:12],
    }
    return snapshot


def write_power_snapshot(output: Path, power_snapshot: dict[str, Any]) -> None:
    base: dict[str, Any] = {}
    if output.exists():
        try:
            loaded = json.loads(output.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                base = loaded
        except Exception:  # noqa: BLE001 – defektes Altfile nicht als Abbruchgrund
            base = {}
    if not base:
        base = {
            "schema_version": "1.0",
            "generated_at": power_snapshot.get("generated_at"),
            "status": "fallback",
        }
    base["power_snapshot"] = power_snapshot  # Autobahn-Daten bleiben unverändert
    output.parent.mkdir(parents=True, exist_ok=True)
    tmp = output.with_suffix(output.suffix + ".tmp")
    tmp.write_text(json.dumps(base, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(output)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Live-Stromsnapshot (Energy-Charts) in data/live_snapshot.json schreiben")
    parser.add_argument("--timeout", type=float, default=8.0, help="HTTP-Timeout je Anfrage in Sekunden (Standard: 8)")
    parser.add_argument("--output", type=Path, default=repo_root() / "data" / "live_snapshot.json")
    parser.add_argument("--offline", action="store_true", help="Keine Netzabfrage; sauberen Fallback-Snapshot schreiben")
    parser.add_argument("--at", default=None, help="Optionaler ISO-Zeitstempel für Tests (Standard: jetzt UTC)")
    args = parser.parse_args(argv)

    snap = build_power_snapshot(timeout=args.timeout, offline=args.offline, generated_at=args.at)
    write_power_snapshot(args.output, snap)
    s = snap["summary"]
    print(
        f"Power-Snapshot geschrieben: {args.output} | status={snap['status']} | "
        f"Länder ok={s['countries_ok']}/{s['countries_total']} fallback={s['countries_fallback']} | "
        f"Wind={s['wind_total_gw']} GW, Solar={s['solar_total_gw']} GW, DE-Nettoexport={s['net_export_de_gw']} GW"
    )
    for cc in COUNTRIES:
        c = snap["countries"][cc]
        print(
            f"  {cc.upper()}: {c['status']:<8} wind={c['wind_gw']:>5} GW solar={c['solar_gw']:>5} GW "
            f"net_export={c['net_export_gw']:>6} GW"
        )
    if snap["errors"]:
        print("  Hinweise:", "; ".join(snap["errors"][:3]))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

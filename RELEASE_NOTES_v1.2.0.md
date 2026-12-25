# Release Notes – `tsb-europa-backbone` v1.2.0 (Entwurf)

**Stand:** `main` @ **`8c17599`** | **Pages-Deploy:** Run **`51862033810`** (`d093f1a`, success) | **UMD-SHA-256:** `f37db625c219`  
**Status:** Technisch abgeschlossen (**M1–M8**, **m1–m7** geschlossen) · **Release-Tag `v1.2.0`:** noch nicht gesetzt.

---

## Überblick

Dieses Release bündelt die vollständige technische und methodische Überarbeitung aus dem **Runde-3-Review** (`0058046` → `8c17599`). Sämtliche ökonomischen, energetischen und geografischen Aussagen wurden deterministisch an den Rechenkern gekoppelt, gegen Drift in der CI abgesichert und konservativ von unvalidierten Heuristiken abgegrenzt.

## Kernmetriken (P1, Rechenkern `c50c498` & `6f714f9`)

- **Kapazitätsdeckel:** `5.760 LKW-Äq./Tag` je Doppelspur als theoretische Obergrenze (Spill `5.090 LKW/Tag` bei `10.850` Wunschmenge; ohne Wartung, Stationszeiten, Ein-/Ausfädeln).
- **NKI-Split P1 (Brutto):**
  - mit externen Kosten: **−2.917,2 Mio. €** (BCR **`0,560`**)
  - ohne externe Kosten: **−4.242,0 Mio. €** (BCR **`0,360`**)
  - ehrlich inkl. Bauzeit ohne externe Kosten: **−4.122,4 Mio. €** (BCR **`0,354`**)
- **Monte-Carlo (`honest_all_on`, Seed `20261225`):** P50 **−6.088,7 Mio. €** (ohne externe Kosten **−7.172,5 Mio. €**), BCR **`0,313`**, **`100 %`** gesperrt (`DSCR < 1,0`). Externe Kosten (`0,06–0,18 €/km`) und CO₂-Faktoren (`0,50–0,90 kg/km`) werden als `[Modellannahme]` aktiv variiert.
- **TCO & Energie-Ledger:** NBS-Basis **`5.600 Mio. €`** (`8.000` Risiko-Max., `6.800` Mittelwert-Sensitivität); TSB inkl. Flotte (`300 Mio. €`) & Re-CAPEX (Jahre 20/30/40) ohne Abzug privater PV-/Fiber-Erlöse (`8.192,9` vs. `14.799,8 Mio. €` diskontiert). All-on Gross-CAPEX `3.890 Mio. €`, Brutto-OPEX `85,58 Mio. €`, Stromkosten `160,67 Mio. €/a`.
- **Kopplungsrente:** Minimum-Spanning-Forest **`3.720 km`** (statt `4.382 km` Summe), `headline_coupling_rent_eur: null`, `trafficState: null` → `uncoupled_stub`.

---

## Änderungen nach Commit-Pfad

### Ökonomie, Energie & Kapazität (M1, M2, M3, M5, M6)
- **`0058046` (P0-1 / M1):** Kapazitätskopplung auf `5.760 LKW-Äq./Tag` begrenzt und Spillover explizit ausgewiesen.
- **`03563c6` (P0-2 / M2, M6):** Brutto-OPEX (`85,58 Mio. €`), All-on-Gross-CAPEX (`3.890 Mio. €`) und Stromkosten (`160,67 Mio. €/a`) getrennt; `pv_energy_value` als `private_revenue_or_transfer` isoliert.
- **`c50c498` (P0-3 / M3, M5):** NKI-Split mit/ohne externe Kosten eingeführt, MC-Variation für externe Faktoren aktiviert, NBS-Basis auf `5.600 Mio. €` inkl. Re-CAPEX umgestellt, Kopplungsrente auf MSF (`3.720 km`) bereinigt, „BVWP-Strenge“ auf *partielle Screening-Rechnung* zurückgestuft. UMD neu gebaut (`f37db625c219`).

### Methodik, Geometrie & Semantik (M4, M7, M8)
- **`6f714f9` (P0-4 / M4, M7, M8):**
  - **H2 & Geometrie:** H2 als `open_research_question` / `unvalidated` eingestuft; Varianten `P1-B`, `P2-B`, `P3-B` als `illustrative_contour_sketch_without_dem_gis` markiert. `check_provenance.py` meldet Längendeltas deterministisch (`P1-B` `+31,00 km`, `P2-B` `+14,40 km`, `P3-B` `−18,40 km`).
  - **Kapazität / N-1 / Live-Dämpfung:** „N-1-Redundanz“ in *topologische Ring-Konnektivität* umbenannt (inkl. Restreserve-Beispiel `627 / 12.508 LKW/Tag`); `13` DE-Autobahnen → `9/18` Korridore als Heuristik gekennzeichnet.
  - **NUTS-Pull & H1–H4:** `nuts_pull_label: "illustrative_heuristic"`; H1–H4 als Leitfragen/Design-Annahmen mit Zirkularitäts- bzw. Anekdotik-Vorbehalt ausgewiesen.

### Deterministische Charts, Hygiene & Portal-Sync (m1, m2, m7, CI)
- **`7751a8e` (Chart-Export & Drift-Guard):** Kanonischer Export `data/chart_series.json` (alphabetisch sortiert, kein Zeitstempel, Seed `20261225`) und 4 deterministische SVGs in `assets/charts/` (`capacity_spill_waterfall`, `nki_bcr_bridge`, `energy_opex_ledger`, `mc_honest_bands`). `--check`-Gates in `check_provenance.py` und `.github/workflows/pages.yml` integriert.
- **`7a7e91c` / `d3b9f4b` (P0-5 / m1, m2, m7, Outreach-Sync):** `url_status: "unverified_url"` bei `src_uba_texte_50_2022` und `src_scsne_2026`; Negativ-Guard in `validate_i18n.py` gegen `15.000 + 52 × km`; `LICENSE` (MIT) angelegt; `CITATION.cff` mit `draft_attribution: true` und offenen `TODO`-Feldern versehen; `OUTREACH_ENTWUERFE_Baulos0.md` auf Stand `6f714f9` synchronisiert (Statusbanner: *„ÖFFENTLICHER ENTWURF – NICHT VERSENDET“*).
- **`d093f1a` / `8c17599` (Pages & Copy-Gate):** Pages-Run `51862033810` grün inkl. Chart-Drift-Guard und aktivem Copy-Gate; Fail-Closed-Guard für `config/impressum.json` eingerichtet (`impressum.html` bleibt bewusst Platzhalter).

---

## Verifikation (Stand `8c17599`)

- `node scripts/build_power_umd.mjs --check` → OK (`f37db625c219`)
- `COUPLING_DISCOUNT_RATE=0.018` / `0.030` → je **17/17 pass**
- `tests/simulation.test.mjs` + `tests/cooperative_model.test.mjs` → **47/47 pass**
- `python3 scripts/run_uncertainty.py && git diff --exit-code data/uncertainty_summary.json` → byte-identisch
- `node scripts/export_chart_series.mjs --check` & `build_charts.mjs --check` → OK
- `python3 scripts/validate_i18n.py` & `python3 scripts/check_provenance.py` → 0 Fehler

---

## Offene Punkte vor Freigabe-Tag `v1.2.0`

- Formales unabhängiges **Runde-3-Signoff** (`0 offene Major-Befunde`).
- Echte Anbieterdaten in `config/impressum.json` eintragen und `impressum.html` platzhalterfrei neu bauen.
- Optionale Bereinigung der beiden `unverified_url`-Einträge in `data/sources.json` und der offenen `TODO`-Felder in `CITATION.cff`.

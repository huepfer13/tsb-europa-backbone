# TSB Europa-Backbone – Unabhängige Wissenschaftliche Systemstudie (`thesis/`)

Dieses Verzeichnis enthält das vollständige, Pandoc-/LaTeX-kompatible Manuskript der
Masterarbeits-Systemstudie auf dem Branch `docs/master-thesis`.

## Bestandteile

| Datei | Inhalt |
|---|---|
| `main.md` | Kanonisches Manuskript: YAML-Metadaten, DE-/EN-Abstract, 10 Kapitel, Anhänge A–H |
| `evidence.json` | Deterministisch erzeugtes Evidenzprotokoll (576 Pfade, MC, DEM, SUMO, LCA, PyPSA, Quellen) |
| `references.bib` | Deterministisch aus `data/sources.json` erzeugte Bibliografie (71 Quellen) |
| `template.tex` | Schlankes Pandoc-LaTeX-Template (deutsche Sprache, Tabellen, Mathematik) |
| `build.sh` | Baut `dist/systemstudie.md` und – falls `pandoc` + LaTeX vorhanden – ein PDF |

Die 16 deterministischen SVGs werden im Manuskript relativ über
`../assets/charts/<name>.svg` eingebunden.

## Build

```bash
thesis/build.sh
```

Der Build prüft zuerst die Konsistenz, erzeugt `thesis/dist/systemstudie.md`
(Zitationsbefehle werden für Pandoc in `[@key]`-Syntax überführt) und ruft –
wenn `pandoc` sowie `xelatex`/`lualatex`/`pdflatex` installiert sind – Pandoc
mit `template.tex` und `references.bib` auf. Ohne PDF-Werkzeuge bleibt das
Markdown-Build-Artefakt erhalten; der Build bricht nicht ab.

## Evidenzprotokoll regenerieren

```bash
python3 scripts/build_thesis_evidence.py
python3 scripts/build_thesis_evidence.py --check
```

Das Skript nutzt ausschließlich die Python-Standardbibliothek und erzeugt
`thesis/evidence.json` deterministisch aus den versionierten `data/`-Dateien
(`game_runs`, `game_pareto`, `uncertainty_summary`, `cost_model`,
`sustainability_lca`, `calibration_surrogate`, `dem_profiles`, `sources`,
`canonical_metrics`). Im Manuskript gebundene Kennzahlen tragen
`<!-- evidence:<pfad>=<wert> -->`-Marker; der Consistency-Check prüft sowohl die
Aktualität des Protokolls als auch die Marker im Text.

## Quellen & Bibliografie regenerieren

```bash
python3 scripts/build_thesis_references.py
```

Das Skript nutzt ausschließlich die Python-Standardbibliothek und schreibt
`thesis/references.bib` deterministisch aus `data/sources.json`. Jede Quelle
erhält genau einen BibTeX-Schlüssel (`bibtex_key` > `cite_key` > `id`); die
Quellen-ID steht im `note`-Feld und wird vom Consistency-Check zurückgeprüft.

## SSOT-Sync (PyPSA-23-Zonen-Block)

Der Block in Kapitel 7 zwischen
`<!-- BEGIN:SSOT:power_grid_pypsa -->` und `<!-- END:SSOT:power_grid_pypsa -->`
wird per Ein-Befehl-Sync aus `data/calibration_surrogate.json` befüllt:

```bash
python3 scripts/check_thesis_consistency.py --sync
python3 scripts/check_thesis_consistency.py --strict-all-charts
```

Steht `power_grid_pypsa` auf `pending_offline_run`, schreibt der Sync einen
offenen Validierungshinweis ohne Kennzahlen. Ist der Status `calibrated`,
schreibt er Modellklasse, Scope, alle zwölf Metrik-Schlüssel, Provenance und
Hashes deterministisch. Der vollständige PyPSA-Eur-Vollstack (`power_8760h`)
bleibt davon unabhängig `pending_offline_run` und wird im Manuskript so
benannt.

## Consistency-Check (fail-closed, nur Python-Standardbibliothek)

```bash
python3 scripts/check_thesis_consistency.py --strict-all-charts
```

Geprüft werden:

1. **Altwerte-Sperre** (historische Amortisations-/CAPEX-/Förderlückenwerte, unzulässige PyPSA-Eur-Etikettierung),
2. **Quellen-Dreieck** Manuskript (`\cite{...}`) ↔ `thesis/references.bib` ↔ `data/sources.json` (inkl. verwaister Einträge),
3. **SVG-Existenz und Vollständigkeit** aller 16 Diagramme,
4. **SSOT-Abgleich** aller `ssot:<pfad>=<wert>`-Marker gegen `data/canonical_metrics.json` und aller `evidence:<pfad>=<wert>`-Marker gegen `thesis/evidence.json`,
5. **PyPSA-Status-Guard** inkl. bitgenauem Sync-Block-Vergleich und `power_8760h`-Pending-Status,
6. **Strukturprüfung** (DE/EN-Abstract, 10 Kapitel, expliziter Bezug auf alle vier Säulen je Kapitel, H2-Status, qualitative Realoptions-Trennung, freies Mesh).

Jeder Verstoß liefert Exit-Code `1` mit Datei-/Zeilenreferenz.

## Aktueller Status

* Manuskript: 10 Kapitel, DE/EN-Abstract, Anhänge A–H, 16 SVGs, ~30.300 Wörter.
* Alle 71 Quellen aus `data/sources.json` (inkl. sechs Vergleichsstudien) sind in `references.bib` und im Quellen-Dreieck verankert.
* `power_grid_pypsa`: `calibrated` (23-Zonen-Overlay, `artefact_sha256` im Sync-Block; `power_8760h` bleibt `pending_offline_run`).
* Keine normativen Optionsexklusionen; qualitative Realoptionen (autonomer ÖPNV im freien Mesh, H₂-/CO₂-Wegerechte) bleiben außerhalb des Güter-NKI.

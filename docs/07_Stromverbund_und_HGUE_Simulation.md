# TSB Europa-Backbone – Stromverbund, HGÜ-Layer und gekoppelte Sektorkopplungs-Simulation

> **Öffentlicher Planungsteil:** Dieses Dokument beschreibt das deterministische Stromverbund- und Sektorkopplungsmodell der Karte (`map.html`) und des Papers (`paper.html`). Alle Netzparameter, Reaktanzen, Zonenbilanzen, Konverterleistungen, Batterien und Sektorlastannahmen sind **Modellannahmen `[Modellannahme]`** (`src_18`, `src_20`, `src_21`, `src_22`) und keine Netznachbildung der Übertragungsnetzbetreiber.

## 1. Zweck und Architektur

Die Plattform erweitert die Güterverkehrssimulation um einen schaltbaren **Stromtrassen- & HGÜ-Verbund-Layer** („Stromverbund & HGÜ (525 kV)“) sowie eine **gekoppelte Sektorkopplungs-Simulation** zwischen TSB-Güterfluss und Stromnetz. Die Leitidee bleibt **„besser UND schlechter“**: Neben Entlastung und Eigenversorgung werden Konverter-Sättigung, Ringflüsse, Überlastungen von 380-kV-Kuppelleitungen und erzwungene Abregelung (Curtailment) offen ausgewiesen.

Die Umsetzung bleibt vollständig statisch und ohne Build-Step:

| Baustein | Datei | Aufgabe |
|---|---|---|
| Netzdaten | `data/power_grid.json` | Zonen, Konverter, Baseline-HGÜ, 380-kV-Kuppelleitungen, TSB-HGÜ-Kanten (Stufe 1–9), Lastszenarien, Modellparameter |
| Simulations-Engine | `js/power_simulation.js` | DC-Leistungsfluss (B-theta), Sektorkopplung, Sättigung/Curtailment, Redispatch-Entlastung, N-1-Umverteilung |
| Live-Collector | `scripts/fetch_live_power.py` | Energy-Charts `public_power` und `cbet`, schreibt `power_snapshot` in `data/live_snapshot.json` |
| Karten-UI | `map.html`, `js/app.js`, `css/style.css` | Layer, 4 Presets, 4 KPIs, Popups, N-1-Klick, GeoJSON-Export, Tab 07 |
| Paper | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Abb. 7 in Unterkapitel 5.1, 3 Inline-Live-KPIs aus `power_snapshot` |
| Texte | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | Sämtliche neuen UI-, Popup-, Legenden- und Preset-Texte zweisprachig |

## 2. Datenmodell `data/power_grid.json`

### 2.1 Baseline-HGÜ (Bestand & NEP-/TYNDP-Planung)

Die Baseline bildet bestehende und geplante HGÜ-Verbindungen mit gerundeten Nennleistungen und Stützpunkten ab (`src_21`, `src_22`). Jede Kante endet an eigenen Konverterknoten, die über ein Konverter-Interface an die jeweilige Netzzone gekoppelt sind.

| Kante | Nennleistung | Status | Rolle im Modell |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | NEP-Planung | Nord-Süd-Rückgrat DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | NEP-Planung | Ost-Süd-Rückgrat DE |
| A-Nord / Ultranet (Nordsee – Osterath – Philippsburg) | 2,0 GW | NEP-Planung | Nordsee-Wind Richtung West/Süd |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | Bestand | Norwegen-Ausgleich |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | Bestand | Nordsee-Interkonnektor |
| Baltic Cable (Lübeck – Arrie, SE) | 0,6 GW | Bestand | Skandinavien-Kupplung |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | Bestand | West-Kupplung |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | Bestand | Pyrenäen-Kupplung |

### 2.2 380-kV-AC-Kuppelleitungen und Ringflüsse (Loop Flows)

Zentrale Grenzkuppelstellen verbinden die Netzzonen und machen Ringflüsse sichtbar:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Strasbourg, 3,0 GW).
- Ergänzende Grenzkupplungen (u. a. DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) sowie innernationale 380-kV-Backbone-Kanten (DE Nord–Ost/West, DE West–Süd, DE Ost–Süd, PL Nord–Mitte, IT Nord–Süd) schließen das Netz für N-1-Umleitungen und Loop-Flow-Pfade.
- Alle Kapazitäten sind gerundete **Modellannahmen** (`src_21`, `src_22`, `src_18`); die Reaktanzen sind synthetische Planungswerte.

### 2.3 TSB-gekoppelte 525-kV-HGÜ-Kanten (Stufe 1–9)

Entlang der TSB-Ausbaustufen entstehen 33 gekoppelte 525-kV-Kanten. Jede Kante trägt einheitlich:

- `hvdc_capacity_gw`: **2,0 GW** `[Modellannahme]`
- `pv_mwp_per_km`: **1,0 MWp/km** `[Modellannahme]` (750-V-DC-Fahrweg-PV, `src_18`)
- `stage`: 1–9 (Aktivierung mit der jeweiligen TSB-Ausbaustufe)
- `network_ref`: Referenz auf Pilot-/Rauten-/Querstreben-Korridore (z. B. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Beispiele: Stufe 1 P1 Dresden–Prag (150 km) und P4b Rotterdam–Duisburg (205 km); Stufe 2 P2 Nürnberg–Pilsen–Prag (282 km) und P3 Nürnberg–Stuttgart (200 km); Stufe 3 Böhmische Raute (Nürnberg–Dresden–Prag–Wien–Nürnberg, Linz–München); Stufe 4 Z3 Hafen–Binnenland und Z10 Donau–Adria; Stufe 5 P7 Hamburg–Berlin–Warschau und P6 Danzig–Warschau; Stufe 6 Z4/Z9 Berlin–Brünn–Kattowitz–Prag; Stufe 7 Z2/Z5/P10 Frankfurt–Basel–Lyon–Turin, Basel–Mailand, Verona–Wien; Stufe 8 P5 Barcelona–Marseille, Paris–Frankfurt, Mailand–Neapel; Stufe 9 Balkan-/Schwarzmeer-Achsen und Querstreben (Budapest–Belgrad–Sofia–Piräus, Budapest–Constanța–Sofia, Brünn–Kattowitz, Frankfurt–Lehrte, Paris–Duisburg).

### 2.4 Multi-Terminal-Konverterknoten

Die Konverterknoten sind mit realen TSB-Terminals verknüpft (u. a. Nürnberg-Feucht, Dresden, Prag, Hamburg, Rotterdam, Danzig, Wien, Lyon, Mailand sowie Lehrte, Duisburg, Stuttgart, Frankfurt, Berlin, Warschau, Kattowitz, Brünn, Linz, München, Budapest, Basel, Turin, Triest, Verona, Paris, Marseille, Barcelona, Neapel, Belgrad, Sofia, Piräus, Constanța). Jeder Knoten besitzt:

- `converter_gw`: Konverterleistung (2,0–3,2 GW je TSB-Standort; 0,6–4,0 GW bei Baseline-Endpunkten)
- `battery_mwh`: Terminal-Batteriepuffer (200–600 MWh an TSB-Standorten, 0 MWh an Baseline-Endpunkten)
- `zone`: zugeordnete Netzzone (z. B. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Modellparameter (`[Modellannahme]`)

| Parameter | Wert | Quelle / Hinweis |
|---|---:|---|
| TSB-HGÜ-Kapazität je Kante | 2,0 GW | `src_18`, `src_21` |
| Fahrweg-PV | 1,0 MWp/km | `src_18` |
| TSB-Traktion | 3,3 kWh/km | `src_01` |
| Portalkräne | 1,8 kWh/TEU | `src_18` (Modellannahme) |
| MCS-Lader | 12 % der verlagerten Lkw × 180 kWh | `src_18` (Modellannahme) |
| Batteriepuffer | 85 % nutzbar über 4 h Fenster | `src_18` (Modellannahme) |
| Redispatch-Kostenansatz | 120 €/MWh × 1.200 h/Jahr | `src_18` (Modellannahme) |
| Konverter-Interface-Reaktanz | 0,02 p.u. | `src_21` (Modellannahme) |

## 3. Simulation `js/power_simulation.js`

### 3.1 DC-Leistungsfluss-Approximation (B-theta)

Das Netz wird als Graph aus 23 Netzzonen und den aktiven Konverterknoten modelliert. Jede Kante besitzt eine Kapazität und eine relative Reaktanz; die Suszeptanz wird kapazitätsgewichtet gebildet (`b = Kapazität / Reaktanz`), damit hohe Nennleistungen auch höhere Lastanteile tragen. Für jede Zusammenhangskomponente wird die reduzierte Laplace-Gleichung `B·θ = P` mit Gauß-Elimination und Spaltenpivotisierung gelöst; ein Slack-Knoten fixiert das Winkelreferenzniveau. Kantenfluss und Auslastung ergeben sich als:

- `f_ij = b_ij · (θ_i − θ_j)` in GW
- `load_pct = |f_ij| / capacity_gw · 100`

Knoten-Einspeisungen sind positiv für Überschuss und negativ für Last. Der Sektor-Nettoeffekt aus Fahrweg-PV und TSB-Last wird auf die aktiven TSB-Konverter verteilt (proportional zu `converter_gw`), sodass Güter- und Stromsimulation gekoppelt sind. Inseln bzw. nicht ausgleichbare Teilnetze werden erkannt und als Abregelung/Lastabwurf ausgewiesen.

### 3.2 Sektorkopplung: TSB-Last ↔ Fahrweg-PV

Aus der Gütersimulation (`js/simulation.js`) werden je Ausbaustufe und Reglerstellung übernommen:

- **Güterfluss:** Summe `loadLkw × km` über alle aktiven TSB-Kanten → Fahrzeug-km/Tag; daraus `Traktion [MW] = Fahrzeug-km/Tag × 3,3 kWh/km / 1.000 / 24`.
- **Portalkräne:** `TEU/Tag` aller angeschlossenen, nicht ausgefallenen Terminals × 1,8 kWh/TEU / 1.000 / 24.
- **Regionale E-LKW-MCS-Lader:** `servedLkw/Tag × 12 % × 180 kWh / 1.000 / 24`.
- **Fahrweg-PV:** `TSB-km × 1,0 MWp/km × Kapazitätsfaktor` (750-V-DC, bifaziale Module).
- **Terminal-Batterien:** Summe `battery_mwh` aktiver TSB-Konverter × 0,85 / 4 h als Pufferleistung.

Der **Eigenversorgungsgrad** ist:

`Eigenversorgung [%] = (min(Last, PV) + min(Last − min(Last, PV), Batterieleistung)) / Last × 100`

Der Kapazitätsfaktor der PV beträgt in den Presets `wind_north` 0,10, `solar_south` 0,72 und `dunkelflaute` 0,03; im Live-Preset wird er aus der deutschen Solarerzeugung des `power_snapshot` abgeleitet (`0,10 + Solar_GW / 45`, begrenzt auf 5–75 %). Die Differenz `PV − Last` wird als Netto-Einspeisung bzw. Zusatzlast auf die TSB-Konverter gegeben.

### 3.3 Konverter-Sättigung, Curtailment und Redispatch-Entlastung

- Überschreitet der Durchsatz eines Konverters seine `converter_gw` oder eine Kante ihre Nennleistung (`load_pct > 100`), wechselt die Darstellung auf **Warn-Magenta** (`#ff2d95`). Die Überschreitung wird in MW als **Curtailment / Abregelung** ausgewiesen. Um Doppelzählung zu vermeiden, wird die Überschreitung einer HGÜ-/TSB-Kante, die an einem bereits gesättigten Konverter hängt, nur einmal gezählt.
- Die **Redispatch-Entlastung** wird über ein Gegenszenario ohne TSB-gekoppelte 525-kV-Kanten berechnet: `Entlastung [GW] = Engpassmenge ohne TSB − Engpassmenge mit TSB`. Der Monetarisierung liegt `120 €/MWh × 1.200 h/Jahr` zugrunde (`[Modellannahme]`, `src_18`). Negative Werte werden ehrlich als Zusatzbelastung ausgewiesen.

### 3.4 Lastszenarien (Presets)

| Preset | Beschreibung | Typische Wirkung |
|---|---|---|
| `live` | Live-Lastfall aus `power_snapshot` (Energy-Charts), Fallback-Werte bei API-Ausfall | Moderate Auslastung, Live-KPIs im Panel |
| `wind_north` | Starkwind Nord mit Nord-Süd-Stress und Ringflüssen über PL/CZ in Stufe 0–3 | Hohe HGÜ-/Konverterauslastung, Curtailment, positive Redispatch-Entlastung mit TSB-Ausbau |
| `solar_south` | Sonnenmittag Süd mit hoher Fahrweg-PV | Hoher Eigenversorgungsgrad (bis 100 %), geringe Netzengpässe |
| `dunkelflaute` | Europäische Dunkelflaute mit Ausgleich über Interkonnektoren | Niedrige Eigenversorgung, hohe Importlast auf NordLink/NorNed/Baltic Cable, Engpässe ehrlich sichtbar |

### 3.5 N-1-Ausfalltest (Click-to-Fail)

Im bestehenden Störungsmodus lassen sich zusätzlich HGÜ-/380-kV-Kanten und Konverter per Klick abschalten. Ausgefallene Kanten werden rot gestrichelt dargestellt, ausgefallene Konverter rot markiert; die B-theta-Lösung verteilt den Fluss live über benachbarte HGÜ- und 380-kV-Pfade um. Über URL-Parameter sind Ausfälle reproduzierbar: `fail=power:hvdc_suedlink` oder `fail=converter:cv_nue`.

## 4. Live-Energiedaten `scripts/fetch_live_power.py`

Der Collector nutzt ausschließlich die Python-Standardbibliothek (`urllib.request`, `json`, `datetime`) und ruft ohne API-Key ab:

- `https://api.energy-charts.info/public_power?country=<cc>` für `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (Wind- und Solarerzeugung in GW, Summe der Wind-Serien inkl. offshore)
- `https://api.energy-charts.info/cbet?country=de` für grenzüberschreitende Flüsse (Nettoexport je Nachbarland)

Das Ergebnis wird als Objekt `power_snapshot` in `data/live_snapshot.json` geschrieben, **ohne** die bestehenden Autobahn-Daten zu überschreiben. Es enthält `generated_at`, `status` (`"ok"` oder `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` je Land (sowohl unter `countries.<cc>` als auch als Länder-Maps) sowie Fehlerhinweise. Bei Timeout, HTTP-Fehler oder `--offline` werden plausible Fallback-Werte (`[Modellannahme]`) geschrieben und `status: "fallback"` gesetzt. Der bestehende Workflow `.github/workflows/live-data.yml` ruft den Collector zusätzlich zum Verkehrs-Collector auf; der Trigger `gh workflow run pages.yml --ref main` bleibt unverändert.

## 5. Integration in Karte, Paper und Export

- **Layer:** Checkbox „Stromverbund & HGÜ (525 kV)“ (Standard aus) oder URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Panel:** 4 Preset-Buttons und 4 KPIs: HGÜ-Auslastung Ø, Eigenversorgung Fahrweg-PV, Curtailment (MW), überlastete Konverter/Kuppelleitungen; darunter Lastaufteilung und Redispatch-Entlastung (GW / Mio. €) sowie Snapshot-Status.
- **Popups:** Klick auf HGÜ-Kante, 380-kV-Kuppelleitung oder Konverter zeigt Typ, Fluss/Nennleistung, Auslastung, Länge, ggf. Fahrweg-PV, Curtailment-Beitrag, Batterie und Quellen. Alle Texte laufen über `tr()` und `Intl.NumberFormat`.
- **Paper:** Unterkapitel 5.1 ergänzt **Abb. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) sowie drei Inline-Live-KPIs aus `power_snapshot` (Wind DE, Solar DE, Nettoexport DE) über `i18n/*/paper.json`.
- **GeoJSON-Export:** Aktive Stromverbund-Features (`power_edge`, `power_converter`) mit Fluss, Auslastung, Sättigung, Curtailment und Quellen sowie `power_kpis`/`power_sector` auf Top-Level.
- **Dokumentation:** Tab 07 im Konzept-Modal lädt `docs/<lang>/07_Stromverbund_und_HGUE_Simulation.md`.

## 6. Beispielhafte Modellbefunde

Mit dem aktuellen Fallback-Snapshot und Standardreglern (Stufe 5, Wind stark Nord) zeigt das Modell rund 49 % durchschnittliche HGÜ-Auslastung, ca. 26 % Eigenversorgung und rund 2.300 MW Curtailment bei überlasteten Konvertern; im Szenario `solar_south` steigt die Eigenversorgung in Stufe 7–9 auf 100 %, während `dunkelflaute` die Importabhängigkeit über NordLink, NorNed und Baltic Cable mit Engpässen offenlegt. Ein N-1-Ausfall von SuedLink erhöht die Curtailment-Menge sichtbar und belastet die verbleibenden Nord-Süd-Pfade – die HGÜ-Raute ist also nicht automatisch redundant. Die Werte sind deterministische Modellresultate, keine Prognosen.

## 7. Grenzen und Quellen

Das Modell ist eine **DC-Leistungsfluss-Annäherung** mit gerundeten Kapazitäten und synthetischen Reaktanzen; es ersetzt weder Lastflussrechnung noch Netzsicherheitsanalyse der Übertragungsnetzbetreiber. Batterien werden als 4-h-Puffer, nicht als zeitaufgelöste Speicherdispatch modelliert. Die Energy-Charts-API kann vorübergehend nicht erreichbar sein; dann greift der dokumentierte Fallback.

| Datei / Feld | Inhalt | Quellen |
|---|---|---|
| `data/power_grid.json` | Zonen, 48 Konverter, 8 Baseline-HGÜ, 31 AC-Kanten, 33 TSB-HGÜ-Kanten, 3 Presets + Live-Modell | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` in `data/live_snapshot.json` inkl. Fallback | `src_20` |
| `js/power_simulation.js` | B-theta-Fluss, Sektorkopplung, Curtailment, Redispatch, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | Dieses Dokument | – |

> **M7-Framing: `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.**

### P0-2 Energiebilanz, Brutto-OPEX & Ledger-Trennung

`calculator.financial.opex_base = "gross_capex"`: OPEX wird auf Brutto-CAPEX berechnet, damit die HGÜ-Kofinanzierung (Finanzierungs-/Transfergröße, `is_welfare_resource_saving: false`) die Instandhaltung nicht senkt. `calculator.multi_utility_capex` weist PV-Module (75 Mio. €), Batteriespeicher (120 Mio. €), Netzanschluss (15 Mio. €) und Leerrohre (5 Mio. €) für den P1-Referenzfall explizit aus; `calculator.energy_balance_params` bilanziert Traktionsenergie (3,3 kWh/km), Hilfsbetriebe (15 %), Strompreis (0,14 €/kWh) und PV-Ertrag (950 kWh/kWp·a). Die Jahresdeckung wird ohne Zeitreihen-/Batterieprofil nur als `unverified_annual_ratio` geführt (`self_consumption_mode: "time_resolved_pending"`). Im Wohlfahrts-Ledger ist `pv_energy_value` als `private_revenue_or_transfer` isoliert und nicht mehr in `W` enthalten.

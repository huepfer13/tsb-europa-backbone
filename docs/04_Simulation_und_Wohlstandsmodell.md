# TSB Europa-Backbone – Simulation und Wohlstandsmodell

> **Leitidee:** Eine transparente Szenario-Simulation zeigt nicht nur grüne Balken. Das Modell macht neben Entlastung auch **Trichter-Effekte, Terminal-Backpressure, Rebound und N-1-Ausfälle** sichtbar und ergänzt sie um ein Gravitationsmodell regionaler Wohlstandseffekte auf NUTS-2-Ebene (PPS-Indexpunkte, Niveau-Effekt).

## 1. Von der linearen Entlastung zur Fluss-Simulation

Das Basismodell (Dokument 02) rechnet mit statischen Entlastungsanteilen je Autobahn und Ausbaustufe. Die Simulations-Engine `js/simulation.js` ersetzt diese Rechnung durch eine deterministische Graphen-Simulation über die 41 Terminals, 18 Autobahnen und alle je Stufe aktiven TSB-Kanten (Pilottrassen, Querstreben und einzelne Rautenkanten). Sie ist vollständig clientseitig, ohne Build-Step und ohne externe Laufzeitabhängigkeiten.

**Eingaben je Lauf:** Ausbaustufe `s` (0–9), Szenario-Einstellungen, Störungsliste (Kanten/Terminals) und optional `data/live_snapshot.json`.

**Szenario-Regler in der Sidebar:**

| Regler | Bereich | Standard | Wirkung |
|---|---|---|---|
| Güterwachstum | −20 % bis +60 % | 0 % | Multiplikator auf das LKW-Aufkommen aller Korridore |
| TSB-Verlagerungsquote | 20 % bis 85 % | 60 % | skaliert die kalibrierte Entlastungsregel (`baseRelief × Quote / 60`) |
| Terminal-Umschlagleistung | 60 % bis 150 % | 100 % | skaliert `max_teu_day` aller Terminals (Krane, Rampen, Flächen) |
| Rebound-Elastizität | 0 % bis 40 % | 10 % | Anteil des verlagerten Verkehrs, der als Neuverkehr auf die Straße zurückkehrt |
| Live-Störungen | Checkbox | an | bezieht Dämpfungsfaktoren aus `live_snapshot.json` ein |
| Störung testen (N-1) | Modus-Toggle | aus | Klick auf TSB-Kante oder Terminal schaltet Ausfall an/aus |
| Reset | Button | – | Standardwerte und alle Störungen zurücksetzen |

## 2. Nachfrage und Live-Dämpfung

Für jede Autobahn `h` und Stufe `s` mit Jahr `Y(s)` gilt:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + Güterwachstum)`
2. `LKW_ohne = round(baseLkw_h × G)`
3. `Last_ohne = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Basisentlastung = min(0,75; Σ reliefRules_h mit step ≤ s)`
5. `Verlagerungsquote_h = min(0,85; Basisentlastung × TSB-Quote / 60)`
6. `Flussanforderung_h = round(LKW_ohne × Verlagerungsquote_h)`

Der **Live-Faktor** stammt aus `live_snapshot.json` (Modul A): Er liegt zwischen 0,70 und 1,00 und skaliert die verfügbare Straßenkapazität. Ein Faktor von 0,88 bedeutet, dass 12 % der Kapazität durch Baustellen/Warnmeldungen gebunden sind; die Auslastung ohne und mit TSB steigt entsprechend. Nicht-deutsche Korridore ohne Live-Feed bleiben bei 1,00. Ist die Checkbox deaktiviert, wird für alle Korridore 1,00 verwendet.

### 2.1 M7-Framing: exogene Verlagerungsvorgaben statt Nachfrage-Simulation

`reliefRules` (`data/highways.json`) und `tsbShiftPct` sind **exogene Verlagerungsvorgaben (Szenario-Inputs)** – kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell. Das Modell prüft für diese Vorgaben deterministisch Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure. Die Einordnung als Szenario-Envelope folgt der empirischen Literatur zu Preis- und Verlagerungselastizitäten (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`); der Verkehrsteil ist ausdrücklich kein Wardrop- oder Elastizitätsgleichgewicht.

## 3. Graphenaufbau und N-1-Störungstest

- **Knoten:** 41 Terminals; einzelne Rautenecken ohne Terminal (z. B. der Atlantik-Zwischenpunkt der Z7-/Z6-Raute) werden als synthetische Knoten geführt.
- **Kanten:** Jede aktive Pilotlinie, Querstrebe und **jede einzelne Rautenkante** (zwischen aufeinanderfolgenden Koordinaten) ist eine logische Kante. Liegen mehrere Layer auf derselben physikalischen Verbindung (z. B. P1 und die Z1-Kante Dresden–Prag), werden sie zu **einer physikalischen Kante** mit mehreren Referenzen zusammengefasst.
- **Kapazität:** Physikalisch hergeleitet aus der dokumentierten TSB-Cargo-Leistung: `180 Container/h · Richtung × 24 h × 2 Richtungen = 8.640 Container/Tag`; bei `1,5 TEU/LKW-Äquivalent` ergibt das **`5.760 LKW-Äquivalente/Tag` je Doppelspur** (`src_01`). Ein expliziter Spur-Faktor `tracks` wirkt nur, wenn eine Kante mehrspurig modelliert wird; es gibt keine versteckte Längenabhängigkeit mehr.
- **Ankerkante:** Jede Autobahn mit Flussanforderung wird der geometrisch ähnlichsten aktiven TSB-Kante zugeordnet (symmetrischer mittlerer Abstand der Polyline-Stützpunkte). Die Ankerwahl ist unabhängig von Störungen, damit ein Ausfall auch wirklich dieselbe Kante trifft.
- **Flusslegung:** Der Fluss wird auf die Ankerkante gelegt. Ist sie oder ein Endterminal ausgefallen, sucht Dijkstra eine Alternativroute zwischen den Anker-Endknoten (N-1-Umleitung über die Nachbarkanten der Raute). Gibt es keine Route, fällt der Fluss auf die Autobahn zurück (`spilledLkw`).
- **Überlauf:** Übersteigt die Summe der Flüsse die Kapazität einer Kante, wird sie iterativ proportional auf die Kapazität gedrosselt; der nicht verlagerbare Anteil wird als `spilledLkw` wieder der Autobahn zugerechnet. Überlastete Kanten werden als `overloaded` markiert und im Popup/Tooltip ausgewiesen.

**Bedienung:** Im Modus „Störung testen (N-1)“ schaltet ein Klick auf eine Pilotlinie oder Querstrebe die physikalische Kante aus. Ein Klick auf eine Rautenkante (Polygonkontur) wählt die nächstgelegene Ringkante. Ein Klick auf ein Terminal schaltet dessen Ausfall um. Ausfälle werden rot gestrichelt dargestellt; erneuter Klick oder „Standardwerte & alle Störungen aufheben“ setzt sie zurück. In Embed-URLs kann ein Ausfall über `fail=e_dd_prg` (Dresden–Prag), `pilot:P2`, `cell:Z1:0`, `brace:B3` oder `terminal:NUE` vorbelegt werden.

**N-1-Default (Stufe 5, `fail=e_dd_prg`):** Bei `tsbShiftPct = 60` wird der Fluss von MW2 über die Böhmische Raute umgeleitet (`routeType = rerouted`). Wegen der bindenden physikalischen Kapazität werden 627 LKW/Tag bedient und 11.881 LKW/Tag gespillt; Stufe 5 gesamt: `saved = 48.049`, `spill = 109.923` LKW/Tag (ohne Störung `saved = 57.716`, `spill = 99.182`). In Stufe 9 sinkt die Entlastung unter N-1 von 90.202 auf 80.427 LKW/Tag (Spill 233.245). `pilot:P1` trifft dieselbe physikalische Kante `DRS|PRG`.

## 4. Trichter-Effekt, Backpressure und Rebound

### 4.1 Trichter-Effekt bei Teilausbau

Ein TSB-Fluss, der an einem Endknoten mit geringer Netzanbindung endet, muss dort auf die Fläche verteilt werden. Die Simulation bestraft das über **Verteilverkehr auf den zwei nächstgelegenen Autobahnen** (60 % / 40 %, ohne die Anker-Autobahn, sofern eine Alternative existiert):

- Endknoten-Grad ≤ 1 (Leaf): **30 %** des Flusses,
- Grad 2: **12 %** des Flusses,
- Grad ≥ 3: 0 %.

Beispiel Stufe 1: P1 endet in Prag, das zu diesem Zeitpunkt nur über P1 angebunden ist. Der Verteilverkehr trifft die A6/D5 (MW1) und die Achse Prag–Brünn–Wien (MW15). MW15 hatte in Stufe 1 noch keine eigene Entlastung und wird dadurch **zusätzlich belastet** – ein realer Trichter-Effekt, der erst mit dem Ringschluss der Böhmischen Raute in Stufe 3 verschwindet. Die Bilanz zeigt deshalb neben „entlastete Autobahnen“ auch „zusätzlich belastete Autobahnen“.

### 4.2 Terminal-Sättigung (Backpressure)

Jedes Terminal hat in `data/terminals.json` zwei Planungswerte:

- `baseline_teu_day`: heutiges Tagesaufkommen (abgeleitet aus den Jahreswerten der Referenzkarte, wo vorhanden, sonst plausible Schätzung),
- `max_teu_day`: nominale Tageskapazität des TSB-Umschlagmoduls bei 100 % Umschlagleistung (Planungsannahme, **keine offiziellen Terminalkapazitäten**; `src_15`).

Die effektive Kapazität ist `max_teu_day × Umschlagleistung / 100`. Jeder verlagerte Fluss wird zu 50 % am Start- und zu 50 % am Zielknoten als Umschlag in TEU verbucht (`1 LKW-Äquivalent = 1,5 TEU`, `src_15`):

`Gesamt_TEU = baseline_teu_day + TSB_Zufluss_TEU`

Übersteigt `Gesamt_TEU` die effektive Kapazität, gilt das Terminal als **überlastet / Backpressure**: Der Marker wechselt auf Warn-Magenta, das Popup nennt Auslastung, Zufluss, Kapazität und Überschuss. Der Überschuss `(Gesamt_TEU − Kapazität) / 1,5` wird als zusätzlicher LKW-Verteilverkehr auf die zwei nächstgelegenen Autobahnen zurückgeleitet. Bei niedriger Umschlagleistung (60 %) oder hohem Wachstum (+60 %) geraten viele Terminals in den Backpressure; bei 150 % Umschlagleistung entspannen sie sich. Die Standardkapazitäten sind so kalibriert, dass im Vollausbau (Stufe 9, Standardszenario) 0 Terminals überlastet sind, während 18 TSB-Kanten mit 5.760 LKW-Äq./Tag und 222.385 LKW/Tag Spill die physikalische Kapazitätsbindung sichtbar machen.

### 4.3 Rebound-Effekt

Sinkende Transportkosten erzeugen neues Verkehrsvolumen. Die Simulation setzt `Rebound = servedLkw × ReboundElastizität` (Standard 10 %, Regler 0–40 %) und addiert diese Neuverkehre auf der ursprünglichen Autobahn. Bei 40 % Rebound sinkt die Netto-Entlastung deutlich; bei 0 % entspricht die Entlastung dem reinen Verlagerungseffekt.

### 4.4 Bilanz „besser UND schlechter“

Für jede Autobahn gilt:

`LKW_mit = round(LKW_ohne − servedLkw + Trichter + Backpressure-Zusatz + Rebound)`

`Last_mit = round(Last_ohne × LKW_mit / LKW_ohne)`

- **entlastet:** `Last_mit ≤ Last_ohne − 1`
- **zusätzlich belastet:** `Last_mit ≥ Last_ohne + 1`
- **unverändert:** dazwischen

Die Story-Karte und das Dashboard weisen diese drei Zahlen ebenso aus wie die Anzahl überlasteter Terminals, überlasteter TSB-Kanten und die Summe der Trichter-/Rebound-/Backpressure-LKW. Der GeoJSON-Export enthält alle Simulationswerte je Feature (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Kalibrierung (Standardwerte, Live-Snapshot aktiv, physikalische Kantenkapazität 5.760 LKW-Äq./Tag):** Stufe 1: 4 entlastete / 3 zusätzlich belastete Autobahnen, `saved = 10.368`, `spill = 21.188`, Trichter 5.184, Rebound 1.728 LKW/Tag, 3 überlastete Kanten. Stufe 5: 12 / 2, `saved = 57.716`, `spill = 99.182`, Trichter 4.493, Rebound 6.912, 12 überlastete Kanten. Stufe 9: 18 / 0, `saved = 90.202`, `spill = 222.385`, Trichter 3.110, Rebound 10.368, 18 überlastete Kanten, 0 Terminals mit Backpressure (TSB-bedient 103.680 von 515.887 LKW/Tag, −17,5 %). Diese Werte sind deterministisch aus Daten und Einstellungen reproduzierbar (Tests: `tests/simulation.test.mjs`).

## 5. Live-Daten-Collector (Modul A)

`scripts/fetch_live_traffic.py` nutzt ausschließlich die Python-Standardbibliothek und fragt die offene Autobahn-API (`src_09`) für 13 deutsche Transit-Autobahnen ab (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; Roadworks und Warnings). Je Autobahn:

`Dämpfung = max(0,70; 1 − min(0,22; 0,018·√Baustellen) − min(0,08; 0,03·√Warnungen))`

Der Korridorwert ist das Minimum der zugeordneten Autobahnen; nicht-deutsche Korridore erhalten `status: "not_covered"` und Faktor 1,00. Bei Timeouts oder HTTP-Fehlern bricht der Collector nicht ab, sondern schreibt für die betroffene Straße `status: "fallback"` mit Faktor 1,00 und dokumentiert den Fehler. Der GitHub-Actions-Workflow `.github/workflows/live-data.yml` startet stündlich (Cron `17 * * * *`) und per `workflow_dispatch`, validiert das JSON und committet `data/live_snapshot.json` nur bei Änderung. Der Commit löst automatisch `pages.yml` aus; eine Endlosschleife entsteht nicht, weil `live-data.yml` nicht auf `push` reagiert.

## 6. Regionales Wohlstands- und Pull-Modell (NUTS-2)

Datengrundlage sind 279 NUTS-2-Regionen in Kontinentaleuropa aus Eurostat GISCO (1:20 Mio., 2021) mit BIP je Einwohner in KKS in PPS (EU-27 = 100; Eurostat `tgs00006`, jüngster verfügbarer Wert, Datenstand 2024; `src_10`). **226 Regionen** haben einen Wert; **53 Regionen ohne `gdp_pps`** (UK 41, CH 7, PT 3, NL 2) werden ausdrücklich als `no_data` / `unclassified` geführt, **nicht** still auf `g = 100` gesetzt und aus der Klassifikationsstatistik ausgeschlossen (Basis n = 226 von 279). In der Karte bleiben sie grau. Der Layer wird als dezentes Choropleth (`fillOpacity` 0,26) **unterhalb** der Trassen und Rauten gerendert.

**Modell (`src_16`):** Für jede Region `r` mit BIP/KKS-Index `g_r` und Zentroid werden die Haversine-Distanzen zu allen aktiven, nicht ausgefallenen TSB-Hubs `h` berechnet. `d1, d2` sind Abstand zum nächsten bzw. zweitnächsten Hub; erreichbare Wirtschaftsmasse `M_r = Σ(w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h` mit Hub-Gewicht `w_h = (Super-Knoten ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)`; `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`; `catchup = clamp((130 − g_r)/50; 0,35; 1,6)`; `maturity = aktive Hubs / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**Stetige 250-km-Übergangsfunktion:** Statt eines harten Sprungs bei 250 km wird eine Cosinus-Rampe über 200–300 km verwendet: `w(d) = 1` für `d ≤ 200 km`, `w(d) = 0,5 · (1 + cos(π · (d − 200)/100))` für `200 < d < 300 km`, `w(d) = 0` für `d ≥ 300 km`. Der positive Pull-Ast (`access = clamp(1 − 0,5 · d1/250; 0,35; 1,0)`, `localBonus = 1,0` bis 75 km, sonst 0,85; `pull = 22 · access · localBonus · catchup · massAmp · stageScale`) und der negative Sog-Ast (`sog = 20 · clamp((d1 − 250)/500; 0, 1) · maturity · gFactor · (0,55 + 0,45 · massAmp)`) werden mit `w(d1)` bzw. `1 − w(d1)` gewichtet. Der Transit-Abschlag zwischen zwei Hubs wird ebenfalls stetig über `1 − w(d2)` geführt. Das Delta ist auf [−25; +25] **PPS-Indexpunkte (Niveau-Effekt)** begrenzt und wird auf 0,1 gerundet; `≥ +4` = Aufhol-Impuls, `≤ −3` = Abwanderungsdruck, sonst neutral. Die Stetigkeit um 250 km und der `no_data`-Ausschluss sind in `tests/simulation.test.mjs` deterministisch geprüft.

**Einheit & Einordnung:** Alle Delta-Werte sind **PPS-Indexpunkte (Niveau-Effekt)**, keine Wachstumsraten und keine Prozentänderungen. Stufe 0: alle 226 Datenregionen neutral (Delta 0), 53 unclassified. Stufe 9 (Live-Snapshot): 163 Aufhol-, 31 neutrale, 32 Sog-Regionen; Ø-Delta +6,06 PPS-Indexpunkte (Basis n = 226). Das Modell ist eine heuristische Szenario- und Kommunikationshilfe, kein allgemeines Gleichgewichts- oder ökonometrisches Modell; Zentroide, Exponenten und Gewichte sind offengelegte Annahmen.

## 7. Daten- und Quellenbindung

| Datei | Inhalt | Quelle |
|---|---|---|
| `data/live_snapshot.json` | Live-Baustellen/Warnungen, Dämpfungsfaktoren | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 NUTS-2-Regionen, BIP/KKS, Zentroide | `src_10` |
| `data/terminals.json` | 41 Terminals inkl. `baseline_teu_day`, `max_teu_day` | Referenzkarte + `src_15` (Modellannahme) |
| `data/sources.json` | Zentrale Quellen- und Referenzliste | alle |
| `js/simulation.js` | Graph-, Backpressure-, Rebound-, Gravitations-Engine | – |

Alle empirischen Werte im Paper und in den Popups werden über `data/sources.json` referenziert; Modellparameter sind dort als `type: "model_assumption"` markiert und im Sensitivitätsrechner variierbar.

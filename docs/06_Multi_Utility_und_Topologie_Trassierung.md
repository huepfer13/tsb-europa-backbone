# TSB Europa-Backbone – Multi-Utility-Korridor und geologisch-topologische Kontur-Trassierung

> **Öffentlicher Architekturteil:** Dieses Dokument beschreibt ausschließlich allgemeine, öffentliche Planungs- und Technikbausteine. Personen-, arbeitgeber- oder auftragsbezogene Angaben sowie vertrauliche Gesprächsunterlagen sind nicht Bestandteil dieses Repositories.

## 1. Von der Verkehrstrasse zur Multi-Utility-Plattform

Ein elevierter TSB-Fahrweg ist mehr als eine Güterverkehrsstrecke: Träger, Pfeiler und Trassengraben bieten geschützten Raum für Leitungen, Energie und Sensorik. Werden diese Mitnutzungen von Beginn an mitgeplant, teilen sich Güterverkehr, Übertragungsnetzbetreiber, Telekommunikationsanbieter und kommunale Versorger die Tiefbau-, Genehmigungs- und Grunderwerbskosten. Die Trasse wird damit zu einer **refinanzierbaren Infrastruktur-Plattform**.

Alle folgenden Kennzahlen sind **Planungsannahmen `[Modellannahme]`** (`src_18`) und im Kostenrechner des Papers variierbar. Sie sind keine Angebote, Zusagen oder Verträge von Netzbetreibern, Telcos oder Kommunen.

### 1.1 Photovoltaik am Fahrweg (750-V-DC-Synergie)

- **Prinzip:** Das TSB-Fahrwegsystem arbeitet mit 750 V Gleichstrom; Photovoltaik liefert ebenfalls DC. Bifaziale Module an den seitlichen Fahrwegflanken oder eine leichte Teilüberdachung speisen über lokale DC/DC-Wandler und Pufferbatterien direkt in die Unterwerke ein – ohne teure Wechselrichter- und Netzübertragungsverluste.
- **Potenzial:** Bei etwa 5–6 m² Modulfläche pro laufendem Meter Doppeltrasse werden **0,8–1,2 MWp/km** angenommen (`src_18`). Für den 150-km-Pilotkorridor P1 ergibt das bei 1,0 MWp/km und 950 Volllaststunden rund **142,5 GWh/Jahr** – genug, um einen erheblichen Teil des 24/7-Cargo-Grundlaststroms vor Ort zu erzeugen.
- **Konstruktiver Nebeneffekt:** Die Überdachung schützt den Fahrweg vor Schnee, Eis und Laubfall.
- **Voraussetzungen:** Höhere Windlasten müssen von Anfang an in Pfeiler- und Fundamentstatik eingeplant werden; entlang von Autobahnen ist blendfreies Glas Pflicht.

### 1.2 HGÜ-Stromtrassen (525 kV) – der größte Kofinanzierungshebel

Die Mitverlegung einer **525-kV-HGÜ-Verbindung** löst zwei Engpässe in einem Genehmigungsverfahren: Gütertransit und Stromtransport. Als Mitfinanzierer kommen die Übertragungsnetzbetreiber **50Hertz, TenneT, Amprion und TransnetBW** in Betracht.

| Option | Vorteil | Knackpunkt |
|---|---|---|
| **Gemeinsamer Pfeiler-Trassengraben (bevorzugt)** | Erdkabel im ohnehin gesicherten Wartungs- und Fundamentstreifen; umgeht Gewichts- und Fugenprobleme auf der Brücke; spart Grunderwerb und Umweltprüfungen | Zugang für Netzbetreiber und TSB-Wartung strikt trennen |
| **Hohlkastenträger (aufgeständert)** | Geschützter Kabelkanal, Wartung/Kühlung/Fehlerortung ohne Aufgraben | Hohes Kabelgewicht, thermische Ausdehnung an jeder Trägerfuge, schwere Muffen alle 1–2 km |

**Elektromagnetische Verträglichkeit:** HGÜ erzeugt statische Magnetfelder (kein 50-Hz-Wechselfeld); die Beeinflussung der TSB-Leittechnik ist dadurch besser beherrschbar als bei Drehstrom. Getrennte Betriebs- und Wartungszugänge bleiben Pflicht.

**Modellannahme:** Kofinanzierung durch den ÜNB von **2,0 Mio. €/km** (Bandbreite 1,0–3,0 Mio. €/km, `src_18`) – für P1 (150 km) entspricht das **300 Mio. €** oder rund 8,2 % des Basis-CAPEX. Der effektive Netto-CAPEX sinkt von 3.675 auf 3.375 Mio. € (24,5 → 22,5 Mio. €/km inkl. Knoten).

### 1.3 Hochgeschwindigkeits-LWL / Dark Fiber

Für die TSB-Steuerung liegt ohnehin Glasfaser im Fahrweg. Zusätzliche **Leerrohrverbände (Speedpipes/Dark Fiber)** im Hohlkastenträger verursachen beim Bau nur marginale Mehrkosten, schaffen aber ein **baggersicheres, hochverfügbares Ultra-Low-Latency-Backbone** zwischen großen Wirtschaftsräumen. Telekommunikationsanbieter und Rechenzentrumsbetreiber zahlen Pachten für derart geschützte Trassen.

**Modellannahme:** Pacht **40.000 €/km/Jahr** (Bandbreite 25.000–70.000 €/km/Jahr, `src_18`) → für P1 **6,0 Mio. €/Jahr** laufende Einnahmen.

### 1.4 Lokale Wärmenetze / Anergienetze (punktuell)

Klassische Fernwärme über 300 km freies Feld ist wegen Wärmeverlusten, Rohrgewicht und thermischer Ausdehnung unwirtschaftlich. Sinnvoll sind **kalte Nahwärme- bzw. Anergienetze** ausschließlich auf **5–25 km langen Ballungsraum- und Gewerbepark-Abschnitten** – etwa Abwärme aus Industrie, Müllheizkraftwerken, Rechenzentren oder Geothermie direkt in Städte und Logistikparks (z. B. Nürnberg/Feucht). Leichte Verbundrohre können im Pfeilergraben oder Träger geführt werden.

**Modellannahme:** 0,8 Mio. €/km/Jahr Nutzenpotenzial auf geeigneten 5–25-km-Abschnitten (`src_18`). Für den 150-km-Fernkorridor P1 ist dieser Baustein **nicht** angesetzt; er wird standortspezifisch in der Knotenplanung geprüft.

### 1.5 Structural Health Monitoring (SHM)

Integrierte Pfeiler-Sensorik (Schwingung, Neigung, Setzung) sichert die angenommene **Lebensdauer von 60–80 Jahren** prädiktiv ab: Fundamentsetzungen, Eigenfrequenzverschiebungen, Temperaturspannungen oder Luftspaltabweichungen werden erkannt, bevor es zu Schäden oder Betriebsstörungen kommt. Die SHM-Kosten sind in der OPEX-Annahme enthalten (`src_18`); weitergehende Sensorik- oder Kooperationskonzepte sind nicht Gegenstand dieses öffentlichen Dokuments.

### 1.6 Zusammenspiel im Kosten- und NKI-Rechner

Der Rechner in `paper.html` bietet drei Checkboxen: **PV-Erträge**, **HGÜ-Kofinanzierung** und **Dark-Fiber-Pacht**. Für den P1-Referenzkorridor (150 km, 15.500 LKW/Tag, 70 % Verlagerung, 26 ct/km Trassenpreis, 300 €/t CO₂) ergeben sich im Basisszenario (`src_17`, `src_18`):

| Szenario | Netto-CAPEX | Netto-CAPEX/km inkl. Knoten | Erlöse p. a. (Maut + Multi-Utility) | Amortisation | TCO 60 J. | NKI-Barwert 60 J. |
|---|---|---|---|---|---|---|
| Basis ohne Multi-Utility | 3.675,0 Mio. € | 24,5 Mio. €/km | 148,1 Mio. € | 54,6 Jahre | 8.526,0 Mio. € | +360,6 Mio. € |
| nur PV-Erträge | 3.675,0 Mio. € | 24,5 Mio. €/km | 168,1 Mio. € | 42,1 Jahre | 7.329,0 Mio. € | +360,6 Mio. € |
| nur HGÜ-Kofinanzierung | 3.375,0 Mio. € | 22,5 Mio. €/km | 148,1 Mio. € | 45,7 Jahre | 7.830,0 Mio. € | +901,6 Mio. € |
| nur Dark-Fiber-Pacht | 3.675,0 Mio. € | 24,5 Mio. €/km | 154,1 Mio. € | 50,2 Jahre | 8.166,0 Mio. € | +360,6 Mio. € |
| **alle drei Optionen** | **3.375,0 Mio. €** | **22,5 Mio. €/km** | **174,1 Mio. €** | **33,8 Jahre** | **6.273,0 Mio. €** | **+901,6 Mio. €** |

**Lesehilfe:** PV- und Dark-Fiber-Erlöse sind private Erlöse und verbessern Amortisation und TCO; sie werden im NKI nicht zusätzlich als gesellschaftlicher Nutzen verbucht. Die HGÜ-Kofinanzierung senkt dagegen den öffentlich/operativ zu tragenden Netto-CAPEX und verbessert damit auch den NKI-Barwert. Mit 25 % Risiko-Puffer bleibt die Wirtschaftlichkeit weiterhin sensitiv (`computed_results.multi_utility.all_on_with_risk_buffer` in `data/cost_model.json`).

### 1.7 Einheitlicher Risiko-Puffer, ehrlicher Modus und diskontierter TCO (Welle B)

Der 25-%-Risiko-Puffer wird einheitlich auf den **gesamten Basis-CAPEX inkl. Knoten** angewendet: P1 = (150 km × 22,5 Mio. €/km + 2 × 150 Mio. €) × 1,25 = **4.593,75 Mio. €** (Netto nach 300 Mio. € HGÜ-Kofinanzierung 4.293,75 Mio. €; OPEX 94,46 Mio. €/a; Amortisation 53,9 J.; TCO 60 J. 8.404,5 Mio. €; NKI −755,1 Mio. €).

Der Rechner trennt **NKI (Mio. €)** und **BCR (Nutzen/Kosten-Quotient)** und zeigt neben dem Brutto-Referenzfall den **ehrlichen Modus** (Rebound 10 %, Stufe-9-Abzüge inkl. Rebound 13,36 %, Bauzeit 3,5 Jahre, optionaler Ramp-up 3 Jahre). Diskontierter TCO-Vergleich (1,8 %): TSB **6.627 Mio. €** vs. Schiene **17.971 Mio. €** = **+11,3 Mrd. €** (undiskontiert +16,6 Mrd. €); symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = **+7,25 Mrd. €**. Der Personenverkehrsnutzen der NBS Dresden–Prag ist nicht enthalten (Vergleichsgrenze).

## 2. Geologisch-topologische Kontur-Trassierung (Variante B)

### 2.1 Technischer Unterschied zur konventionellen Schiene

Konventionelle Schienen-Neubaustrecken erzwingen wegen hoher Geschwindigkeiten und Rad-Schiene-Führung **Kurvenradien von 1.500–4.000 m** und **Steigungen von meist 1,25–4 %**. Trifft die dadurch fast gerade Linienführung auf Karst, Grundwasserleiter, Rutschhänge, Hochwasserzonen oder teures Bauland, bleiben oft nur Milliarden-Tunnel oder lange Umwege.

Die TSB-Technologie erlaubt **45 m Mindestradius** und **bis zu 10 % Steigung** (`src_01`). Variante B wird deshalb konsequent als **geologisch-topologische Kontur-Trasse** geplant:

- Sie folgt **tragfähigen Höhenlinien und Geländekanten** und damit günstigen Baugrund- und Gründungsbedingungen.
- Sie **umkurrt kleinräumig** Hochwasserzonen (z. B. Elbtal), Karst- und Störzonen, Rutschhänge, Siedlungen und Naturschutzflächen – statt sie mit Tunneln oder langen Brücken zu überwinden.
- Sie **vermeidet teure Tunnelbauwerke** und reduziert das geologische Kostenrisiko gegenüber der konventionellen Schiene drastisch.
- Der Preis dafür sind größere Kurvenlängen, aufwendigere Trassenoptimierung und ein höherer spezifischer CAPEX pro km (+25 % im Mittelgebirge, `src_12`).

### 2.2 Variante B der Kernkorridore

Die Geometrien in `data/route_variants.json` sind geschwungene, topografieangepasste Näherungen (Planungskennzahlen `length_km` und CAPEX bleiben als Korridorwerte bestehen; `geometry_length_km` dokumentiert die Länge der Kartenlinie). Jede Variante B führt die Felder `geology_advantage`, `tunnel_avoided_km` und `min_radius_used_m` (`src_19`).

| Korridor | Variante B | Genutzter Radius | Vermiedener Tunnel gegenüber C | Geologischer Vorteil |
|---|---|---|---|---|
| P1 Dresden–Prag | Kontur-Trasse Erzgebirge, 132 km, bis 9,8 % Steigung, CAPEX 4.013 Mio. € | 45 m | **etwa 30 km** (Erzgebirgsbasistunnel) | Höhenlinien/Felsrücken statt gerader NBS-Linie; Elbtal-Hochwasserzonen, Störzonen, Rutschhänge und Schutzgebiete werden kleinräumig umkurvt |
| P2 Nürnberg–Pilsen–Prag | Kontur-Trasse Oberpfalz–Böhmerwald, 254 km, bis 9,9 % Steigung, CAPEX 7.594 Mio. € | 45 m | **35,0 km** | Geschwungene Führung an Geländekanten und Felsrücken; umgeht Böhmerwald-Störzonen, Rutschhänge und FFH-Flächen |
| P3 Nürnberg–Stuttgart | Kontur-Trasse Frankenhöhe, 184 km, bis 9,7 % Steigung, CAPEX 5.475 Mio. € | 45 m | 0 km (Referenz C ist oberirdischer Straßen-/Schienenausbau) | Folgt Geländekanten der Frankenhöhe, umkurrt Rutschhänge und Schutzgebiete; keine Tunnel und keine langjährigen Autobahn-Baustellen |

**Planungsrechtliche Einordnung:** Variante A (Autobahnbündelung) bleibt der planungsrechtlich einfachste Weg, erkauft sich das aber mit Umwegen und Bündelungskonflikten. Variante B ist die technisch-geologische Optimierung des TSB-Vorteils; sie ersetzt die starre Gerade der Schienenreferenz C durch eine Kurvenführung, die Baugrund, Wasser und Schutzgüter respektiert. Die Karten-Popups zeigen `geology_advantage`, `tunnel_avoided_km` und `min_radius_used_m` direkt an.

**Grenzen:** Die dargestellten Konturen sind Planungsnäherungen, keine baugrundgestützten Trassenentwürfe. Vor einer Genehmigung stehen Baugrundaufklärung, hydrogeologische und geotechnische Gutachten, UVP/FFH-Prüfung sowie die Abstimmung mit Ländern, Kommunen und Nachbarstaaten. Die 45 m Radius und 10 % Steigung sind technische Obergrenzen, keine Garantie für jede Topografie.

## 3. Datenmodell und Quellen

| Datei / Feld | Inhalt | Quellen |
|---|---|---|
| `data/route_variants.json` | 9 Varianten; B mit Kontur-Geometrie, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV-, HGÜ-, Dark-Fiber-, Wärme-, SHM- und Geologie-Parameter inkl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Szenarien (PV, HGÜ, Fiber, alle drei, mit Risiko-Puffer) | `src_17`, `src_18` |
| `paper.html` | Unterkapitel „Multi-Utility-Infrastrukturkorridor“ und Rechner-Checkboxen | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | Dieses Dokument | – |

> **M7-Framing: `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.**

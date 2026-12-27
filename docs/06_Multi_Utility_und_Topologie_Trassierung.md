# TSB Europa-Backbone – Multi-Utility-Korridor und geologisch-topologische Kontur-Trassierung

Ein elevierter TSB-Fahrweg ist mehr als eine Güterverkehrsstrecke: Träger, Pfeiler und Trassengraben bieten geschützten Raum für Leitungen, Energie und Sensorik. Werden diese Mitnutzungen von Beginn an mitgeplant, teilen sich Güterverkehr, Übertragungsnetzbetreiber, Telekommunikationsanbieter und kommunale Versorger die Tiefbau-, Genehmigungs- und Grunderwerbskosten. Die Trasse wird damit zu einer refinanzierbaren Infrastrukturplattform – vorausgesetzt, die Synergien werden ehrlich von Finanzierungstransfers und privaten Erlösen getrennt. Alle folgenden Kennzahlen sind Planungsannahmen im Sinne von `[Modellannahme]` und im Kostenrechner des Papers variierbar; sie sind keine Angebote, Zusagen oder Verträge von Netzbetreibern, Telcos oder Kommunen. Die Literatur zu Multi-Utility-Infrastruktur und HGÜ-Supergrids zeigt sowohl erhebliche Bündelungspotenziale als auch technische und regulatorische Koordinationsgrenzen (Hunt et al. 2014; Van Hertem & Ghandhari 2010).

## 1. Von der Verkehrstrasse zur Multi-Utility-Plattform

### 1.1 Photovoltaik am Fahrweg (750-V-DC-Synergie)

Das TSB-Fahrwegsystem arbeitet mit 750 V Gleichstrom; Photovoltaik liefert ebenfalls DC. Bifaziale Module an den seitlichen Fahrwegflanken oder eine leichte Teilüberdachung speisen über lokale DC/DC-Wandler und Pufferbatterien direkt in die Unterwerke ein – ohne teure Wechselrichter- und Netzübertragungsverluste. Bei etwa 5–6 m² Modulfläche pro laufendem Meter Doppeltrasse werden **0,8–1,2 MWp/km** angenommen. Für den 150-km-Pilotkorridor P1 ergibt das bei 1,0 MWp/km und 950 Volllaststunden rund **142,5 GWh/Jahr** – genug, um einen erheblichen Teil des 24/7-Cargo-Grundlaststroms vor Ort zu erzeugen. Die Überdachung schützt den Fahrweg zudem vor Schnee, Eis und Laubfall; höhere Windlasten müssen von Anfang an in Pfeiler- und Fundamentstatik eingeplant werden, und entlang von Autobahnen ist blendfreies Glas Pflicht.

### 1.2 HGÜ-Stromtrassen (525 kV) – der größte Kofinanzierungshebel

Die Mitverlegung einer **525-kV-HGÜ-Verbindung** löst zwei Engpässe in einem Genehmigungsverfahren: Gütertransit und Stromtransport. Als Mitfinanzierer kommen die Übertragungsnetzbetreiber 50Hertz, TenneT, Amprion und TransnetBW in Betracht. Zwei technische Varianten stehen zur Diskussion: der gemeinsame **Pfeiler-Trassengraben** (bevorzugt) mit Erdkabeln im ohnehin gesicherten Wartungs- und Fundamentstreifen, der Gewichts- und Fugenprobleme auf der Brücke umgeht, Grunderwerb und Umweltprüfungen spart, aber getrennte Zugänge für Netzbetreiber und TSB-Wartung verlangt; oder der **Hohlkastenträger** (aufgeständert) als geschützter Kabelkanal mit Wartung, Kühlung und Fehlerortung ohne Aufgraben, aber hohem Kabelgewicht, thermischer Ausdehnung an jeder Trägerfuge und schweren Muffen alle 1–2 km. HGÜ erzeugt statische Magnetfelder (kein 50-Hz-Wechselfeld); die Beeinflussung der TSB-Leittechnik ist dadurch besser beherrschbar als bei Drehstrom, getrennte Betriebs- und Wartungszugänge bleiben Pflicht.

> **Methodik-Box – Multi-Utility-Annahmen (P1-Referenz):** HGÜ-Kofinanzierung durch den ÜNB: **2,0 Mio. €/km** (Bandbreite 1,0–3,0 Mio. €/km) – für P1 (150 km) **300 Mio. €** oder rund 8,2 % des Basis-CAPEX. Der effektive Netto-CAPEX sinkt von 3.675 auf 3.375 Mio. € (24,5 → 22,5 Mio. €/km inkl. Knoten). Dark Fiber: Pacht **40.000 €/km/Jahr** (Bandbreite 25.000–70.000 €/km/Jahr) → für P1 **6,0 Mio. €/Jahr**. Lokale Wärmenetze/Anergienetze: **0,8 Mio. €/km/Jahr** Nutzenpotenzial ausschließlich auf **5–25 km langen Ballungsraum- und Gewerbepark-Abschnitten** (Abwärme aus Industrie, Müllheizkraftwerken, Rechenzentren oder Geothermie); für den 150-km-Fernkorridor P1 nicht angesetzt. Structural Health Monitoring (Pfeiler-Sensorik für Schwingung, Neigung, Setzung) ist in der OPEX-Annahme enthalten.

### 1.3 Hochgeschwindigkeits-LWL / Dark Fiber

Für die TSB-Steuerung liegt ohnehin Glasfaser im Fahrweg. Zusätzliche Leerrohrverbände (Speedpipes/Dark Fiber) im Hohlkastenträger verursachen beim Bau nur marginale Mehrkosten, schaffen aber ein baggersicheres, hochverfügbares Ultra-Low-Latency-Backbone zwischen großen Wirtschaftsräumen. Telekommunikationsanbieter und Rechenzentrumsbetreiber zahlen Pachten für derart geschützte Trassen; die Pacht ist ein privater Erlös und kein gesellschaftlicher Wohlfahrtsnutzen.

### 1.4 Lokale Wärmenetze und Structural Health Monitoring

Klassische Fernwärme über 300 km freies Feld ist wegen Wärmeverlusten, Rohrgewicht und thermischer Ausdehnung unwirtschaftlich. Sinnvoll sind kalte Nahwärme- bzw. Anergienetze ausschließlich auf 5–25 km langen Ballungsraum- und Gewerbepark-Abschnitten – etwa Abwärme aus Industrie, Müllheizkraftwerken, Rechenzentren oder Geothermie direkt in Städte und Logistikparks (z. B. Nürnberg/Feucht). Leichte Verbundrohre können im Pfeilergraben oder Träger geführt werden. Integrierte Pfeiler-Sensorik (Schwingung, Neigung, Setzung) sichert die angenommene Lebensdauer von 60–80 Jahren prädiktiv ab: Fundamentsetzungen, Eigenfrequenzverschiebungen, Temperaturspannungen oder Luftspaltabweichungen werden erkannt, bevor es zu Schäden oder Betriebsstörungen kommt.

### 1.5 Zusammenspiel im Kosten- und NKI-Rechner

Der Rechner in `paper.html` bietet drei Checkboxen: **PV-Erträge**, **HGÜ-Kofinanzierung** und **Dark-Fiber-Pacht**.

| Szenario | Netto-CAPEX | Netto-CAPEX/km inkl. Knoten | Erlöse p. a. (Maut + Multi-Utility) | Amortisation | TCO 60 J. diskontiert | NKI-Barwert 60 J. |
|---|---:|---:|---:|---|---:|---:|
| Basis ohne Multi-Utility | 3.675,0 Mio. € | 24,5 Mio. €/km | 78,6 Mio. € | nicht amortisierbar | 13.758,3 Mio. € | −8.782,7 Mio. € |
| nur PV-Erträge | 3.885,0 Mio. € | 25,9 Mio. €/km | 98,6 Mio. € | nicht amortisierbar | 20.640,9 Mio. € | −9.161,3 Mio. € |
| nur HGÜ-Kofinanzierung | 3.375,0 Mio. € | 22,5 Mio. €/km | 78,6 Mio. € | nicht amortisierbar | 20.094,9 Mio. € | −8.782,7 Mio. € |
| nur Dark-Fiber-Pacht | 3.680,0 Mio. € | 24,5 Mio. €/km | 84,6 Mio. € | nicht amortisierbar | 20.107,9 Mio. € | −8.791,7 Mio. € |
| **alle drei Optionen** | **3.590,0 Mio. €** | **23,9 Mio. €/km** | **104,6 Mio. €** | **nicht amortisierbar** | **20.653,9 Mio. €** | **−9.170,3 Mio. €** |

PV- und Dark-Fiber-Erlöse sind private Erlöse und verbessern Amortisation und TCO; im NKI werden sie nicht als gesellschaftlicher Nutzen verbucht. Die HGÜ-Kofinanzierung ist ein Finanzierungstransfer und damit NKI-/TCO-neutral, weil der Brutto-CAPEX die Ressourcenbasis bleibt. Mit 25 % Risiko-Puffer bleibt die Wirtschaftlichkeit sensitiv. Der Rechner trennt **NKI (Mio. €)** und **BCR** und zeigt den ehrlichen Modus (Rebound 10 %, Stufe-9-Abzug 13,36 %, Bauzeit 3,5 J., optionaler Ramp-up 3 J.).

> **Methodik-Box – Risiko-Puffer, ehrlicher Modus und TCO:** Der 25-%-Risiko-Puffer wird einheitlich auf den gesamten Basis-CAPEX inklusive Knoten angewendet: P1 = (150 km × 22,5 Mio. €/km + 2 × 150 Mio. €) × 1,25 = **4.593,75 Mio. €**; OPEX 261,73 Mio. €/a (inkl. Strom), TCO 60 J. diskontiert 15.567,3 Mio. €, NKI **−10.439,3 Mio. €** (BCR 0,262). Alle drei Multi-Utility-Optionen plus Puffer: Brutto-CAPEX 4.808,75, Netto 4.508,75 Mio. €, OPEX 266,46 Mio. €/a, TCO 23.042,7 Mio. €, NKI **−10.827,0 Mio. €** (BCR 0,255). Diskontierter TCO-Vergleich (1,8 %): TSB **13.758,3 Mio. €** vs. Schiene **14.799,8 Mio. €** = **+1.041,4 Mio. €** (undiskontiert +625,1 Mio. €); symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = **+2.537,0 Mio. €** undiskontiert (+2.204,7 Mio. € diskontiert). Der Personenverkehrsnutzen der NBS Dresden–Prag ist nicht enthalten.

## 2. Geologisch-topologische Kontur-Trassierung (Variante B): DEM-Befund

Konventionelle Schienen-Neubaustrecken erzwingen Kurvenradien von 1.500–4.000 m und Steigungen von meist 1,25–4 %. Die TSB-Technologie nennt 45 m Mindestradius und bis zu 10 % Steigung als Referenzwerte; für TSB-Cargo sind diese jedoch nicht physikalisch validiert (H2: 45 m / 10 % / 150 km/h = `open_research_question`/`unvalidated`). Die EU-DEM-25m-Profile der drei Varianten B zeigen Maximalsteigungen von **27,247 % (P1-B, 162,955 km)**, **12,691 % (P2-B, 268,446 km)** und **15,037 % (P3-B, 165,577 km)** und widerlegen damit die 10-%-Designannahme. Die Varianten B sind daher widerlegt und neu zu trassieren; ein Tunnelbedarf ist offen. Die DEM-Längen sind in CAPEX/OPEX/NKI eingeflossen (P1-B 4.883,1; P2-B 8.000,0; P3-B 4.956,9 Mio. € Basis-CAPEX).

| Korridor | Variante B (DEM-Befund) | Genutzter Radius | Tunnelbedarf | Status |
|---|---|---|---|---|
| P1 Dresden–Prag | DEM 162,955 km (nominal 132 km), max. 27,247 % Steigung, CAPEX 4.883,1 Mio. € | 45 m Ziel (nicht belegt); Profilradius 4.843,7 m | offen nach Neotrassierung | EU-DEM-Steigung > 10 %; neu zu trassieren |
| P2 Nürnberg–Pilsen–Prag | DEM 268,446 km (nominal 254 km), max. 12,691 % Steigung, CAPEX 8.000,0 Mio. € | 45 m Ziel (nicht belegt); Profilradius 9.568,4 m | offen nach Neotrassierung | EU-DEM-Steigung > 10 %; neu zu trassieren |
| P3 Nürnberg–Stuttgart | DEM 165,577 km (nominal 184 km), max. 15,037 % Steigung, CAPEX 4.956,9 Mio. € | 45 m Ziel (nicht belegt); Profilradius 5.335,5 m | offen nach Neotrassierung | EU-DEM-Steigung > 10 %; neu zu trassieren |

Variante A (Autobahnbündelung) bleibt der einfachste Weg, erkauft sich aber Umwege und Bündelungskonflikte. Variante B ist keine belegte tunnelarme Route: Die DEM-Profile widerlegen die 10-%-Steigung; vor jeder Planung stehen Neotrassierung, Baugrundaufklärung, UVP/FFH und DE/CZ-Abstimmung. Die Karten-Popups zeigen `min_radius_used_m` (Profilradius), `design_min_radius_target_m` (45 m) und den DEM-Status. Die DEM-Höhen sind ein Höhenmodell, keine baugrundgestützte Trassenplanung; die Horizontalgeometrie bleibt eine Skizze (`gis_used = false`). 45 m Radius und 10 % Steigung sind unvalidierte technische Referenzwerte, keine Garantie für jede Topografie.

## 3. Datenmodell und Quellen

| Datei / Feld | Inhalt | Quellen |
|---|---|---|
| `data/route_variants.json` | 9 Varianten; B mit DEM-Profil, `dem_profile_length_km`, `max_gradient_pct`, `h2_status`, `min_radius_used_m`, `design_min_radius_target_m` | TSB/TSB Cargo; DEM-Profil |
| `data/cost_model.json` → `multi_utility` | PV-, HGÜ-, Dark-Fiber-, Wärme-, SHM- und Geologie-Parameter inkl. `source_ids` | Hunt et al. 2014; Van Hertem & Ghandhari 2010 |
| `data/cost_model.json` → `computed_results.multi_utility` | Szenarien (PV, HGÜ, Fiber, alle drei, mit Risiko-Puffer) | Modellannahmen |
| `paper.html` | Unterkapitel „Multi-Utility-Infrastrukturkorridor“ und Rechner-Checkboxen | Modellannahmen |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | Dieses Dokument | – |

> **M7-Framing:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure (UBA 2022; SVR 2024/25).

# TSB Europa-Backbone – Netztopologie und Ausbaustufen

Die europäische Verkehrsinfrastruktur wächst nicht als leere Landkarte, auf der ein neues Netz frei erfunden werden könnte. Sie besteht aus gewachsenen Korridoren, Häfen, KV-Terminals und TEN-T-Achsen, die bereits hohe Auslastung und eigene Klimarisiken tragen. Die Topologie des TSB Europa-Backbone setzt deshalb auf ein **Kettenhemd aus zehn geschlossenen Makro-Rauten**, verbunden durch Pilottrassen und Querstreben. Der zentrale Gedanke ist einfach: Ein dichtes Ringnetz mit topologischer N-1-Ausweichmöglichkeit ist robuster als eine einzelne schnelle Achse. Die aktuelle Ausbauplanung umfasst 41 reale Güterumschlagplätze, 18 Transit-Autobahnen, 10 ungefüllte Makro-Rauten, 11 Pilottrassen, 8 Querstreben und 10 Ausbaustufen von 2026 bis 2055 – ergänzt um TEN-T-Schiene, 10 Binnenwasserstraßen und 3 Short-Sea-Autobahnen als Tabu-Bestand.

## 1. Topologie in einem Satz

Zehn Makro-Rauten (Z1–Z10) bilden die Maschen; Pilottrassen (P1–P10, inklusive P4a/P4b) und Querstreben schließen die Maschen auf und verdichten sie. Jede Raute ist so konstruiert, dass bei Ausfall einer Kante ein Umlauf über die übrigen Kanten möglich bleibt (**N-1-Redundanz**). Die Rauten sind auf der Karte ungefüllt (`fillOpacity: 0`) und farblich unterscheidbar; sie markieren Korridore, keine Flächen. Diese Darstellung ist bewusst gewählt: Eine flächige Einfärbung würde Autobahnen, Wasserstraßen und TEN-T-Schienen überdecken und fälschlich Flächenansprüche suggerieren. Die Kontur und ein zentriertes Zell-Label machen die Zelle eindeutig identifizierbar.

## 2. Nord-Architektur ohne Fehmarn-Ring

Der Fehmarnbelttunnel bleibt strikt TEN-T-Schiene und wird nicht durch einen TSB-Ring über den Belt geführt. Damit entsteht keine Konkurrenz zur Schiene und zu den Ostsee-Fährverbindungen. Die Nordarchitektur setzt stattdessen auf drei Elemente: den **TSB-Zubringer Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA** (Querstrebe B1, 75 km, Stufe 5), die durchgeroutete Achse **P7 Lübeck-Travemünde – GVZ Berlin Süd (Großbeeren) – Posen – Warszawa-Praga** (780 km, Stufe 5) und die **Ostsee-Hafenbrücke P6 Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, Stufe 5). P7 quert bei Posen die Ost-West-Achse (ca. 52,40° N, 16,92° O) und verläuft geografisch auf der Achse Berlin–Posen–Warschau, ohne dort einen zusätzlichen Umschlagplatz zu erfinden. Die europäische Einbettung folgt der revidierten TEN-V-Verordnung und den laufenden Großprojekten in den Nachbarkorridoren (VO (EU) 2024/1679; SCSNE 2026; Rail Baltica 2026; JASPERS/EIB 2023).

## 3. Makro-Rauten

| ID | Makro-Raute | Stufe | Umfang | Knoten / Verlauf | Funktion |
|---|---|---|---|---|---|
| Z1 | Böhmische Raute | 3 | 1.120 km | Nürnberg/Feucht – Dresden – Prag – Wien – Linz – Nürnberg/Feucht | Kernzelle Mitteleuropa; N-1-Ringschluss um das Erzgebirge |
| Z3 | Hafen-Binnenland | 4 | 1.450 km | Duisburg Logport – Lehrte – Dresden – Frankfurt Ost – Duisburg Logport | Verbindet Nordsee-/Rheinhäfen mit Binnenland und Ostachsen |
| Z10 | Donau-Adria | 4 | 1.240 km | Wien – Budapest – Triest – Linz – Wien | Adria-Zugang und Donau-Korridor; Alternative bei Niedrigwasser |
| Z4 | Nordost-Raute (Berlin) | 6 | 1.320 km | GVZ Berlin Süd – Warschau – Prag – Dresden – GVZ Berlin Süd | Schließt den Nordosten an das Kettenhemd an |
| Z9 | Polen-Raute | 6 | 1.180 km | Warschau – Sławków – Brünn – Prag – Łódź – Warschau | Erschließt Polen und den östlichsten Breitspur-/KV-Knoten Sławków |
| Z2 | Rhein-Rhône | 7 | 1.380 km | Nürnberg/Feucht – Frankfurt Ost – Basel – Lyon – Stuttgart – Nürnberg/Feucht | Achse Rhein–Rhône mit Schweizer Anbindung |
| Z5 | Westalpen | 7 | 980 km | Basel – Lyon – Turin – Mailand – Basel | Westalpen-Ringschluss (Lyon–Turin) mit Italien-Anbindung |
| Z6 | Frankreich | 8 | 2.150 km | Paris – Lyon – Marseille-Fos – Bordeaux – Paris | Nationale Frankreich-Raute mit Atlantik- und Mittelmeerzugang |
| Z7 | Iberien | 8 | 1.650 km | Barcelona – Madrid – Algeciras – Valencia – Barcelona | Iberische Halbinsel inkl. Pyrenäen-Spurweiten-Brücke (P5) |
| Z8 | Italien | 8 | 1.680 km | Mailand – Verona – Triest – Neapel – Genua – Mailand | Italien-Raute mit Adria-, Tyrrhenischer und Ligurischer Küste |

## 4. Pilottrassen P1–P10

Die Nummerierung führt P4 als **P4a** und **P4b**; dadurch ergeben sich 11 Liniensegmente.

| ID | Stufe | Länge | Verlauf | Zweck |
|---|---|---|---|---|
| P1 | 1 | 150 km | Dresden-Friedrichstadt – Praha-Uhříněves | Erste Erzgebirgs-Hafenbrücke; entlastet A17/D8 |
| P4a | 1 | 150 km | Hamburg CTA – MegaHub Lehrte | Nordsee-Hafenbrücke ins Binnenland |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Rheinmündung–Ruhrgebiet; entlastet A3/A12 |
| P2 | 2 | 280 km | GVZ Nürnberg/Feucht – Pilsen-Nýřany – Praha-Uhříněves | Super-Knoten-Anbindung nach Böhmen |
| P3 | 2 | 200 km | GVZ Nürnberg/Feucht – DUSS Kornwestheim (Stuttgart) | Süddeutsche Ost-West-Verbindung |
| P9 | 4 | 245 km | WienCont – BILK Budapest | Donau-Adria-Zubringer |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Direkte Ostsee-Hafenbrücke Danzig–Warschau |
| P7 | 5 | 780 km | Skandinavienkai (Lübeck) – GVZ Berlin Süd – Posen – Warszawa-Praga | Nordachse ohne Fehmarn-Ring |
| P8 | 7 | 290 km | Quadrante Europa (Verona) – Milano Melzo – SITO Orbassano (Turin) | Norditalienische Verdichtung |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Westalpen) | Direkte Lyon–Turin-Brücke |
| P5 | 8 | 420 km | Barcelona BEST – Marseille-Fos 2XL (Pyrenäen) | Pyrenäen-Spurweiten-Brücke (Standardspur im TSB-Betrieb) |

### 4.1 Baulos 0 – Nukleus Bayern

Baulos 0 ist ein baulogistischer Vorlauf **vor Stufe 1** und verändert die bestehenden 10 Ausbaustufen, 41 Terminals und 11 Pilottrassen nicht. Es macht den Europa-Backbone physisch startfähig und dient zugleich als reales Referenzsegment für das SCE-Punktesystem (Dokument 03, Abschnitt 3.1; `data/cooperative_model.json#baulos0_reference`). Alle Längen, Koordinaten und Parameter sind **[Modellannahme]**; physische Trassierung und Genehmigungen stehen aus.

**Baulos 0a** umfasst die Achse von Sengenthal über den Feucht-Loop bis zum bayernhafen Nürnberg/GVZ (rund 38 km Achse plus 6,5 km Loop). Ausgangspunkt ist das Max-Bögl-Fertigteilwerk Sengenthal mit 860-m-Teststrecke (seit 2012) und Werk-Gleisanschluss ab Neumarkt (seit 1992). Rohstoffe für die Serienfertigung – Zuschlagstoffe, Zement, Spannstahl und 525-kV-Kabeltrommeln – laufen gebündelt per Zug ins Werk; Stützen und Träger werden im **Vor-Kopf-Bau** über die verlängerte Teststrecke oder eine mitwachsende Bau-Shuttle-Einheit zur Montagespitze gefahren. Der durchgehende Fernverkehr bleibt auf Streckengeschwindigkeit; lokale Container zweigen über eine Ausfahrtsweiche in eine geschlossene Einbahn-Schleife ab, bedienen die Stationen im Gewerbepark und fädeln sich über eine Einfahrtsweiche mit digitalem Slot-Merging wieder in den Transitstrom ein. Bei vollen Stationen dreht die Einheit eine weitere Runde oder nutzt einen Pufferstich; der Hauptkorridor wird nie blockiert. Der Sofortnutzen liegt in der Entlastung des Container-Pendelverkehrs zwischen Hafen, Containerbahnhof und Gewerbepark-Hubs auf Südwesttangente, A6 und A73; der bayernhafen Nürnberg rückt als automatisiertes Binnen-Gate näher an Rotterdam heran.

**Baulos 0b** verlängert den Vor-Kopf-Bau ab Sengenthal entlang der A3-Achse zum bayernhafen Regensburg (rund 65–70 km, festes Ziel). Die Achse umgeht den niedrigwasser- und schleusenanfälligen Donau-Oberstrom inklusive Main-Donau-Kanal wetterunabhängig und koppelt Nürnberg und Regensburg zu einem redundanten bayerischen Doppel-Hub; sie ersetzt die Wasserstraße nicht, sondern bildet eine resiliente Landbrücke. Beide bayerischen Häfen versorgen das Werk über die 0a/0b-Achse mit Schüttgut; umgekehrt liefert das Werk Fahrwegträger und Stützen an die Baustellen des Backbone, etwa für die Strecke nach Prag (P2).

Die **Kostentrennung** ist strikt: Werk-Gleisanschluss, 860-m-Teststrecke und Vor-Kopf-Bau zählen ausschließlich zur Baulos-0-Baulogistik (`pilot_only: true`, `regular_network_capex_untouched: true`). Die Regel-Kilometerkosten (22,5 Mio. €/km Default) und die Europa-Backbone-Hochrechnung bleiben unverändert; die Pilotvorteile werden nicht auf P1/P2/P3, Rauten oder den EU-Vollausbau verallgemeinert. Der **planungsrechtliche Rahmen** nutzt das Bündelungsgebot in vorbelasteten Räumen (A3, A6, A73, Südwesttangente), bleibt aber ein vollständiges Verfahren mit UVP. Vier konkrete Hürden sind im Modell verankert: die Anbauverbotszone nach § 9 FStrG mit 40 m Anbauverbot bzw. 100 m Baubeschränkung und zwingender Zustimmung der Autobahn GmbH des Bundes; ein eigenes Fachplanungsrecht nach dem Allgemeinen Magnetschwebebahngesetz (AMbG) samt Planfeststellung und UVP; die grundsätzliche Betriebsgenehmigung nach § 5 AMbG vom 19.11.2025 (EBA, TSB Betrieb GmbH) als Startpunkt, nicht als Blanko-Streckenfreigabe; sowie die noch offene Übertragung der Cargo-Parameter auf lange Fernkorridore und Doppel-Hubs. Schutzgebiete wie der Nürnberger Reichswald, die Tal- und Waldabschnitte an der A3, die Autobahnkreuze Nürnberg-Süd/Altdorf, der Feucht-Loop und die Hafeneinfahrten verlangen eigene Prüfungen. Die Autobahn GmbH des Bundes ist als Infrastrukturpartner für Randstreifen, Bündelungsflächen und § 9 FStrG-Koordination in der SCE-Akteursmatrix verankert.

Die dezentrale Datenbasis liegt in `data/tsb_network.json#baulos0`, `data/route_variants.json#baulos0_route`, `data/terminals.json` (Südankerflags am Terminal NUE, Terminalanzahl bleibt 41; der feste 0b-Anker `REGENSBURG_HAFEN` ist nicht Teil der 41-Terminal-Liste), `data/cost_model.json#baulos0_logistics` und `data/cooperative_model.json#baulos0_reference`. Die deterministischen Prüfungen stehen in `tests/cooperative_model.test.mjs`.

## 5. Querstreben und Zubringer

| ID | Stufe | Länge | Verlauf | Bemerkung |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA | TSB-Zubringer statt Fehmarn-Ring |
| B2 | 4 | 195 km | Antwerpen Deurganckdok – Duisburg Logport | Stichleitung in die Hafen-Binnenland-Raute |
| B3 | 9 | 1.380 km | Budapest – Beograd – Sofia – Piraeus PCT | Balkan-Ägäis-Achse |
| B4 | 9 | 1.120 km | Budapest – Constanța CSCT – Sofia-West | Schwarzmeer-Ringschluss |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Querstrebe Böhmen–Mähren–Polen |
| B6 | 9 | 350 km | Frankfurt Ost – MegaHub Lehrte | Verdichtung Rhein-Main–Niedersachsen |
| B7 | 9 | 170 km | GVZ Nürnberg/Feucht – München-Riem | Brenner-Zulauf und Südverdichtung |
| B8 | 9 | 570 km | Gennevilliers (Paris) – Frankfurt Ost | Verbindung Frankreich–Mitteleuropa |

## 6. Bestands-Infrastruktur als Tabu-Layer

Die Bestandsnetze werden als Tabu-Layer geführt: Der TSB-Backbone baut keine Konkurrenz auf, sondern entlastet, verbindet und sichert Resilienz. Sieben TEN-T-Schienenkorridore bilden das Rückgrat – Rhein-Alpen/NEAT (Gotthard), Skandinavien-Mittelmeer (Brenner), Fehmarnbelttunnel-Schiene (Bestand und Tabu, kein TSB-Ring über den Belt), Ostsee-Adria, Nordsee-Ostsee, Mittelmeer und Orient/Ost-Mittelmeer. Hinzu kommen zehn Binnenwasserstraßen und Kanäle: Rhein, Donau bis Constanța (mit Niedrigwasserrisiko und TSB als ganzjähriger Landbrücke), Main und Main-Donau-Kanal, Elbe, Mittellandkanal/DEK, Mosel, Rhône und Saône, Seine, Po sowie Oder und Gliwice-Kanal. Drei Short-Sea-Autobahnen verbinden Nordsee–Ärmelkanal–Gibraltar–Mittelmeer, die Ostsee (Lübeck–Danzig–Skandinavien) und Adria–Ägäis (Triest–Piräus). Die Einordnung folgt der TEN-V-Architektur und den veröffentlichten Projektständen (VO (EU) 2024/1679; SCSNE 2026; Rail Baltica 2026; JASPERS/EIB 2023).

## 7. Die 10 Ausbaustufen 2026–2055

Die Zeitstrahl-Stufen 0 bis 9 sind die zehn Ausbaustufen. Die KPI-Werte stammen aus dem Kartenmodell (gerundet; Ø Autobahn-Auslastung = arithmetisches Mittel über 18 Korridore).

| Stufe | Zeitraum | Schwerpunkt | Neu in dieser Stufe | Terminals | TSB-km | LKW/Tag gespart | Ø Auslastung ohne → mit TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Ist-Zustand ohne TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | Erste Piloten | P1, P4a, P4b | 6 / 41 | 505 | 38.468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-Knoten Nürnberg/Feucht | P2, P3 | 9 / 41 | 985 | 61.947 | 121 % → 103 % |
| 3 | 2033–2036 | Böhmische Raute | Z1 | 13 / 41 | 2.105 | 97.064 | 125 % → 96 % |
| 4 | 2036–2039 | Hafen-Binnenland & Donau-Adria | Z3, Z10, P9, B2 | 17 / 41 | 5.235 | 139.462 | 129 % → 87 % |
| 5 | 2039–2042 | Nord-Zubringer & Ostsee-Hafenbrücke | P6, P7, B1 | 22 / 41 | 6.430 | 168.301 | 134 % → 83 % |
| 6 | 2042–2045 | Nordost- und Polen-Raute | Z4, Z9 | 24 / 41 | 8.930 | 193.312 | 138 % → 80 % |
| 7 | 2045–2048 | Rhein-Rhône & Westalpen | Z2, Z5, P8, P10 | 30 / 41 | 11.890 | 243.049 | 144 % → 70 % |
| 8 | 2048–2052 | Frankreich, Iberien & Italien | Z6, Z7, Z8, P5 | 37 / 41 | 17.790 | 293.338 | 150 % → 61 % |
| 9 | 2052–2055 | Vollausbau Kettenhemd | B3–B8 | 41 / 41 | 21.810 | 90.202 (TSB: 103.680 / 515.887; Spill 222.385) | 171 % → 140 % |

*Hinweis Stufe 9:* Der Simulationswert mit Live-Dämpfung und physikalischer Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur) weist 103.680 TSB-bediente LKW/Tag von 515.887 Gesamt-LKW/Tag aus; gespart werden 90.202 LKW/Tag (−17,5 %), die Ø-Auslastung sinkt von 171 % auf 140 %, 18 Kanten sind überlastet, der Spill beträgt 222.385 LKW/Tag; 10 % Rebound und 3.110 LKW/Tag Trichter sind eingerechnet. Die frühere lineare Längenformel ohne physikalische Kapazitätsbindung ist ersetzt; `reliefRules` und `tsbShiftPct` sind exogene Szenario-Inputs (M7). Die Stufen 4 und 9 enthalten zusätzliche Querstreben (B2 bzw. B3–B8); Stufe 5 enthält mit P7 und B1 die Nordarchitektur ohne Fehmarn-Ring. In Stufe 9 sind 17 von 18 Autobahnkorridoren grün (< 70 %), MW7 (Rotterdam–Duisburg) liegt mit 70 % im gelben Bereich.

## 8. Wirkungsmodell der 18 Transit-Autobahnen

Alle 18 Korridore steigen ohne TSB bis 2055 auf 139–178 % Auslastung (alle über 115 %, also Kollaps-Bereich). Mit TSB sinkt die Auslastung abhängig von den freigeschalteten Entlastungsregeln und der gedeckelten Maximalentlastung von 75 %.

> **Methodik-Box – Berechnung der Autobahnentlastung:** Je Autobahn `h` und Stufe `s` mit Jahr `Y(s)` gilt: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`; ohne TSB `LKW_ohne = round(baseLkw_h × G)` und `Last_ohne = round(baseLoad2026_h × G)`; Entlastung `r = min(0,75; Σ pct für alle Regeln mit step ≤ s)`; mit TSB `LKW_mit = round(LKW_ohne × (1 − r))`, `Last_mit = round(Last_ohne × (1 − r))`, `LKW_gespart = LKW_ohne − LKW_mit`. Die Statusfarben folgen der Auslastung mit TSB: über 115 % Kollaps (Magenta), 100–115 % überlastet (Rot), 85–99 % hoch belastet (Orange), 70–84 % normalisiert (Gelb), unter 70 % flüssig/entlastet (Grün). Basiswerte 2026 (104–128 % Auslastung, 12.000–29.500 LKW/Tag) und Wachstumsraten (1,0–1,3 % p.a.) sind Planungsannahmen aus dem Referenzkonzept; das Modell bildet keine Baustellen, Tagesganglinien, Korridorverlagerungen, Induzierung oder einzelne Terminalkapazitäten ab und ist eine deterministische Kommunikationsheuristik, kein amtliches Gutachten.

## 9. Terminal-Kategorien und Druckskala

| Kategorie | Anzahl | Beispiele | Symbol |
|---|---|---|---|
| Seehafen-Terminal | 14 | Rotterdam Maasvlakte II, Antwerpen Deurganckdok, Hamburg CTA, Gdańsk Baltic Hub, Triest, Genua, Marseille-Fos, Piräus | Anker |
| KV-Bahnhof / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Container + Gleis |
| Binnenhafen-Terminal | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Barke + Wellen |
| Super-Knoten GVZ / Autobahn-Hub | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Hub-Stern |

Der Güterdruck (`pressure` 1–5) skaliert den Puls-Ring von 14 px (Stufe 1) über 24 px, 36 px und 52 px bis 72 px (Stufe 5). Nicht angeschlossene Terminals pulsieren in Warn-Rot/Orange (Druck 4–5 rot, 3 orange, 1–2 amber). Sobald ein Terminal in der aktuellen Stufe angeschlossen ist, wechselt der Puls auf Smaragdgrün/Cyan und schrumpft auf 65 % des Ursprungsdurchmessers.

## 10. Karten- und Datenmodell

Die Datenbasis trennt vier Dateien: `data/terminals.json` (41 reale Güterumschlagplätze mit Typ, Druck, Anschlussstufe, Kurztext, Land und Koordinaten), `data/highways.json` (18 Transit-Autobahnen mit Basis-LKW/Tag, Basisauslastung 2026, Wachstum, Entlastungsregeln und Koordinaten), `data/baseline_infra.json` (TEN-T-Schiene, Binnenwasserstraßen/Kanäle, Short Sea und Tabu-Regel) sowie `data/tsb_network.json` (Pilottrassen, Makro-Rauten, Querstreben, Ausbaustufen). Der GeoJSON-Export enthält alle in der Sidebar aktiven Layer für die aktuelle Stufe – inklusive Entlastungsmetriken je Autobahn, Anschlussstatus je Terminal und `fill-opacity: 0` für Makro-Rauten; nicht aktive oder abgewählte Ebenen werden nicht exportiert. Als Basemaps dienen ausschließlich Esri-ArcGIS-MapServer-Tiles ohne API-Key (Dark Gray Canvas, Light Gray Canvas, World Topo Map und World Street Map).

## 11. Offene Punkte der Netzentwicklung

Die Netzentwicklung bleibt an sieben offene Prüfpunkte gebunden. Erstens muss der Kapazitätsnachweis an Knoten standortspezifisch geführt werden: Umschlagskapazität, Pufferflächen und Andienung per E-LKW, Schiene und Binnenwasserstraße. Zweitens sind die Kartenlinien Korridore zwischen realen Knoten; die physische Trassierung mit Pfeilerstandorten, Naturschutz, Siedlungsnähe und Kreuzungen erfolgt in nachgelagerten Planungsstufen. Drittens verlangen grenzüberschreitende Abschnitte – insbesondere Alpenquerungen, die Pyrenäen-Spurweiten-Brücke und die Balkan-Ägäis-Achse – bi- oder multilaterale Verfahren und gemeinsame Standards. Viertens bleibt die Donau trotz TSB eine tragende Säule; TSB schafft eine zusätzliche, witterungsunabhängigere Option, ersetzt die Wasserstraße aber nicht. Fünftens wird jede Ausbaustufe von einem Vorher-Nachher-Monitoring begleitet (LKW-Zählungen, Verlagerungsanteile, CO₂, Verfügbarkeit, Kosten). Sechstens bleibt die H2-Annahme (45 m Radius, 10 % Steigung, 150 km/h) eine offene technische Forschungsfrage und ist für die Güter-Cargo-Parameter nicht validiert. Siebtens bleibt die Aussagekraft der Topologie an die Offenlegung ihrer Szenario-Inputs gebunden (UBA 2022; SVR 2024/25).

> **M7-Framing:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.

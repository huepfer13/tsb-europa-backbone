# TSB Europa-Backbone – Netztopologie und Ausbaustufen

> **Kurzform:** 41 reale Güterumschlagplätze, 18 Transit-Autobahnen, 10 ungefüllte Makro-Rauten, 11 Pilottrassen, 8 Querstreben/Zubringer und 10 Ausbaustufen von 2026 bis 2055 – ergänzt um TEN-T-Schiene, 10 Binnenwasserstraßen/Kanäle und 3 Short-Sea-Autobahnen als Tabu-Bestand.

## 1. Topologie in einem Satz

Der TSB Europa-Backbone ist ein **gesamteuropäisches Kettenhemd**: Zehn geschlossene Makro-Rauten (Z1–Z10) bilden die Maschen, Pilottrassen (P1–P10, inkl. P4a/P4b) und Querstreben schließen die Maschen auf und verdichten sie. Jede Raute ist so konstruiert, dass bei Ausfall einer Kante ein Umlauf über die übrigen Kanten möglich bleibt (**N-1-Redundanz**). Die Rauten sind auf der Karte **ungefüllt** (`fillOpacity: 0`) und farblich klar unterscheidbar; sie markieren Korridore, keine Flächen.

## 2. Nord-Architektur: kein Fehmarn-Ring

Der Fehmarnbelttunnel bleibt **strikt TEN-T-Schiene** und wird nicht durch einen TSB-Ring über den Belt geführt. Damit entsteht keine Konkurrenz zur Schiene und zu den Ostsee-Fährverbindungen. Die TSB-Nordarchitektur setzt stattdessen auf drei Elemente:

- **TSB-Zubringer Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA** (Querstrebe B1, 75 km, Stufe 5): kurzer, leistungsfähiger Zubringer zwischen Skandinavienkai und Hamburg.
- **P7: Lübeck-Travemünde – GVZ Berlin Süd (Großbeeren) – Posen – Warszawa-Praga** (780 km, Stufe 5): durchgeroutete Achse von der Ostsee über Berlin und Posen nach Warschau.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, Stufe 5): direkte Ostsee-Hafenbrücke des Tiefwasserhafens Danzig ins polnische Hinterland.

Die Route P7 quert bei Posen die Ost-West-Achse (ca. 52,40° N, 16,92° O) und verläuft damit geografisch auf der Achse Berlin–Posen–Warschau, ohne dort einen zusätzlichen Umschlagplatz zu erfinden.

## 3. Makro-Rauten (Kettenhemd, ungefüllt)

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

**Warum ungefüllt?** Die Rauten sind Ringkorridore. Eine flächige Einfärbung würde Autobahnen, Wasserstraßen und TEN-T-Schienen überdecken und fälschlich Flächenansprüche suggerieren. Die Kontur (mit `fillOpacity: 0`) und ein zentriertes Zell-Label machen die Zelle eindeutig identifizierbar.

## 4. Pilottrassen P1–P10

Die Nummerierung folgt dem Referenzkonzept: P4 wird als **P4a** und **P4b** geführt; dadurch ergeben sich 11 Liniensegmente.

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

## 4.1 Baulos 0 – Nukleus Bayern: Nürnberg ↔ Feucht-Loop ↔ Sengenthal ↔ Regensburg (Zwei-Richtungs-Ausbau)

Baulos 0 ist ein baulogistischer Vorlauf **vor Stufe 1** und verändert die bestehenden 10 Ausbaustufen, 41 Terminals und 11 Pilottrassen nicht. Es macht den Europa-Backbone physisch startfähig und dient zugleich als reales Referenzsegment für das SCE-Punktesystem (`docs/03` Abschnitt 3.1, `docs/05` Abschnitt 5.1, `data/cooperative_model.json#baulos0_reference`). Alle Längen, Koordinaten und Parameter sind **[Modellannahme]**; physische Trassierung und Genehmigungen stehen aus.

**Baulos 0a (Pilot-Nukleus, ~38 km Achse + ~6,5 km Loop):**
- **Start am Max Bögl Fertigteilwerk Sengenthal:** industrielle Serienfertigung für Fahrwegträger/Stützen, **860-m-TSB-Teststrecke (seit 2012)** und **Werk-Gleisanschluss ab Neumarkt (Oberpfalz, seit 1992)**. Rohstoffe (Zuschlagstoffe, Zement, Spannstahl, 525-kV-Kabeltrommeln) laufen gebündelt per Zug ins Werk; Stützen und Träger werden im **Vor-Kopf-Bau** über die verlängerte Teststrecke bzw. eine mitwachsende Bau-Shuttle-Einheit zur Montagespitze gefahren — ohne Schwerlast-LKW-Lawine.
- **Hauptachse / Transit-Bypass:** Sengenthal Werk – A6/Südwesttangente – **bayernhafen Nürnberg / GVZ & Feucht**; durchgehender Fernverkehr bleibt auf Streckengeschwindigkeit.
- **Offline-Loop Gewerbepark Feucht / A6:** Ausfahrtsweiche in eine geschlossene Einbahn-Schleife, automatisches Abklappern der Stakeholder-Stationen (Containerbahnhof/GVZ, Gewerbepark-Verteilhub, A6/A73-Übergabe), Einfahrtsweiche mit Beschleunigungsrampe und digitalem **Slot-Merging** zurück in den Transitstrom. Bei vollen Stationen dreht die Einheit eine weitere Runde oder nutzt einen Pufferstich; der Hauptkorridor wird nie blockiert.
- **Sofortnutzen:** Container-Pendelverkehr Hafen ↔ Containerbahnhof ↔ Gewerbepark-Hubs entlastet Südwesttangente, A6 und A73; bayernhafen Nürnberg wird zum **Extended Gate Rotterdam** (automatisierter Binnen-Hub).
- **Zwei-Richtungs-Ausbau ab dem zentralen Bau-Hub Sengenthal:** Der Vor-Kopf-Bau wächst nach Nordwesten (0a: Sengenthal → Feucht-Loop → Bayernhafen Nürnberg/GVZ, ~38 km Achse + ~6,5 km Loop) und nach Südosten (0b: Sengenthal → A3-Achse → **bayernhafen Regensburg**, ~65–70 km, festes Ziel). 0b umgeht den niedrigwasser- und schleusenanfälligen **Donau-Oberstrom inkl. Main-Donau-Kanal** wetterunabhängig und koppelt Nürnberg + Regensburg zum hochredundanten bayerischen **Doppel-Hub**; kein Ersatz der Wasserstraße, sondern resiliente Landbrücke.
- **Schüttgut von beiden Häfen & Elementelieferung an Baustellen:** Über die 0a/0b-Achse und den Werk-Gleisanschluss versorgen **beide bayernhäfen (Nürnberg/GVZ und Regensburg)** das Werk Sengenthal mit Schüttgut und Rohstoffen (Zuschlagstoffe, Zement, Spannstahl, 525-kV-Kabeltrommeln); umgekehrt liefert das Werk Fahrwegträger und Stützen aus der Serienfertigung an die Baustellen des Backbone — z. B. für die **Strecke nach Prag (P2: GVZ Nürnberg/Feucht – Pilsen – Praha)**.

**Planungsrechtlicher Rahmen – vorbelasteter Bündelungskorridor mit reduziertem Klagerisiko (kein genehmigungsfreier Korridor):** Die Führung entlang **A3** (Richtung Regensburg) sowie **A6 / A73 / Südwesttangente** (Richtung Feucht/Nürnberg) nutzt das planungsrechtliche **Bündelungsgebot** und vorbelastete Räume; dadurch sinkt neue Landschaftszerschneidung und die UVP wird erleichtert, bleibt aber zwingend. Vier konkrete Hürden sind im Modell verankert:
- **Anbauverbotszone (§ 9 FStrG):** 40 m Anbauverbot bzw. 100 m Baubeschränkung vom Fahrbahnrand; zwingende Zustimmung der **Autobahn GmbH des Bundes** (Anprallschutz für Stützen, Wartungszugänge, Offenhaltung künftiger Fahrstreifenerweiterungen).
- **Eigenes Fachplanungsrecht:** Die Magnetbahn fällt weder unter Straßen- noch unter klassisches Eisenbahnrecht, sondern unter das **Allgemeine Magnetschwebebahngesetz (AMbG)** bzw. ein eigenständiges Planfeststellungsverfahren mit UVP – auch unmittelbar neben einer Autobahn.
- **Zulassungsstatus (Stand Nov. 2025):** Die grundsätzliche Betriebsgenehmigung für öffentliche Magnetschwebebahnstrecken nach § 5 AMbG liegt vor (EBA, 19.11.2025, TSB Betrieb GmbH) – **keine Blanko-Streckenfreigabe**. Streckenbezogene Planfeststellung (inkl. UVP, § 9 FStrG, Weichen/Knoten) und die Übertragung der TSB-Cargo-Parameter (Lasten, Dauerbetrieb, Weichen/Umschlag, Schnittstellen) auf lange Fern-/Doppel-Hub-Korridore bleiben im Zulassungs- und Prüfpfad.
- **Cargo-Parameter & Governance:** Die Grundsatzgenehmigung nach AMbG ist ein starker Startpunkt; im Überland-Güterbetrieb reduziert die Aufständerung Konflikte mit dem Straßenverkehr, ersetzt aber weder die streckenbezogene Planfeststellung noch den Nachweis der Schwerlast-/Cargo-Parameter (Trag-/Fahrweg-Linien- und Punktlasten inkl. Nutzlast-Schwerpunkt und dynamischer Überhöhungen bei 150 km/h, Luftspalt- und Magnetkraft-Reserven für Schwerlast-Container, Weichen-/Knoten-/Bremsenergie-Lastfälle, Windlast, Störfallfolgen) im Dauerbetrieb. Eine Typ- und Cargo-Erweiterung liegt im Eigeninteresse des Herstellers, darf aber vergabe- und beihilferechtlich nicht mit der Genossenschafts-Governance vermischt werden.
- **Schutzgebiete am Korridor:** **Nürnberger Reichswald** (Bannwald-/Schutzgebietsstatus) zwischen Sengenthal, Feucht und bayernhafen Nürnberg sowie empfindliche Tal- und Waldabschnitte auf der A3-Achse Richtung Regensburg; Schutzgebiets-, Bannwald- und Kompensationsprüfung bleibt erforderlich.
- **Knotenpunkte statt freier Strecke:** Die freie Strecke neben der Autobahn ist vergleichsweise einfacher; die eigentliche Genehmigungsarbeit steckt in den Autobahnkreuzungen (**AK Nürnberg-Süd / AK Altdorf**), der **Feucht-Gewerbepark-Loop** und den Einfahrten in die **bayernhäfen**.
Die **Autobahn GmbH des Bundes** ist als Infrastrukturpartner für Randstreifen/Bündelungsflächen und § 9 FStrG-Koordination gegen gedeckelte Backbone-Anteile in der SCE-Akteursmatrix (`docs/03` Abschnitt 3.1, `data/cooperative_model.json`) verankert.

**Kostentrennung (Pilot statt Regelnetz):** Werk-Gleisanschluss, 860-m-Teststrecke und Vor-Kopf-Bau sind ausschließlich Baulos-0-Baulogistik (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Die Regel-Kilometerkosten (22,5 Mio. €/km Default) und die Europa-Backbone-Hochrechnung bleiben unverändert; keine Verallgemeinerung der Pilotvorteile auf P1/P2/P3, Rauten oder EU-Vollausbau.

**Datenverankerung:** Topologie in `data/tsb_network.json#baulos0` und `data/route_variants.json#baulos0_route`; Südanker-Flags am bestehenden Terminal `NUE` in `data/terminals.json` (Terminalanzahl bleibt 41) sowie fester 0b-Anker `REGENSBURG_HAFEN` in `data/tsb_network.json#baulos0.anchors` (nicht Teil der 41-Terminal-Liste); Baulogistik-Parameter in `data/cost_model.json#baulos0_logistics`; SCE-Referenzsegment in `data/cooperative_model.json#baulos0_reference`; deterministische Prüfung in `tests/cooperative_model.test.mjs`.

## 4.2 Europa-Erweiterung: 195 Hubs, 274 regionale und überregionale Korridore

Die kanonischen 10 Ausbaustufen und 41 Kern-Terminals bleiben unverändert. Additiv erweitert `data/game_world.json` das Netz auf **195 Hubs**: 41 Kern-Hubs, 39 geografische Erweiterungshubs (insgesamt 36 Länder; ohne Russland und Belarus), 20 Speditionsumschlagplätze, 59 neue Hubs aus der nutzerseitig bereitgestellten **Top-100-Speditionsliste** (5 Cluster: Stückgut Deutschland/international, multimodale Megaterminals, Seehafen-Gateways, Luftfracht/Express; 41 weitere Top-100-Standorte liegen auf bestehenden Hubs), **25 regionale Stützpunkte** zur Lücken-/Redundanzschließung sowie **11 Mega-/Bahn-/Hafenknoten** (Dachser-Eurohubs Lozorno und Combronde, DB-Cargo-Knoten Maschen, Kijfhoek, Mannheim, Hagen-Vorhalle, Köln-Gremberg, Seddin, Halle (Saale), Seehäfen Zeebrügge und Wilhelmshaven). Zusätzlich sind **8 Mega-Cluster** kuratiert (ZARA-Häfen, Rhein-Ruhr, Deutsche Bucht, Rhein-Main/Neckar, Süddeutschland/Alpen-Nord, Norditalien/Poebene, Ost-Mitteleuropa-Dreieck, Frankreich-Korridor) und **26 Speditions-Campusse** (Mehrspeditions-Standorte/GVZ/Logistikparks) verlinkt.

**Großlager, Amazon und Industrie:** 50 Nachfrage-/Druckanker – 18 Amazon-Fulfillment-/Sortierzentren, 8 Großlager/Retail-DCs sowie 24 Automotive-, Chemie-, Stahl-, Pharma-, Elektronik- und Luftfahrtstandorte – sind über je zwei Träger-Hubs (60 % / 40 %) regional an das Netz angebunden. Ihre LKW/Tag-Annahmen erhöhen die Hub-Nachfrage und damit die Auslastung der Korridor-Hypothesen; die Netzsimulation weist den Anteil regional angeschlossener Großlager/Industrieanker separat aus.

- **Daten:** `data/terminals_expansion.json` (39), `data/forwarder_hubs.json` (20), `data/logistics_top100.json` (100 Standorte/5 Cluster), `data/support_points.json` (25), `data/forwarder_campuses.json` (26), `data/mega_clusters.json` (8 Cluster, 11 Knoten), `data/large_generators.json` (50), `data/europe_routes.json` (Basis-Korridore), Generator `scripts/build_game_world.mjs --check`.
- **Solver:** `js/simulation.js` bewertet alle **274 Routen** deterministisch aus Endpunkt-Umschlag inkl. regionaler Industrie-Nachfrage, Capture-Anteil, 60-Jahres-Kosten/Nutzen (1,8 % Diskontierung, 22,5 Mio. €/km, 25 % Risiko-Puffer, 2,2 % OPEX + Traktionsstrom, 26 ct/km Trassenpreis, CO₂-/externe Kosten), Neuanschluss und Auslastung. Keine Route wird normativ ausgeschlossen; „priorisiert“ setzt NKI ≥ 0 und BCR ≥ 1 voraus (derzeit 0 priorisiert, 196 Prüffälle, 78 nicht priorisiert). Die Top-8-Auswahl der Oberfläche ist ausdrücklich nur eine Auslastungs-/Anschlussheuristic und warnt bei negativem Saldo. Knoten-CAPEX wird je eindeutigem neuem Hub einmal bilanziert; Hub-Nachfrage wird über die gewählten Routen geteilt und durch Hub-Kapazität gedeckelt.
**Lkw-Zwangs-Korridore:** Zusätzlich sind 6 kritische Korridore mit hohem Güterdruck und schwacher/fehlender Schiene- bzw. Binnenschiff-Alternative modelliert (Iberien: Überherrn/Paris–Saragossa; Brenner: München–Verona; Böhmen/Polen: Nürnberg/Regensburg–Prag/Łódź; Paris: Antwerpen/Duisburg–Paris; Balkan: Wien/Bratislava–Budapest/Balkan; deutsche Sanierungsachsen Rhein-Ruhr–Rhein-Main–Süddeutschland). Je Korridor sind Lkw-Aufkommen, Druckindex, Lkw-Zwangsanteil, Entlastungspotenzial und 11 spielbare Entlastungshypothesen (`data/truck_forced_corridors.json`) hinterlegt; die Netzsimulation weist aus, wie viel Lkw-Druck die gewählten Korridore regional abbauen.

- **Netzsimulation:** Verbindet 41 Kern-Hubs und bis zu 154 neue Hubs, prüft Terminalkapazität/Backpressure je Hub inkl. Industrie-Grundlast und N-1-Redundanz (Zweitroute je neuem Hub); 60 %/40 %-Regionalanschlüsse machen Großlager/Industrien sichtbar, sobald einer ihrer Träger-Hubs am Netz hängt. Das Spiel zeigt alle Optionen live auf einer datengetriebenen Karte, Korridorliste sowie Campus-, Stützpunkt-, Mega-Cluster- und Industrieübersicht. Alle Standort-, Kapazitäts- und Mengenangaben sind **[Modellannahme]** ohne Gewähr.

## 5. Querstreben und Zubringer

| ID | Stufe | Länge | Verlauf | Bemerkung |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA | TSB-Zubringer **statt** Fehmarn-Ring |
| B2 | 4 | 195 km | Antwerpen Deurganckdok – Duisburg Logport | Stichleitung in die Hafen-Binnenland-Raute |
| B3 | 9 | 1.380 km | Budapest – Beograd – Sofia – Piraeus PCT | Balkan-Ägäis-Achse |
| B4 | 9 | 1.120 km | Budapest – Constanța CSCT – Sofia-West | Schwarzmeer-Ringschluss |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Querstrebe Böhmen–Mähren–Polen |
| B6 | 9 | 350 km | Frankfurt Ost – MegaHub Lehrte | Verdichtung Rhein-Main–Niedersachsen |
| B7 | 9 | 170 km | GVZ Nürnberg/Feucht – München-Riem | Brenner-Zulauf und Südverdichtung |
| B8 | 9 | 570 km | Gennevilliers (Paris) – Frankfurt Ost | Verbindung Frankreich–Mitteleuropa |

## 6. Bestands-Infrastruktur als Tabu-Layer

Die Bestandsnetze werden als **Tabu-Layer** geführt: Der TSB-Backbone baut keine Konkurrenz auf, sondern entlastet, verbindet und sichert Resilienz.

### 6.1 TEN-T-Schiene (7 Korridore)

1. **Rhein-Alpen / NEAT (Gotthard):** Rotterdam – Duisburg – Basel – Mailand – Genua.
2. **Skandinavien-Mittelmeer (Brenner):** Hamburg – Hannover – München – Verona.
3. **Fehmarnbelttunnel-Schiene (Bestand / Tabu):** Hamburg – Lübeck – Fehmarnbelt – Kopenhagen – Malmö. **Kein TSB-Ring über den Belt.**
4. **Ostsee-Adria-Schiene:** Danzig – Sławków – Wien – Triest.
5. **Nordsee-Ostsee-Schiene:** Rotterdam – Hannover – Berlin – Warschau.
6. **Mittelmeer-Korridor (Schiene):** Algeciras – Valencia – Barcelona – Lyon – Mailand – Budapest.
7. **Orient / Ost-Mittelmeer-Schiene:** Wien – Budapest – Belgrad – Piräus.

### 6.2 Binnenwasserstraßen und Kanäle (10)

| Nr. | Wasserstraße | Typ | Hinweis |
|---|---|---|---|
| W1 | Rhein | Fluss | Wichtigste Binnenwasserstraße; Kapazitätsgrenzen bei Niedrigwasser |
| W2 | Donau (bis Constanța) | Fluss | **Niedrigwasser-Risiko:** saisonal schwankende Pegel; TSB als ganzjährige Landbrücke |
| W3 | Main & Main-Donau-Kanal | Kanal | Verbindung Rhein–Donau; Anschluss Nürnberg/Feucht |
| W4 | Elbe | Fluss | Zubringer Hamburg–Dresden–Prag; Niedrigwasserphasen möglich |
| W5 | Mittellandkanal / DEK | Kanal | Ost-West-Achse mit Anschluss an Elbe-Havel-Kanal und Berlin |
| W6 | Mosel | Fluss | Rhein-Zubringer für Lothringen und Luxemburg |
| W7 | Rhône & Saône | Fluss | Süd-Frankreich-Achse bis Marseille-Fos |
| W8 | Seine | Fluss | Paris/Gennevilliers als Binnenhafen-Drehkreuz |
| W9 | Po | Fluss | Norditalienische Wasserstraße Richtung Adria |
| W10 | Oder & Gliwice-Kanal | Fluss/Kanal | Wasserstraße Richtung Schlesien; ergänzt die Polen-Raute |

### 6.3 Short Sea Shipping (3 Meeresautobahnen)

- **Nordsee–Ärmelkanal–Gibraltar–Mittelmeer:** Rotterdam – Atlantik – Algeciras – Valencia – Barcelona – Marseille – Genua.
- **Ostsee (Lübeck–Danzig–Skandinavien):** Skandinavienkai – Kopenhagen – Danzig.
- **Adria–Ägäis (Triest–Piräus):** Triest – Adria – Piräus.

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
| 9 | 2052–2055 | Vollausbau Kettenhemd | B3–B8 (Balkan-Ägäis, Schwarzmeer, Querstreben) | 41 / 41 | 21.810 | 90.202 (TSB: 103.680 / 515.887; Spill 222.385) | 171 % → 140 % |

*Hinweis Stufe 9:* Simulationswert mit Live-Dämpfung und physikalischer Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur): TSB-bediente Menge **103.680 LKW/Tag** von 515.887 Gesamt-LKW/Tag; gespart **90.202 LKW/Tag (−17,5 %)**, Ø Auslastung 171 % → 140 %, 18 überlastete Kanten, Spill **222.385 LKW/Tag**; 10 % Rebound und 3.110 LKW/Tag Trichter sind eingerechnet. Die frühere lineare Längenformel ohne physikalische Kapazitätsbindung ist ersetzt; `reliefRules` und `tsbShiftPct` sind exogene Szenario-Inputs (M7).

**Lesehilfe:** Die Stufen 4 und 9 enthalten zusätzliche Querstreben (B2 bzw. B3–B8), die nicht immer im Kurztitel genannt sind. Die Stufe 5 enthält mit P7 und B1 die Nord-Architektur ohne Fehmarn-Ring. In Stufe 9 sind 17 von 18 Autobahnkorridoren grün (< 70 %), MW7 (Rotterdam–Duisburg) liegt mit 70 % im gelben Bereich.

## 8. Wirkungsmodell der 18 Transit-Autobahnen

Alle 18 Korridore steigen ohne TSB bis 2055 auf 139–178 % Auslastung (alle > 115 %, also Kollaps-Bereich). Mit TSB sinkt die Auslastung abhängig von den freigeschalteten Entlastungsregeln und der gedeckelten Maximalentlastung von 75 %.

**Formeln je Autobahn `h` und Stufe `s` mit Jahr `Y(s)`:**

1. Wachstumsfaktor: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Ohne TSB: `LKW_ohne = round(baseLkw_h × G)` und `Last_ohne = round(baseLoad2026_h × G)`
3. Entlastung: `r = min(0,75; Σ pct für alle Regeln mit step ≤ s)`
4. Mit TSB: `LKW_mit = round(LKW_ohne × (1 − r))` und `Last_mit = round(Last_ohne × (1 − r))`
5. Eingespart: `LKW_gespart = LKW_ohne − LKW_mit`

**Farb- und Statuslogik der Auslastung (mit TSB):**

| Auslastung | Farbe | Status |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Kollaps |
| 100–115 % | Rot `#ef4444` | Überlastet |
| 85–99 % | Orange `#f59e0b` | Hoch belastet |
| 70–84 % | Gelb `#eab308` | Normalisiert |
| < 70 % | Grün `#10b981` | Flüssig / entlastet |

**Annahmen und Grenzen:** Die Basiswerte 2026 (104–128 % Auslastung, 12.000–29.500 LKW/Tag) und die jährlichen Wachstumsraten (1,0–1,3 %) sind Planungsannahmen aus dem Referenzkonzept. Das Modell bildet keine Baustellen, Tagesganglinien, Verlagerungseffekte zwischen Korridoren, Induzierung oder Kapazitätsgrenzen einzelner Terminals ab. Es ist eine transparente, deterministische Heuristik für Kommunikation und Szenarienvergleich – kein amtliches Gutachten. Die Entlastungsregeln sind so kalibriert, dass sie den Ausbau der jeweiligen TSB-Trassen und Querstreben plausibilisieren.

## 9. Terminal-Kategorien und Druckskala

| Kategorie | Anzahl | Beispiele | Symbol |
|---|---|---|---|
| Seehafen-Terminal | 14 | Rotterdam Maasvlakte II, Antwerpen Deurganckdok, Hamburg CTA, Gdańsk Baltic Hub, Triest, Genua, Marseille-Fos, Piräus | Anker |
| KV-Bahnhof / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Container + Gleis |
| Binnenhafen-Terminal | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Barke + Wellen |
| Super-Knoten GVZ / Autobahn-Hub | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Hub-Stern |

**Güterdruck (`pressure` 1–5):** Der Puls-Ring skaliert mit dem Druck von 14 px (Stufe 1) über 24 px, 36 px und 52 px bis 72 px (Stufe 5). Nicht angeschlossene Terminals pulsieren in Warn-Rot/Orange (Druck 4–5 rot, 3 orange, 1–2 amber). Sobald ein Terminal in der aktuellen Stufe angeschlossen ist, wechselt der Puls auf Smaragdgrün/Cyan und schrumpft auf 65 % des Ursprungsdurchmessers (–35 %).

## 10. Karten- und Datenmodell

| Datei | Inhalt |
|---|---|
| `data/terminals.json` | 41 reale Güterumschlagplätze mit Typ, Druck, Anschlussstufe, Kurztext, Land und Koordinaten (kanonischer Kern) |
| `data/game_world.json` | additive 195-Hub-Spielwelt (41 Kern + 39 Erweiterung + 20 Spedition + 59 Top-100 + 25 Stützpunkte + 11 Mega/Bahn, 65 Kern-Hubs in 8 Mega-Clustern, 6 Lkw-Zwangs-Korridore, 26 Campusse, 50 Großlager-/Industrieanker, 274 Routen, 15 Kapitel) |
| `data/highways.json` | 18 Transit-Autobahnen mit Basis-LKW/Tag, Basisauslastung 2026, Wachstum, Entlastungsregeln, Koordinaten |
| `data/baseline_infra.json` | TEN-T-Schiene (7), Binnenwasserstraßen/Kanäle (10), Short Sea (3) sowie Tabu-Regel |
| `data/tsb_network.json` | Pilottrassen (11), Makro-Rauten (10, ungefüllt), Querstreben (8), Ausbaustufen (10) |

Der **GeoJSON-Export** (`tsb_europa_backbone.geojson`) enthält alle in der Sidebar aktiven Layer für die aktuelle Stufe – inklusive Entlastungsmetriken je Autobahn, Anschlussstatus je Terminal und `fill-opacity: 0` für Makro-Rauten. Nicht aktive Layer oder abgewählte Ebenen werden nicht exportiert.

**Basemaps:** Ausschließlich Esri ArcGIS MapServer-Tiles ohne API-Key: Dark Gray Canvas (Standard, mit Reference-Labels), Light Gray Canvas, World Topo Map und World Street Map. Kein Carto, kein OSM-Tile-Server.

## 11. Offene Punkte der Netzentwicklung

- **Kapazitätsnachweis an Knoten:** Umschlagskapazität, Pufferflächen und Andienung (E-LKW, Schiene, Binnenwasserstraße) müssen je Terminal standortspezifisch geprüft werden.
- **Trassenfeinplanung:** Die Kartenlinien sind Korridore zwischen realen Knoten; die physische Trassierung (Pfeilerstandorte, Naturschutz, Siedlungsnähe, Kreuzungen) erfolgt in nachgelagerten Planungsstufen.
- **Grenzüberschreitende Genehmigungen:** Insbesondere Alpenquerungen, Pyrenäen-Spurweiten-Brücke und Balkan-Ägäis benötigen bi- bzw. multilaterale Verfahren und Standards.
- **Resilienz bei Niedrigwasser:** Die Donau bleibt trotz TSB eine tragende Säule; TSB schafft eine zusätzliche, witterungsunabhängigere Option, ersetzt die Wasserstraße aber nicht.
- **Monitoring:** Jede Ausbaustufe wird mit einem Vorher-Nachher-Monitoring (LKW-Zählungen, Verlagerungsanteile, CO₂, Verfügbarkeit, Kosten) begleitet; die Karte wird mit realen Messwerten aktualisiert.

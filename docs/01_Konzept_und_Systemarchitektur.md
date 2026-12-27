# TSB Europa-Backbone – Konzept und Systemarchitektur

Europas Straßengüterverkehr wächst weiter, während zentrale Transit-Autobahnen bereits 2026 vielerorts an ihrer Leistungsgrenze stehen. Gleichzeitig kämpfen TEN-T-Schiene, Binnenwasserstraßen und Short Sea mit eigenen Kapazitäts-, Instandhaltungs- und Klimarisiken – von Hochwasser und Niedrigwasser bis zu Baustellen und Fachkräftemangel. Die naheliegende Antwort, einfach mehr Straße zu bauen, scheitert an Flächenverbrauch, langen Verfahren und steigenden Erhaltungskosten. Das Projekt untersucht deshalb einen anderen Weg: ein **eleviertes, automatisiertes Güter-Backbone** entlang bestehender Korridore, das den LKW-Fernverkehr entlastet, ohne mit den Bestandsnetzen zu konkurrieren. Die zentrale Botschaft lautet: Die Technologie kann nur funktionieren, wenn sie als intermodales Langstrecken-Fernnetz zwischen realen Umschlagplätzen gedacht wird – nicht als städtische Insellinie und nicht als Ersatz für Schiene oder Wasserstraße.

## 1. Ausgangslage und Zielbild

Der **TSB Europa-Backbone** nutzt das **Transport System Bögl (TSB)** als Trägertechnologie: schlanke, aufgeständerte Fahrwege aus Betonfertigteilen, automatisiert betriebene Transporteinheiten und kompakte Umschlagknoten an bestehenden KV-Terminals, Seehäfen und Binnenhäfen. Die dokumentierten Cargo-Kennwerte nennen bis zu 150 km/h Regelbetrieb, 180 Container pro Stunde und Richtung im 20-Sekunden-Takt sowie eine dokumentierte Streckenlänge von etwa 50 km; die Übertragung auf 150-km-Fernkorridore bleibt eine offene technische Validierungsfrage (TSB/TSB Cargo, magnetbahn.de). Die städtischen Erfahrungen mahnen zur Nüchternheit: Der Nürnberger TSB-Versuch wurde im April 2026 wegen geringen Nutzens eingestellt, und die Berliner Kosteneinschätzung für Spandau lag bei 592,1 bis 888,1 Mio. € für rund 13 km (Stadt Nürnberg 2024–2026; Senatsverwaltung Berlin 2026). Das Fernkonzept ist gerade die Antwort auf diese urbanen Kostenspitzen.

Der Netzansatz ist ein **Kettenhemd aus Ringen (Makro-Rauten)** statt eines radialen Sterns. Jede Zelle ist so ausgelegt, dass bei Ausfall einer Kante ein Umlauf über die Nachbarkanten möglich bleibt – topologische **N-1-Redundanz**, nicht zu verwechseln mit einer kapazitativen Netzsicherheit. Die Ziele bis 2055 sind ehrgeizig, aber an nachvollziehbare Annahmen gebunden: Verlagerung von 90.202 LKW-Fahrten pro Tag auf das TSB-Backbone (TSB-bediente Menge 103.680 von 515.887 Gesamt-LKW/Tag, −17,5 %), Anschluss aller 41 realen Güterumschlagplätze in 16 Ländern sowie der Aufbau von 10 Makro-Rauten, 11 Pilottrassen und 8 Querstreben mit rund 21.800 km addierter Trassen- und Rautenumfangslänge. Bestehende TEN-T-Schiene, Wasserstraßen und Short Sea bleiben Tabu-Bestand und werden gezielt als Zubringer genutzt; der Zugang steht allen zugelassenen Operatoren und Verladern offen.

## 2. Systemarchitektur

Ein Güter-Backbone ist kein einzelnes Bauwerk, sondern ein System aus Fahrweg, Fahrzeug, Energie, Knoten, Steuerung und Geschäftsmodell. Die Architektur trennt diese Ebenen bewusst, damit Risiken und Kosten dort landen, wo sie entstehen.

| Ebene | Baustein | Aufgabe im Gesamtsystem |
|---|---|---|
| Fahrweg | Elevierte TSB-Tragschiene auf Betonpfeilern und Fertigteilträgern | Kreuzungsfreie, unabhängige Trasse; modulare Bauweise; unabhängig vom Straßenverkehr |
| Fahrzeug | Automatisierte, elektrisch angetriebene Transporteinheiten | Aufnahme von ISO-Containern (20'/40') und BDF-Wechselbrücken; kein Lokführer im Regelbetrieb |
| Energie | Elektrifizierter Fahrweg, Unterwerke, Rekuperation, PPA mit Energieversorgern | Klimaneutraler Betrieb, niedrige Energiekosten, Rückspeisung beim Bremsen |
| Knoten | TSB-Umschlagmodule an bestehenden Terminals (KV, Häfen, GVZ) | Standardisierter Container-/Wechselbrückenumschlag, kurze Wege zum Schienen- und Wasserweg |
| Super-Knoten | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Zentrale Drehscheibe für die Böhmische Raute und mehrere Pilottrassen; Bündelung, Pufferung, Priorisierung |
| Steuerung | TSB-Leitstelle, Kapazitäts- und Slot-Marktplatz, offene Schnittstellen | Automatisierter Betrieb, transparente Trassenvergabe, Störungs- und Notfallmanagement |
| Geschäftsmodell | Offener Netzbetreiber, Technologiepartner, Verlader, öffentliche Hand | Diskriminierungsfreier Zugang, faire Finanzierung, Skalierung über Ausbaustufen |

### 2.1 Güter-First, Personen mitgedacht

Der Fahrweg, die Taktung und die Knoten werden ausschließlich nach Güterströmen, Umschlagzeiten und Lieferkettenstabilität dimensioniert. Personenverkehr ist eine optionale Zweitnutzung: Wo Fahrzeugtechnik und Fahrweg es zulassen, können außerhalb der Güter-Hauptzeiten oder auf dafür ertüchtigten Abschnitten Personenkapazitäten angeboten werden. Es werden keine Umwege, zusätzlichen Halte oder Trassen allein für den Personenverkehr gebaut; das System bleibt ein Güter-Backbone mit optionalem Personennutzen, kein neues Personennetz. Für die Nutzen-Kosten-Bewertung bedeutet das eine bewusst konservative Abgrenzung: Der BCR von 0,297 (Baseline) bzw. 0,468 (bester H2-freier Pareto-Pfad) ist eine partielle Screening-Rechnung ohne Personenverkehrsnutzen (BVWP 2030; EC DG REGIO 2021; CINEA 2022).

### 2.2 Super-Knoten Nürnberg-Feucht

Nürnberg/Feucht bündelt als einziger Super-Knoten die Funktionen **Bayernhafen Nürnberg** an der Binnenwasserstraße Main-Donau, das **GVZ Nürnberg** und den **Gewerbepark Feucht** an der Schnittstelle von A3, A6 und A9. Die Lage im Zentrum der geplanten Böhmischen Raute (Nürnberg–Dresden–Prag–Wien–Linz–Nürnberg) macht den Knoten zur natürlichen Priorisierungs- und Pufferstelle. Hier laufen die Piloten P2 (Richtung Pilsen/Prag) und P3 (Richtung Stuttgart/Kornwestheim) zusammen, verzahnen sich mit TEN-T-Schiene und Main-Donau-Kanal, bündeln Sendungen unterschiedlicher Verlader zu festen Taktzeiten und binden die Metropolregion Nürnberg über kurze E-LKW-Vor- und -Nachläufe an.

## 3. Technische und betriebswirtschaftliche Leitplanken

### 3.1 Die 250-km-Regel für den E-LKW

Batterieelektrische LKW sind auf kurzen und mittleren Distanzen bereits heute die effizienteste Lösung – vorausgesetzt, die Tour lässt sich mit Depot- oder Gelegenheitsladung organisieren. Als Planungsleitplanke gilt: Bis etwa 250 km Tagesreichweite übernimmt der E-LKW Vor- und Nachlauf sowie Direktverkehr; er lädt am Terminal, im Depot oder während der Umschlagzeit. Oberhalb von etwa 250 km steigen Ladezeiten, Fahrzeugmehrgewicht und Infrastrukturabhängigkeit so stark, dass ein TSB-Backbone mit automatisiertem, durchgehendem Transport wirtschaftlicher und robuster sein kann. TSB und E-LKW sind deshalb komplementär: Der E-LKW bedient die Fläche und die letzte Meile, TSB die langen Achsen zwischen den Umschlagplätzen. Wo der E-LKW wirtschaftlich ist, entsteht kein paralleles TSB-Angebot.

### 3.2 ISO-Container und BDF-Wechselbrücken

TSB transportiert Standard-ISO-Container (20', 40') und BDF-Wechselbrücken – genau die Ladeeinheiten, die heute im kombinierten Verkehr und im Straßengüterverkehr dominieren. Sonderbehälter, neue Verpackungsstandards oder ein Umbau der Verlader sind damit nicht erforderlich. Voraussetzung ist ein einheitliches Umschlagmodul an den Knoten mit Kran- oder Portalkonzept, definierten Greifpunkten, Twist-Locks sowie Wiege- und Zollschnittstellen. Die Kompatibilität mit vorhandenen KV-Terminals, Seehäfen und Binnenhäfen ist zentraler Bestandteil der Architektur.

### 3.3 Steigung, Verschleiß und Betrieb

Die TSB-Technologie nennt Steigungen bis 10 % und einen Mindestradius von 45 m als Referenzwerte; für den Güterbetrieb auf langen Fernkorridoren sind diese Parameter jedoch nicht physikalisch validiert (H2: `open_research_question`/`unvalidated`). Die EU-DEM-25m-Profile der Varianten B zeigen Steigungen bis 27,247 %, 12,691 % und 15,037 % und widerlegen die 10-%-Annahme für diese Trassen (siehe Dokument 05 und 06). Rampen und Höhenanpassungen an Terminals, Häfen und Flusstälern bleiben dennoch ein Entwurfsvorteil, sofern die Cargo-Parameter im Dauerbetrieb nachgewiesen werden. Bergab wird Energie zurückgewonnen und in Netz oder Fahrzeugakku eingespeist.

Im Gegensatz zu Straße und klassischer Schiene entsteht beim TSB kein klassischer Rad-Schiene- oder Asphaltverschleiß durch rollende Lasten. Der Fahrweg ist auf lange Lebensdauer und geringe Instandhaltung ausgelegt; Verschleißteile konzentrieren sich auf Fahrzeuge, Energieübertragung und Umschlagtechnik. Das senkt die laufenden Instandhaltungskosten und erhöht die Verfügbarkeit – vorausgesetzt, Fahrweg und Fahrzeuge werden systematisch gewartet und die Bauqualität stimmt.

### 3.4 OPEX vs. CAPEX

| Kostenblock | TSB-Backbone | Klassische Alternativen |
|---|---|---|
| Investition (CAPEX) | Hoch: Fahrweg, Pfeiler, Knoten, Fahrzeuge, Unterwerke | Straße: mittel bis hoch (Aus-/Neubau); Schiene: hoch (Neubau, Elektrifizierung) |
| Betrieb (OPEX) | Niedrig: automatisiert, wenig Personal, kein Fahrbahnverschleiß, Energie mit Rekuperation | Straße: Fahrpersonal, Kraftstoff/Maut, Fahrbahnverschleiß; Schiene: Trassen-/Instandhaltungskosten |
| Skalierung | Modular in Abschnitten und Ausbaustufen | Lange Planungs- und Bauzeiten, hohe Netzabhängigkeit |
| Lebenszyklus | Lange Nutzungsdauer, niedrige Folgekosten – aber hohe Anfangsbelastung | Niedrigere Anfangsinvestition, laufend steigende Erhaltungs- und Personalkosten |

Die zentrale Herausforderung ist damit nicht der Betrieb, sondern die Finanzierung des Anfangs-CAPEX. Das Projekt setzt deshalb auf modulare Piloten, öffentliche Anschubfinanzierung (EU/TEN-T/CEF, Bund, Länder), private Ko-Finanzierung durch Verlader und Logistiker sowie eine schrittweise Ausbaulogik mit belastbaren Kosten- und Nachfrageprüfungen. Der Energiebetrieb ist elektrifiziert; Unterwerke speisen die Fahrzeuge, Bremsenergie wird zurückgewonnen. Energieversorger werden früh in die Netzplanung eingebunden, damit Anschlussleistungen, Trafostationen und Erneuerbare-Energie-PPAs mit dem Ausbautempo synchronisiert sind. Der Betrieb erfolgt automatisiert aus einer Leitstelle; Sicherheitskonzept, Cybersicherheit und ein diskriminierungsfreier Slot-Marktplatz sind Teil der Systemarchitektur.

## 4. Netzprinzip: Kettenhemd statt Stern

Das TSB-Netz besteht aus 10 Makro-Rauten (Z1–Z10), die wie ein Kettenhemd über Europa liegen. Jede Raute ist ein geschlossener Ring aus realen Terminals und Zwischenpunkten. Fällt eine Kante aus, kann der Verkehr über die übrigen Kanten des Rings umgeleitet werden (topologische N-1-Redundanz); Querstreben verbinden benachbarte Rauten und erhöhen die Redundanz weiter. Die Rauten werden auf der Karte bewusst ungefüllt dargestellt: Sie sind Korridore, keine Flächenansprüche, und lassen Bestandsnetze sowie Autobahnachsen sichtbar. Die Detailtopologie mit allen Rauten, Pilottrassen, Querstreben und Ausbaustufen beschreibt Dokument 02.

## 5. Modal-Split-Abgrenzung

| Verkehrsart / Distanz | Primäres Netz | Rolle des TSB-Backbones |
|---|---|---|
| Kurzstrecke bis ca. 250 km | E-LKW (Depot-/Terminalladung) | **Keine** – TSB ergänzt nur den terminalnahen Umschlag |
| Langstrecke Stückgut/Container, > 250 km | TSB-Backbone + E-LKW-Vor-/Nachlauf | **Kernrolle**: automatisierte, zuverlässige Landbrücke |
| Ganzzug-/Massengutverkehr | TEN-T-Schiene | Keine Konkurrenz; TSB liefert Zuläufe und Entlastung |
| Schwergut, Schüttgut, Gefahrgut (soweit schienengeeignet) | Schiene / Wasserstraße | Keine Verlagerung; ggf. ergänzende Terminalanbindung |
| Binnenwasserstraße | Rhein, Donau, Kanäle etc. | Keine Konkurrenz; Landbrücke bei Niedrigwasser und Störungen |
| See-/Kurzstreckenseeverkehr | Short Sea und Häfen | Hafen-Hinterlandverkehr per TSB, keine Konkurrenz zur Seeschifffahrt |
| Personenverkehr | Bestehende Bahn- und Straßennetze | Optionaler Zweitnutzen auf TSB-Trassen, nie Vorrang vor Gütern |

## 6. Wirkungsmodell und Kennzahlen

Das interaktive Modell verknüpft 41 reale Umschlagplätze, 18 Transit-Autobahnen und die TSB-Ausbaustufen 0–9 (2026–2055). Für jede Autobahn werden Auslastung ohne TSB (Basis 2026 plus jährliches Wachstum) und Auslastung mit TSB (abzüglich der in der jeweiligen Stufe aktivierten Entlastungsanteile) gegenübergestellt. Die Live-KPIs der Karte sind TSB-km (addierte Länge der aktiven Pilottrassen, Rautenumfänge und Querstreben), eingesparte LKW/Tag, angeschlossene Terminals und die durchschnittliche Autobahn-Auslastung über alle 18 Korridore. Das Modell ist ein transparentes Planungs- und Kommunikationsinstrument, keine amtliche Verkehrsprognose; Annahmen, Formeln und Grenzen sind in Dokument 02 und 04 offengelegt.

> **Methodik-Box – Konsistenzrahmen der Kennzahlen:** Die veröffentlichten Kennzahlen stammen aus dem kanonischen Rechenkern (`js/economics.js`, `js/simulation.js`, `data/game_pareto.json`) und werden über `data/canonical_metrics.json` als Single Source of Truth gebündelt. P1-Baseline: NKI −8.782,7 Mio. €, BCR 0,297; bester H2-freier Pareto-Pfad `C,C,C,B,C`: NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243, Förderbedarf 92,4 %. Ein DSCR unter 1,0 deckt den Schuldendienst nicht; +0,243 bedeutet, dass die OPEX gedeckt sind und der Schuldendienst erst zu 24,3 % bedient wird (Bankfähigkeit erst ab 1,20). Bei Runde 5 = `A` (100 % Zuschuss) ist der Min-DSCR N/A (`null`), kein 0-Sentinel. Alle Zahlen sind deterministisch reproduzierbar; Details zu Unsicherheit, Strategiepfaden und Reverse-CBA stehen in Dokument 08.

## 7. Entwicklungsleitlinien

Das Projekt folgt sieben Leitlinien, die zugleich als Abbruchkriterien für die Skalierung dienen. Erstens: **Reale Knoten statt generischer Städte** – jede Trasse endet an einem realen Terminal, Hafen oder GVZ. Zweitens: **Bestand zuerst nutzen** – vorhandene KV-Terminals, Häfen und Gewerbeflächen werden angebunden, nicht dupliziert. Drittens: **Redundanz vor Geschwindigkeit** – ein dichter Ringverbund mit N-1-Fähigkeit ist robuster als eine einzelne schnelle Achse. Viertens: **Offener Zugang** – Fahrweg und Slot-Marktplatz stehen allen zugelassenen Operatoren offen. Fünftens: **Beweis vor Skalierung** – jede Ausbaustufe hat messbare Abbruch- und Weiterführungskriterien (LKW-Entlastung, Verfügbarkeit, Kosten pro Container-km, Sicherheit, Akzeptanz). Sechstens: **Technologieoffenheit gegenüber Partnern** – TSB ist Trägertechnologie; Schnittstellen zu Schiene, Wasser, Straße und Energienetz bleiben standardisiert und offen. Siebtens: **Ehrliche Bilanz** – negative Kennzahlen, Non-Claims und fehlende Umwegkosten werden nicht in Fußnoten versteckt, sondern als roter Faden der politischen und technischen Entscheidungsfindung behandelt.

> **M7-Framing:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell. Das Modell prüft für diese Vorgaben deterministisch Routing, Bündelung, physikalische Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur), Engpässe und Backpressure (UBA 2022; SVR 2024/25).

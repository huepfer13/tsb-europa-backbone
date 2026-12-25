# TSB Europa-Backbone – Konzept und Systemarchitektur

> **Leitsatz:** Güter-First – ein eleviertes, automatisiertes und diskriminierungsfrei zugängliches Transportsystem für den europäischen Langstrecken-Güterverkehr. Personenverkehr wird mitgedacht, bestimmt aber nicht die Trassenführung.

## 1. Ausgangslage und Zielbild

Europas Straßengüterverkehr wächst weiter, während zentrale Transit-Autobahnen bereits 2026 vielerorts über ihrer nominalen Leistungsgrenze liegen. Gleichzeitig stehen TEN-T-Schiene, Binnenwasserstraßen und Short Sea vor eigenen Kapazitäts-, Instandhaltungs- und Klimarisiken (z. B. Hochwasser, Niedrigwasser, Baustellen, Fachkräftemangel). Ein zusätzliches, **eleviertes und automatisiertes Backbone** kann den LKW-Fernverkehr von den Autobahnen holen, ohne mit den bestehenden Netzen zu konkurrieren.

Der **TSB Europa-Backbone** nutzt das **Transport System Bögl (TSB)** als Trägertechnologie: schlanke, aufgeständerte Fahrwege aus Betonfertigteilen, automatisiert betriebene Transporteinheiten und kompakte Umschlagknoten an bestehenden KV-Terminals, Seehäfen und Binnenhäfen. Der Netzansatz ist ein **Kettenhemd aus Ringen (Makro-Rauten)** statt eines radialen Sterns. Jede Zelle ist so ausgelegt, dass bei Ausfall einer Kante ein Umlauf über die Nachbarkanten möglich bleibt (**N-1-Redundanz**).

**Ziele bis 2055**

- Verlagerung von **90.202 LKW-Fahrten pro Tag** (TSB-bediente Menge 103.680 von 515.887 Gesamt-LKW/Tag, −17,5 %) auf das TSB-Backbone (Simulationswert Stufe 9, 2055, physikalische Kantenkapazität 5.760 LKW-Äq./Tag je Doppelspur, inkl. 10 % Rebound; Spill 222.385 LKW/Tag).
- Anschluss aller **41 realen Güterumschlagplätze** in 16 Ländern.
- Aufbau von **10 ungefüllten Makro-Rauten**, **11 Pilottrassen** (P1–P10 inkl. P4a/P4b) und **8 Querstreben/Zubringern** mit rund 21.800 km addierter Trassen- und Rautenumfangslänge.
- **Keine Konkurrenz** zu TEN-T-Schiene, Wasserstraßen und Short Sea: diese Netze bilden den Tabu-Bestand und werden gezielt als Zubringer genutzt.
- **Open Access** für alle zugelassenen Operatoren und Verlader.

## 2. Systemarchitektur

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

Der Fahrweg, die Taktung und die Knoten werden ausschließlich nach Güterströmen, Umschlagzeiten und Lieferkettenstabilität dimensioniert. Personenverkehr ist eine **optionale Zweitnutzung**: Wo Fahrzeugtechnik und Fahrweg es zulassen, können außerhalb der Güter-Hauptzeiten oder auf dafür ertüchtigten Abschnitten Personenkapazitäten angeboten werden. Es werden keine Umwege, zusätzlichen Halte oder Trassen allein für den Personenverkehr gebaut. Damit bleibt das System ein Güter-Backbone mit einem optionalen Personen-Nutzen – kein neues Personennetz.

### 2.2 Super-Knoten Nürnberg-Feucht

Nürnberg/Feucht bündelt als einziger Super-Knoten die Funktionen **Bayernhafen Nürnberg** (Binnenwasserstraße Main-Donau), **GVZ Nürnberg** und **Gewerbepark Feucht** an der Schnittstelle von A3, A6 und A9. Die Lage im Zentrum der geplanten Böhmischen Raute (Nürnberg–Dresden–Prag–Wien–Linz–Nürnberg) macht den Knoten zur natürlichen Priorisierungs- und Pufferstelle:

- Zusammenführung der Piloten P2 (Richtung Pilsen/Prag) und P3 (Richtung Stuttgart/Kornwestheim),
- Verknüpfung mit der TEN-T-Schiene und dem Main-Donau-Kanal,
- kurze Vor- und Nachläufe per E-LKW in die Metropolregion Nürnberg und nach ganz Süddeutschland,
- Möglichkeit zur Bündelung von Sendungen unterschiedlicher Verlader zu festen Taktzeiten.

## 3. Technische und betriebswirtschaftliche Leitplanken

### 3.1 Die `<250-km-E-LKW-Regel`

*Als Planungsleitplanke für die Arbeitsteilung zwischen Straße und Backbone.*

Batterieelektrische LKW sind auf kurzen und mittleren Distanzen bereits heute die effizienteste Lösung – vorausgesetzt, die Tour lässt sich mit Depot- oder Gelegenheitsladung organisieren. Als Planungsleitplanke gilt:

- **Bis etwa 250 km Tagesreichweite** übernimmt der E-LKW den Vor- und Nachlauf sowie den Direktverkehr. Er lädt am Terminal, im Depot oder während der Umschlagzeit.
- **Oberhalb von etwa 250 km** steigen Ladezeiten, Fahrzeugmehrgewicht und Infrastrukturabhängigkeit so stark, dass ein TSB-Backbone mit automatisiertem, durchgehendem Transport wirtschaftlicher und robuster sein kann.
- TSB und E-LKW sind deshalb **komplementär**: Der E-LKW bedient die Fläche und die letzte Meile, TSB die langen Achsen zwischen den Umschlagplätzen. Wo der E-LKW wirtschaftlich ist, entsteht kein paralleles TSB-Angebot.

### 3.2 ISO-Container und BDF-Wechselbrücken

TSB transportiert **Standard-ISO-Container (20', 40')** und **BDF-Wechselbrücken** – also genau die Ladeeinheiten, die heute im kombinierten Verkehr und im Straßengüterverkehr dominieren. Damit entfallen Sonderbehälter, neue Verpackungsstandards oder ein Umbau der Verlader. Voraussetzung ist ein einheitliches Umschlagmodul an den Knoten (Kran-/Portalkonzept, Greifpunkte, Twist-Locks, Wiege- und Zollschnittstellen). Die Kompatibilität mit vorhandenen KV-Terminals, Seehäfen und Binnenhäfen ist zentraler Bestandteil der Architektur.

### 3.3 10 % Steigung

Die TSB-Technologie ist für **Steigungen bis 10 %** ausgelegt. Das erlaubt:

- Rampen und Höhenanpassungen an Terminals, Häfen und Flusstälern ohne lange Tunnel oder aufwendige Kunstbauten,
- Anbindung von Binnenhäfen und GVZ in Hanglage,
- alpine Zuläufe und Querungen mit deutlich weniger Erdbewegung als bei konventionellen Schienen- oder Straßentrassen.

Bergab wird Energie zurückgewonnen (Rekuperation) und in das Netz oder den Fahrzeugakku eingespeist.

### 3.4 Kein Fahrbahnverschleiß

Im Gegensatz zu Straße und klassischer Schiene entsteht beim TSB **kein klassischer Rad-Schiene- oder Asphaltverschleiß** durch rollende Lasten. Der Fahrweg ist auf lange Lebensdauer und geringe Instandhaltung ausgelegt; Verschleißteile konzentrieren sich auf Fahrzeuge, Energieübertragung und Umschlagtechnik. Das senkt die laufenden Instandhaltungskosten und erhöht die Verfügbarkeit – vorausgesetzt, Fahrweg und Fahrzeuge werden systematisch gewartet und die Bauqualität stimmt.

### 3.5 OPEX vs. CAPEX

| Kostenblock | TSB-Backbone | Klassische Alternativen |
|---|---|---|
| Investition (CAPEX) | Hoch: Fahrweg, Pfeiler, Knoten, Fahrzeuge, Unterwerke | Straße: mittel bis hoch (Aus-/Neubau); Schiene: hoch (Neubau, Elektrifizierung) |
| Betrieb (OPEX) | Niedrig: automatisiert, wenig Personal, kein Fahrbahnverschleiß, Energie mit Rekuperation | Straße: Fahrpersonal, Kraftstoff/Maut, Fahrbahnverschleiß; Schiene: Trassen-/Instandhaltungskosten |
| Skalierung | Modular in Abschnitten und Ausbaustufen | Lange Planungs- und Bauzeiten, hohe Netzabhängigkeit |
| Lebenszyklus | Lange Nutzungsdauer, niedrige Folgekosten – aber hohe Anfangsbelastung | Niedrigere Anfangsinvestition, laufend steigende Erhaltungs- und Personalkosten |

Die zentrale Herausforderung ist damit nicht der Betrieb, sondern die **Finanzierung des Anfangs-CAPEX**. Deshalb setzt das Projekt auf modulare Piloten, öffentliche Anschubfinanzierung (EU/TEN-T/CEF, Bund, Länder), private Ko-Finanzierung durch Verlader und Logistiker sowie eine schrittweise Ausbaulogik mit belastbaren Kosten- und Nachfrageprüfungen (siehe Dokument 03).

### 3.6 Energie und Betrieb

Der Fahrweg ist elektrifiziert; Unterwerke speisen die Fahrzeuge, Bremsenergie wird zurückgewonnen. Energieversorger werden früh in die Netzplanung eingebunden, damit Anschlussleistungen, Trafostationen und Erneuerbare-Energie-PPAs mit dem Ausbautempo synchronisiert sind. Der Betrieb erfolgt automatisiert aus einer Leitstelle; Sicherheitskonzept, Cybersicherheit und ein diskriminierungsfreier Slot-Marktplatz sind Teil der Systemarchitektur.

## 4. Netzprinzip: Kettenhemd statt Stern

Das TSB-Netz besteht aus **10 Makro-Rauten** (Z1–Z10), die wie ein Kettenhemd über Europa liegen. Jede Raute ist ein geschlossener Ring aus realen Terminals und Zwischenpunkten. Fällt eine Kante aus, kann der Verkehr über die übrigen Kanten des Rings umgeleitet werden (N-1). **Querstreben** verbinden benachbarte Rauten und erhöhen die Redundanz weiter. Die Rauten werden auf der Karte bewusst **ungefüllt** dargestellt: Sie sind Korridore, keine Flächenansprüche, und lassen Bestandsnetze sowie Autobahnachsen sichtbar.

Die Detailtopologie mit allen Rauten, Pilottrassen, Querstreben und Ausbaustufen beschreibt Dokument 02.

## 5. Modal-Split-Abgrenzung

| Verkehrsart / Distanz | Primäres Netz | Rolle des TSB-Backbones |
|---|---|---|
| Kurzstrecke bis ca. 250 km | E-LKW (Depot-/Terminalladung) | **Keine** – TSB ergänzt nur den terminalnahen Umschlag |
| Langstrecke Stückgut/Container, > 250 km | TSB-Backbone + E-LKW-Vor-/Nachlauf | **Kernrolle**: automatisierte, zuverlässige Landbrücke |
| Ganzzug-/Massengutverkehr | TEN-T-Schiene (DB Cargo, weitere EVU) | Keine Konkurrenz; TSB liefert Zuläufe und Entlastung |
| Schwergut, Schüttgut, Gefahrgut (soweit schienengeeignet) | Schiene / Wasserstraße | Keine Verlagerung; ggf. ergänzende Terminalanbindung |
| Binnenwasserstraße | Rhein, Donau, Kanäle etc. | Keine Konkurrenz; Landbrücke bei Niedrigwasser und Störungen |
| See-/Kurzstreckenseeverkehr | Short Sea und Häfen | Hafen-Hinterlandverkehr per TSB, keine Konkurrenz zur Seeschifffahrt |
| Personenverkehr | Bestehende Bahn- und Straßennetze | Optionaler Zweitnutzen auf TSB-Trassen, nie Vorrang vor Gütern |

## 6. Wirkungsmodell und Kennzahlen

Das interaktive Modell verknüpft 41 reale Umschlagplätze, 18 Transit-Autobahnen und die TSB-Ausbaustufen 0–9 (2026–2055). Für jede Autobahn werden **Auslastung ohne TSB** (Basis 2026 plus jährliches Wachstum) und **Auslastung mit TSB** (abzüglich der in der jeweiligen Stufe aktivierten Entlastungsanteile) gegenübergestellt. Daraus ergeben sich die Live-KPIs der Karte:

- **TSB-km**: addierte Länge der aktiven Pilottrassen, Rautenumfänge und Querstreben,
- **eingesparte LKW/Tag**: Differenz zwischen Prognose ohne TSB und Prognose mit TSB,
- **angeschlossene Terminals**: Umschlagplätze, deren Anschlussstufe erreicht ist,
- **Ø Autobahn-Auslastung**: arithmetisches Mittel über alle 18 Korridore, jeweils ohne und mit TSB.

Das Modell ist ein transparentes Planungs- und Kommunikationsinstrument, keine amtliche Verkehrsprognose. Annahmen, Formeln und Grenzen sind in Dokument 02 offengelegt.

## 7. Entwicklungsleitlinien

1. **Reale Knoten statt generischer Städte:** Jede Trasse endet an einem realen Terminal, Hafen oder GVZ.
2. **Bestand zuerst nutzen:** Vorhandene KV-Terminals, Häfen und Gewerbeflächen werden angebunden, nicht dupliziert.
3. **Redundanz vor Geschwindigkeit:** Ein dichter Ringverbund mit N-1-Fähigkeit ist robuster als eine einzelne schnelle Achse.
4. **Offener Zugang:** Fahrweg und Slot-Marktplatz stehen allen zugelassenen Operatoren offen.
5. **Beweis vor Skalierung:** Jede Ausbaustufe hat messbare Abbruch- und Weiterführungskriterien (LKW-Entlastung, Verfügbarkeit, Kosten pro Container-km, Sicherheit, Akzeptanz).
6. **Technologieoffenheit gegenüber Partnern:** TSB ist Trägertechnologie; Schnittstellen zu Schiene, Wasser, Straße und Energienetz bleiben standardisiert und offen.

> **M7-Framing:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; das Modell prüft für diese Vorgaben deterministisch Routing, Bündelung, physikalische Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur), Engpässe und Backpressure.

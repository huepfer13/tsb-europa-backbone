# EXECUTIVE BRIEF: TSB EUROPA-BACKBONE – BAULOS 0 (NUKLEUS BAYERN)
**Automatisierter Güter- und Stromkorridor entlang bestehender Autobahnen – finanziert als Bürger- und Unternehmensgenossenschaft**

*Stand: Branch `feat/v1.4.0-sim-game` – **v1.4.0 @ 1e7087c** (Open-Source, deterministisch selbstgetestet; externes Review ausstehend) | Zielgruppe: Politik, Kommunen, Kammern & Verbände in Bayern*

---

## SEITE 1: DAS PROBLEM, DIE LÖSUNG & DER SOFORTIGE NUTZEN FÜR BAYERN

### Kernbotschaft
Wir koppeln eine (akustisch noch zu validierende) vollautomatische Güter-Magnetbahn (TSB) mit einer Hochspannungs-Gleichstrom-Übertragung (HGÜ) direkt entlang bestehender Autobahnkorridore. Statt auf langwierige Enteignungen zu setzen, startet das Projekt mit einer **prüfungsfähigen Keimzelle in Bayern (Baulos 0)** – getragen von einer **Europäischen Genossenschaft (SCE)**, in der Anwohner, Landwirte, Gemeinden und lokale Speditionen beteiligt werden können. **Im eigenen ehrlichen Szenario ist Baulos 0 mit BCR 0,227 und 100,0 % Funding Gap nicht bankfähig**; es braucht Förderung/De-Risking und belastbare Abnahmeverträge. Auch der beste H2-freie Pareto-Pfad der 576-Pfad-Rechnung bleibt auf öffentliche Grundfinanzierung angewiesen (siehe Tabelle); eine SCE kann daher nicht die Gesamttrasse tragen, sondern nur regulierte/cashflow-stabile Teil-Assets (Asset-Splitting).

### Strategische Pfadanalyse (v1.4.0, 5 Runden, 576 Pfade)
576 Pfade (`4×4×4×3×3`) werden deterministisch auf `js/economics.js` ausgewertet (`data/game_runs.json`, `data/game_pareto.json`, Schema 1.4.0); gleicher Pfad = bit-identisches Ergebnis.

| Pfad | NKI (Mio. €) | BCR | Min-DSCR | Förderbedarf | Replay |
|---|---:|---:|---:|---:|---|
| P1-Baseline | −8.782,7 | 0,297 | −1,772 | 100,0 % | `game.html?path=` |
| `C,C,C,B,C` (H2-freier Pareto-Punkt) | −4.213,9 | 0,468 | +0,243 | 92,4 % | `game.html?path=C,C,C,B,C` |
| `C,C,C,C,C` (Finanzierungs-Punkt) | −4.592,5 | 0,447 | +0,434 | 84,2 % | `game.html?path=C,C,C,C,C` |

Keine Einzeloption erreicht die strenge 95-%-No-Regret-Schwelle. **High-Confidence Core Levers** sind R1 = `C` (79,3 % Top-10-%-Anteil) und R2 = `C` (74,1 %); die Runden 3–5 liegen bei 31,0–44,8 % und bleiben Contingency-Hebel. Die Rollout-Brücke (Abb. 14) endet auf `C,C,C,B,C` und enthält keine Umweg-, Verzögerungs- oder Stranded-Asset-Kosten; Akzeptanz- und Genehmigungsrisiken bleiben Risk-Flags. Bei Runde 5 = `A` (100 % Zuschuss) ist Min-DSCR **N/A (`null`)**, kein 0-Sentinel.

### Warum jetzt? Drei akute Engpässe in Bayern
1. **LKW-Infarkt im Großraum Nürnberg:** Der tägliche Container-Pendelverkehr zwischen bayernhafen Nürnberg/Roth (2022: 4,3 Mio. t per Schiff und Bahn, 356.501 TEU im KV-Terminal; Erweiterung der Kranleistung wegen Kapazitätsgrenzen auf über 400.000 TEU/Jahr), dem Güterverkehrszentrum (GVZ) und den umliegenden Gewerbeparks belastet Südwesttangente, A6 und A73 massiv (bayernhafen 2023). Der Gewerbepark Nürnberg–Feucht–Wendelstein umfasst 84,4 ha, rund 62 Unternehmen und über 3.000 Arbeitsplätze bei GRZ 0,8/GFZ 2,4 und hat keinen eigenen Bahn- oder Wasseranschluss (Zweckverband GNF 2026); die BASt-Dauerzählstellen 9753/9047 (A6) und 9005 (A73) dokumentieren die hohe Korridor-Dauerbelastung (BASt 2025).
2. **Klima-Risiko Donau-Niedrigwasser:** Trockenphasen und die Schleusenkette am Main-Donau-Kanal bremsen die Binnenschifffahrt regelmäßig aus und treffen die bayerische Industrie in ihrer Versorgungssicherheit.
3. **Flächen- und Akzeptanzkonflikte:** Klassische Neubautrassen scheitern oft an Landschaftszerschneidung, Baustellenverkehr durch Dörfer und fehlender Beteiligung der Betroffenen.

### Die physische Lösung: Baulos 0 – Zwei-Richtungs-Ausbau ab Sengenthal
Das Fertigteilwerk **Sengenthal (Max Bögl)** bildet mit seinem bestehenden Gleisanschluss (seit 1992) und der 860-m-Teststrecke (seit 2012) den zentralen Bau-Hub. Im **Vor-Kopf-Bau** wächst die Trasse ohne LKW-Baustellenlawine durch umliegende Orte gleichzeitig in zwei Richtungen:

| Ausbaustufe | Korridor & Länge | Operativer Sofort-Nutzen |
|---|---|---|
| **Baulos 0a** *(Pilot-Nukleus)* | **Werk Sengenthal → Offline-Loop Gewerbepark Feucht / A6 → bayernhafen Nürnberg / GVZ** (~38 km + ~6,5 km Loop) | **Sofortige LKW-Entlastung:** Durchlaufender Transit bleibt auf voller Geschwindigkeit; lokale Container zweigen per Weiche in die Einbahn-Schleife im Gewerbepark ab, docken vollautomatisch an und fädeln sich wieder ein. Der bayernhafen Nürnberg wird zum automatisierten **„Extended Gate Rotterdam“**. |
| **Baulos 0b** *(Doppel-Hub)* | **Werk Sengenthal → A3 → bayernhafen Regensburg** (~65–70 km) | **Klima-Resilienz (qualitativ):** Wetterunabhängige Umgehung des niedrigwasser- und schleusenanfälligen Donau-Oberstroms. Nürnberg und Regensburg werden zum gekoppelten bayerischen Doppel-Hub; beide Häfen liefern zudem Schüttgut per Bahn/TSB ans Werk, während Fertigteile direkt an Folgebaustellen (z. B. Richtung Prag) gehen. **Hinweis:** Ein Binnenschifffahrts-/Wasserstandsmodell ist nicht Teil des Rechenwerks; die Donau-Resilienz ist bislang ein qualitatives Argument. |

**Baulos 0a – Kurzstrecken-Shuttle raus, „Verdichtung durch das Netz“ rein:** Die direkte Kopplung bayernhafen/GVZ ↔ Gewerbepark Feucht wirkt wie ein staufreies, getaktetes Förderband für die ineffizienten 10-bis-20-km-Diesel-Shuttlefahrten über Südwesttangente und A6. `[Modellannahme]` Bei 400.000 TEU/Jahr, 1,6 TEU je LKW und 250 Werktagen entsprechen allein die KV-Vor- und Nachläufe rund 1.000+ LKW-Bewegungen pro Werktag (mit Leerfahrten und Stückgut mehr); das ist eine Plausibilitätsableitung, keine Messung. Der Pull-Faktor ist beidseitig: Feucht erhält einen virtuellen Hafen- und KV-Gleisanschluss, der bayernhafen kann Puffer- und Kommissionierungsflächen im bestehenden Gewerbepark nutzen. Statt neuer Logistik-Versiegelung im Umland werden bereits versiegelte Flächen (GRZ 0,8 / GFZ 2,4) effizienter ausgelastet – „Verdichtung durch das Netz“ statt Flächenverbrauch. Das Argument liefert den stärksten lokalen Akzeptanz-, Flächenspar- und Standort-Case für Baulos 0a; es refinanziert allein nicht die 60-Jahres-CAPEX von Baulos 0 bis Regensburg.

**Brücken schonen – bislang unmodellierter Zusatznutzen:** Die Entlastung von schwerem Kurzstreckenverkehr schont auch die Restnutzungsdauer bestehender Brücken (Vierte-Potenz-Regel; siehe `docs/09`). Offizielle Beispiele im Korridor belegen den Ersatzbedarf: Frankenschnellwegbrücke über Südwesttangente und Main-Donau-Kanal (März 2026 gesperrt; Abbruch/Neubau Ost/West wegen Spannungsrisskorrosion 336,2 Mio. € laut SÖR-Brückenbericht 2023; Neubau Hafenbrücken bis 2030), Schwarzachbrücke A9 zwischen AK Nürnberg-Ost und AD Nürnberg/Feucht (Baujahr 1936, ca. 35 Mio. €, von der Autobahn GmbH u. a. mit gestiegenem Güter- und Schwerverkehr begründet), Brücke St 2225 über die A73 bei Wendelstein (ca. 12,4 Mio. €) und Talbrücke Unterrieden an der A6 (652 m, ca. 97,5 Mio. €, Brückenmodernisierung 2019–2025) (Stadt Nürnberg 2026/2023; Autobahn GmbH des Bundes 2025/2026). Diese Entlastung ist nicht monokausal je Brücke belegt und im Screening-NKI/Reverse-CBA nicht als Nutzen monetarisiert; sie zahlt qualitativ direkt auf die offene Lücke der Reverse-CBA ein.

### Planungsrechtlicher Vorteil: Bündelung statt Neuzerschneidung
Die Führung entlang bestehender Autobahnen (**A3, A6, Südwesttangente**) nutzt das planungsrechtliche Bündelungsgebot in vorbelasteten Räumen. Das Projekt verschweigt die realen Hürden nicht – Anbauverbotszone (§ 9 FStrG), Fachplanungsrecht nach AMbG, Schutzgebiete wie der Nürnberger Reichswald sowie Autobahnknoten sind explizit eingepreist. Die **Autobahn GmbH des Bundes** wird daher direkt als Bündelungspartner (`highway_partner`) in die Infrastruktur-Partnerschaft eingebunden; das Bündelungsgebot ist ein Abwägungsbelang, kein Genehmigungsanspruch. **Zulassungsstatus (Nov. 2025):** Die TSB Betriebs GmbH (Firmengruppe Max Bögl) hat am 19.11.2025 die Genehmigung zum Betrieb öffentlicher Magnetschwebebahnstrecken nach § 5 AMbG erhalten (EBA); die Übertragung auf Fern-/Fracht- und Doppel-Hub-Korridore ist offen und bleibt im Zulassungs- und Prüfpfad, ebenso die streckenbezogene Planfeststellung (UVP, § 9 FStrG). **H2:** 45 m Radius, 10 % Steigung und 150 km/h sind unvalidierte Referenzwerte; die EU-DEM-25m-Profile der Varianten B widerlegen die 10-%-Steigung (max. 27,25 / 12,69 / 15,04 %) und erfordern eine Neutrassierung.

---

## SEITE 2: GENOSSENSCHAFTLICHE FINANZIERUNG & SCHUTZ VOR FINANZMÄRKTEN

### Hoher öffentlicher Förderanteil (84,2–100 %): Das SCE-Beteiligungsmodell mit Asset-Splitting
Die Finanzierung folgt der Rechtsform einer **Europäischen Genossenschaft (SCE)**. Bund und Freistaat Bayern werden als strategische Anker-Starter für Baulos 0 gesucht. Der öffentliche Förderbedarf liegt im ehrlichen P1-Referenzfall bei 100 % des PV-CAPEX; selbst im Pareto-Optimum bleiben 84,2–92,4 % (Tabelle Seite 1). Zusätzlich sind öffentliche Säulen (15 % Bürgschaft/Anker, 10 % CEF) vorgesehen. Das System trennt den **Energie-Topf** (Stromdurchleitung, Netzentlastung, Fahrweg-PV) strikt vom **Güter-Topf** (Maut-, Slot- und Umschlagerlöse). Ausgeschüttet werden nur reale Cashflows nach Betriebskosten, Schuldendienst und Rücklagen; Wohlfahrts-Schattenpreise (`transport_benefit`) sind gesperrt. Bei DSCR < 1,0 greift die Cash-Trap; im ehrlichen P1-Fall (DSCR −1,772 Basis bzw. −1,574 All-on) ist die Verteilung in allen 10.000 MC-Läufen gesperrt. Für die Governance folgt daraus: Die SCE darf nicht die gesamte operativ defizitäre Trasse übernehmen, sondern nur regulierte, cashflow-stabile Teil-Assets im **Asset-Splitting** (z. B. HGÜ-Netzentgelte, lokale Energie-/Terminal-Module); rechtlich und finanziell zu prüfen. Bei Runde 5 = `A` (100 % Zuschuss) entsteht kein Kredit; Min-DSCR ist N/A (`null`), nicht 0,0.

* **Pacht & Dividende statt Enteignung („Eigene-Säule“-Prinzip):** Landwirte, Grundstückseigentümer und Kommunen sollen ihr Land nicht verkaufen, sondern kleinflächige Stützenstandorte über freiwillige Dienstbarkeit/Erbbaurecht bereitstellen. Für die Dienstbarkeit tragen sie kein Betriebs-/Bauhaftungsrisiko; **Genossenschaftsanteile sind dagegen Eigenkapital mit Totalverlustrisiko**. Eine spätere Planfeststellung kann enteignungsrechtliche Wirkung entfalten; freiwillige Dienstbarkeiten sind Ziel, kein Anspruch vor Abschluss der Verfahren.
* **Open Access für die Wirtschaft:** Regionale Speditionen und Verlader können sich über Loop-Anschlüsse und Anteile beteiligen; eine Ausschüttung ist in keiner Modellwelt vorgesehen (100 % gesperrt). Der Netzzugang ist strikt diskriminierungsfrei.
* **Solidarischer Ausgleich (Anti-Cherry-Picking):** Ein Zwei-Stufen-Pool (Direkt-Anteil am eigenen Segment + gemeinsamer Netz-Ausgleichspool) verhindert, dass nur hochprofitable Rennstrecken gebaut und ländliche Abschnitte abgehängt werden.

### Risikoprämie & Schutzregeln gegen Übernahmen (in Ausgestaltung, counsel-vorbehalten)
Wer frühes Entwicklungs- und Baurisiko trägt, wird im Modell besser gestellt als späte Finanzinvestoren. Die Schutzregeln sind im Code getestet, ihre satzungsrechtliche Ausgestaltung steht unter Counsel-Vorbehalt (`cooperative_model.json → anti_takeover_rules.note`):

1. **Risikogerechte Tranchen-Staffel:** Frühe Initiatoren (**Tranche 0**) `1,50`, Früheinsteiger (**Tranche 1**) `1,25`, späte Finanzkapitalgeber (**Tranche 2**) `1,00`. Die Gesamtausschüttung ist auf exakt 100 % des verteilbaren FCFE nach Schuldendienst gedeckelt – es entsteht kein künstliches Geld.
2. **Transfer-Reset (Anti-Aufkauf-Klausel):** Der Pionier-Bonus ist personengebunden (Mindesthaltedauer 10 Jahre für T0, 7 Jahre für T1). Verkauft ein Früheinsteiger seinen Anteil an einen Finanzinvestor, fällt der Multiplikator automatisch auf `1,00` zurück.
3. **SCE-Stimmrechtsdeckel (Macht-Schutz):** Nach Art. 59 SCE-VO gilt „Ein Mitglied, eine Stimme“ (bzw. streng gedeckelte Mehrstimmrechte bis maximal 5 Stimmen).
4. **Cashflow-Vorrang & 10-%-Core-Cap:** Im stabilen Energie-Topf werden T0 und T1 vorrangig bedient; spätes T2-Kapital ist auf maximal 10 % des direkten Energie-Topfs je Segment gedeckelt.

> **Governance-Note (W7, counsel-vorbehalten):** (1) Kein `T0`-Vorteil für Träger hoheitlicher Abwägungs- oder Genehmigungsentscheidungen vor bestandskräftiger Planfeststellung. (2) `energy_factor = 2,5` vs. Speditionen `0,5` bildet Flächen- und Mitwirkungsbereitschaft ab, nicht den Cashflow-Beitrag. (3) Bei 100 % öffentlichem Finanzierungsanteil gilt: keine privaten Überschussausschüttungen, solange Zuschüsse oder Bürgschaften offen sind oder `minDscr < 1,20` – eine Clawback-/Public-Return-Regel ist Pflicht. Details: `data/cooperative_model.json#governance_note` und `docs/03` Abschnitt 3.2.

### Wissenschaftliche Transparenz & Nachprüfbarkeit (v1.4.0 @ 1e7087c)
Anders als klassische Konzeptpapiere ist das gesamte Rechen- und Finanzierungsmodell öffentlich einsehbar und **deterministisch reproduzierbar**:

* **Offenes Repository & Arbeitsstand:** [GitHub-Commit 1e7087c (v1.4.0)](https://github.com/huepfer13/tsb-europa-backbone/commit/1e7087c) · [Planungsspiel `C,C,C,B,C`](https://huepfer13.github.io/tsb-europa-backbone/game.html?path=C,C,C,B,C) · [Arbeitspapier Abb. 12–14](https://huepfer13.github.io/tsb-europa-backbone/paper.html?lang=de#abb-12)
* **Geprüfte Modellhygiene:** Automatisierte Tests gegen Doppelzählung (`double_counting_guard`), strikte Trennung von Pilot-Baulogistik (`pilot_only`) und europäischem Regel-CAPEX (`22,5 Mio. €/km`), geprüfte Quellen-Provenance (**50 Quellen, davon 23 akademische/institutionelle Kernquellen mit `cite_key`**), **92 automatisierte Tests** (Simulation/Coop/Game + Power-Sensitivität 1,8 %/3,0 %), 576 deterministisch evaluierte Spielpfade und Dokumentation in **7 europäischen Sprachen**. Selbsttest- und Reproduktionsnachweis in `REPRODUCIBILITY.md`; externes Review ausstehend.
* **Reproduktionsleitfaden für Fachreferate & Gutachter:** Siehe `REPRODUCIBILITY.md` und `docs/08_Wissenschaftliche_Methodik_und_Unsicherheit.md` Abschnitt 7 – inklusive interaktiver Karte mit zuschaltbarem **Baulos-0-Layer** (`0a` / `0b` / Gesamt-Nukleus).

---

### Ehrliche Wirtschaftlichkeits-Einordnung (v1.4.0; Kernzahlen v1.3.1 kanonisch + v1.4.0-Pfade)

* **NKI/BCR getrennt (kapazitätsgedeckelt 5.760 LKW/Tag):** P1 Brutto-NKI **−8.782,7 Mio. €** (BCR 0,297), ohne externe Kosten **−10.107,4 Mio. €** (BCR 0,191) – partielle Screening-Rechnung, keine vollständige BVWP-CBA. Monte-Carlo (N = 10.000, Seed 20261225): `honest_all_on` P50 **−11.160,7 Mio. €** (ohne externe Kosten −12.223,5 Mio. €), BCR 0,200, Verteilung in **100 %** der Läufe gesperrt; Basis-MC P50 −11.381,5 Mio. €.
* **Ehrlicher Modus:** 10 % Rebound und Stufe-9-Abzug 13,36 % bleiben kapazitätsbedingt bei −8.782,7 Mio. €; mit Bauzeit-S-Kurve (3,5 J.) **−8.426,4 Mio. €** (BCR 0,294; ohne externe Kosten −9.682,1 Mio. € / 0,189); mit Ramp-up −8.296,9 Mio. €.
* **Betriebswirtschaft (4 % real, W1):** P1 Basis ehrlich `FNPV(C) = −7.627,3 Mio. €`, Funding Gap 100,0 %, Min-DSCR −1,772; All-on ehrlich `FNPV(C) = −7.143,9 Mio. €`, Funding Gap 100,0 %, Min-DSCR −1,574 (jeweils `breach`, Verteilung gesperrt). Baulos 0 ehrlich: ENPV −6.882,7 Mio. € (BCR 0,227), FNPV(C) −5.021,5 Mio. €, Min-DSCR −1,469, Funding Gap 100,0 % – ohne Zuschüsse/De-Risking nicht bankfähig.
* **Infrastruktur-Lebenszykluskosten-Vergleich (1,8 %, inkl. einer Initialflotte 300 Mio. € und Re-CAPEX):** NBS-Basis **5.600 Mio. €** (Risiko-Max 8.000, Mittel 6.800 als Sensitivität); TSB **13.758,3 Mio. €** vs. Schiene **14.799,8 Mio. €** = Differenz **+1.041,4 Mio. €** (undiskontiert +625,1 Mio. €); symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = **+2.537,0 Mio. €** (diskontiert +2.204,7 Mio. €). Kein Personenverkehrsnutzen der Schiene enthalten.
* **Tragfähigkeit & Kapazität:** Der ehrliche All-on-Median bleibt bei −11.160,7 Mio. € (BCR 0,200); die physikalische Kantenkapazität von 5.760 LKW-Äq./Tag je Doppelspur (180 Container/h·Richtung) und Backpressure werden offen ausgewiesen.
* **Governance & Zitierbarkeit:** `GOVERNANCE_SCE_ECKPOINTS.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md` strukturieren Satzung, Recht und Interessenbekundung (keine Rechtsberatung); `CITATION.cff` liefert Zitiermetadaten (Working Paper 2.0, v1.3.1; Arbeitsstand v1.4.0 @ 1e7087c). Portal/Dashboard-Deeplink: `map.html?lang=de&focus=baulos0&sce_cap=5`; Spiel: `game.html?path=C,C,C,B,C`.

### Reverse-CBA: Welche ausgeklammerten Nutzen müssten den BCR auf 1,0 heben?
Die Tabelle rechnet nur die Lücke zum BCR 1,0 aus; sie unterstellt **keine** Aufteilung auf einzelne Non-Claims. CO₂-Schattenpreis (65,3 Mio. €/a) und weitere externe Kosten (36,3 Mio. €/a) sind im PV-Nutzen bereits enthalten; zusätzlich zu erschließen sind Personenverkehrs-Reisezeitgewinne, vermiedener Redispatch/Netzentlastung und Versorgungssicherheit.

| Auslegung (honest) | PV-Kosten (Mio. €) | PV-Nutzen (Mio. €) | NKI (Mio. €) | BCR | ΔPV bis BCR 1,0 (Mio. €) | Δ pro Jahr* (Mio. €/a) | Ziel-Jahresnutzen* (Mio. €/a) |
|---|---:|---:|---:|---:|---:|---:|---:|
| P1-Baseline | 12.492,0 | 3.709,4 | −8.782,7 | 0,297 | 8.782,7 | +240,6 | 342,2 |
| `C,C,C,B,C` (bester H2-freier Pareto-Punkt) | 7.923,2 | 3.709,4 | −4.213,9 | 0,468 | 4.213,9 | **+115,4** | 217,0 |
| `C,C,C,C,C` (Finanzierungs-Punkt) | 8.301,9 | 3.709,4 | −4.592,5 | 0,447 | 4.592,5 | +125,8 | 227,4 |
| Baulos 0 (ehrlich, 112,5 km) | 8.905,6 | 2.022,9 | −6.882,7 | 0,227 | 6.882,7 | +198,9 | 257,4 |

*Konstanter jährlicher Zusatznutzen über 60 Jahre bei 1,8 % real (PV-Faktor 36,5071; Baulos 0 wegen 3,5 Jahren Bauzeit 34,6046). Quelle: `js/economics.js` (`computeProjectEconomics`, `computeBaulos0BusinessCase`) auf `data/cost_model.json`; Details in `docs/08_Wissenschaftliche_Methodik_und_Unsicherheit.md` Abschnitt 7.4.*

### Empfohlener nächster Schritt für Gesprächspartner
* **Kommunen & Landkreise (Raum Neumarkt / Feucht / Nürnberg / Regensburg):** Gemeinsame Prüfung der Trassenbündelung und kommunaler Tranche-0-Beteiligungsoptionen.
* **Freistaat Bayern & Verbände (IHK, bayernhafen, Logistik-Cluster):** Einrichtung einer technischen Arbeitsgruppe zur Validierung der Baulos-0-Machbarkeit und der beihilferechtlichen SCE-Struktur.
* **Förderbanken, Infrastrukturfonds & SCE-Netzwerke:** Prüfung eines Asset-Splittings (öffentliche Grundfinanzierung Fahrweg; SCE/regulierte Teil-Assets für HGÜ, Energie und Terminals) auf Basis von `GOVERNANCE_SCE_ECKPOINTS.md` und `game.html?path=C,C,C,B,C`.

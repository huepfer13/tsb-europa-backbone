# EXECUTIVE BRIEF: TSB EUROPA-BACKBONE – BAULOS 0 (NUKLEUS BAYERN)
**Automatisierter Güter- und Stromkorridor entlang bestehender Autobahnen – finanziert als Bürger- und Unternehmensgenossenschaft**

*Stand: Release v1.2.0 (Open-Source, deterministisch verifiziert) | Zielgruppe: Politik, Kommunen, Kammern & Verbände in Bayern*

---

## SEITE 1: DAS PROBLEM, DIE LÖSUNG & DER SOFORTIGE NUTZEN FÜR BAYERN

### Kernbotschaft
Wir koppeln eine leise, vollautomatische Güter-Magnetbahn (TSB) mit einer Hochspannungs-Gleichstrom-Übertragung (HGÜ) direkt entlang bestehender Autobahnkorridore. Statt auf neue Großsubventionen oder langwierige Enteignungen zu setzen, startet das Projekt mit einer **wirtschaftlich eigenständigen Keimzelle in Bayern (Baulos 0)** – getragen von einer **Europäischen Genossenschaft (SCE)**, bei der Anwohner, Landwirte, Gemeinden und lokale Speditionen mitverdienen.

### Warum jetzt? Drei akute Engpässe in Bayern
1. **LKW-Infarkt im Großraum Nürnberg:** Der tägliche Container-Pendelverkehr zwischen bayernhafen Nürnberg, Güterverkehrszentrum (GVZ) und den umliegenden Gewerbeparks belastet Südwesttangente, A6 und A73 massiv.
2. **Klima-Risiko Donau-Niedrigwasser:** Trockenphasen und die Schleusenkette am Main-Donau-Kanal bremsen die Binnenschifffahrt regelmäßig aus und treffen die bayerische Industrie in ihrer Versorgungssicherheit.
3. **Flächen- und Akzeptanzkonflikte:** Klassische Neubautrassen scheitern oft an Landschaftszerschneidung, Baustellenverkehr durch Dörfer und fehlender Beteiligung der Betroffenen.

### Die physische Lösung: Baulos 0 – Zwei-Richtungs-Ausbau ab Sengenthal
Das Fertigteilwerk **Sengenthal (Max Bögl)** bildet mit seinem bestehenden Gleisanschluss (seit 1992) und der 860-m-Teststrecke (seit 2012) den zentralen Bau-Hub. Im **Vor-Kopf-Bau** wächst die Trasse ohne LKW-Baustellenlawine durch umliegende Orte gleichzeitig in zwei Richtungen:

| Ausbaustufe | Korridor & Länge | Operativer Sofort-Nutzen |
|---|---|---|
| **Baulos 0a** *(Pilot-Nukleus)* | **Werk Sengenthal → Offline-Loop Gewerbepark Feucht / A6 → bayernhafen Nürnberg / GVZ** (~38 km + ~6,5 km Loop) | **Sofortige LKW-Entlastung:** Durchlaufender Transit bleibt auf voller Geschwindigkeit; lokale Container zweigen per Weiche in die Einbahn-Schleife im Gewerbepark ab, docken vollautomatisch an und fädeln sich wieder ein. Der bayernhafen Nürnberg wird zum automatisierten **„Extended Gate Rotterdam“**. |
| **Baulos 0b** *(Doppel-Hub)* | **Werk Sengenthal → A3 → bayernhafen Regensburg** (~65–70 km) | **Klima-Resilienz:** Wetterunabhängige Umgehung des niedrigwasser- und schleusenanfälligen Donau-Oberstroms. Nürnberg und Regensburg werden zum gekoppelten bayerischen Doppel-Hub; beide Häfen liefern zudem Schüttgut per Bahn/TSB ans Werk, während Fertigteile direkt an Folgebaustellen (z. B. Richtung Prag) gehen. |

### Planungsrechtlicher Vorteil: Bündelung statt Neuzerschneidung
Die Führung entlang bestehender Autobahnen (**A3, A6, Südwesttangente**) nutzt das planungsrechtliche Bündelungsgebot in vorbelasteten Räumen. Das Projekt verschweigt die realen Hürden nicht – Anbauverbotszone (§ 9 FStrG), Fachplanungsrecht nach AMbG, Schutzgebiete wie der Nürnberger Reichswald sowie Autobahnknoten sind explizit eingepreist. Die **Autobahn GmbH des Bundes** wird daher direkt als Bündelungspartner (`highway_partner`) in die Infrastruktur-Partnerschaft eingebunden. **Zulassungsstatus (Nov. 2025):** Die grundsätzliche Betriebsgenehmigung nach § 5 AMbG liegt vor (EBA, 19.11.2025); streckenbezogene Planfeststellung (UVP, § 9 FStrG) und die Übertragung der TSB-Cargo-Parameter auf lange Fern-/Doppel-Hub-Korridore bleiben im Zulassungs- und Prüfpfad.

---

## SEITE 2: GENOSSENSCHAFTLICHE FINANZIERUNG & SCHUTZ VOR FINANZMÄRKTEN

### Kein 100-%-Steuergrab: Das SCE-Beteiligungsmodell
Die Finanzierung folgt der Rechtsform einer **Europäischen Genossenschaft (SCE)**. Bund und Freistaat Bayern fungieren als strategische Anker-Starter für Baulos 0 – nicht als dauerhafte Defizit-Zahler. Das System trennt strikt zwischen dem **Energie-Topf** (stabile Grundlast-Erlöse aus Stromdurchleitung, Netzentlastung und Fahrweg-PV) und dem **Güter-Topf** (leistungsabhängige Maut-, Slot- und Umschlagerlöse). Verteilt werden ausschließlich **reale Cashflows** nach Betriebskosten, vorrangigem Schuldendienst und Rücklagen; Wohlfahrts-Schattenpreise (`transport_benefit`) sind für Ausschüttungen gesperrt. Bei DSCR < 1,0 greift die Cash-Trap (alle Ausschüttungen exakt 0); im ehrlichen P1-Referenzfall (DSCR 0,516 Basis bzw. 0,941 All-on) ist die Verteilung daher gesperrt – vor einer Ausschüttung stehen Förderung/De-Risking und Schuldendienst.

* **Pacht & Dividende statt Enteignung („Eigene-Säule“-Prinzip):** Landwirte, Grundstückseigentümer und Kommunen verkaufen ihr Land nicht, sondern stellen kleinflächige Stützenstandorte über Dienstbarkeit/Erbbaurecht bereit. Sie tragen **null Haftung** für Bau oder Betrieb und erhalten eine vorrangige Grundlast-Ausschüttung aus dem Energie-Topf.
* **Open Access für die Wirtschaft:** Regionale Speditionen und Verlader können sich über Loop-Anschlüsse und Anteile beteiligen und verdienen an jedem fremden Container auf der Trasse mit – bei strikt diskriminierungsfreiem Netzzugang.
* **Solidarischer Ausgleich (Anti-Cherry-Picking):** Ein Zwei-Stufen-Pool (Direkt-Anteil am eigenen Segment + gemeinsamer Netz-Ausgleichspool) verhindert, dass nur hochprofitable Rennstrecken gebaut und ländliche Abschnitte abgehängt werden.

### Faire Risikoprämie & eingebauter „Anti-Finanzhai-Schutz“
Wer frühes Entwicklungs- und Baurisiko trägt, wird besser gestellt als späte Finanzinvestoren. Um eine spätere Übernahme durch renditegetriebene Fonds auszuschließen, sind **vier harte Schutzregeln** fest im Modell verankert:

1. **Risikogerechte Tranchen-Staffel:** Frühe Initiatoren (**Tranche 0**, vor Baubeginn) erhalten einen Punkte-Multiplikator von **`1,50`**, Früheinsteiger in der Bauphase (**Tranche 1**) **`1,25`**, späte Finanzkapitalgeber im Regelbetrieb (**Tranche 2**) lediglich **`1,00`**. Die Gesamtausschüttung ist auf exakt 100 % des verteilbaren FCFE nach Schuldendienst gedeckelt – es entsteht kein künstliches Geld.
2. **Transfer-Reset (Anti-Aufkauf-Klausel):** Der Pionier-Bonus ist personengebunden (Mindesthaltedauer 10 Jahre für T0, 7 Jahre für T1). Verkauft ein Früheinsteiger seinen Anteil an einen Finanzinvestor, fällt der Multiplikator automatisch auf **`1,00`** zurück. Das Aufkaufen von Pionier-Anteilen lohnt sich nicht.
3. **SCE-Stimmrechtsdeckel (Macht-Schutz):** Nach Art. 59 SCE-VO gilt „Ein Mitglied, eine Stimme“ (bzw. streng gedeckelte Mehrstimmrechte bis maximal 5 Stimmen). Selbst hohe T2-Kapitalanteile können weder Satzung noch Maut- oder Open-Access-Regeln kippen.
4. **Cashflow-Vorrang & 10-%-Core-Cap:** Im stabilen Energie-Topf werden T0 und T1 vorrangig bedient. Spätes T2-Kapital ist auf maximal **10 %** des direkten Energie-Topfs je Segment gedeckelt; Überschüsse fließen anteilig an die Pioniere, Landbesitzer und Kommunen im selben Segment.

### Wissenschaftliche Transparenz & Nachprüfbarkeit (Release `v1.2.0`)
Anders als klassische Konzeptpapiere ist das gesamte Rechen- und Finanzierungsmodell öffentlich einsehbar und **vollständig deterministisch reproduzierbar**:

* **Offenes Repository & Release:** [GitHub Release v1.2.0](https://github.com/huepfer13/tsb-europa-backbone/releases/tag/v1.2.0)
* **Geprüfte Modellhygiene:** Automatisierte Tests gegen Doppelzählung (`double_counting_guard`), strikte Trennung von Pilot-Baulogistik (`pilot_only`) und europäischem Regel-CAPEX (`22,5 Mio. €/km`), geprüfte Quellen-Provenance (`37/37` Quellen) sowie vollständige Dokumentation in **7 europäischen Sprachen**.
* **Reproduktionsleitfaden für Fachreferate & Gutachter:** Siehe `REPRODUCIBILITY.md` im Repository – inklusive interaktiver Karte mit zuschaltbarem **Baulos-0-Layer** (`0a` / `0b` / Gesamt-Nukleus).

---

### Ehrliche Wirtschaftlichkeits-Einordnung (Welle A–C)

* **NKI/BCR getrennt:** Der publizierte Brutto-Punktwert P1 liegt bei **+360,6 Mio. €** (BCR 1,054) – das ist der günstigste Rand der eigenen 10.000-Läufe-Monte-Carlo-Verteilung (Median **−1.126 Mio. €**, P(NKI > 0) = 23,4 %; mit 25 % Risikopuffer nur 5 % bzw. nach einheitlicher Pufferbasis 4,3 %). Als **isoliertes Güterprojekt** ist der NKI in der Mehrzahl der Modellwelten negativ.
* **Ehrlicher Modus:** Mit 10 % Rebound **−338 Mio. €**, mit Stufe-9-Abzügen inkl. Rebound **−573 Mio. €**, mit Bauzeit-S-Kurve (4 diskrete Jahre, 3,5 J.) **+240 Mio. €** (OPEX-Barwert erst ab Betriebsjahr 1), kombiniert **−644 Mio. €** (ohne/mit Ramp-up −723 Mio. €).
* **Betriebswirtschaft (4 % real, W1):** P1 Basis ehrlich `FNPV(C) = −3.396,6 Mio. €`, Funding Gap 80,1 %, Min-DSCR 0,516; All-on ehrlich `FNPV(C) = −2.457,7 Mio. €`, Funding Gap 62,1 %, Min-DSCR 0,941 (jeweils `breach`, Verteilung gesperrt). Baulos 0 ehrlich: ENPV −2.519,8 Mio. € (BCR 0,445), FNPV(C) −2.534,1 Mio. €, Min-DSCR 0,296, Funding Gap 89,9 % – ohne Zuschüsse/De-Risking nicht bankfähig. Die verbleibende Lücke adressiert die dreistufige Kapitalkaskade (Stufe 0 F&E/Zulassung, Phase 1 T0/T1, Phase 2 T2-Pensionsfonds-Anleihe ab DSCR ≥ 1,25).
* **Diskontierter TCO (1,8 %):** TSB **6.627 Mio. €** vs. Schiene **17.971 Mio. €** = **+11,3 Mrd. €** (undiskontiert +16,6 Mrd. €); symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = **+7,25 Mrd. €**. Der Personenverkehrsnutzen der NBS Dresden–Prag ist im Güter-Rechner nicht enthalten (Vergleichsgrenze).
* **Tragfähigkeit & Physik:** Die wirtschaftliche Tragfähigkeit hängt zentral an **Sektorkopplung (Energie-Topf/HGÜ)**, Bündelung und dem stufenweisen Pilotstart (Baulos 0); die Simulation nutzt eine physikalische Kantenkapazität von **5.760 LKW-Äq./Tag je Doppelspur** (180 Container/h·Richtung) und weist Engpässe/Backpressure offen aus (Stufe 9: Spill 222.385 LKW/Tag, 18 überlastete Kanten).
* **Governance & Zitierbarkeit:** `GOVERNANCE_SCE_ECKPOINTS.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md` strukturieren Satzung, Recht und Interessenbekundung (keine Rechtsberatung); `CITATION.cff` liefert Zitiermetadaten (Working Paper 2.0). Portal/Dashboard-Deeplink: `map.html?lang=de&focus=baulos0&sce_cap=5`.

### Empfohlener nächster Schritt für Gesprächspartner
* **Kommunen & Landkreise (Raum Neumarkt / Feucht / Nürnberg / Regensburg):** Gemeinsame Prüfung der Trassenbündelung und kommunaler Tranche-0-Beteiligungsoptionen.
* **Freistaat Bayern & Verbände (IHK, bayernhafen, Logistik-Cluster):** Einrichtung einer technischen Arbeitsgruppe zur Validierung der Baulos-0-Machbarkeit und der beihilferechtlichen SCE-Struktur.

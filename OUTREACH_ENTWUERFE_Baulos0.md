# Outreach-Entwürfe: Baulos 0 (`tsb-europa-backbone`)

> **STATUS: ÖFFENTLICHER ENTWURF – NICHT VERSENDET / Freigabe-Gate Punkt 9 noch geschlossen** (Stand Branch `feat/v1.4.0-sim-game`, v1.4.0 @ `1e7087c`; externes Re-Review ausstehend).  
> **Stand Modellzahlen:** v1.4.0 mit 576-Pfad-Strategieanalyse, SSOT (`data/canonical_metrics.json`), 23 verifizierten Kernquellen, Reverse-CBA und Director-Modus.  
> **Verwendung:** Erst nach positivem externem Re-Review und vollständiger Befüllung von `impressum.html` mit echten Anbieterdaten extern nutzen. Es wurde keine E-Mail versendet. Die vier Entwürfe sind für Politik & EU, Wirtschaft/ÜNB & Regulierung, Kommunen/Landwirte und Förderbanken/SCE-Verbände gedacht; Presse- und Fachjournalisten erhalten auf Anfrage den verkürzten Fakten- und Methodenstatus.

**Verlinkte Referenz-Artefakte (Single Source of Truth):**
- **Portal-Startseite:** [https://huepfer13.github.io/tsb-europa-backbone/](https://huepfer13.github.io/tsb-europa-backbone/)
- **Planungsspiel (Zielpfad `C,C,C,B,C`):** [https://huepfer13.github.io/tsb-europa-backbone/game.html?path=C,C,C,B,C](https://huepfer13.github.io/tsb-europa-backbone/game.html?path=C,C,C,B,C)
- **Interaktive Karte & SCE-Dashboard (Baulos 0):** [https://huepfer13.github.io/tsb-europa-backbone/map.html?lang=de&focus=baulos0&sce_cap=5](https://huepfer13.github.io/tsb-europa-backbone/map.html?lang=de&focus=baulos0&sce_cap=5)
- **Wissenschaftliches Arbeitspapier (Abb. 12–14, Reverse-CBA):** [https://huepfer13.github.io/tsb-europa-backbone/paper.html?lang=de](https://huepfer13.github.io/tsb-europa-backbone/paper.html?lang=de)
- **Begleitdokumente im Repo:** `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md`, `GOVERNANCE_SCE_ECKPOINTS.md`, `REPRODUCIBILITY.md`

**Charakter:** Offenes, deterministisch reproduzierbares Konzept- und Forschungsmodell (Open Source / GitHub Pages) – kein baureifes Infrastrukturprojekt, kein öffentliches Beteiligungsangebot, keine Anlage-, Rechts- oder Steuerberatung.

**Ehrliche Kernzahlen v1.4.0:** P1-Baseline NKI −8.782,7 Mio. € (BCR 0,297), MC-P50 −11.381,5 Mio. € (`honest_all_on` −11.160,7 Mio. €), TCO-Differenz diskontiert +1.041,4 Mio. €, Min-DSCR −1,772 Basis / −1,574 All-on, Förderbedarf 100 %; Baulos 0 ehrlich −6.882,7 Mio. € (BCR 0,227), Min-DSCR −1,469, Förderbedarf 100 %. Bester H2-freier Pareto-Pfad `C,C,C,B,C`: NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243, Förderbedarf 92,4 %; Finanzierungs-Punkt `C,C,C,C,C`: NKI −4.592,5 Mio. €, BCR 0,447, Min-DSCR +0,434, Förderbedarf 84,2 %. Ein DSCR von 0,243 bzw. 0,434 deckt die OPEX, bedient den Schuldendienst aber nur teilweise; volle Deckung ab 1,0, Bankfähigkeit ab 1,20. Runde 5 = `A` ist schuldenfrei; Min-DSCR = N/A (`null`), kein 0-Sentinel.

**Was kostet der Container-Kilometer?** Der Rechnerwert von `26 ct/km` (`20–35 ct/km`) ist nur der **Infrastruktur-Slot** (Maut an die SCE), nicht der All-in-Preis. Der kalkulatorische All-in-Tarif besteht aus (1) Slot/Maut (26,0 ct/km), (2) Traktion und Leitbetrieb (18,0 ct/km, ohne Fahrerlohn) und (3) Terminal-Handling (35 €/Container, umgelegt auf die Korridorlänge). Die **Take-or-Pay-Staffeln** (`spot` 0 %, `anchor_commit` ab 30 % → 5 % Slot-Rabatt, `multi_year_take_or_pay` ab 60 % → 10 %) laufen ausschließlich über `goods_pot_points` ohne parallelen Kostenabzug. Die **E-LKW-Mautbefreiung bis 2031** ist eine befristete Ramp-up-Sensitivität; ab 01.07.2031 wird das Post-Window-Regime als offene Sensitivität geführt (z. B. CO₂-Klasse 4 mit 26,9 ct/km) und nicht still gegen 0,0 ct/km gerechnet. Details: `data/cost_model.json#calculator.shipper_tariff`.

---

## 1. Entwurf: Politik & EU (BMDV, Landesverkehrsministerien, DG MOVE / CINEA)

**Betreff:** Offenes Diskussionsmodell „TSB Europa-Backbone / Baulos 0“ – Reverse-CBA, Personenverkehrs-Scoping und Verfahrenssynchronisation (kein Förder- oder Planungsantrag)

Sehr geehrte Damen und Herren,

mit **TSB Europa-Backbone** liegt ein vollständig offengelegtes Open-Source-Konzeptmodell zur Entlastung hochbelasteter Güterkorridore und zur möglichen Kopplung von Güterverkehr und Energieinfrastruktur vor. Für ein etwaiges Pilotvorhaben (**Baulos 0**) veröffentlichen wir bewusst keine geschönten Wirtschaftlichkeitsversprechen, sondern sämtliche Annahmen, Code, Tests und negativen Kennzahlen. Die aktuelle P1-Baseline erreicht einen Brutto-NKI von −8.782,7 Mio. € und einen BCR von 0,297; auch der beste H2-freie Pareto-Pfad `C,C,C,B,C` bleibt mit NKI −4.213,9 Mio. €, BCR 0,468 und 92,4 % Förderbedarf auf öffentliche Grundfinanzierung angewiesen. Das Projekt ist damit kein Selbstläufer, sondern ein Instrument, das die politische Entscheidung transparent vorbereitet.

Die 576-Pfad-Rechnung zeigt zugleich, wo die größten Hebel liegen. Die ersten beiden Runden – Baulos-0-Minimalstart C und Industriestrom-Deckel C – liefern zusammen +4.568,8 Mio. € NKI gegenüber der Baseline; die Runden 3 bis 5 steuern überwiegend Finanzierung und Risiko. Keine Einzeloption erreicht die strenge No-Regret-Schwelle von 95 %, weshalb wir High-Confidence Core Levers (≥ 70 %) von politisch anpassbaren Contingency-Hebeln trennen. Die 576 Pfade und ihre Pareto-Front lassen sich direkt im Planungsspiel nachvollziehen: `game.html?path=C,C,C,B,C`; die Methodik steht im Arbeitspapier (`paper.html`) und in `docs/08`.

Besonders relevant für Ihre Prüfung ist die **Reverse-CBA**. In unserem BCR sind CO₂-Schattenpreis (65,3 Mio. €/a) und weitere externe Kosten (36,3 Mio. €/a) bereits enthalten. Für BCR 1,0 fehlen beim besten H2-freien Pfad dennoch **+115,4 Mio. €/a** an heute nicht bewerteten Nutzen; Baulos 0 bräuchte +198,9 Mio. €/a. Ob Personenverkehrs-Reisezeitgewinne, vermiedener Redispatch und Versorgungssicherheit diese Lücke schließen können, ist eine offene Forschungs- und Politikfrage – wir rechnen sie nicht still ein. Wir regen deshalb eine **Vorstudie für Baulos 0 mit integriertem Personenverkehrs-Scoping** an und bitten, die **Synchronisation der Planfeststellungsverfahren** für Strom- und Verkehrstrassen (NABEG/EnWG vs. PBefG/AEG) frühzeitig mitzudenken. Dieses Schreiben ist keine Aufforderung zur Vorab-Beteiligung oder politischen Festlegung; kommunale Beteiligungsoptionen bleiben strikt von hoheitlichen Abwägungsentscheidungen getrennt.

Für ein technisches Scoping stehen Ihnen die offene Datenbasis, das Reproduktionsprotokoll und unsere Ansprechpartner zur Verfügung: `<PORTAL_URL>` · `paper.html` · `game.html?path=C,C,C,B,C`.

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 2. Entwurf: ÜNB & Regulierung (TenneT, 50Hertz, Amprion, TransnetBW, BNetzA, ENTSO-E)

**Betreff:** Fachgespräch zur Multi-Utility-Trassenbündelung – offene Deklaration unserer DC-PTDF-Grenzen und Einladung zum NEP-Abgleich

Sehr geehrte Damen und Herren,

die gemeinsame Führung von Güterverkehr und 525-kV-HGÜ in einem Korridor kann Genehmigungsverfahren bündeln und Netzkapazität schneller erschließen – wenn technische, regulatorische und betriebliche Schnittstellen früh geklärt werden. Unser Open-Source-Modell untersucht diese Bündelung für einen möglichen Korridor TSB Europa-Backbone und das Pilotvorhaben Baulos 0. Wir legen dabei offen, was das Modell leistet und was nicht: Der Netzrechenkern nutzt eine **DC-PTDF-Näherung** mit 23 Netzzonen, LODF-/Rebuild-N-1, EENS/VoLL und vier Kontrafaktualen. Er ist ausdrücklich **kein AC-Lastfluss und kein optimierter Lastfluss (OPF)**; Blindleistung, Spannungsführung, Verluste, Schutz- und Transientenphänomene bleiben außen vor. Die DC-Näherung ist für Wirkleistungsflüsse und Planung belastbar, aber keine operative Netzsicherheitsrechnung (Stott et al. 2009; Purchala et al. 2005; ENTSO-E/ENTSOG 2025).

Die aktuelle Wirtschaftlichkeitsrechnung ist unbequem und dennoch nützlich: Die P1-Baseline erreicht NKI −8.782,7 Mio. € und BCR 0,297; der NKI-optimale H2-freie Pareto-Pfad `C,C,C,B,C` verbessert den Wert auf −4.213,9 Mio. € (BCR 0,468), bleibt aber bei 92,4 % Förderbedarf. Die HGÜ-Kofinanzierung ist in unserem Modell ein **Finanzierungstransfer** und damit NKI-/TCO-neutral, kein bereits verbuchter Wohlfahrtsnutzen. Die mögliche **Redispatch-Entlastung** durch die TSB-gekoppelten 525-kV-Kanten wird im Modell zwar als Gegenszenario ohne TSB-Kanten berechnet, aber nicht als sicherer Erlös oder bereits monetarisierter Nutzen in den BCR eingerechnet. Genau hier liegt der Anknüpfungspunkt für einen technischen Abgleich mit dem Netzentwicklungsplan (NEP) und der TYNDP-Planung.

Für die Bündelung sehen wir zwei technische Varianten: den gemeinsamen Pfeiler-Trassengraben mit Erdkabeln im gesicherten Wartungs- und Fundamentstreifen oder den Hohlkastenträger mit geschütztem Kabelkanal, aber hohem Gewicht und thermischer Ausdehnung an Trägerfugen. Statische HGÜ-Magnetfelder sind für die TSB-Leittechnik besser beherrschbar als 50-Hz-Wechselfelder; dennoch bleiben **EMV, getrennte Wartungszugänge, Brandschutz, Kühlung und Fehlerortung** eigenständige Prüfpunkte. Multi-Terminal-HGÜ bringt zusätzliche Hürden bei Schutz, Steuerung und Standards mit sich (Van Hertem & Ghandhari 2010); die Bündelung verschiedener Infrastrukturen kann Synergien erschließen, verlangt aber abgestimmte Planung und Betriebsführung (Hunt et al. 2014).

Wir würden uns über ein Fachgespräch freuen, in dem wir unsere offenen Daten, Netzannahmen und Berechnungswege vorstellen und mit Ihren realen Netzknoten-, Konverter- und NEP-Daten abgleichen können. Die Ergebnisse ließen sich direkt in die offene Datenbasis zurückspielen; das Planungsspiel macht die Wirkung einzelner Hebel nachvollziehbar (`game.html?path=C,C,C,B,C`), das Arbeitspapier dokumentiert Methodik und Grenzen (`paper.html`). Eine Kontaktaufnahme ist selbstverständlich unverbindlich und begründet keine Zusage oder Beteiligung.

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 3. Entwurf: Kommunen & Landkreise (Landwirte, Grundstückseigentümer, Regionalverbände entlang Baulos 0)

**Betreff:** Transparentes Konzeptmodell „TSB Europa-Backbone“ – Einladung zur frühzeitigen Mitsprache zu Baulos 0

Sehr geehrte Damen und Herren,

große Infrastrukturvorhaben scheitern selten an fehlender Technik, sondern an Menschen, die zu spät und unvollständig informiert werden. Das Open-Source-Projekt **TSB Europa-Backbone** legt deshalb vor jeder realen Planung offen, wie ein möglicher Multi-Utility-Korridor für Güterverkehr, Energie und Glasfaser rechnerisch abgebildet wird – einschließlich der offenen Schwachstellen. Wichtig vorab: Es existiert derzeit **keine festgelegte Trasse, kein Flächenzugriff und kein Zeichnungsangebot**. Alle im Portal gezeigten Linien für ein mögliches **Baulos 0** sind grobe Polylinien-Skizzen ohne Design-Trassierung oder Katasterprüfung; die EU-DEM-25m-Profile der Varianten B widerlegen sogar die 10-%-Steigungsannahme.

Für die Kommunen entlang des möglichen Nukleus Bayerische Achse (Sengenthal – Feucht/Nürnberg – Regensburg) bedeutet das: Wir möchten frühzeitig über Sichtbarkeit, Landschaftsbild, Lärm, Flächeninanspruchnahme und die Belastungen während der Bauphase sprechen. Die aufgeständerte Bauweise reduziert Flächenverbrauch und Zerschneidung, beseitigt aber weder Eingriffe in das Landschaftsbild noch die Notwendigkeit eines unabhängigen Schallgutachtens und eines regulären Planfeststellungsverfahrens. Der Vor-Kopf-Bau ab dem Werk Sengenthal kann Baustellen-LKW durch Dörfer stark reduzieren, ersetzt aber keine ehrliche Bauzeiten- und Verkehrsplanung. Wo Konflikte bleiben, sollen sie nicht in Fußnoten verschwinden.

Für Gemeinderäte, Bürgerforen und Bürgerversammlungen stellen wir kostenlos zwei Werkzeuge bereit: das **Planungsspiel** `game.html?path=C,C,C,B,C`, in dem sich die Zielkonflikte zwischen Trasse, Energie, Kapazität und Finanzierung selbst durchspielen lassen, sowie die **Bürger- und Landwirte-FAQ** `BUERGER_FAQ_Baulos0.md`. Das Spiel startet bewusst bei der ehrlichen P1-Baseline von −8.782,7 Mio. € NKI und zeigt, warum auch der beste H2-freie Pareto-Pfad `C,C,C,B,C` mit NKI −4.213,9 Mio. €, BCR 0,468 und 92,4 % Förderbedarf noch auf öffentliche Grundfinanzierung angewiesen bleibt. Es ist kein Werbespiel: Es weist auch darauf hin, dass Umweg-, Verzögerungs- und Stranded-Asset-Kosten bei politischen Blockaden nicht im Modell enthalten sind.

Auch bei einer späteren genossenschaftlichen Beteiligungslogik gilt: Ein Genossenschaftsanteil ist Eigenkapital mit Totalverlustrisiko; im aktuellen Modellstand sind Ausschüttungen in allen MC-Läufen gesperrt (Min-DSCR der P1-Baseline −1,772). Ein etwaiger T0-Multiplikator darf nicht zur Vorfestlegung vor bestandskräftiger Planfeststellung genutzt werden; kommunale Beteiligungsoptionen müssen strikt vom hoheitlichen Verfahren getrennt bleiben. Die unverbindliche Interessenbekundung im Muster `LOI_MUSTER_Baulos0.md` ist ausdrücklich kein Zeichnungsangebot, sondern ein Gesprächsangebot für regionale Anbindungspunkte, Flächenfragen und faire Beteiligungsregeln.

Über Ihre sachliche Einschätzung zu Flächenkonflikten, Bewirtschaftungsfähigkeit, Sichtbarkeit und fairen Beteiligungsregeln freuen wir uns. Unterlagen und Kartenansicht: `<PORTAL_URL>` · `BUERGER_FAQ_Baulos0.md` · `LOI_MUSTER_Baulos0.md`.

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 4. Entwurf: Förderbanken, Infrastrukturfonds & SCE-Verbände (EIB, KfW, Genossenschaftsverbände; Presse auf Anfrage)

**Betreff:** Asset-Splitting statt Scheinrendite – offene Finanzierungslücke und Strukturierungsvorschlag für Baulos 0

Sehr geehrte Damen und Herren,

das Projekt **TSB Europa-Backbone** veröffentlicht ein vollständig offenes, deterministisch reproduzierbares Berechnungsmodell für einen möglichen Güter- und Energiekorridor mit dem Pilot-Nukleus **Baulos 0** in Bayern. Wir sprechen bewusst nicht von einer bankfähigen Gesamtinvestition: Im ehrlichen P1-Referenzfall liegt der öffentliche Förderbedarf bei **100 % des PV-CAPEX**; P1 erreicht einen Min-DSCR von −1,772 (Basis) bzw. −1,574 (All-on), ein FNPV(C) von −7.627,3 bzw. −7.143,9 Mio. € und eine Verteilungssperre in allen 10.000 Monte-Carlo-Läufen. Baulos 0 erreicht ehrlich NKI −6.882,7 Mio. € (BCR 0,227), FNPV(C) −5.021,5 Mio. €, Min-DSCR −1,469 und ebenfalls 100 % Förderbedarf. Diese Zahlen sind kein Grund, das Thema schönzurechnen – sie sind der Ausgangspunkt für eine saubere Strukturierung.

Die 576-Pfad-Rechnung zeigt, wie weit eine Teil-Finanzierbarkeit reichen kann. Der beste H2-freie Pareto-Pfad `C,C,C,B,C` erreicht NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR **+0,243** und Förderbedarf **92,4 %**; der Finanzierungs-Punkt `C,C,C,C,C` erreicht NKI −4.592,5 Mio. €, BCR 0,447, Min-DSCR **+0,434** und Förderbedarf **84,2 %**. Ein DSCR von 0,243 bzw. 0,434 bedeutet: Die laufenden Betriebskosten sind gedeckt, der Schuldendienst aber nur zu 24,3 % bzw. 43,4 % bedient. Für volle Schuldendienstdeckung wäre DSCR ≥ 1,0, für Bankfähigkeit ≥ 1,20 nötig; auch im Pareto-Optimum bleibt daher eine sehr hohe öffentliche Grundfinanzierung. Bei Runde 5 = `A` (100 % Zuschuss) entsteht kein Kredit; der Min-DSCR ist N/A (`null`), kein 0-Sentinel.

Unsere Empfehlung ist deshalb ein **strukturiertes Asset-Splitting**: Öffentliche Grundfinanzierung trägt den Fahrweg; eine Europäische Genossenschaft (SCE) oder regulierte Teil-Vehikel tragen ausschließlich cashflow-stabile Module wie HGÜ-Netzentgelte, lokale Energie-/Terminal-Module oder regenerativ gespeiste Energie-Hubs. Die empirische Forschung zu Special Purpose Vehicles in Infrastrukturgroßprojekten zeigt, dass solche Strukturen Risiken, Finanzierungsansprüche und Haftung trennen können (Sainati et al. 2020); die Literatur zu Energiegenossenschaften belegt zugleich Finanzierungspotenziale und Skalierungsgrenzen bürgerschaftlicher Modelle (Yildiz 2014; Bauwens et al. 2016). Ein Einstieg in die SCE ist nur nach counsel-geprüfter Satzung, Beihilfeprüfung und klarer Clawback-/Public-Return-Regel sinnvoll; solange öffentliche Zuschüsse oder Bürgschaften offen sind oder `minDscr < 1,20` gilt, bleiben private Überschussausschüttungen gesperrt (Rat der EU 2003; Ostrom 1990).

Für die Reverse-CBA gilt: CO₂-Schattenpreis (65,3 Mio. €/a) und weitere externe Kosten (36,3 Mio. €/a) sind im BCR bereits enthalten; beim besten H2-freien Pfad fehlen bis BCR 1,0 noch +115,4 Mio. €/a, bei Baulos 0 +198,9 Mio. €/a an heute nicht bewerteten Nutzen. Diese Lücke ist eine offene Forschungs- und Politikfrage, keine versteckte Renditeerwartung. Wir laden Sie ein, die Strukturierung eines bankfähigen Teil-Vehikels auf Basis von `GOVERNANCE_SCE_ECKPOINTS.md` und `LOI_MUSTER_Baulos0.md` kritisch zu begleiten; die offene Datenbasis und das Planungsspiel (`game.html?path=C,C,C,B,C`) stehen für Ihre Prüfung bereit: `<PORTAL_URL>` · `paper.html`.

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

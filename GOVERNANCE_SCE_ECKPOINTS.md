# GOVERNANCE_SCE_ECKPOINTS: Satzungs- und Struktur-Eckpunkte für Baulos 0
**Gesprächsgrundlage für Genossenschaftsverband Bayern (GVB), Kommunen, Landwirte und Banken**

*Stand: Konzeptphase / Vorbereitung Release v1.2.0 | Keine Rechtsberatung; die Eckpunkte müssen vor Gründung durch einen Prüfungsverband und Rechtsberater in eine prüfungsfähige Satzung überführt werden.*

## 1. Zweck und Rechtsform-Stufe
- **Zweck:** Planung, Bau und Betrieb eines gekoppelten Güter- und Stromkorridors mit Pilot-Nukleus **Baulos 0 (Sengenthal – Feucht/Nürnberg – Regensburg)**.
- **Zwei-Stufen-Weg:**
  1. **Stufe 1 – Projektentwicklungs-eG** (schlanke deutsche eG) für Planung, Machbarkeit, Stakeholder-Bündelung und Beantragung von Fördermitteln; keine Bau- oder Betriebsrisiken.
  2. **Stufe 2 – Europäische Genossenschaft (SCE)** bei Baureife/Erweiterung; Voraussetzungen: mindestens 30.000 € gezeichnetes Kapital und Gründungsmitglieder aus mindestens zwei EU-Staaten (z. B. Bayern + Tschechien/Österreich). Alternativ direkte SCE-Gründung mit ausländischem Gründungspartner.
- **Prüfungsverband:** Vor Registereintragung gutachterliche Stellungnahme des gesetzlichen Prüfungsverbands (in Bayern z. B. Genossenschaftsverband Bayern – GVB) auf Basis eines Gründungskonzepts inkl. 3- bis 5-Jahres-Liquiditäts- und Kostenplan für die Anlaufphase.

## 2. Haftung und Nachschusspflicht
- **Zwingender Ausschluss der Nachschusspflicht** in der Satzung (§ 6 Nr. 3 GenG / Art. 1 Abs. 2 SCE-VO); Haftung der Mitglieder beschränkt sich auf ihre Kapitalbeteiligung. Dies ist Voraussetzung für kommunale Beteiligungen nach Art. 87 ff. BayGO und für die Akzeptanz bei Landwirten.
- **Haftungstrennung:** Besitz- und Bürger-Genossenschaft (hält Stützenrechte/Anteile/Pachtansprüche, geringes Risiko) und nachgelagerte operative **Bau- und Betriebs-GmbH** (trägt Bau-, Statik-, Versicherungs- und Betriebsrisiko) sind strikt getrennt. Die Genossenschaft ist von der Haftung der Betriebs-GmbH freigestellt.

## 3. Ausführbare Anti-Finanzhai- und Verteilungsregeln (Code → Satzung)
Die in `data/cooperative_model.json`, `js/cooperative_model.mjs` und `tests/cooperative_model.test.mjs` getesteten Regeln werden wie folgt in Satzung/Geschäftsordnung übersetzt:
- **Tranchen-Staffel:** T0-Initiatoren (Planung & Baulos 0 vor Baubeginn) Faktor `1,50`, T1-Früheinsteiger (Bauphase) `1,25`, T2-Regelbetrieb/Refinanzierung `1,00`.
- **Transfer-Reset:** Bonus personengebunden; Mindesthaltedauer T0 10 Jahre, T1 7 Jahre; bei Weiterverkauf an Dritte Rückfall auf `1,00`.
- **SCE-Stimmrechtsdeckel:** ein Mitglied/eine Stimme bzw. gedeckelte Mehrstimmrechte nach Art. 59 SCE-VO (maximal 5 Stimmen); kein T2-Durchgriff auf Satzung, Maut oder Open Access.
- **Cashflow-Vorrang & Core-Cap:** Im Energie-Topf werden T0/T1 vorrangig bedient; T2 ist auf 10 % des direkten Energie-Topfs je Segment begrenzt; Überschüsse fließen pro rata an T0/T1 im selben Segment.
- **Zwei-Stufen-Pool:** 65 % Direktanteil, 35 % Netzausgleichspool (Leitplanken 60–70 % / 30–40 %); getrennte Güter- und Energie-Töpfe mit exakter 100-%-Konservierung.

## 4. Mitgliedschaft, Organe und Beteiligung
- **Mögliche Mitglieder:** Kommunen/Landkreise (Art. 87 ff. BayGO), Landwirte/Grundstückseigentümer, Bürger, Speditionen/Verlader, Energiepartner, Kammern/Initiativen.
- **Organe:** Generalversammlung, Vorstand, Aufsichtsrat; Beirat für Kommunen/Landwirte; Ombudsstelle für Transparenz und Open Access.
- **Eigene-Säule-Prinzip:** Kein Eigentumsverlust; Stützenstandorte werden über beschränkte persönliche Dienstbarkeit oder Erbbaurecht bereitgestellt; Landwirte haften nicht für Bau/Betrieb; vorrangige Ausschüttung aus dem Energie-Topf.
- **Rückbaubürgschaft:** Verpflichtende insolvenzfeste Bankbürgschaft oder zweckgebundener Rückbaufonds vor Baubeginn (Musterklausel für Gestattungsverträge).

## 5. Kapitalmarkt- und Beihilferahmen
- **VermAnlG:** Werbung für Anteile wird strikt auf die Genossenschafts-Ausnahme (§ 2 Abs. 1 Nr. 1a VermAnlG) ausgelegt: keine erfolgsabhängige Vertriebsvergütung, klare Vermögensanlagen-Informationsblätter, dokumentierte Vertriebswege.
- **EU-Beihilfe:** Staatliche Tranche-0-Beteiligung nur über geprüfte Rechtswege (MEOP-Test, AGVO/CEF oder DAWI); Vorab-Abstimmung mit StMWi/BMDV.
- **Bankability:** Klarer Cashflow-Wasserfall (Fremdkapital KfW/EIB → Betriebskosten → Rücklagen/Rückbau → Genossenschaftsausschüttungen) für Kreditinstitute und Fördergeber.

## 6. Nächste Schritte (Prüfaufträge)
1. Mustersatzung mit Ausschluss der Nachschusspflicht und Anti-Finanzhai-Klauseln durch GVB/Rechtsberater prüfen lassen.
2. 3- bis 5-Jahres-Anlaufplan (Personal, Gutachten, Planungsrecht) erstellen.
3. Rechtsaufsichtsbehörden (Landratsämter/Regierungen) frühzeitig zu Art. 87 BayGO einbinden.
4. Muster-Gestattungsvertrag inkl. Rückbaubürgschaft und Bank-Cashflow-Wasserfall ausarbeiten.

*Siehe ergänzend `REGULATORY_ROADMAP_Baulos0.md` und die unverbindliche Interessenbekundung `LOI_INTERESSENBEKUNDUNG_Baulos0.md`.*

## 7. Mission, drei Säulen, Satzungs-Präambel & Presse-Boilerplate

### Mission Statement
> **Wir sind eine europäische Open-Source-Genossenschaft.** Unser Ziel sind nachhaltige, zukunftsweisende Transportsysteme, die Gesellschaft und Straßen spürbar entlasten und die regionale Wirtschaft stärken. Statt auf geschlossene Gutachten und Finanzinvestoren setzen wir auf vollständig nachprüfbare Modelle, echte Bürger- und Unternehmensbeteiligung und einen konkreten Pilotstart in Bayern (Baulos 0).

### Die drei Säulen
* **Europäisch:** Infrastruktur von Anfang an grenzüberschreitend denken – von der bayerischen Keimzelle (Nürnberg–Sengenthal–Regensburg) bis ins europäische Verbundnetz.
* **Open Source:** Jede Zahl, jede Simulation und jede Schutzregel liegt offen im Code; Vertrauen entsteht durch Nachprüfbarkeit.
* **Genossenschaft:** Bürger, Landwirte, Kommunen und lokale Betriebe sind Miteigentümer – geschützt durch Stimmrechtsdeckel, Pionier-Vorrang und Anti-Finanzhai-Regeln.

### Satzungs-Präambel / Förderzweck (Entwurf für GVB-Gespräch)
> *Zweck der Genossenschaft ist die Förderung der wirtschaftlichen, sozialen und ökologischen Belange ihrer Mitglieder durch die offene Entwicklung, Errichtung und den diskriminierungsfreien Betrieb nachhaltiger, gekoppelter Güterverkehrs- und Energieinfrastrukturen in Europa. Die Genossenschaft handelt gemeinwohlorientiert, transparent nach Open-Source-Prinzipien und unter striktem Ausschluss einer Nachschusspflicht.*

### Presse-Boilerplate (3 Zeilen)
> *TSB Europa-Backbone ist eine europäische Open-Source-Genossenschaftsinitiative für nachhaltige, automatisierte Güter- und Stromkorridore entlang bestehender Autobahnen. Ziel ist die Entlastung von Gesellschaft und Straßenverkehr bei gleichzeitiger Stärkung der regionalen Wirtschaft – vollständig transparent, deterministisch nachrechenbar und geschützt vor Finanzmarkt-Übernahmen.*


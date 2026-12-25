# REGULATORY ROADMAP: TSB EUROPA-BACKBONE – BAULOS 0 (BAYERN)
**Juristische, genehmigungsrechtliche und organisatorische Einordnung für Bund, Freistaat, Kommunen, Netzbetreiber & Eigentümer**

*Stand: Konzeptphase / Release v1.2.0 | Hinweis: Dieses Dokument strukturiert die maßgeblichen Rechtsrahmen und Prüfaufträge als Arbeitsgrundlage für Fachbehörden und Gutachter; es ersetzt keine formelle Rechtsberatung.*

---

## SEITE 1: PLANUNGS-, ENERGIE- & BEIHILFERECHT (BUND, LAND & ÜNB)

### Zweck dieses Dokuments
Das Open-Source-Repository `tsb-europa-backbone` liefert den technischen und ökonomischen Nachweis für den gekoppelten Güter- und HGÜ-Korridor. Für eine reale Umsetzung von **Baulos 0** (Sengenthal – Feucht/Nürnberg – Regensburg) sind jedoch sieben rechtliche Kernfragen entscheidend. Diese Roadmap benennt die Hürden offen, skizziert die gewählte Lösungsarchitektur und weist klare Prüfaufträge zu.

### 1. Fachplanungsrecht & Autobahnbündelung (`AMbG` vs. `§ 9 FStrG`)
* **Die Hürde:** Das Transport System Bögl (TSB) fällt planungsrechtlich unter das **Allgemeine Magnetschwebebahngesetz (AMbG)** (Planfeststellung inkl. Umweltverträglichkeitsprüfung). Gleichzeitig berührt die Führung entlang von A3, A6 und Südwesttangente die **40-Meter-Anbauverbotszone** bzw. die **100-Meter-Anbaubeschränkungszone** nach **§ 9 Abs. 1 und 2 FStrG**.
* **Lösungsarchitektur:** Strikte Anwendung des planungsrechtlichen Bündelungsgebots in vorbelasteten Räumen bei gleichzeitiger Einbindung der **Autobahn GmbH des Bundes** als strategischer Bündelungspartner (`highway_partner`) – inklusive vertraglicher Regelung von Sicherheitsabständen, Brückenquerungen, Lärmschutz und Wartungszugängen.
* **Zulassungsstatus (Stand Nov. 2025):** Die grundsätzliche Betriebsgenehmigung für öffentliche Magnetschwebebahnstrecken nach **§ 5 AMbG** liegt vor (EBA, 19.11.2025, TSB Betrieb GmbH); sie ist **keine Blanko-Streckenfreigabe**. **Offener Prüfpfad:** streckenbezogene Planfeststellung (inkl. UVP, § 9 FStrG, Weichen/Knoten), Übertragung der **TSB-Cargo-Parameter** (Lasten, Dauerbetrieb, Weichen/Umschlag, Schnittstellen) auf lange Fern-/Doppel-Hub-Korridore mit EBA/TAB sowie frühzeitige FFH-/Umwelt-Vorprüfung für sensible Abschnitte (insb. Nürnberger Reichswald).

### 2. Energiewirtschaftsrecht & Entflechtung (`EnWG-Unbundling` / TenneT)
* **Die Hürde:** Eine Güter- und Bürger-Genossenschaft (SCE/eG) darf nach dem **Energiewirtschaftsgesetz (EnWG)** nicht ohne Weiteres selbst als Übertragungsnetzbetreiber (ÜNB) auftreten (strenge eigentumsrechtliche Entflechtung / *Unbundling* nach §§ 8 ff. EnWG).
* **Lösungsarchitektur (Passiv/Aktiv-Trennung):** Die Genossenschaft errichtet und hält ausschließlich die **passive Infrastruktur** (aufgeständerter Fahrweg, Leerrohre/Kabeltrasse, Begleit-PV). Der aktive Betrieb der HGÜ-Übertragungsleitung, die Systemführung und die Integration in den Netzentwicklungsplan (NEP) verbleiben vollständig beim zuständigen ÜNB (**TenneT TSO GmbH**) auf Basis langfristiger Mitverlegungs- und Pachtverträge.
* **Offener Prüfauftrag:** Definition konkreter Umspannwerks- und Einspeisepunkte im Raum Nürnberg/Schwandorf/Regensburg sowie Abstimmung der Anrechenbarkeit der Pachtzahlungen im Rahmen der **Anreizregulierungsverordnung (ARegV)** mit der Bundesnetzagentur (BNetzA).

### 3. EU-Beihilferecht bei staatlicher Anschubfinanzierung (`Art. 107 AEUV`)
* **Die Hürde:** Ein Einstieg von Bund oder Freistaat Bayern als Anker-Starter (Tranche 0) oder über Fördermittel stellt potenziell eine staatliche Beihilfe nach **Art. 107 Abs. 1 AEUV** dar.
* **Lösungsarchitektur (3 Rechtswege):**
  1. **MEOP-Test (*Market Economy Operator Principle*):** Staatliches Kapital steigt zu identischen Tranche-0-Konditionen wie privates Pionierkapital ein (keine Begünstigung).
  2. **AGVO / Infrastruktur-Freistellung:** Nutzung bestehender EU-Freistellungstatbestände für umweltfreundliche Intermodal- und Energieinfrastruktur sowie **CEF-Mittel** (*Connecting Europe Facility*).
  3. **DAWI (Dienstleistung von allgemeinem wirtschaftlichem Interesse):** Für den diskriminierungsfreien Open-Access-Betrieb und die Klima-Resilienz der Donau-Achse.
* **Offener Prüfauftrag:** Vorab-Abstimmung der gewählten Beihilfe-Schiene mit dem Bayerischen Staatsministerium für Wirtschaft (StMWi) und dem BMDV vor Zeichnung erster öffentlicher Anteile.

---

## SEITE 2: KOMMUNAL-, GENOSSENSCHAFTS-, KAPITALMARKT- & EIGENTÜMERRECHT

### 4. Kommunale Beteiligung in Bayern (`Art. 87 ff. BayGO`)
* **Die Hürde:** Bayerische Gemeinden und Landkreise (Raum Neumarkt, Feucht, Nürnberg, Regensburg) dürfen sich nach **Art. 87 der Bayerischen Gemeindeordnung (BayGO)** nur an Unternehmen beteiligen, wenn ein **öffentlicher Zweck** vorliegt, die Beteiligung in einem angemessenen Verhältnis zur kommunalen Leistungsfähigkeit steht und die **Haftung der Gemeinde begrenzt** ist.
* **Lösungsarchitektur:**
  * Der **öffentliche Zweck** ist durch LKW-Entlastung, Klimaschutz, Lärmminderung und regionale Versorgungssicherheit (Doppel-Hub Nürnberg–Regensburg) eindeutig begründet.
  * Die **Haftungsbegrenzung** wird durch den zwingenden satzungsmäßigen **Ausschluss der Nachschusspflicht** (§ 6 Nr. 3 GenG / Art. 1 Abs. 2 SCE-VO) sichergestellt.
* **Offener Prüfauftrag:** Einholung einer frühzeitigen Einschätzung der Rechtsaufsichtsbehörden (Landratsämter / Regierung der Oberpfalz bzw. Mittelfranken) auf Basis eines noch zu erstellenden Satzungsentwurfs.

### 5. Genossenschaftsgründung, Haftungstrennung & Prospektrecht (`SCE/eG` & `VermAnlG`)
* **Zwei-Stufen-Gründung:** Eine direkte **Europäische Genossenschaft (SCE)** verlangt mindestens `30.000 €` Kapital und Gründungsmitglieder aus mindestens zwei EU-Staaten (z. B. Bayern + Tschechien/Österreich). Alternativ startet Baulos 0 über eine schlanke **Projektentwicklungs-eG**, die nach positiver Gründungsprüfung durch den **Genossenschaftsverband Bayern (GVB)** errichtet und bei europäischem Ausbau in die SCE überführt wird.
* **Gesellschaftsrechtliche Haftungstrennung:** Strikte Trennung zwischen der **Besitz- und Bürger-Genossenschaft** (hält Stützenrechte, Anteile und Pachtansprüche; minimales Risiko) und einer nachgelagerten **operativen Bau- und Betriebs-GmbH** (trägt sämtliche Bau-, Statik-, Versicherungs- und Betriebsrisiken).
* **Kapitalmarktrecht (`VermAnlG`):** Um bei der Beteiligung von Bürgern und Landwirten keine kostenintensive BaFin-Prospektpflicht auszulösen, wird die Struktur strikt auf die **Genossenschafts-Ausnahme (§ 2 Abs. 1 Nr. 1a VermAnlG)** ausgelegt (keine erfolgsabhängige Vertriebsvergütung, klare Vermögensanlagen-Informationsblätter).

### 6. Grundeigentümer, Grundbuch & `Rückbaubürgschaft`
* **Die Hürde:** Landwirte und private Eigentümer fürchten dauerhafte Belastungen im Grundbuch sowie die Frage: *„Wer räumt die Betonstützen weg, falls die Gesellschaft in 20 Jahren insolvent ist?“*
* **Lösungsarchitektur:**
  * Nutzung der Stützenstandorte über **beschränkte persönliche Dienstbarkeit** oder **Erbbaurecht** (kein Eigentumsverlust, Weiterbewirtschaftung des Ackers).
  * **Vertragliche Haftungsfreistellung** der Eigentümer für Bau, Betrieb und Verkehrssicherung.
  * **Verpflichtende Rückbaubürgschaft:** Vor Baubeginn hinterlegt die Betriebsgesellschaft eine insolvenzfeste Bankbürgschaft oder speist einen zweckgebundenen Rückbaufonds (analog zur Windenergie-Praxis nach § 35 Abs. 5 BauGB), der den vollständigen Rückbau der Stützen und Fundamente absichert.

---

### 7. Gesamtübersicht: Status & nächste Schritte (Prüf-Matrix)

| Themenfeld | Maßgebliche Norm / Partner | Status heute | Nächster konkreter Schritt |
|---|---|---|---|
| **Trasse & Bündelung** | AMbG, § 9 FStrG, Autobahn GmbH, EBA | Konzeptionell strukturiert | Technische AG mit Autobahn GmbH & Hersteller (TSB-Cargo-Zulassung) |
| **HGÜ & Stromnetz** | EnWG (§§ 8 ff.), ARegV, TenneT, BNetzA | Passiv/Aktiv-Trennung definiert | Netzverknüpfungs-Anfrage (Raum Nürnberg/Regensburg) |
| **Staatliche Förderung** | Art. 107 AEUV (MEOP / AGVO / CEF) | 3 Rechtswege skizziert | Vorab-Abstimmung mit StMWi / BMDV |
| **Kommunale Mitgliedschaft** | Art. 87 ff. BayGO, Rechtsaufsicht | Nachschusspflicht-Ausschluss gesetzt | Mustersatzung an Rechtsaufsicht / GVB vorlegen |
| **Bürger- & Kapitalrecht** | GenG / SCE-VO, § 2 VermAnlG, GVB | Anti-Finanzhai-Regeln im Code geprüft | Übersetzung in prüfungsfähige Mustersatzung + 3-Jahres-Anlaufplan |
| **Grundstücke & Rückbau** | BGB (Dienstbarkeit), Rückbaubürgschaft | Prinzip definiert | Ausarbeitung Muster-Gestattungsvertrag inkl. Bürgschaftsklausel |

*Hinweis: Dieses Dokument ist eine Arbeits- und Gesprächsgrundlage für Fachbehörden, Verbände und Gutachter und keine Rechtsberatung. Verbindliche Auskünfte erteilen ausschließlich die zuständigen Behörden und qualifizierte Rechtsberater.*

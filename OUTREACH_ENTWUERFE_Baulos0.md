# Outreach-Entwürfe: Baulos 0 (`tsb-europa-backbone`)

> **STATUS: ÖFFENTLICHER ENTWURF – NICHT VERSENDET / Freigabe-Gate Punkt 9 noch geschlossen** (Stand Branch `fix/v1.3.1-audit-remediation`, Audit-Remediation v1.3.1; externes Re-Review ausstehend).  
> **Stand Modellzahlen:** v1.3.1 (P0-1 Kapazitätskopplung 5.760 LKW-Äq./Tag, P0-2 Brutto-OPEX/Energiebilanz/Ledger-Trennung, Stromkosten in OPEX/EBITDA/FNPV/DSCR/NKI, B-02 grossCapex/HVDC-Neutralität, B-04 Flottenkorrektur, B-05 DEM-Befund, B-06 Traffic-Kopplung, B-07 Highway-Ledger).  
> **Verwendung:** Erst nach positivem externem Re-Review und vollständiger Befüllung von `impressum.html` mit echten Anbieterdaten extern nutzen. Es wurde keine E-Mail versendet.

**Verlinkte Referenz-Artefakte (Single Source of Truth):**
* **Portal-Startseite:** [https://huepfer13.github.io/tsb-europa-backbone/](https://huepfer13.github.io/tsb-europa-backbone/)
* **Interaktive Karte & SCE-Dashboard (Baulos 0):** [https://huepfer13.github.io/tsb-europa-backbone/map.html?lang=de&focus=baulos0&sce_cap=5](https://huepfer13.github.io/tsb-europa-backbone/map.html?lang=de&focus=baulos0&sce_cap=5)
* **Wissenschaftliches Arbeitspapier:** [https://huepfer13.github.io/tsb-europa-backbone/paper.html?lang=de](https://huepfer13.github.io/tsb-europa-backbone/paper.html?lang=de)
* **Begleitdokumente im Repo:** `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md`, `REPRODUCIBILITY.md`

---

## Gemeinsamer Fakten- & Non-Claim-Block (für alle 4 Entwürfe)

- **Charakter:** Offenes, deterministisch reproduzierbares Konzept- und Forschungsmodell (Open Source / GitHub Pages) – **kein** baureifes Infrastrukturprojekt, **kein** öffentliches Beteiligungsangebot, **keine** Anlage-, Rechts- oder Steuerberatung.
- **Ehrliche Kernzahlen (P1-Referenz, gedeckelt auf 5.760 LKW-Äq./Tag, v1.3.1):**
  - Wunsch-Verlagerung `10.850 LKW/Tag` → **bedient `5.760 LKW/Tag`** (`5.090 LKW/Tag` Spill, `100 %` Auslastung).
  - Brutto-NKI (P1 Basis): **−8.782,7 Mio. €** (BCR `0,297`) mit externen Kosten / **−10.107,4 Mio. €** (BCR `0,191`) ohne externe Kosten; ehrlich inkl. Bauzeit ohne externe Kosten **−9.682,1 Mio. €** (BCR `0,189`); Basis-FNPV: **−7.627,31 Mio. €**; Min-DSCR: **−1,772**. All-on ehrlich: NKI **−9.170,3 Mio. €** (BCR `0,288`), FNPV **−7.143,92 Mio. €**, Min-DSCR **−1,574** (jeweils `breach`, Verteilung gesperrt).
  - Monte-Carlo (`honest_all_on`): P50 **−11.160,7 Mio. €** (ohne externe Kosten **−12.223,5 Mio. €**), BCR `0,200`, Ausschüttung in **100 %** der Läufe gesperrt (`DSCR < 1,0`); Basis-MC P50 −11.381,5 Mio. €.
  - Finanzierungslücke (PV-CAPEX): **100 %** öffentlicher Förderbedarf im ehrlichen Modellmodus (P1 Basis 100,0 %, P1 All-on 100,0 %, Baulos 0 100,0 %); NBS-Basis **5.600 Mio. €** inkl. Flotte/Re-CAPEX, MSF **3.720 km**.
- **Methodische Vorbehalte:** `45 m / 10 % / 150 km/h` (H2) ist eine **offene technische Forschungsfrage / unvalidierte Design-Annahme** und für Güter-TSB nicht physikalisch validiert; die EU-DEM-25m-Profile der Variante B zeigen Steigungen bis 27,25 / 12,69 / 15,04 % > 10 % und widerlegen die 10-%-Annahme (Variante B neu zu trassieren; keine Design-Trassierung, `gis_used = false`); Donau-Resilienz und NUTS-Pull (illustrative Heuristik) sind qualitativ; N-1 meint topologische Ring-Konnektivität (keine kapazitative N-1-Sicherheit); der TCO-Vergleich ist ein Infrastruktur-Lebenszykluskosten-Vergleich ohne Personenverkehrsnutzen. HGÜ-Kofinanzierung ist eine Transfergröße, kein Wohlfahrtsnutzen; PV-Erträge sind private Erlöse und nicht Teil des Wohlfahrtsbarwerts `W`.

**Was kostet der Container-Kilometer?** Der Rechnerwert von `26 ct/km` (`20–35 ct/km`) ist nur der **Infrastruktur-Slot** (Maut an die SCE), nicht der All-in-Preis. Der kalkulatorische All-in-Tarif besteht aus: (1) **Slot/Maut** (26,0 ct/km), (2) **Traktion & Leitbetrieb** (18,0 ct/km, ohne Fahrerlohn) und (3) **Terminal-Handling** (35 €/Container, umgelegt auf die Korridorlänge). Die **Take-or-Pay-Staffeln** (`spot` 0 %, `anchor_commit` ab 30 % → 5 % Slot-Rabatt, `multi_year_take_or_pay` ab 60 % → 10 %) laufen ausschließlich über `goods_pot_points` ohne parallelen Kostenabzug. Die **E-LKW-Mautbefreiung bis 2031** ist eine befristete Ramp-up-Sensitivität; ab 01.07.2031 wird das Post-Window-Regime als offene Sensitivität geführt (z. B. CO₂-Klasse 4 mit 26,9 ct/km) und nicht still gegen 0,0 ct/km gerechnet. Details: `data/cost_model.json#calculator.shipper_tariff`.

---

## 1. Entwurf: Politik & Kommunen

**Betreff:** Offenes Diskussionsmodell „TSB Europa-Backbone / Baulos 0“ – Einladung zur kritischen Einordnung (kein Förder- oder Planungsantrag)

Sehr geehrte Damen und Herren,

mit **TSB Europa-Backbone** liegt ein vollständig offengelegtes Open-Source-Konzeptmodell zur Entlastung hochbelasteter Güterkorridore und zur möglichen Kombination von Schienen-Güterverkehr (TSB) mit Energieinfrastruktur vor. Für ein etwaiges Pilotvorhaben (**Baulos 0**) haben wir bewusst keine geschönten Wirtschaftlichkeitsversprechen veröffentlicht, sondern sämtliche Annahmen, Code, Tests und negativen Kennzahlen offen dokumentiert.

Im aktuellen, kapazitätsgedeckten Modellstand (`5.760 LKW-Äq./Tag`) ist das System **nicht eigenwirtschaftlich bankfähig** (Brutto-NKI **−8.782,7 Mio. €**, BCR `0,297`, Funding Gap `100 %`; ohne externe Kosten **−10.107,4 Mio. €** / BCR `0,191`). Eine vertiefte Prüfung ist daher nur sinnvoll, wenn öffentliche Stellen die Methodik kritisch gegenprüfen – insbesondere die Flächen-, Genehmigungs- und Governance-Fragen.

**Explizite Abgrenzung (Governance):** Dieses Schreiben ist **keine** Aufforderung zu einer Vorab-Beteiligung (`T0`) oder politischen Festlegung. Etwaige kommunale Beteiligungsoptionen müssen strikt von hoheitlichen Planungs- und Abwägungsentscheidungen vor bestandskräftiger Planfeststellung getrennt bleiben.

Modell, Code und offene Review-Punkte finden Sie unter: `<PORTAL_URL>`

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 2. Entwurf: Wirtschaft, Logistik & Häfen

**Betreff:** Open-Source-Kapazitäts- und Tarifmodell „TSB Europa-Backbone“ – Bitte um Praxis-Feedback zu Annahmen & Schnittstellen

Sehr geehrte Damen und Herren,

für die Weiterentwicklung des offenen Konzeptmodells **TSB Europa-Backbone** suchen wir gezielt kritisches Praxis-Feedback aus Logistik, Spedition und Hafenwirtschaft. Das Modell untersucht einen automatisierten Container-Korridor, ist aber ausdrücklich **kein** marktreifes Angebot und **keine** unverbindliche Buchungs- oder Investitionsaufforderung.

In der aktuellen Rechnung ist die Doppelspur-Kapazität hart auf **5.760 LKW-Äq./Tag** gedeckelt. Bereits bei `10.850 LKW/Tag` angenommener Wunsch-Verlagerung entstehen **`5.090 LKW/Tag` Spill**; zudem sind Vor-/Nachlauf, zweifaches Terminal-Handling, Flotten-/Re-CAPEX, PV-/Batterie-CAPEX und die technische Machbarkeit von H2 (`45 m` Radius / `10 %` Steigung bei `150 km/h`) noch **nicht** belastbar validiert.

Für uns sind vor allem drei Rückmeldungen wertvoll:
1. Sind Durchsatz-, Takt- und Verfügbarkeitsannahmen realistisch?
2. Wie sind Vor-/Nachlauf- und Umschlagkosten im Vergleich zum reinen LKW-Lauf anzusetzen?
3. Welche Rolle spielt eine faire Gewichtung zwischen Infrastruktur-/Flächenpartnern (`energy_factor = 2,5`) und zahlenden Spediteuren (`0,5`)?

Repository und interaktives Portal: `<PORTAL_URL>`

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 3. Entwurf: Landwirte, Grundstückseigentümer & Verbände

**Betreff:** Transparentes Konzeptmodell „TSB Europa-Backbone“ – Offenlegung von Trassen-, Flächen- und Beteiligungsfragen

Sehr geehrte Damen und Herren,

Infrastrukturprojekte scheitern häufig an intransparenten Annahmen über Flächenbedarf und Nutzenverteilung. Das Open-Source-Projekt **TSB Europa-Backbone** legt deshalb vor jeder realen Planung offen, wie ein möglicher Multi-Utility-Korridor (Gütertrasse, Energie, Glasfaser) rechnerisch abgebildet wird – inklusive der offenen Schwachstellen.

Wichtig vorab: **Es existiert derzeit keine festgelegte Trasse, kein Flächenzugriff und kein Zeichnungsangebot.** Alle im Portal gezeigten Linien für ein mögliches **Baulos 0** sind grobe Polylinien-Skizzen ohne Design-Trassierung oder Katasterprüfung; die EU-DEM-25m-Profile der Varianten B widerlegen die 10-%-Steigungsannahme.

Auch bei einer späteren genossenschaftlichen Beteiligungslogik weisen wir offen darauf hin, dass:
- im aktuellen Modellstand keine Überschüsse für Ausschüttungen entstehen (`Min-DSCR −1,772`, Ausschüttung in `100 %` der MC-Läufe gesperrt), und
- ein etwaiger `T0`-Multiplikator (`1,5×` bei 10 Jahren Haltepflicht) **nicht** zur Vorfestlegung vor bestandskräftiger Planfeststellung genutzt werden darf; ein Genossenschaftsanteil ist Eigenkapital mit Totalverlustrisiko.

Über Ihre sachliche Einschätzung zu Flächenkonflikten, Bewirtschaftungsfähigkeit und fairen Beteiligungsregeln freuen wir uns. Die unverbindliche Interessenbekundung finden Sie im Muster `LOI_MUSTER_Baulos0.md` (kein Zeichnungsangebot).

Unterlagen und Kartenansicht: `<PORTAL_URL>`

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

---

## 4. Entwurf: Presse & Fachjournalismus

**Betreff:** Transparenz-Hinweis zum Open-Source-Konzept „TSB Europa-Backbone“ – Selbsttest- und Reproduktionsnachweis (externes Review ausstehend)

Sehr geehrte Redaktion,

das Projekt **TSB Europa-Backbone** veröffentlicht ein vollständig offenes, reproduzierbares Berechnungsmodell für einen möglichen europäischen Güter- und Energiekorridor (**Baulos 0**). Statt ein positives Ergebnis zu behaupten, dokumentiert das Projekt öffentlich die Audit-Remediation und die Schwachstellen des eigenen Modells.

Die aktuell wichtigsten Zahlen (v1.3.1, auf **5.760 LKW-Äq./Tag** gedeckelt):
- **NKI:** **−8.782,7 Mio. €** brutto (`BCR 0,297`) mit externen Kosten / **−10.107,4 Mio. €** (`BCR 0,191`) ohne externe Kosten; ehrlich inkl. Bauzeit ohne externe Kosten **−9.682,1 Mio. €** (`BCR 0,189`); All-on ehrlich **−9.170,3 Mio. €** (`BCR 0,288`).
- **Bankfähigkeit:** Nicht gegeben (`Basis-FNPV −7.627,31 Mio. €`, `Min-DSCR −1,772`, `100 %` der MC-Läufe mit gesperrter Ausschüttung; Funding Gap `100 %`; ohne externe Kosten **−10.107,4 Mio. €** / BCR `0,191`).
- **Methodenstatus:** Audit-Remediation v1.3.1 umgesetzt (Kapazitätsdeckel, Brutto-OPEX inkl. Stromkosten, grossCapex/HVDC-Neutralität, Flottenkorrektur, DEM-Befund, Traffic-Kopplung, Highway-Ledger, semantische CI-Gates); externes unabhängiges Re-Review steht aus.

Das Projekt versteht sich als **offenes Diskussions- und Forschungsartefakt**, nicht als fertige Machbarkeitsstudie oder Investitionsprojekt. Für Rückfragen zur Methodik, zu den offenen Review-Befunden oder zum Reproduzierbarkeits-Code stehen wir gerne zur Verfügung.

Portal & Repository: `<PORTAL_URL>` · Kontakt: `<KONTAKT / IMPRESSUM_LINK>`

Mit freundlichen Grüßen  
`<NAME / ORGANISATION>` · `<KONTAKT / IMPRESSUM_LINK>`

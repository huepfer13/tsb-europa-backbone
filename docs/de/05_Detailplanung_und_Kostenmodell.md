# TSB Europa-Backbone – Detailplanung und Kostenmodell

> **Zweck:** Transparente Detailplanung der drei Kernkorridore P1, P2 und P3 mit Variantenvergleich (A: Autobahn-Bündelung, B: hybride Mittelgebirgs-Abkürzung, C: konventionelle Referenz) sowie eine nachvollziehbare CAPEX-, OPEX-, TCO- und NKI-Hochrechnung auf Basis öffentlicher Referenzdaten (Stand 2026). Jede Zahl ist über `data/sources.json` einer Quelle oder ausdrücklich als **[Modellannahme]** gekennzeichnet.

## 1. Empirische und öffentliche Referenzbasis

| Referenz | Kennwert | Source-ID | Bedeutung für das Projekt |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h Regelbetrieb, 181 km/h Rekord (Chengdu 2024), 10 % Steigung, 45 m Mindestradius, 180 Container/h und Richtung im 20-s-Takt, 3,3 vs. 4,2 kWh/km, Instandhaltung 0,27 vs. 0,87 €/km | `src_01` | Technische Machbarkeit der Hybrid-Varianten B mit offenem Tunnelbedarf (H2 unvalidiert); OPEX-Vorteil |
| TSB Nürnberg (Stadt Nürnberg) | Bauernfeindstraße–Klinikum Süd: 71,1 Mio. € Veranstaltungsfall bzw. 63,8 Mio. € Regelbetrieb vs. 68,1 Mio. € Tram, LOI 2024, **Absage April 2026 wegen geringen Nutzens** | `src_02` | Belegt: TSB als urbanes Inselsystem scheitert – Kernthese „intermodales Fern-Güter-Backbone“ |
| TSB Spandau (Senatsverwaltung Berlin, Akteneinsicht Feb./Okt. 2026) | 592,1–888,1 Mio. € Kosteneinschätzung im dichten Bestand, keine neutrale Machbarkeitsstudie | `src_03` | Kritischer Gegenpol: Kostenrisiko im dichten Bestand, 46–68 Mio. €/km (592,1–888,1 Mio. € auf ~13 km; 19 Mio. €/km verworfen) |
| NBS Dresden–Prag (Bericht Bundesregierung 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 Mrd. € Basis, 8,0 Mrd. € Risiko-Maximalprognose; etwa 30 km Erzgebirgsbasistunnel; Baubeginn Dez. 2032, Tunnel-Inbetriebnahme Dez. 2044 | `src_04`, `src_04b` | Schienen-Referenz für P1 C: hoher CAPEX, ~12 Jahre Bauzeit |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; Stand März 2026) | BMDV-Neubewertung April 2025: NKV 1,06; Realisierung unter Haushaltsvorbehalt; kein durchgängiger Planungsauftrag; SFS Wendlingen–Ulm ~67 Mio. €/km (nicht durch src_05 belegt; IHK-URL ohne abrufbaren Artikelinhalt) | `src_05` | Strukturelle Schienenlücke Nürnberg–Dresden–Prag |
| Autobahn GmbH FRP 2025–2029 (S. 13) | Rund **60 %** des Gesamtbedarfs entfallen auf reine Erhaltung; der Erhaltungsbedarf wächst gegenüber FRP 2021–2025 um **+69 %** | `src_06` | Sanierungsstau und OPEX-Druck der Straße; +69 % ist der Zuwachs, nicht der Gesamtanteil |
| LKW-Maut Deutschland 2026 (BFStrMG Anlage 1, Toll Collect) | 34,8 ct/km (5 Achsen, Euro 6, CO₂-Klasse 1): 15,5 Infrastruktur, 15,8 CO₂, 2,3 Luft, 1,2 Lärm; 34.800 €/Jahr bei 100.000 km; E-LKW befreit bis 30.06.2031 | `src_07` | Zahlungsbereitschaft und Wettbewerbsmaßstab für den TSB-Trassenpreis |
| UBA-Klimakosten | 300 €2024/t CO₂-Äq. (MK 3.2, konservativ gerechnet); MK 4.0 (11.12.2026): 345 €2025/t bzw. 880 €/t bei 0 % PRTP als Sensitivität | `src_08` | NKI-Bewertung der CO₂-Einsparung; Sensitivität 150–400 €/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (Roadworks/Warnings, kein Key) | `src_09` | Live-Snapshot und Kapazitäts-Dämpfung |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 Mio.), BIP/KKS in % EU-27 | `src_10` | Wohlstands- und Pull-Modell |

**Cargo-Abgrenzung (H2):** 10 % Steigung, 45 m Radius, 3,3/4,2 kWh/km und 0,27/0,87 €/km sind Passagier-TSB-/Straßenbahn-Referenzwerte; für TSB-Cargo (150 km/h, 180 Container/h, dokumentiert bis ~50 km) ist die Übertragung auf 150-km-Korridore offener technischer Validierungsbedarf. – **Zulassungsstatus (Nov. 2025):** Grundsätzliche Betriebsgenehmigung nach § 5 AMbG (EBA, 19.11.2025) liegt vor; streckenbezogene Planfeststellung (UVP, § 9 FStrG) und Übertragung der Cargo-Parameter auf lange Fern-/Doppel-Hub-Korridore bleiben im Zulassungs- und Prüfpfad. **Cargo-Parameter & Governance:** Die Aufständerung reduziert im Überland-Güterbetrieb Konflikte mit dem Straßenverkehr, ersetzt aber weder die streckenbezogene Planfeststellung noch den Nachweis der Schwerlast-/Cargo-Parameter (Trag-/Fahrweg-Linien- und Punktlasten inkl. Nutzlast-Schwerpunkt und dynamischer Überhöhungen bei 150 km/h, Luftspalt- und Magnetkraft-Reserven für Schwerlast-Container, Weichen-/Knoten-/Bremsenergie-Lastfälle, Windlast, Störfallfolgen) im Dauerbetrieb; eine Typ-/Cargo-Erweiterung liegt im Eigeninteresse des Herstellers, darf aber vergabe- und beihilferechtlich nicht mit der Genossenschafts-Governance vermischt werden.

## 2. Variantenvergleich P1, P2 und P3

Alle Varianten sind in `data/route_variants.json` mit Koordinaten, CAPEX-Bandbreite, Bauzeit, Planungsstatus und Quellen-IDs hinterlegt und auf der Karte als Layer „Trassenvarianten A/B/C“ zuschaltbar.

### P1: Dresden – Prag

| Variante | Länge | max. Steigung | Radius | Tunnel | CAPEX Basis (Bandbreite) | Bauzeit | Planungsrechtliche Bewertung |
|---|---|---|---|---|---|---|---|
| **A · Autobahn-Bündelung A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3.675 Mio. € (3.240–4.110) | 3,5 J. | Bündelung, geringstes Eingriffsrisiko, DE/CZ-Abstimmung |
| **B · Erzgebirgs-Direktquerung** | 162,955 km | 27,247 % | 45 m (Ziel) | offen | 4883.1 Mio. € (4308.1–5458.1) | 4,5 J. | EU-DEM-Steigung > 10 % (10-%-Annahme widerlegt); neu zu trassieren |
| **C · NBS Erzgebirgsbasistunnel** | 131 km | 2,5 % | 3.000 m | etwa 30 km | 6.800 Mio. € (5.600–8.000) | 12 J. | Schienenreferenz, Baustart ab 2032, Planungsstand offen |

Die TSB-Varianten A kosten inklusive Großknoten (150 Mio. €/Knoten, `src_11`, `[Modellannahme]`) und 22,5 Mio. €/km (`src_12`, Bandbreite 20–25 Mio. €/km) 3.675–6.795 Mio. €. Die EU-DEM-25m-Profile widerlegen die 10-%-Steigungsannahme der Varianten B; deren CAPEX ist auf DEM-Länge gerechnet (P1-B 4.883,1; P2-B 8.000,0; P3-B 4.956,9 Mio. €) und die Trassen sind neu zu entwerfen. Mit 25 % Risiko-Puffer (`src_13`) liegt P1 A bei 4.593,75 Mio. €.

### P2: Nürnberg (Feucht/GVZ) – Pilsen – Prag

| Variante | Länge | max. Steigung | CAPEX Basis (Bandbreite) | Bauzeit | Bewertung |
|---|---|---|---|---|---|
| **A · A6/D5-Bündelung** | 282 km | 4,5 % | 6.795 Mio. € (6.000–7.590) | 5,0 J. | Drei Knoten inkl. Pilsen, robuste Bündelung |
| **B · Oberpfalz-Böhmerwald-Abkürzung** | 268,446 km | 12,691 % | 8000.0 Mio. € (7068.9–8931.0) | 4,5 J. | EU-DEM-Steigung > 10 % (10-%-Annahme widerlegt); neu zu trassieren |
| **C · NBS/ABS Nürnberg–Prag (Schiene)** | 295 km | 2,0 % | 11.000 Mio. € (9.500–12.500) | 12 J. | Teuer und langsam; Planungsstand ungesichert (`src_05`, `src_04`) |

### P3: Nürnberg – Heilbronn – Stuttgart (Kornwestheim)

| Variante | Länge | max. Steigung | CAPEX Basis (Bandbreite) | Bauzeit | Bewertung |
|---|---|---|---|---|---|
| **A · A6/A81-Bündelung** | 205 km | 4,5 % | 4.913 Mio. € (4.340–5.485) | 4,0 J. | Einfachste Planung, Synergie mit Autobahn |
| **B · Frankenhöhe-Direkttrasse** | 165,577 km | 15,037 % | 4956.9 Mio. € (4382.0–5531.8) | 4,5 J. | EU-DEM-Steigung > 10 % (10-%-Annahme widerlegt); neu zu trassieren |
| **C · 6-streifiger Autobahnausbau + Schienen-Ausbau** | 205 km | 4,5 % | 3.000 Mio. € (2.400–3.600) | 9 J. | Günstiger im CAPEX, aber Dauerbaustellen, Rebound und hohe Erhaltungskosten |

**Planerische Einordnung:** Variante A ist wegen der Bündelung planungsrechtlich am schnellsten und konfliktärmsten, kostet aber Umwege. Variante B ist keine belegte tunnelarme Route: Die EU-DEM-25m-Profile widerlegen die 10-%-Steigungsannahme (max. 27,25 / 12,69 / 15,04 %); Neotrassierung und Tunnelbedarf sind offen. Variante C ist die konventionelle Referenz (Benchmark, keine TSB-Alternative).

## 3. CAPEX-Hochrechnung

**Formel:** `CAPEX = Länge × Baukosten/km × Terrainfaktor + Knoten × Knotenkosten`.

- Baukosten TSB: 22,5 Mio. €/km Basis, Bandbreite 20–25 Mio. €/km (`src_12`, `[Modellannahme]`; Hersteller-/Studienansatz, kritischer Gegenpol 46–68 Mio. €/km (592,1–888,1 Mio. € auf ~13 km; 19 Mio. €/km verworfen) im dichten Bestand laut `src_03`).
- Terrainfaktor: 1,0 bei Autobahnbündelung, 1,25 im Mittelgebirge (`src_12`, `[Modellannahme]`).
- Knoten: 150 Mio. € je vollautomatisiertem Groß-Terminal/Weichenknoten, Bandbreite 120–180 Mio. € (`src_11`, `[Modellannahme]`).
- Risiko-Puffer: 25 % auf den Basis-CAPEX (`src_13`, `[Modellannahme]`).
- Lebensdauer Fahrweg: 60–80 Jahre, Kapitaldienst rund 24 % geringer als bei konventionellen Systemen (`src_01`, `src_12`).

| Korridor | Länge | Knoten | CAPEX Basis | Bandbreite | inkl. 25 % Risiko-Puffer | OPEX p. a. (2,2 % Instandhaltung + Energie) | TCO 60 Jahre |
|---|---|---|---|---|---|---|---|
| P1 Dresden–Prag (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 241,5 Mio. € | 20.094,9 Mio. € |
| P2 Nürnberg–Pilsen–Prag (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Nürnberg–Stuttgart (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Böhmische Raute Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| EU-Vollausbau (Obergrenze) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

*Hinweis:* Der EU-Vollausbau summiert alle Pilottrassen, Rautenumfänge und Querstreben (Netz-Kennzahl 21.810 km) und ist deshalb eine **Obergrenze**, keine bereinigte Unique-Trassenlänge. Die Böhmische Raute enthält Überschneidungen mit P1/P2/P3. Alle Werte in `data/cost_model.json` (`source_ids` je Position).

## 4. OPEX, TCO (60 Jahre) und Sensitivität

- **TSB-OPEX:** 2,2 % des Brutto-CAPEX p. a. für Instandhaltung/Betrieb/Overhead (`src_14`, `[Modellannahme]`) **zuzüglich Betriebsstrom**. Die Jahresbilanz umfasst 1.147,6 GWh/a (Traktion 3,3 kWh/km + 15 % Hilfsbetriebe) zu 0,14 €/kWh = **160,7 Mio. €/a** (Sensitivität 0,06 €/kWh: 68,9 Mio. €/a). Gesamt-OPEX P1 Basis: **241,5 Mio. €/a**. PV-Erlöse sind private Erlöse und werden im NKI nicht als gesellschaftlicher Nutzen verbucht.
- **TCO 60 Jahre (diskontiert 1,8 %, inkl. einer Initialflotte 300 Mio. € und Re-CAPEX Jahre 20/40/30):** TSB Basis **13.758,3 Mio. €** vs. Schiene (NBS-Basis 5.600 Mio. €) **14.799,8 Mio. €** → diskontierter Unterschied **+1.041,4 Mio. €** (≈ +1,0 Mrd. €; undiskontiert 20.094,9 vs. 20.720,0 Mio. € = +625,1 Mio. €). Symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a.): **+2.537,0 Mio. €** undiskontiert (+2.204,7 Mio. € diskontiert). Der Personenverkehrsnutzen der Schiene ist nicht enthalten.
- **Kapitaldienst:** Die lange Lebensdauer (60–80 Jahre) senkt den jährlichen Kapitaldienst; urbane Kostenrisiken (`src_03`) und der Nürnberger Fehlschlag (`src_02`) begrenzen die Tragfähigkeit auf geeignete Fernkorridore.

**Sensitivität (P1-Referenz, Rechner im Paper):**

| Stellgröße | Bandbreite | Effekt (Beispiele) |
|---|---|---|
| Baukosten TSB | 18–35 Mio. €/km | nicht amortisierbar bei 26 ct/km Slot (OPEX > Erlöse) |
| Verlagerungsquote | 20–85 % | NKI-Barwert −7.787,0 Mio. € (20 %) bis −8.782,7 Mio. € (85 %, Kapazitätsdeckel) |
| CO₂-Preis | 150–400 €/t | NKI-Barwert −9.974,9 Mio. € (150 €/t) bis −7.987,8 Mio. € (400 €/t) |
| Maut-/Trassenpreis | 15–50 ct/km | nicht amortisierbar (OPEX > Erlöse im Bereich 15–50 ct/km) |

## 5. Volkswirtschaftliche Bewertung (NKI)

Der Rechner im Paper bewertet den P1-Referenzkorridor über 60 Jahre mit einem Diskontsatz von 1,8 % (`src_17`, `[Modellannahme]`):

- **Fahrten/Jahr:** Kapazitätsdeckel 5.760 LKW/Tag × 350 Tage = 2.016.000 Fahrten (Wunschmenge 10.850, Spill 5.090 LKW/Tag).
- **CO₂-Einsparung:** 0,72 kg CO₂ je LKW-km × 150 km × 2.016.000 = **217.728 t CO₂/Jahr**; bei 300 €/t (`src_08`) = 65,3 Mio. €/Jahr.
- **Externe Kosten (ohne CO₂):** 0,12 €/LKW-km (`src_17`, `[Modellannahme]`) → 36,3 Mio. €/Jahr.
- **Jährlicher NKI-Nutzen:** 101,6 Mio. €; Barwert über 60 Jahre (Faktor 36,51): 3.709,4 Mio. €.
- **Barwert der Kosten:** Brutto-CAPEX 3.675 + OPEX 241,5 × 36,51 = 12.492,0 Mio. €.
- **NKI-Barwert (getrennt vom BCR):** **−8.782,7 Mio. €** im Basis-Szenario; dimensionsloser **BCR 0,297**. Ohne externe Kosten: −10.107,4 Mio. € / BCR 0,191. Mit 25 % Risiko-Puffer (4.593,75 Mio. €): −10.439,3 Mio. € / BCR 0,262. **Ehrlicher Modus:** Rebound 10 % und Stufe-9-Abzug (13,36 %) bleiben kapazitätsbedingt bei −8.782,7 Mio. €; Bauzeit 3,5 J. → −8.426,4 Mio. € (BCR 0,294; ohne externe Kosten −9.682,1 Mio. € / 0,189); Ramp-up → −8.296,9 Mio. €.
- **FRP-Einordnung:** Rund 60 % des Gesamtbedarfs 2025–2029 entfallen auf Erhaltung; der Erhaltungsbedarf wächst um +69 % (`src_06`).

**Monte-Carlo-Einordnung (M1, N = 10.000, Seed 20261225):** Basis p10/p50/p90 **−16.541,4 / −11.381,5 / −8.190,7 Mio. €**, BCR-Median 0,208, P(NKI > 0) = **0,0 %**, Verteilung in 100 % gesperrt; CAPEX-Median 36,17 Mio. €/km. `honest_all_on` P50 **−11.160,7 Mio. €** (BCR 0,200; ohne externe Kosten −12.223,5 Mio. € / 0,123), P(NKI > 0) = 0,0 %, Verteilung in 100 % gesperrt. Die Tragfähigkeit hängt an Förderung/De-Risking, Sektorkopplung, Bündelung und stufenweisem Pilotstart (Baulos 0).

### 5.2 NKI/BCR-Trennung, ehrlicher Modus und Risikopuffer (Welle B)

| Kennzahl (P1, Basis) | Brutto-Referenz | Rebound 10 % | Stufe-9-Abzüge 13,36 % | Bauzeit 3,5 J. | Kombiniert (Abzug + Bauzeit) |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | −8.782,7 | −8.782,7 | −8.782,7 | −8.426,4 | −8.426,4 |
| BCR (Nutzen/Kosten) | 0,297 | 0,297 | 0,297 | 0,294 | 0,294 |

Der ehrliche Modus ist deterministisch in `js/economics.js` implementiert und durch `tests/simulation.test.mjs` abgesichert. Die TCO-Rechnung verwendet diskontierte Barwerte (1,8 %): TSB **13.758,3 Mio. €** vs. Schiene **14.799,8 Mio. €** = **+1.041,4 Mio. €** (undiskontiert +625,1 Mio. €); symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a.) = **+2.537,0 Mio. €** undiskontiert (+2.204,7 Mio. € diskontiert). Der Risiko-Puffer beträgt einheitlich **4.593,75 Mio. €**.

## 5.1 Betriebswirtschaftliche Finanzierbarkeit (W1) & SCE-Cashflow-Bridge (W2)

**Strikte Trennung Volkswirtschaft / Betriebswirtschaft:** Die Volkswirtschaft bewertet ENPV/NKI und BCR bei 1,8 % bzw. 3,0 % mit Schattenpreisen (CO₂ + externe Kosten); die Betriebswirtschaft rechnet den realen Cashflow-Wasserfall bei **4,0 % real** (EC CBA Guide) mit Steuern, Re-CAPEX, Schuldendienst, DSCR und Funding Gap. Kapitalbasis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 Einheiten × 0,60 Mio. € = 300,0 Mio. €). OPEX im Finanzwasserfall = 2,2 % des Brutto-CAPEX **plus Stromkosten 160,665 Mio. €/a**. `debtAmount = totalCapex × debt_share_pct/100` (Default 40 %, Annuität 30 J. zu 4,0 %), `grantAmount = totalCapex × grant_share_pct/100` (Default 10 %) und `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. Die 4 Baujahre folgen `construction_curve = [0,20, 0,35, 0,30, 0,15]` (t = 0..3); OPEX, Erlöse, Steuern, Rücklagen und Schuldendienst starten erst in Betriebsjahr 1 (t = 4). Re-CAPEX: Flotte + Leit-/Leistungselektronik (10 % `grossInfraCapex`) in Betriebsjahr 20 und 40, Stator-Komponenten (8 %) in Jahr 30; Steuer 30 % mit Verlustvortrag; Rückbau-Rücklage 0,15 % `grossInfraCapex` p. a. **DSCR-Zonen:** < 1,00 `breach` (Cash-Trap `distribution_locked = true`, FCFE = 0); 1,00–1,19 `watch_below_covenant`; ≥ 1,20 `bankable`. `fundingGapPct` ist durchgängig 0–100.

| Kennzahl P1 (ehrlich, sofern nicht anders markiert) | Basis (ohne MU) | All-on (PV + HGÜ-Kofinanzierung + Fiber) |
|---|---:|---:|
| `totalCapex` (Mio. €) / davon Flotte | 3.975,0 / 300,0 | 3.890,0 / 300,0 |
| `debtAmount` (40 % `totalCapex`, Mio. €) | 1.590,0 | 1.556,0 |
| `grantAmount` (10 % `totalCapex`, Mio. €) | 397,5 | 389,0 |
| `equityAndAnchorAmount` (Rest, Mio. €) | 1.987,5 | 1.945,0 |
| Annuität 30 J. / 4 % (Mio. €/a) | 91,95 | 89,98 |
| OPEX Betriebsjahr 1 (Mio. €) | 241,515 | 246,245 |
| EBITDA Betriebsjahr 1 (Mio. €) | −162,891 | −141,671 |
| Min-DSCR (Status) | −1,772 (`breach`, gesperrt) | −1,574 (`breach`, gesperrt) |
| FNPV(C) @ 4 % (Mio. €) | −7.627,311 | −7.143,918 |
| FIRR (%) | null (durchgehend negativ) | null (durchgehend negativ) |
| Funding Gap (Mio. € / %) | 7.627,311 / 100,0 % | 7.143,918 / 100,0 % |
| FCFE Betriebsjahr 1 (Mio. €) | 0 | 0 |

*Hinweis:* Basis und All-on haben identische Brutto-/Ehrlich-Werte für DSCR/FNPV, weil der Kapazitätsdeckel oberhalb der Nachfrage liegt und die Finanzrechnung stets die Bauzeit-S-Kurve nutzt. Alle Werte `[Modellannahme]`, reproduziert in `tests/simulation.test.mjs`.

### 5.1.1 SCE-Cashflow-Bridge (W2) und Verteilungsregeln

Die SCE-Schicht verteilt ausschließlich **reale Cashflows** aus `cashflowLedger` (`js/economics.js#buildCashflowLedger`). Der Welle-2-`cost_ledger` bleibt Wohlfahrts-/CAPEX-Referenz; `transport_benefit` (CO₂-/externe Schattenpreise) ist für jede Ausschüttung gesperrt. Fehlt `cashflowLedger`, bricht die Funktion deterministisch ab.

| Cashflow-Zeile (`cashflowLedger`) | Disposition | Verwendung |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Güter-Topf (realer Netto-Cashflow, OPEX inkl. Strom) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energie-Topf |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Vorrangabzug vor jeder Ausschüttung |
| `transport_benefit` | `excluded_welfare_shadow` | Schattenpreis – für Ausschüttung gesperrt |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Wohlfahrts-/Systemkosten, nicht verteilt |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Kostensynergie, nicht verteilt |
| `tsb_capex` | `financing_reference_only` | Nur Finanzierungs-/Sicherheitenreferenz |

**Wasserfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − Steuer) / senior_debt_service`. Bei `DSCR < 1,0` oder `G_cash + E_cash <= SD` gilt `distribution_locked = true` und alle Ausschüttungen sind 0. Zwei-Stufen-Pool (65 % direkt / 35 % Netzpool), Tranchen (`T0 1,50 / T1 1,25 / T2 1,00`), Transfer-Reset, SCE-Stimmrechtsdeckel und Core-Cap bleiben unverändert.

**Deterministischer Nachweis (Fixture P1-Betriebsjahr, bankable):** `G_cash = 126,000`, `E_cash = 29,950`, `SD = 90,000`, DSCR `1,949` (`bankable`), `G_dist = 36,000`, `E_dist = 29,950`, `fcfe_distributable = 65,950 Mio. €`; Netzpool `23,0825`; P1 gesamt `44,140104` / ALPS `21,809896`. Gegenprobe ehrlicher All-on-Cashflow: DSCR −1,832 < 1,0 → `distribution_locked = true`, alle Ausschüttungen 0; Brutto-All-on bei 106 ct/km (Watch-Zone 1,114): `fcfe = 4,430246 Mio. €` vollständig aus dem Energie-Topf. Mutation von `transport_benefit` verändert keine Ausschüttung.

## 5.2 Eigener Baulos-0-Business-Case (W4, strikt getrennt von P1)

`data/cost_model.json#baulos0_business_case` ist ein eigenständiger Business Case für den Nukleus Bayern (**112,5 km** = 38,0 km 0a Nordwest + 6,5 km Feucht-Loop + 68,0 km 0b Regensburg) und fließt nicht in P1-Kennzahlen oder `computed_results` ein. Eigene Verkehrsbasis als Abschnittsflüsse: 3.200 LKW/Tag × 38 km + 1.300 × 6,5 km + 4.000 × 68 km = 402.050 LKW-km/Tag (die 8.500 LKW/Tag sind die Summe der Abschnittsflüsse, keine OD-Annahme über die volle Länge); umgerechnet 3.573,7778 volle Korridoräquivalente/Tag, 350 Tage, 60 % Verlagerung; Pilot-Baulogistik-Bandbreite `[-2,0; -0,5]` Mio. €/km (Mittel −1,25 → 21,25 Mio. €/km), 3 Knoten à 150 Mio. €, Flotte 120 × 0,60 = 72,0 Mio. €; Multi-Utility: HGÜ-Kofinanzierung 2,0 Mio. €/km und Pacht 0,10 Mio. €/km/a, PV 1 MWp/km, Dark Fiber 40.000 €/km/a. Deterministische Werte (`computed`): Brutto-ENPV **−6.014,8 Mio. €** (BCR 0,147), ehrlich (13,36 % + Bauzeit) **−5.915,4 Mio. €** (BCR 0,126); `totalCapex` ehrlich 2.848,875 Mio. € (davon Flotte 72,0), `debtAmount` 1.139,55 Mio. €, Annuität 65,90 Mio. €/a, OPEX 110,90 Mio. €/a, EBITDA J1 −61,168 Mio. €, Min-DSCR **−0,928** (`breach`, gesperrt), FNPV(C) @ 4 % **−4.305,133 Mio. €**, FIRR null, Funding Gap 4.305,133 Mio. € / **100,0 %**; Spanne der Baulogistik (20,5–22,0 Mio. €/km): ENPV ehrlich −5.768,8 bis −6.061,9 Mio. €. Der 25-%-Risikopuffer ist nicht in der Basis enthalten, sondern als `risk_buffer_sensitivity` ausgewiesen (ehrlich NKI −7.148,7 Mio. €, BCR 0,106, FNPV(C) −5.371,012 Mio. €); PV-Erlöse bleiben private Erlöse außerhalb des NKI; ein Finanzierungsüberschuss bei Zuschuss + Schuld > 100 % CAPEX wird als `financingSurplusMio` gebucht. **Baulos 0 ist ohne Förderung/De-Risking nicht bankfähig** – genau dafür ist die Refinanzierungs-Kaskade (`docs/03` Abschnitt 4) ausgelegt.

### 5.2a W5-Bankability-Szenarien (DSCR-Pfad & T2-Reife)

W5 ergänzt eine Sensitivitätsebene auf W1–W4. Die W1-Referenzformel bleibt unverändert (`debtAmount = 40 % × totalCapex`). Im separaten Modus `financing_mode = "debt_reducing_grant"` reduziert der Zuschuss zuerst die Debt-Basis (`debtBase = max(0, totalCapex − grantAmount)`), ändert aber FNPV/Funding Gap nicht. **T2-Refinanzierungsreife** gilt nur bei `minDscr >= 1,20` und `distribution_locked === false`; Pensionsfonds-Zielband ist `minDscr >= 1,25`. Wegen negativem EBITDA nach Stromkosten erreicht kein Zuschuss/Zuschlag im getesteten Band DSCR ≥ 1,20; Break-even-Zuschuss liegt am Rand 100 % (dann schuldenfrei), HGÜ-Pacht-Break-even bei 249,6515 Mio. €/a (P1 All-on) bzw. 162,9256 Mio. €/a (Baulos 0), Take-or-Pay bleibt > 300 % (nicht erreichbar).

| W5-Szenario (P1 All-on ehrlich) | Min-DSCR | Status | T2-reif | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Referenz (Zuschuss 10 %, HGÜ-Pacht 0, ToP 0 %) | −1,574 | `breach`, gesperrt | nein | −7.143,9 | 100,0 % |
| `grant_share` 10–85 % (`contract_base`) | −1,574 (unverändert) | `breach`, gesperrt | nein | −7.143,9 | 100,0 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | −2,249 / −3,149 / −5,248 | `breach`, gesperrt | nein | −7.143,9 | 100,0 % |
| HGÜ-Pacht 30 / 60 Mio. €/a | −1,241 / −0,908 | `breach`, gesperrt | nein | −6.540,6 / −5.620,9 | 100,0 % |
| Take-or-Pay-Uplift 15 % / 20 % | −1,443 / −1,400 | `breach`, gesperrt | nein | −6.906,7 / −6.827,7 | 100,0 % |
| Kombiniert: Pacht 30 + ToP 15 % | −1,110 | `breach`, gesperrt | nein | −6.303,4 | 100,0 % |
| Kombiniert: Zuschuss 50 % + Pacht 30 + ToP 15 % | −2,220 | `breach`, gesperrt | nein | −6.303,4 | 100,0 % |

**Break-even-Schwellen für `Min-DSCR >= 1,20`:** P1 All-on: Zuschuss 100 % (Rand, schuldenfrei), HGÜ-Pacht 249,6515 Mio. €/a, Take-or-Pay nicht erreichbar (null). P1 Basis: Zuschuss 100 %, HGÜ-Pacht 286,3253 Mio. €/a, Take-or-Pay null. Baulos 0: Referenz-Min-DSCR −0,928; `debt_reducing_grant` 70 % = −3,094 (nicht reif), 85 % = −6,188; Break-even-Zuschuss 100 %, HGÜ-Pacht 162,9256 Mio. €/a, Take-or-Pay null. **MC (N = 10.000):** `P(DSCR >= 1,2) = 0,0 %` in allen W5-Szenarien, Verteilung in 100 % gesperrt; FNPV-P50: `w5_grant_reduces_debt` −9.791,1 Mio. €, `w5_hvdc_lease_path` −8.986,6 Mio. €, `w5_take_or_pay_floor` −9.469,7 Mio. €. **Konsequenz:** Baulos 0 bleibt ein Förder-/Pilotkorridor; T2-Refinanzierung ist ohne Förderung/De-Risking in keiner Modellwelt erreicht.

### 5.2b Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` trennt **Infrastruktur-Slot/Maut** (26 ct/km, Band 20–35 ct/km), **Traktion & Leitbetrieb** (18 ct/km, Band 14–28 ct/km) und **Terminal-Handling** (35 €/Container, Band 25–55 €). `routePriceCtPerKm = 26` ist nur der Slot. Take-or-Pay-Staffeln: `spot` 0 %, `anchor_commit` ab 30 % 5 % Slot-Rabatt, `multi_year_take_or_pay` ab 60 % 10 %; Rückvergütungen laufen ausschließlich über Güter-Punkte.

| Kennzahl | P1 (150 km) | Baulos 0 (112,5 km) |
|---|---:|---:|
| Slot / Traktion / Handling-Anteil (ct/km) | 26,0 / 18,0 / 23,3 | 26,0 / 18,0 / 31,1 |
| All-in Spot (ct/Container-km) | 67,33 | 75,11 |
| All-in Anchor 30 % (−5 % Slot) | 66,03 | 73,81 |
| All-in Take-or-Pay 60 % (−10 % Slot) | 64,73 | 72,51 |
| Gesamtkosten Spot je Container (€) | 101,00 | 84,50 |
| Break-even-Distanz vs. Diesel-Lkw (Spot) | 36,5–38,5 km | 36,5–38,5 km |
| Break-even-Distanz vs. mautfreier E-Lkw bis 2031 | 57,2–62,3 km | 57,2–62,3 km |

**E-Lkw-Gegenprobe:** Der TSB-Slot (26 ct/km) liegt 8,8 ct/km unter Diesel-Maut Klasse 1 (34,8), 0,9 ct/km unter Klasse 4 (26,9), aber 26 ct/km über mautfreiem E-Lkw (0 ct/km bis 30.06.2031). Ab 01.07.2031 ist der Post-Window-Satz offen (`null`, `postWindowTollPending = true`), Sensitivitäten 26,9 bzw. 34,8 ct/km.

## 5.1a Genossenschaftliche Verteilungs- und Finanzierungsschicht (Kurzreferenz)

Die frühere Welle-2-Netting-Tabelle ist durch die Cashflow-Bridge in Abschnitt 5.1.1 ersetzt. Die Finanzierungsschicht bleibt indikativ: SCE-Geschäftsanteile/Sacheinlagen 35 %, Vorzugsanteile/grüne Infrastruktur-Anleihen ohne Stimmrechtsvorteil 40 %, nachrangige/gedeckelte öffentliche Ankeranteile 15 %, CEF-/TEN-T-Zuschüsse 10 %. Rechtliche Prüfpunkte in `docs/03` Abschnitt 3.1 und `data/cooperative_model.json`; keine Rechtsberatung.

## 6. Grenzen und offene Punkte

- Alle CAPEX-Werte sind Planungsannahmen; Ausschreibungsergebnisse und Baugrund-/Naturschutzprüfungen können erheblich abweichen.
- Der NKI-Rechner ist eine transparente Screening-Rechnung, keine vollständige BVWP-Bewertung.
- Rebound, Bauzeit und Abzüge werden im ehrlichen Modus separat und kombiniert ausgewiesen; die Simulation zeigt Trichter, Backpressure und physikalische Kantenkapazität (5.760 LKW-Äq./Tag) separat.
- Die EU-DEM-25m-Profile widerlegen die 10-%-Steigungsannahme der Varianten B (max. 27,25 / 12,69 / 15,04 %); H2 (45 m / 10 % / 150 km/h) bleibt `open_research_question`/`unvalidated`.
- Der EU-Vollausbau ist eine Obergrenze, kein finanzierbares Einzelprogramm.
- Urbane Kostenkritik (`src_03`) und Nürnberger Projektstopp (`src_02`) stärken die Fokussierung auf intermodale Fernkorridore.

> **M7-Framing: `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.**

### P0-2 Energiebilanz, Brutto-OPEX & Ledger-Trennung

`calculator.financial.opex_base = "gross_capex"`: OPEX wird auf Brutto-CAPEX berechnet (HGÜ-Kofinanzierung ist Finanzierungstransfer, `is_welfare_resource_saving: false`) und enthält seit v1.3.1 die Betriebsstromkosten (160,665 Mio. €/a bei 0,14 €/kWh; Sensitivität 0,06–0,14 €/kWh = 68,9–160,7 Mio. €/a). `calculator.multi_utility_capex` weist PV-Module (75 Mio. €), Batteriespeicher (120 Mio. €), Netzanschluss (15 Mio. €) und Leerrohre (5 Mio. €) aus; `calculator.energy_balance_params` bilanziert Traktionsenergie (3,3 kWh/km), Hilfsbetriebe (15 %), Strompreis (0,14 €/kWh) und PV-Ertrag (950 kWh/kWp·a). Die Jahresdeckung wird ohne Zeitreihenprofil nur als `unverified_annual_ratio` geführt (`self_consumption_mode: "time_resolved_pending"`). Im Wohlfahrts-Ledger ist `pv_energy_value` als `private_revenue_or_transfer` isoliert und nicht in `W` enthalten.

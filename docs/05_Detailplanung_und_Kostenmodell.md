# TSB Europa-Backbone – Detailplanung und Kostenmodell

Große Infrastrukturprojekte werden selten am Betrieb, sondern an der Finanzierung des Anfangs-CAPEX und an unrealistischen Kostenannahmen zerstört. Die empirische Megaprojektforschung beschreibt Kostenüberschreitungen, Nutzenverkürzungen und Terminverzögerungen als Regel und empfiehlt Reference Class Forecasting statt optimistischer Einzelpunktschätzungen (Flyvbjerg 2014; Flyvbjerg et al. 2003). Dieses Dokument legt deshalb die drei Kernkorridore P1, P2 und P3 mit ihren Varianten offen, rechnet CAPEX, OPEX, TCO und NKI nachvollziehbar aus öffentlichen Referenzen und markiert jede eigene Annahme als `[Modellannahme]`. Das zentrale Ergebnis ist unbequem: Die P1-Baseline erreicht einen Brutto-NKI von **−8.782,7 Mio. €** und einen BCR von **0,297**; der beste H2-freie Pareto-Pfad `C,C,C,B,C` verbessert den NKI auf **−4.213,9 Mio. €** und den BCR auf 0,468, bleibt aber mit 92,4 % Förderbedarf auf öffentliche Grundfinanzierung angewiesen. Genau diese Ehrlichkeit ist die Grundlage für belastbare politische Entscheidungen.

## 1. Empirische und öffentliche Referenzbasis

| Referenz | Kennwert | Bedeutung für das Projekt |
|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h Regelbetrieb, 181 km/h Rekord (Chengdu 2024), 10 % Steigung, 45 m Mindestradius, 180 Container/h und Richtung im 20-s-Takt, 3,3 vs. 4,2 kWh/km, Instandhaltung 0,27 vs. 0,87 €/km | Technische Machbarkeit der Hybrid-Varianten B mit offenem Tunnelbedarf (H2 unvalidiert); OPEX-Vorteil |
| TSB Nürnberg (Stadt Nürnberg) | Bauernfeindstraße–Klinikum Süd: 71,1 Mio. € Veranstaltungsfall bzw. 63,8 Mio. € Regelbetrieb vs. 68,1 Mio. € Tram, LOI 2024, **Absage April 2026 wegen geringen Nutzens** | Belegt: TSB als urbanes Inselsystem scheitert – Kernthese „intermodales Fern-Güter-Backbone“ |
| TSB Spandau (Senatsverwaltung Berlin, Akteneinsicht Feb./Okt. 2026) | 592,1–888,1 Mio. € Kosteneinschätzung im dichten Bestand, keine neutrale Machbarkeitsstudie | Kritischer Gegenpol: Kostenrisiko im dichten Bestand, 46–68 Mio. €/km für ~13 km; 19 Mio. €/km verworfen |
| NBS Dresden–Prag (Bericht Bundesregierung 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 Mrd. € Basis, 8,0 Mrd. € Risiko-Maximalprognose; etwa 30 km Erzgebirgsbasistunnel; Baubeginn Dez. 2032, Tunnel-Inbetriebnahme Dez. 2044 | Schienenreferenz für P1 C: hoher CAPEX, ~12 Jahre Bauzeit |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; Stand März 2026) | BMDV-Neubewertung April 2025: NKV 1,06; Realisierung unter Haushaltsvorbehalt; kein durchgängiger Planungsauftrag | Strukturelle Schienenlücke Nürnberg–Dresden–Prag |
| Autobahn GmbH FRP 2025–2029 | Rund **60 %** des Gesamtbedarfs entfallen auf reine Erhaltung; Erhaltungsbedarf wächst gegenüber FRP 2021–2025 um **+69 %** (Zuwachs, nicht Gesamtanteil) | Sanierungsstau und OPEX-Druck der Straße |
| LKW-Maut Deutschland 2026 (BFStrMG Anlage 1, Toll Collect) | 34,8 ct/km (5 Achsen, Euro 6, CO₂-Klasse 1): 15,5 Infrastruktur, 15,8 CO₂, 2,3 Luft, 1,2 Lärm; 34.800 €/Jahr bei 100.000 km; E-LKW befreit bis 30.06.2031 | Zahlungsbereitschaft und Wettbewerbsmaßstab für den TSB-Trassenpreis |
| UBA-Klimakosten | 300 €2024/t CO₂-Äq. (MK 3.2, konservativ); MK 4.0 (11.12.2026): 345 €2025/t bzw. 880 €/t bei 0 % PRTP | NKI-Bewertung der CO₂-Einsparung; Sensitivität 150–400 €/t |
| Autobahn Open Data API; Eurostat GISCO | Roadworks/Warnings ohne Key; NUTS-2 2021 (1:20 Mio.), BIP/KKS in % EU-27 | Live-Snapshot und Wohlstands-/Pull-Modell |

**Cargo-Abgrenzung (H2):** 10 % Steigung, 45 m Radius, 3,3/4,2 kWh/km und 0,27/0,87 €/km sind Passagier-TSB-/Straßenbahn-Referenzwerte; für TSB-Cargo (150 km/h, 180 Container/h, dokumentiert bis etwa 50 km) ist die Übertragung auf 150-km-Korridore offener technischer Validierungsbedarf. Die grundsätzliche Betriebsgenehmigung nach § 5 AMbG (EBA, 19.11.2025) liegt vor; streckenbezogene Planfeststellung (UVP, § 9 FStrG) und die Übertragung der Cargo-Parameter auf lange Fern- und Doppel-Hub-Korridore bleiben im Zulassungs- und Prüfpfad. Eine Typ- und Cargo-Erweiterung liegt im Interesse des Herstellers, darf aber vergabe- und beihilferechtlich nicht mit der Genossenschafts-Governance vermischt werden.

## 2. Variantenvergleich P1, P2 und P3

Alle Varianten sind in `data/route_variants.json` mit Koordinaten, CAPEX-Bandbreite, Bauzeit, Planungsstatus und Quellenbezügen hinterlegt und auf der Karte als Layer „Trassenvarianten A/B/C“ zuschaltbar.

| Korridor / Variante | Länge | max. Steigung | Tunnel | CAPEX Basis (Bandbreite) | Bauzeit | Bewertung |
|---|---|---:|---|---:|---:|---|
| **P1 A · Autobahn-Bündelung A17/D8** | 150 km | 4,0 % | 0 km | 3.675 Mio. € (3.240–4.110) | 3,5 J. | Bündelung, geringstes Eingriffsrisiko, DE/CZ-Abstimmung |
| P1 B · Erzgebirgs-Direktquerung | 162,955 km | 27,247 % | offen | 4.883,1 Mio. € (4.308,1–5.458,1) | 4,5 J. | EU-DEM-Steigung > 10 %; 10-%-Annahme widerlegt; neu zu trassieren |
| P1 C · NBS Erzgebirgsbasistunnel | 131 km | 2,5 % | etwa 30 km | 6.800 Mio. € (5.600–8.000) | 12 J. | Schienenreferenz, Baustart ab 2032 |
| **P2 A · A6/D5-Bündelung** | 282 km | 4,5 % | 0 km | 6.795 Mio. € (6.000–7.590) | 5,0 J. | Drei Knoten inkl. Pilsen, robuste Bündelung |
| P2 B · Oberpfalz-Böhmerwald-Abkürzung | 268,446 km | 12,691 % | offen | 8.000 Mio. € (7.068,9–8.931,0) | 4,5 J. | EU-DEM-Steigung > 10 %; neu zu trassieren |
| P2 C · NBS/ABS Nürnberg–Prag (Schiene) | 295 km | 2,0 % | – | 11.000 Mio. € (9.500–12.500) | 12 J. | Teuer und langsam; Planungsstand ungesichert |
| **P3 A · A6/A81-Bündelung** | 205 km | 4,5 % | 0 km | 4.913 Mio. € (4.340–5.485) | 4,0 J. | Einfachste Planung, Synergie mit Autobahn |
| P3 B · Frankenhöhe-Direkttrasse | 165,577 km | 15,037 % | offen | 4.956,9 Mio. € (4.382,0–5.531,8) | 4,5 J. | EU-DEM-Steigung > 10 %; neu zu trassieren |
| P3 C · 6-streifiger Autobahnausbau + Schiene | 205 km | 4,5 % | – | 3.000 Mio. € (2.400–3.600) | 9 J. | Günstiger im CAPEX, aber Dauerbaustellen, Rebound, hohe Erhaltungskosten |

Variante A ist wegen der Bündelung planungsrechtlich am schnellsten und konfliktärmsten, kostet aber Umwege. Variante B ist keine belegte tunnelarme Route: Die EU-DEM-25m-Profile widerlegen die 10-%-Steigungsannahme (maximal 27,25 / 12,69 / 15,04 %); Neotrassierung und Tunnelbedarf sind offen. Variante C ist die konventionelle Referenz (Benchmark, keine TSB-Alternative). Die DEM-Längen sind in CAPEX/OPEX/NKI eingeflossen (P1-B 4.883,1; P2-B 8.000,0; P3-B 4.956,9 Mio. € Basis-CAPEX). Mit 25 % Risiko-Puffer liegt P1 A bei 4.593,75 Mio. €.

## 3. CAPEX-Hochrechnung

> **Methodik-Box – CAPEX-Formel und Parameter:** `CAPEX = Länge × Baukosten/km × Terrainfaktor + Knoten × Knotenkosten`. Baukosten TSB: 22,5 Mio. €/km Basis, Bandbreite 20–25 Mio. €/km (Hersteller-/Studienansatz; kritischer Gegenpol 46–68 Mio. €/km im dichten Bestand laut Senatsverwaltung Berlin 2026). Terrainfaktor: 1,0 bei Autobahnbündelung, 1,25 im Mittelgebirge. Knoten: 150 Mio. € je vollautomatisiertem Groß-Terminal/Weichenknoten, Bandbreite 120–180 Mio. €. Risiko-Puffer: 25 % auf den Basis-CAPEX. Lebensdauer Fahrweg: 60–80 Jahre; der Kapitaldienst liegt rund 24 % unter konventionellen Systemen.

| Korridor | Länge | Knoten | CAPEX Basis | Bandbreite | inkl. 25 % Risiko-Puffer | OPEX p. a. (2,2 % Instandhaltung + Energie) | TCO 60 Jahre |
|---|---:|---:|---:|---:|---:|---:|---:|
| P1 Dresden–Prag (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 241,5 Mio. € | 20.094,9 Mio. € |
| P2 Nürnberg–Pilsen–Prag (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Nürnberg–Stuttgart (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Böhmische Raute Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| EU-Vollausbau (Obergrenze) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

Der EU-Vollausbau summiert alle Pilottrassen, Rautenumfänge und Querstreben (Netz-Kennzahl 21.810 km) und ist deshalb eine **Obergrenze**, keine bereinigte Unique-Trassenlänge; die Böhmische Raute enthält Überschneidungen mit P1/P2/P3. Alle Werte stehen in `data/cost_model.json`.

## 4. OPEX, TCO (60 Jahre) und Sensitivität

Die TSB-OPEX beträgt 2,2 % des Brutto-CAPEX p. a. für Instandhaltung, Betrieb und Overhead **zuzüglich Betriebsstrom**. Die Jahresbilanz umfasst 1.147,6 GWh/a (Traktion 3,3 kWh/km plus 15 % Hilfsbetriebe) zu 0,14 €/kWh = **160,7 Mio. €/a**; die Sensitivität bei 0,06 €/kWh liegt bei 68,9 Mio. €/a. Die Gesamt-OPEX der P1-Basis beträgt **241,5 Mio. €/a**. PV-Erlöse sind private Erlöse und werden im NKI nicht als gesellschaftlicher Nutzen verbucht.

> **Methodik-Box – Diskontierter TCO und symmetrische OPEX:** TCO 60 Jahre, diskontiert mit 1,8 %, inklusive einer Initialflotte von 300 Mio. € und Re-CAPEX in den Jahren 20/40/30: TSB Basis **13.758,3 Mio. €** vs. Schiene (NBS-Basis 5.600 Mio. €) **14.799,8 Mio. €** → diskontierter Unterschied **+1.041,4 Mio. €** (undiskontiert 20.094,9 vs. 20.720,0 Mio. € = +625,1 Mio. €). Symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a.): **+2.537,0 Mio. €** undiskontiert (+2.204,7 Mio. € diskontiert). Der Personenverkehrsnutzen der Schiene ist nicht enthalten. Die lange Lebensdauer (60–80 Jahre) senkt den jährlichen Kapitaldienst; urbane Kostenrisiken und der Nürnberger Fehlschlag begrenzen die Tragfähigkeit auf geeignete Fernkorridore.

| Stellgröße | Bandbreite | Effekt (Beispiele) |
|---|---|---|
| Baukosten TSB | 18–35 Mio. €/km | nicht amortisierbar bei 26 ct/km Slot (OPEX > Erlöse) |
| Verlagerungsquote | 20–85 % | NKI-Barwert −7.787,0 Mio. € (20 %) bis −8.782,7 Mio. € (85 %, Kapazitätsdeckel) |
| CO₂-Preis | 150–400 €/t | NKI-Barwert −9.974,9 Mio. € (150 €/t) bis −7.987,8 Mio. € (400 €/t) |
| Maut-/Trassenpreis | 15–50 ct/km | nicht amortisierbar (OPEX > Erlöse im Bereich 15–50 ct/km) |

## 5. Volkswirtschaftliche Bewertung (NKI)

Der Rechner bewertet den P1-Referenzkorridor über 60 Jahre mit einem Diskontsatz von 1,8 %. Pro Jahr werden bei einem Kapazitätsdeckel von 5.760 LKW/Tag und 350 Betriebstagen 2.016.000 Fahrten bedient (Wunschmenge 10.850 LKW/Tag, Spill 5.090 LKW/Tag). Die CO₂-Einsparung beträgt 0,72 kg CO₂ je LKW-km × 150 km × 2.016.000 = **217.728 t CO₂/Jahr**; bei 300 €/t ergibt das 65,3 Mio. €/Jahr. Hinzu kommen externe Kosten ohne CO₂ von 0,12 €/LKW-km = 36,3 Mio. €/Jahr. Der jährliche NKI-Nutzen liegt bei 101,6 Mio. €, der Barwert über 60 Jahre (Faktor 36,51) bei 3.709,4 Mio. €; der Barwert der Kosten aus Brutto-CAPEX 3.675 plus OPEX 241,5 × 36,51 beträgt 12.492,0 Mio. €.

> **Methodik-Box – Kanonische NKI/BCR-Werte (P1, Basis):** NKI-Barwert **−8.782,7 Mio. €**, dimensionsloser **BCR 0,297**. Ohne externe Kosten: −10.107,4 Mio. € / BCR 0,191. Mit 25 % Risiko-Puffer (4.593,75 Mio. €): −10.439,3 Mio. € / BCR 0,262. Ehrlicher Modus: Rebound 10 % und Stufe-9-Abzug 13,36 % bleiben kapazitätsbedingt bei −8.782,7 Mio. €; Bauzeit 3,5 J. ergibt −8.426,4 Mio. € (BCR 0,294; ohne externe Kosten −9.682,1 Mio. € / 0,189); mit Ramp-up −8.296,9 Mio. €. Monte-Carlo (N = 10.000, Seed 20261225): Basis p10/p50/p90 −16.541,4 / −11.381,5 / −8.190,7 Mio. €, BCR-Median 0,208, P(NKI > 0) = 0,0 %, Verteilung in 100 % gesperrt; CAPEX-Median 36,17 Mio. €/km. `honest_all_on` P50 −11.160,7 Mio. € (BCR 0,200; ohne externe Kosten −12.223,5 Mio. € / 0,123). Die Tragfähigkeit hängt an Förderung/De-Risking, Sektorkopplung, Bündelung und stufenweisem Pilotstart (Baulos 0). Quelle: `data/canonical_metrics.json`, `data/uncertainty_summary.json`.

Die Trennung von volkswirtschaftlicher und betriebswirtschaftlicher Rechnung ist zentral. Die Volkswirtschaft bewertet ENPV/NKI und BCR bei 1,8 % bzw. 3,0 % mit Schattenpreisen (CO₂ und externe Kosten; BVWP 2030; EC DG REGIO 2021; CINEA 2022); die Betriebswirtschaft rechnet den realen Cashflow-Wasserfall bei 4,0 % real (EC CBA Guide) mit Steuern, Re-CAPEX, Schuldendienst, DSCR und Funding Gap.

### 5.1 Betriebswirtschaftliche Finanzierbarkeit und SCE-Cashflow-Bridge

> **Methodik-Box – Cashflow-Wasserfall (W1):** Kapitalbasis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 Einheiten × 0,60 Mio. € = 300,0 Mio. €). OPEX im Finanzwasserfall = 2,2 % des Brutto-CAPEX plus Stromkosten 160,665 Mio. €/a. `debtAmount = totalCapex × debt_share_pct/100` (Default 40 %, Annuität 30 J. zu 4,0 %), `grantAmount = totalCapex × grant_share_pct/100` (Default 10 %) und `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. Die vier Baujahre folgen `construction_curve = [0,20, 0,35, 0,30, 0,15]` (t = 0..3); OPEX, Erlöse, Steuern, Rücklagen und Schuldendienst starten erst in Betriebsjahr 1 (t = 4). Re-CAPEX: Flotte plus Leit-/Leistungselektronik (10 % `grossInfraCapex`) in Betriebsjahr 20 und 40, Stator-Komponenten (8 %) in Jahr 30; Steuer 30 % mit Verlustvortrag; Rückbau-Rücklage 0,15 % `grossInfraCapex` p. a. DSCR-Zonen: unter 1,00 `breach` (Cash-Trap `distribution_locked = true`, FCFE = 0); 1,00–1,19 `watch_below_covenant`; ab 1,20 `bankable`. `fundingGapPct` ist durchgängig 0–100.

| Kennzahl P1 (ehrlich) | Basis (ohne MU) | All-on (PV + HGÜ-Kofinanzierung + Fiber) |
|---|---:|---:|
| `totalCapex` (Mio. €) / davon Flotte | 3.975,0 / 300,0 | 3.890,0 / 300,0 |
| `debtAmount` (40 %, Mio. €) | 1.590,0 | 1.556,0 |
| `grantAmount` (10 %, Mio. €) | 397,5 | 389,0 |
| `equityAndAnchorAmount` (Rest, Mio. €) | 1.987,5 | 1.945,0 |
| Annuität 30 J. / 4 % (Mio. €/a) | 91,95 | 89,98 |
| OPEX Betriebsjahr 1 (Mio. €) | 241,515 | 246,245 |
| EBITDA Betriebsjahr 1 (Mio. €) | −162,891 | −141,671 |
| Min-DSCR (Status) | −1,772 (`breach`, gesperrt) | −1,574 (`breach`, gesperrt) |
| FNPV(C) @ 4 % (Mio. €) | −7.627,311 | −7.143,918 |
| FIRR (%) | null (durchgehend negativ) | null (durchgehend negativ) |
| Funding Gap (Mio. € / %) | 7.627,311 / 100,0 % | 7.143,918 / 100,0 % |
| FCFE Betriebsjahr 1 (Mio. €) | 0 | 0 |

Basis und All-on haben identische Brutto-/Ehrlich-Werte für DSCR und FNPV, weil der Kapazitätsdeckel oberhalb der Nachfrage liegt und die Finanzrechnung stets die Bauzeit-S-Kurve nutzt.

Die **SCE-Cashflow-Bridge (W2)** verteilt ausschließlich reale Cashflows aus `cashflowLedger`; der Welle-2-`cost_ledger` bleibt Wohlfahrts-/CAPEX-Referenz. `transport_benefit` (CO₂-/externe Schattenpreise) ist für jede Ausschüttung gesperrt. Der Wasserfall fasst `toll_revenue + dark_fiber_revenue + transport_opex` als `goods_pot_cash` und `pv_energy_value + hvdc_lease_revenue` als `energy_pot_cash`; `senior_debt_service + reserves_and_decomm` sind Vorrangabzüge. `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` und `tsb_capex` bleiben Systemkosten bzw. Finanzierungsreferenz außerhalb der Verteilung. Bei `DSCR < 1,0` oder `G_cash + E_cash <= SD` gilt `distribution_locked = true` und alle Ausschüttungen sind null. Der deterministische Fixture-Nachweis (P1-Betriebsjahr, bankable) ergibt `G_cash = 126,000`, `E_cash = 29,950`, `SD = 90,000`, DSCR 1,949, `fcfe_distributable = 65,950 Mio. €`, Netzpool 23,0825 und P1 gesamt 44,140104 / ALPS 21,809896. Gegenprobe ehrlicher All-on-Cashflow: DSCR −1,832 → Verteilung gesperrt, alle Ausschüttungen 0; eine Mutation von `transport_benefit` verändert keine Ausschüttung.

### 5.1.1 Baulos-0-Business-Case (W4) und W5-Bankability

Der Baulos-0-Business-Case in `data/cost_model.json#baulos0_business_case` ist strikt eigenständig (**112,5 km** = 38,0 km 0a Nordwest + 6,5 km Feucht-Loop + 68,0 km 0b Regensburg) und fließt nicht in P1-Kennzahlen ein. Eigene Verkehrsbasis als Abschnittsflüsse: 3.200 LKW/Tag × 38 km + 1.300 × 6,5 km + 4.000 × 68 km = 402.050 LKW-km/Tag (die 8.500 LKW/Tag sind die Summe der Abschnittsflüsse, keine OD-Annahme über die volle Länge); umgerechnet 3.573,7778 volle Korridoräquivalente/Tag, 350 Tage, 60 % Verlagerung; Pilot-Baulogistik-Bandbreite `[-2,0; -0,5]` Mio. €/km (Mittel −1,25 → 21,25 Mio. €/km), 3 Knoten à 150 Mio. €, Flotte 120 × 0,60 = 72,0 Mio. €; Multi-Utility: HGÜ-Kofinanzierung 2,0 Mio. €/km und Pacht 0,10 Mio. €/km/a, PV 1 MWp/km, Dark Fiber 40.000 €/km/a. Deterministisch ergeben sich Brutto-ENPV **−6.014,8 Mio. €** (BCR 0,147) und ehrlich (13,36 % + Bauzeit) **−5.915,4 Mio. €** (BCR 0,126); `totalCapex` ehrlich 2.848,875 Mio. € (davon Flotte 72,0), `debtAmount` 1.139,55 Mio. €, Annuität 65,90 Mio. €/a, OPEX 110,90 Mio. €/a, EBITDA J1 −61,168 Mio. €, Min-DSCR **−0,928** (`breach`, gesperrt), FNPV(C) @ 4 % **−4.305,133 Mio. €**, FIRR null, Funding Gap 4.305,133 Mio. € / **100,0 %**; die Spanne der Baulogistik (20,5–22,0 Mio. €/km) ergibt ENPV ehrlich −5.768,8 bis −6.061,9 Mio. €. Der 25-%-Risikopuffer ist nicht in der Basis enthalten, sondern als `risk_buffer_sensitivity` ausgewiesen (ehrlich NKI −7.148,7 Mio. €, BCR 0,106, FNPV(C) −5.371,012 Mio. €); PV-Erlöse bleiben private Erlöse außerhalb des NKI; ein Finanzierungsüberschuss bei Zuschuss + Schuld > 100 % CAPEX wird als `financingSurplusMio` gebucht. **Baulos 0 ist ohne Förderung/De-Risking nicht bankfähig** – dafür ist die Refinanzierungskaskade in Dokument 03 ausgelegt.

> **Methodik-Box – W5-Bankability und Break-even:** Im Modus `financing_mode = "debt_reducing_grant"` reduziert der Zuschuss zuerst die Debt-Basis (`debtBase = max(0, totalCapex − grantAmount)`), ändert aber FNPV/Funding Gap nicht; in `contract_base` wird ein Finanzierungsüberschuss (`financingSurplusMio = max(0, grantAmount + debtAmount − totalCapex)`) explizit gebucht, statt still zu verschwinden. T2-Refinanzierungsreife gilt nur bei `minDscr >= 1,20` und `distribution_locked === false`; das Pensionsfonds-Zielband liegt bei `minDscr >= 1,25`. Wegen negativem EBITDA nach Stromkosten erreicht kein Zuschuss/Zuschlag im getesteten Band DSCR ≥ 1,20. Für `Min-DSCR >= 1,20` gilt: P1 All-on benötigt 100 % Zuschuss (Rand, schuldenfrei), eine HGÜ-Pacht von 249,6515 Mio. €/a oder Take-or-Pay (nicht erreichbar); P1 Basis benötigt 100 % Zuschuss, eine Pacht von 286,3253 Mio. €/a oder Take-or-Pay (null); Baulos 0 (Referenz-Min-DSCR −0,928) benötigt 100 % Zuschuss, eine Pacht von 162,9256 Mio. €/a oder Take-or-Pay (null). Die W5-Szenarien (Zuschuss 30/50/70 %, Pacht 30/60 Mio. €/a, Take-or-Pay 15/20 %) bleiben durchweg `breach` und gesperrt; `P(DSCR >= 1,2) = 0,0 %` in allen MC-Läufen.

### 5.1.2 Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` trennt **Infrastruktur-Slot/Maut** (26 ct/km, Band 20–35 ct/km), **Traktion und Leitbetrieb** (18 ct/km, Band 14–28 ct/km) und **Terminal-Handling** (35 €/Container, Band 25–55 €). `routePriceCtPerKm = 26` ist nur der Slot. Take-or-Pay-Staffeln: `spot` 0 %, `anchor_commit` ab 30 % 5 % Slot-Rabatt, `multi_year_take_or_pay` ab 60 % 10 %; Rückvergütungen laufen ausschließlich über Güter-Punkte.

| Kennzahl | P1 (150 km) | Baulos 0 (112,5 km) |
|---|---:|---:|
| Slot / Traktion / Handling-Anteil (ct/km) | 26,0 / 18,0 / 23,3 | 26,0 / 18,0 / 31,1 |
| All-in Spot (ct/Container-km) | 67,33 | 75,11 |
| All-in Anchor 30 % (−5 % Slot) | 66,03 | 73,81 |
| All-in Take-or-Pay 60 % (−10 % Slot) | 64,73 | 72,51 |
| Gesamtkosten Spot je Container (€) | 101,00 | 84,50 |
| Break-even-Distanz vs. Diesel-Lkw (Spot) | 36,5–38,5 km | 36,5–38,5 km |
| Break-even-Distanz vs. mautfreier E-Lkw bis 2031 | 57,2–62,3 km | 57,2–62,3 km |

Der TSB-Slot (26 ct/km) liegt 8,8 ct/km unter Diesel-Maut Klasse 1 (34,8), 0,9 ct/km unter Klasse 4 (26,9), aber 26 ct/km über mautfreiem E-Lkw (0 ct/km bis 30.06.2031). Ab 01.07.2031 ist der Post-Window-Satz offen (`null`, `postWindowTollPending = true`), Sensitivitäten 26,9 bzw. 34,8 ct/km. Die frühere Welle-2-Netting-Tabelle ist durch die Cashflow-Bridge ersetzt; die Finanzierungsschicht bleibt indikativ: SCE-Geschäftsanteile/Sacheinlagen 35 %, Vorzugsanteile/grüne Infrastruktur-Anleihen ohne Stimmrechtsvorteil 40 %, nachrangige/gedeckelte öffentliche Ankeranteile 15 %, CEF-/TEN-T-Zuschüsse 10 %.

### 5.2 Strategische Pfade, Reverse-CBA und Asset-Splitting (v1.4.0)

Die 576-Pfad-Rechnung in `data/game_pareto.json` (Schema 1.4.0) führt dieselbe Logik auf die Entscheidungsebene weiter: Der NKI-optimale H2-freie Pareto-Pfad `C,C,C,B,C` erreicht NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243 und Förderbedarf 92,4 %; der Finanzierungs-Punkt `C,C,C,C,C` erreicht NKI −4.592,5 Mio. €, BCR 0,447, Min-DSCR +0,434 und Förderbedarf 84,2 %. Ein DSCR von 0,243 bzw. 0,434 deckt die OPEX, bedient den Schuldendienst aber nur zu 24,3 % bzw. 43,4 %; volle Deckung beginnt bei 1,0, Bankfähigkeit bei 1,20. Bei Runde 5 = `A` (100 % Zuschuss) entsteht kein Kredit; der Min-DSCR ist N/A (`null`), kein 0-Sentinel. Die SCE kann regulierte, cashflow-stabile Teil-Assets (z. B. HGÜ-Netzentgelte, lokale Energie-/Terminal-Module) tragen, nicht die gesamte Trasse; die SPV-Literatur stützt diese Trennung von Risiko, Finanzierung und Haftung (Sainati et al. 2020). Die Reverse-CBA-Rechnung in Dokument 08 Abschnitt 7.4 zeigt: Für BCR 1,0 fehlen beim besten H2-freien Pfad 115,4 Mio. €/a (Baulos 0: 170,9 Mio. €/a) an heute nicht bewerteten Nutzen; CO₂ (65,3 Mio. €/a) und weitere externe Kosten (36,3 Mio. €/a) sind bereits enthalten.

## 6. Grenzen und offene Punkte

Alle CAPEX-Werte sind Planungsannahmen; Ausschreibungsergebnisse sowie Baugrund- und Naturschutzprüfungen können erheblich abweichen. Der NKI-Rechner ist eine transparente Screening-Rechnung, keine vollständige BVWP-Bewertung. Rebound, Bauzeit und Abzüge werden im ehrlichen Modus separat und kombiniert ausgewiesen; die Simulation zeigt Trichter, Backpressure und physikalische Kantenkapazität (5.760 LKW-Äq./Tag) separat. Die EU-DEM-25m-Profile widerlegen die 10-%-Steigungsannahme der Varianten B (max. 27,25 / 12,69 / 15,04 %); H2 (45 m / 10 % / 150 km/h) bleibt `open_research_question`/`unvalidated`. Der EU-Vollausbau ist eine Obergrenze, kein finanzierbares Einzelprogramm; urbane Kostenkritik und der Nürnberger Projektstopp stärken die Fokussierung auf intermodale Fernkorridore.

> **P0-2 Energiebilanz, Brutto-OPEX und Ledger-Trennung:** `calculator.financial.opex_base = "gross_capex"`: OPEX wird auf Brutto-CAPEX berechnet, weil die HGÜ-Kofinanzierung eine Finanzierungs-/Transfergröße ist (`is_welfare_resource_saving: false`) und die Instandhaltung nicht senken darf. `calculator.multi_utility_capex` weist PV-Module (75 Mio. €), Batteriespeicher (120 Mio. €), Netzanschluss (15 Mio. €) und Leerrohre (5 Mio. €) für den P1-Referenzfall aus; `calculator.energy_balance_params` bilanziert Traktionsenergie (3,3 kWh/km), Hilfsbetriebe (15 %), Strompreis (0,14 €/kWh) und PV-Ertrag (950 kWh/kWp·a). Die Jahresdeckung wird ohne Zeitreihen-/Batterieprofil nur als `unverified_annual_ratio` geführt (`self_consumption_mode: "time_resolved_pending"`). Im Wohlfahrts-Ledger ist `pv_energy_value` als `private_revenue_or_transfer` isoliert und nicht in `W` enthalten.

> **M7-Framing:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.

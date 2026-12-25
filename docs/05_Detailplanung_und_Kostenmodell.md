# TSB Europa-Backbone – Detailplanung und Kostenmodell

> **Zweck:** Transparente Detailplanung der drei Kernkorridore P1, P2 und P3 mit Variantenvergleich (A: Autobahn-Bündelung, B: hybride Mittelgebirgs-Abkürzung, C: konventionelle Referenz) sowie eine nachvollziehbare CAPEX-, OPEX-, TCO- und NKI-Hochrechnung auf Basis öffentlicher Referenzdaten (Stand 2026). Jede Zahl ist über `data/sources.json` einer Quelle oder ausdrücklich als **[Modellannahme]** gekennzeichnet.

## 1. Empirische und öffentliche Referenzbasis

| Referenz | Kennwert | Source-ID | Bedeutung für das Projekt |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h Regelbetrieb, 181 km/h Rekord (Chengdu 2024), 10 % Steigung, 45 m Mindestradius, 180 Container/h und Richtung im 20-s-Takt, 3,3 vs. 4,2 kWh/km, Instandhaltung 0,27 vs. 0,87 €/km | `src_01` | Technische Machbarkeit der Hybrid-Varianten B ohne Basistunnel; OPEX-Vorteil |
| TSB Nürnberg (Stadt Nürnberg) | Bauernfeindstraße–Klinikum Süd: 71,1 Mio. € Veranstaltungsfall bzw. 63,8 Mio. € Regelbetrieb vs. 68,1 Mio. € Tram, LOI 2024, **Absage April 2026 wegen geringen Nutzens** | `src_02` | Belegt: TSB als urbanes Inselsystem scheitert – Kernthese „intermodales Fern-Güter-Backbone“ |
| TSB Spandau (Senatsverwaltung Berlin, Akteneinsicht Feb./Okt. 2026) | 592,1–888,1 Mio. € Kosteneinschätzung im dichten Bestand, keine neutrale Machbarkeitsstudie | `src_03` | Kritischer Gegenpol: Kostenrisiko im dichten Bestand, 46–68 Mio. €/km (592,1–888,1 Mio. € auf ~13 km; 19 Mio. €/km verworfen) |
| NBS Dresden–Prag (Bericht Bundesregierung 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 Mrd. € Basis, 8,0 Mrd. € Risiko-Maximalprognose; etwa 30 km Erzgebirgsbasistunnel; Baubeginn Dez. 2032, Tunnel-Inbetriebnahme Dez. 2044 | `src_04`, `src_04b` | Schienen-Referenz für P1 C: hoher CAPEX, ~12 Jahre Bauzeit |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; Stand März 2026) | BMDV-Neubewertung April 2025: NKV 1,06; Realisierung unter Haushaltsvorbehalt; kein durchgängiger Planungsauftrag; SFS Wendlingen–Ulm ~67 Mio. €/km (nicht durch src_05 belegt; IHK-URL ohne abrufbaren Artikelinhalt) | `src_05` | Strukturelle Schienenlücke Nürnberg–Dresden–Prag |
| Autobahn GmbH FRP 2025–2029 (S. 13) | Rund **60 %** des Gesamtbedarfs entfallen auf reine Erhaltung; der Erhaltungsbedarf wächst gegenüber FRP 2021–2025 um **+69 %** | `src_06` | Sanierungsstau und OPEX-Druck der Straße; +69 % ist der Zuwachs, nicht der Gesamtanteil |
| LKW-Maut Deutschland 2026 (BFStrMG Anlage 1, Toll Collect) | 34,8 ct/km (5 Achsen, Euro 6, CO₂-Klasse 1): 15,5 Infrastruktur, 15,8 CO₂, 2,3 Luft, 1,2 Lärm; 34.800 €/Jahr bei 100.000 km; E-LKW befreit bis 30.06.2031 | `src_07` | Zahlungsbereitschaft und Wettbewerbsmaßstab für den TSB-Trassenpreis |
| UBA-Klimakosten | 300 €2024/t CO₂-Äq. (MK 3.2, konservativ gerechnet); MK 4.0 (11.12.2026): 345 €2025/t bzw. 880 €/t bei 0 % PRTP als Sensitivität | `src_08` | NKI-Bewertung der CO₂-Einsparung; Sensitivität 150–400 €/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (Roadworks/Warnings, kein Key) | `src_09` | Live-Snapshot und Kapazitäts-Dämpfung |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 Mio.), BIP/KKS in % EU-27 | `src_10` | Wohlstands- und Pull-Modell |

**Cargo-Abgrenzung (H2):** 10 % Steigung, 45 m Radius, 3,3/4,2 kWh/km und 0,27/0,87 €/km sind Passagier-TSB-/Straßenbahn-Referenzwerte; für TSB-Cargo (150 km/h, 180 Container/h, dokumentiert bis ~50 km) ist die Übertragung auf 150-km-Korridore offener technischer Validierungsbedarf.

## 2. Variantenvergleich P1, P2 und P3

Alle Varianten sind in `data/route_variants.json` mit Koordinaten, CAPEX-Bandbreite, Bauzeit, Planungsstatus und Quellen-IDs hinterlegt und auf der Karte als Layer „Trassenvarianten A/B/C“ zuschaltbar.

### P1: Dresden – Prag

| Variante | Länge | max. Steigung | Radius | Tunnel | CAPEX Basis (Bandbreite) | Bauzeit | Planungsrechtliche Bewertung |
|---|---|---|---|---|---|---|---|
| **A · Autobahn-Bündelung A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3.675 Mio. € (3.240–4.110) | 3,5 J. | Bündelung, geringstes Eingriffsrisiko, DE/CZ-Abstimmung |
| **B · Erzgebirgs-Direktquerung** | 132 km | 9,8 % | 45 m | 0 km | 4.013 Mio. € (3.540–4.485) | 4,5 J. | Neue Trasse, UVP/Naturschutz, nutzt 10 % Steigung |
| **C · NBS Erzgebirgsbasistunnel** | 131 km | 2,5 % | 3.000 m | etwa 30 km | 6.800 Mio. € (5.600–8.000) | 12 J. | Schienenreferenz, Baustart ab 2032, Planungsstand offen |

Die TSB-Varianten A/B kosten inklusive zweier Großknoten (Basis 150 Mio. €/Knoten, `src_11`, `[Modellannahme]`) und 22,5 Mio. €/km (`src_12`, `[Modellannahme]`, Bandbreite 20–25 Mio. €/km) rund 3,7–4,0 Mrd. € – deutlich unter der Schienenreferenz C (5,6–8,0 Mrd. €), aber mit anderen Risikoprofilen. Mit 25 % Risiko-Puffer (`src_13`, `[Modellannahme]`) liegt P1 A bei 4.593,75 Mio. €.

### P2: Nürnberg (Feucht/GVZ) – Pilsen – Prag

| Variante | Länge | max. Steigung | CAPEX Basis (Bandbreite) | Bauzeit | Bewertung |
|---|---|---|---|---|---|
| **A · A6/D5-Bündelung** | 282 km | 4,5 % | 6.795 Mio. € (6.000–7.590) | 5,0 J. | Drei Knoten inkl. Pilsen, robuste Bündelung |
| **B · Oberpfalz-Böhmerwald-Abkürzung** | 254 km | 9,9 % | 7.594 Mio. € (6.710–8.478) | 5,5 J. | ~28 km kürzer, aber FFH-/Naturschutzrisiko und +25 % CAPEX/km |
| **C · NBS/ABS Nürnberg–Prag (Schiene)** | 295 km | 2,0 % | 11.000 Mio. € (9.500–12.500) | 12 J. | Teuer und langsam; Planungsstand ungesichert (`src_05`, `src_04`) |

### P3: Nürnberg – Heilbronn – Stuttgart (Kornwestheim)

| Variante | Länge | max. Steigung | CAPEX Basis (Bandbreite) | Bauzeit | Bewertung |
|---|---|---|---|---|---|
| **A · A6/A81-Bündelung** | 205 km | 4,5 % | 4.913 Mio. € (4.340–5.485) | 4,0 J. | Einfachste Planung, Synergie mit Autobahn |
| **B · Frankenhöhe-Direkttrasse** | 184 km | 9,7 % | 5.475 Mio. € (4.840–6.110) | 4,5 J. | ~21 km kürzer, neue Trasse in sensibler Landschaft |
| **C · 6-streifiger Autobahnausbau + Schienen-Ausbau** | 205 km | 4,5 % | 3.000 Mio. € (2.400–3.600) | 9 J. | Günstiger im CAPEX, aber Dauerbaustellen, Rebound und hohe Erhaltungskosten |

**Planerische Einordnung:** Variante A ist wegen der Bündelung planungsrechtlich am schnellsten und Konflikt-ärmsten, kostet aber durch Umwege Länge. Variante B nutzt die TSB-spezifischen 10 % Steigung und 45 m Radius für direkte Führungen ohne Basistunnel, muss dafür aber UVP- und Naturschutzverfahren in sensiblen Mittelgebirgen bestehen. Variante C ist die konventionelle Referenz und dient als Benchmark – nicht als TSB-Alternative.

## 3. CAPEX-Hochrechnung

**Formel:** `CAPEX = Länge × Baukosten/km × Terrainfaktor + Knoten × Knotenkosten`.

- Baukosten TSB: 22,5 Mio. €/km Basis, Bandbreite 20–25 Mio. €/km (`src_12`, `[Modellannahme]`; Hersteller-/Studienansatz, kritischer Gegenpol 46–68 Mio. €/km (592,1–888,1 Mio. € auf ~13 km; 19 Mio. €/km verworfen) im dichten Bestand laut `src_03`).
- Terrainfaktor: 1,0 bei Autobahnbündelung, 1,25 im Mittelgebirge (`src_12`, `[Modellannahme]`).
- Knoten: 150 Mio. € je vollautomatisiertem Groß-Terminal/Weichenknoten, Bandbreite 120–180 Mio. € (`src_11`, `[Modellannahme]`).
- Risiko-Puffer: 25 % auf den Basis-CAPEX (`src_13`, `[Modellannahme]`).
- Lebensdauer Fahrweg: 60–80 Jahre, Kapitaldienst rund 24 % geringer als bei konventionellen Systemen (`src_01`, `src_12`).

| Korridor | Länge | Knoten | CAPEX Basis | Bandbreite | inkl. 25 % Risiko-Puffer | OPEX p. a. (2,2 %) | TCO 60 Jahre |
|---|---|---|---|---|---|---|---|
| P1 Dresden–Prag (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 80,8 Mio. € | 8.526,0 Mio. € |
| P2 Nürnberg–Pilsen–Prag (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Nürnberg–Stuttgart (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Böhmische Raute Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| EU-Vollausbau (Obergrenze) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

*Hinweis:* Der EU-Vollausbau summiert alle Pilottrassen, Rautenumfänge und Querstreben (Netz-Kennzahl 21.810 km) und ist deshalb eine **Obergrenze**, keine bereinigte Unique-Trassenlänge. Die Böhmische Raute enthält Überschneidungen mit P1/P2/P3. Alle Werte in `data/cost_model.json` (`source_ids` je Position).

## 4. OPEX, TCO (60 Jahre) und Sensitivität

- **TSB-OPEX:** 2,2 % des CAPEX p. a. (Instandhaltung 0,8 %, Energie/Betrieb 0,9 %, Versicherung/Overhead 0,5 %; `src_14`, `[Modellannahme]`). Wegen berührungsloser Fahrweise, Automatisierung und langer Lebensdauer liegt der laufende Aufwand deutlich unter Straßen-/Schienenreferenzen (Referenz 4,5 % p. a., `[Modellannahme]`).
- **TCO 60 Jahre (diskontiert 1,8 %):** `CAPEX + OPEX × PV-Faktor 36,51`; für P1 A: 3.675 + 80,85 × 36,51 = **6.627 Mio. €** vs. Schiene 6.800 + 306 × 36,51 = **17.971 Mio. €** → diskontierter TCO-Vorteil **+11,3 Mrd. €** (undiskontiert 8.526 vs. 25.160 Mio. € = +16,6 Mrd. €). Symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a., 60-Jahres-Vergleich): **+7,25 Mrd. €** (diskontiert +5,63 Mrd. €).
- **Kapitaldienst:** Die lange Lebensdauer (60–80 Jahre) senkt den jährlichen Kapitaldienst; die Berliner Kosteneinschätzung (`src_03`) und der Nürnberger Fehlschlag (`src_02`) zeigen jedoch, dass diese Vorteile nur bei geeigneter Trassenwahl (Fernkorridore statt urbaner Insellinien) und belastbarer Kostensteuerung realisiert werden können.

**Sensitivität (P1-Referenz, Rechner im Paper):**

| Stellgröße | Bandbreite | Effekt (Beispiele) |
|---|---|---|
| Baukosten TSB | 18–35 Mio. €/km | Amortisation 36,5 Jahre (18 €/km) bis 213,4 Jahre (35 €/km) bei 26 ct/km Trassenpreis |
| Verlagerungsquote | 20–85 % | NKI-Barwert −4.630 Mio. € (20 %) bis +1.858 Mio. € (85 %) |
| CO₂-Preis | 150–400 €/t | NKI-Barwert −1.885 Mio. € (150 €/t) bis +1.858 Mio. € (400 €/t) |
| Maut-/Trassenpreis | 15–50 ct/km | Amortisation 800 Jahre (15 ct/km) bis 18 Jahre (50 ct/km) |

## 5. Volkswirtschaftliche Bewertung (NKI)

Der Rechner im Paper bewertet den P1-Referenzkorridor über 60 Jahre mit einem Diskontsatz von 1,8 % (`src_17`, `[Modellannahme]`):

- **Fahrten/Jahr:** 15.500 LKW/Tag × 350 Tage × 70 % Verlagerung = 3.797.500 Fahrten.
- **CO₂-Einsparung:** 0,72 kg CO₂ je LKW-km × 150 km × 3.797.500 = **410.130 t CO₂/Jahr**; bei 300 €/t (`src_08`) entspricht das 123,0 Mio. €/Jahr.
- **Externe Kosten (ohne CO₂):** 0,12 €/LKW-km für Unfall-, Stau-, Lärm- und Abnutzungskosten (`src_17`, `[Modellannahme]`) → 68,4 Mio. €/Jahr.
- **Jährlicher NKI-Nutzen:** 191,4 Mio. €; Barwert über 60 Jahre (Faktor 36,51): 6.986 Mio. €.
- **Barwert der Kosten:** CAPEX 3.675 + OPEX 80,85 × 36,51 = 6.626 Mio. €.
- **NKI-Barwert (getrennt vom BCR):** **+360,6 Mio. €** im Basis-Szenario; der dimensionslose **BCR** beträgt **1,054** (Nutzen/Kosten). Mit 25 % Risiko-Puffer (einheitlich auf Basis-CAPEX inkl. Knoten = 4.593,75 Mio. €) wird der NKI negativ (−1.296,0 Mio. €, BCR 0,844). **Ehrlicher Modus:** Rebound 10 % → −338 Mio. €; Stufe-9-Abzüge inkl. Rebound (13,36 %) → −573 Mio. €; Bauzeit 3,5 J. → −62,3 Mio. €; kombiniert → −939 Mio. € (optionaler 3-Jahres-Ramp-up tiefer).
- **FRP-Einordnung:** Die Autobahn GmbH plant 2025–2029 rund 60 % ihres Gesamtbedarfs für reine Erhaltung ein; der Erhaltungsbedarf wächst um +69 % gegenüber 2021–2025 (`src_06`). Der Vergleich mit der Straße muss daher langfristige Erhaltungs- und Externalitätenpfade einbeziehen, nicht nur Erstinvestitionen.

**Monte-Carlo-Einordnung (M1, N = 10.000, Seed 20261225):** Der Punktwert +360,6 Mio. € (BCR 1,054) liegt am oberen Rand der eigenen Verteilung. Basis: NKI p10 −3.278, p50 −1.126, p90 +828 Mio. €; P(NKI > 0) = 23,4 %; Payback-Median 66,6 Jahre; CAPEX-Median 24,69 Mio. €/km. Mit 25 % Risikopuffer: P(NKI > 0) = 4,3 %; alle Multi-Utility-Optionen: 34,7 % (mit Puffer 7,4 %). Als isoliertes Güterprojekt ist der NKI in der Mehrzahl der Modellwelten negativ; die Tragfähigkeit hängt zentral an Sektorkopplung (Energie-Topf/HGÜ), Bündelung und dem stufenweisen Pilotstart (Baulos 0). Hinweis: 0,12 €/LKW-km externe Kosten sind eine eigene Modellannahme ohne externe Quelle und tragen rund 36 % des jährlichen NKI-Nutzens. Diskontierter TCO (1,8 %): TSB 6.627 vs. Schiene 17.971 Mio. € = +11,3 Mrd. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +7,25 Mrd. €. Der Personenverkehrsnutzen der NBS Dresden–Prag ist nicht enthalten (Vergleichsgrenze).

### 5.2 NKI/BCR-Trennung, ehrlicher Modus und Risikopuffer (Welle B)

| Kennzahl (P1, Basis) | Brutto-Referenz | Rebound 10 % | Stufe-9-Abzüge 13,36 % | Bauzeit 3,5 J. | Kombiniert (Abzug + Bauzeit) |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | +360,6 | −338,1 | −572,9 | −62,3 | −939,3 |
| BCR (Nutzen/Kosten) | 1,054 | 0,949 | 0,913 | 0,991 | 0,858 |

Der ehrliche Modus ist deterministisch in `js/economics.js` implementiert und durch `tests/simulation.test.mjs` abgesichert. Die TCO-Rechnung verwendet diskontierte Barwerte (1,8 %): TSB **6.627 Mio. €** vs. Schiene **17.971 Mio. €** = **+11,3 Mrd. €** (undiskontiert +16,6 Mrd. €). Die symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a.) ergibt **+7,25 Mrd. €** (60-Jahres-Vergleich, undiskontiert; diskontiert +5,63 Mrd. €). Der Personenverkehrsnutzen der NBS Dresden–Prag ist im Güter-Rechner nicht bewertet; der Vergleich ist eine Güter-Infrastrukturkosten-Gegenüberstellung, keine vollständige Bahnbewertung. Der Risiko-Puffer beträgt einheitlich **4.593,75 Mio. €** (25 % auf 3.675 Mio. € Basis-CAPEX inkl. Knoten).

## 5.1 Genossenschaftliche Verteilungs- und Finanzierungsschicht auf dem Welle-2-Kosten-Ledger

Die SCE-Schicht (Governance: `docs/03` Abschnitt 3.1; Parameter: `data/cooperative_model.json`; Engine: `js/cooperative_model.mjs`; Tests: `tests/cooperative_model.test.mjs`) ist ausdrücklich eine **Verteilungs- und Finanzierungsschicht** auf den jährlichen Netto-Erlöszeilen des bestehenden `cost_ledger` aus `js/power_core.mjs` — keine zweite, parallele Kostenrechnung. Jede Ledger-Zeile hat genau eine Disposition:

| Ledger-Zeile (`annual_mio_eur_per_year` bzw. `pv_mio_eur`) | Disposition | Verwendung in der Genossenschaft |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Einmalig im Güter-Topf; bildet mit `transport_opex` den Netto-Erlös des Güter-Topfs |
| `transport_opex` | `goods_pot_netting` | Einmalige Netting-Position im Güter-Topf; kein zweiter OPEX-Abzug |
| `pv_energy_value` | `energy_pot` | Einmalig im Energie-Topf; keine zweite PV-Verteilung |
| `tsb_capex` | `financing_reference_only` | Nur Finanzierungs-/Sicherheitenreferenz (Barwert); kein Bestandteil der Töpfe, Pools oder Rückvergütungen |
| `grid_redispatch_cost` | `excluded_system_cost` | Wohlfahrts-/Systemkostenzeile; nicht verteilt und nicht doppelt in Rückvergütungen gebucht |
| `grid_eens_cost` | `excluded_system_cost` | Wohlfahrts-/Systemkostenzeile; nicht verteilt |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Bereits im Welle-2-Ledger als Kostensynergie erfasst; keine zusätzliche Ausschüttung oder Doppelzählung |

**Rechnung (deterministisch, ohne Parallelkosten):** `G_netto = transport_benefit + transport_opex`; `E_netto = pv_energy_value`; für Segment `s` gilt `R_s = goods_ledger_share_s × G_netto + energy_ledger_share_s × E_netto` (Summe der Segmentanteile je Topf = 100 %). Zwei-Stufen-Pool: `Pool_s = pool_share × max(0, R_s)`, `Direkt_Netto_s = R_s − Pool_s`; Default 65 % direkt / 35 % Netzpool, Leitplanken 60–70 % / 30–40 %. Direktausschüttung: `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s`; Netzpool-Dividende: `Pool_total × P_total_i / Σ_global P_total`. Punkte: `P_energy = units × energy_factor(Akteur) × early_bonus(Monate) × m_tranche(Tranche)` und `P_goods = units × goods_factor(Akteur) × early_bonus(Monate) × m_tranche(Tranche)` (Faktoren, Bandbreiten und Bonusstaffel in `data/cooperative_model.json`). Wartung/Rücklage sind im bestehenden OPEX-/Ledger-Ansatz bereits enthalten und werden nicht erneut abgezogen.

**Tranchen-Staffel und Anti-Finanzhai-Schutzregeln (ohne Pool-Leck):** Zusätzlich zum Akteursfaktor und Schnellausbau-Bonus wirkt der risikogerechte Tranchen-Multiplikator `m_tranche`: T0 Initiatoren (Planung & Baulos 0 vor Baubeginn) `1,50`, T1 Früheinsteiger (Bauphase) `1,25`, T2 Regelbetrieb/Refinanzierung `1,00`. Damit gilt `P_eff = P_basis × f_Akteur × m_tranche`; die Verteilung bleibt über `Σ P_eff` normiert, sodass die 100-%-Topf- und Pool-Konservierung exakt erhalten bleibt. Anti-Finanzhai-Regeln (`anti_takeover_rules`, `[Modellannahme]`): (1) Transfer-Reset — der Bonus ist personengebunden (Mindesthaltedauer T0 10 J., T1 7 J.) und fällt bei Weiterverkauf an Dritte auf `1,00` zurück; (2) SCE-Stimmrechtsdeckel — „Ein Mitglied, eine Stimme“ bzw. gedeckelte Mehrstimmrechte nach Art. 59 SCE-VO (max. 5 Stimmen), kein T2-Durchgriff auf Satzung, Maut oder Open Access; (3) Cashflow-Vorrang — im Energie-Topf werden T0/T1 vorrangig bedient, T2 ist auf den Core-Cap von 10 % des direkten Energie-Topfs je Segment begrenzt, der Überschuss wird pro rata an T0/T1 im selben Segment umverteilt. Die Baulos-0-Referenzbeiträge sind nach Einstiegsphase T0/T1/T2 zugeordnet (u. a. Max Bögl/Werk Sengenthal T0, öffentliche Hand T1, Bank T2).

**Anti-Double-Counting-Guard und Nachweis:** Der `guard` prüft eindeutige Disposition, einmalige Verwendung jeder Ledger-Zeile, Ausschluss der System-/CAPEX-/Synergiezeilen aus der Verteilung, Topf- und Pool-Konservierung, Poolgrenzen, Nichtnegativität der Punkte, Open Access, Säulenprinzip und Finanzierungstrennung. Mutationstests in `tests/cooperative_model.test.mjs` belegen: Änderungen an `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` und `tsb_capex` verändern keine einzige Ausschüttung; `pv_energy_value` wirkt genau einmal nur im Energie-Topf; `transport_opex` wirkt genau einmal im Güter-Topf; CAPEX bleibt reine Finanzierungsreferenz. Fault-Injection (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) löst den Guard aus. Im Referenzfixture (P1 mit 150 km Fahrweg-PV, 1,8 %) ergeben sich `G_netto = 110,544`, `E_netto = 19,950`, gesamt `1etwa 3094 Mio. €`; Netzpool `45,673 Mio. €`; Direktanteile P1 `56,430` und Alpenquerung `28,391 Mio. €`; Solidaritätstransfer P1 `−2,032` / Alpen `+2,032 Mio. €` bei konservierter Summe.

**Finanzierungsschicht:** CAPEX (`tsb_capex` im Referenzlauf −3.675 Mio. € Barwert) ist ausschließlich Sicherheiten- und Finanzierungsreferenz und wird nicht ausgeschüttet. Indikative Instrumente (`[Modellannahme]`): SCE-Geschäftsanteile/Sacheinlagen (Ziel 35 %), Vorzugsanteile/grüne Infrastruktur-Anleihen ohne Stimmrechtsdominanz (40 %), nachrangige/gedeckelte öffentliche Ankeranteile und Bürgschaften (15 %), CEF-/TEN-T-Zuschüsse (10 %). Eingebrachte Dienstbarkeiten, Erbbaurechte und Trassenrechte stärken die Eigenkapital- und Sicherheitenbasis für EIB/KfW/Projektanleihen, ersetzen aber keine Bau-Liquidität. Rechtliche und beihilferechtliche Prüfpunkte (SCE-Verordnung, Art. 107 AEUV/GBER/DAFI, CEF-/TEN-T-Open-Access, Bewertung von Sacheinlagen) sind in `docs/03` Abschnitt 3.1 und `data/cooperative_model.json` dokumentiert; es handelt sich um ein Strukturkonzept, nicht um Rechtsberatung.

**Baulos-0-Referenzrechnung:** Das Referenzsegment `baulos0_reference` in `data/cooperative_model.json` teilt den auf dem Welle-2-Ledger basierenden Verteilungsstrom auf `B0_AXIS` (0a Nordwest-Achse Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % Güter / 45 % Energie), `B0_FEUCHT_LOOP` (Offline-Loop Gewerbepark Feucht/A6, 20 % Güter / 20 % Energie) und `B0B_REGENSBURG` (0b Südost-Achse Sengenthal–A3–bayernhafen Regensburg, 30 % Güter / 35 % Energie) auf. Im deterministischen Fixture (`tests/cooperative_model.test.mjs`) bleiben die Gesamtausschüttungen exakt bei `G_netto + E_netto = 1etwa 3094 Mio. €` (Netzpool `45,673 Mio. €`); Max Bögl ist als `industrial_anchor` mit dem 860-m-Teststrecken-/Werk-Gleisanschluss-Referenzpfad erfasst, die 0b-Achse stärkt den Doppel-Hub Nürnberg + Regensburg gegen Donau-Niedrigwasser, und Mutationen an `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` und `tsb_capex` verändern keine Baulos-0-Ausschüttung. Die Logistikrollen umfassen die Schüttgutversorgung des Werks aus beiden Häfen (Nürnberg/GVZ und Regensburg) sowie die Elementelieferung an Baustellen, z. B. P2 nach Prag. Die Autobahn GmbH des Bundes ist als `highway_partner` (Randstreifen/Bündelungsflächen, § 9 FStrG-Koordination) mit zwei Beiträgen im Baulos-0-Referenzsegment vertreten; der Korridor bleibt ein vorbelasteter Bündelungskorridor mit reduziertem Klagerisiko (kein genehmigungsfreier Korridor). Die Baulogistik-Parameter (`data/cost_model.json#baulos0_logistics`) sind `pilot_only` (0a/0b) und berühren die Regel-CAPEX nicht.

## 6. Grenzen und offene Punkte

- Alle CAPEX-Werte sind Planungsannahmen; Ausschreibungsergebnisse und standortspezifische Baugrund-/Naturschutzprüfungen können erheblich abweichen. Die Spannweite 20–35 Mio. €/km im Rechner macht dieses Risiko sichtbar.
- Der NKI-Rechner ist eine vereinfachte, transparente Kosten-Nutzen-Überschlagsrechnung, keine vollständige BVWP-Bewertung (keine Reisezeit-, Erreichbarkeits- oder induzierten Effekte, keine Schattenpreise für Arbeit/Boden).
- **Rebound, Bauzeit und Abzüge:** Der ehrliche Modus weist Rebound (10 %), Stufe-9-Abzüge (13,36 %) und 3,5 Jahre Bauzeit separat sowie kombiniert aus; die Simulation zeigt Trichter, Backpressure und physikalische Kantenkapazität (5.760 LKW-Äq./Tag) separat.
- Der EU-Vollausbau ist als Obergrenze (Summe aller Netzsegmente) zu lesen und nicht als finanzierbares Einzelprogramm.
- Die urbane Kostenkritik (`src_03`) und der Nürnberger Projektstopp (`src_02`) sind bewusst als Gegenpositionen dokumentiert; sie stärken die Fokussierung auf intermodale Fernkorridore statt innerstädtischer Inselsysteme.

> **M7-Framing: `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.**

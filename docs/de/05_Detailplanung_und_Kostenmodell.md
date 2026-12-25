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

**Cargo-Abgrenzung (H2):** 10 % Steigung, 45 m Radius, 3,3/4,2 kWh/km und 0,27/0,87 €/km sind Passagier-TSB-/Straßenbahn-Referenzwerte; für TSB-Cargo (150 km/h, 180 Container/h, dokumentiert bis ~50 km) ist die Übertragung auf 150-km-Korridore offener technischer Validierungsbedarf. – **Zulassungsstatus (Nov. 2025):** Grundsätzliche Betriebsgenehmigung nach § 5 AMbG (EBA, 19.11.2025) liegt vor; streckenbezogene Planfeststellung (UVP, § 9 FStrG) und Übertragung der Cargo-Parameter auf lange Fern-/Doppel-Hub-Korridore bleiben im Zulassungs- und Prüfpfad. **Cargo-Parameter & Governance:** Die Aufständerung reduziert im Überland-Güterbetrieb Konflikte mit dem Straßenverkehr, ersetzt aber weder die streckenbezogene Planfeststellung noch den Nachweis der Schwerlast-/Cargo-Parameter (Trag-/Fahrweg-Linien- und Punktlasten inkl. Nutzlast-Schwerpunkt und dynamischer Überhöhungen bei 150 km/h, Luftspalt- und Magnetkraft-Reserven für Schwerlast-Container, Weichen-/Knoten-/Bremsenergie-Lastfälle, Windlast, Störfallfolgen) im Dauerbetrieb; eine Typ-/Cargo-Erweiterung liegt im Eigeninteresse des Herstellers, darf aber vergabe- und beihilferechtlich nicht mit der Genossenschafts-Governance vermischt werden.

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
- **NKI-Barwert (getrennt vom BCR):** **+360,6 Mio. €** im Basis-Szenario; der dimensionslose **BCR** beträgt **1,054** (Nutzen/Kosten). Mit 25 % Risiko-Puffer (einheitlich auf Basis-CAPEX inkl. Knoten = 4.593,75 Mio. €) wird der NKI negativ (−1.296,0 Mio. €, BCR 0,844). **Ehrlicher Modus:** Rebound 10 % → −338 Mio. €; Stufe-9-Abzüge inkl. Rebound (13,36 %) → −573 Mio. €; Bauzeit 3,5 J. → +240,4 Mio. €; kombiniert → −644,4 Mio. € (optionaler 3-Jahres-Ramp-up tiefer).
- **FRP-Einordnung:** Die Autobahn GmbH plant 2025–2029 rund 60 % ihres Gesamtbedarfs für reine Erhaltung ein; der Erhaltungsbedarf wächst um +69 % gegenüber 2021–2025 (`src_06`). Der Vergleich mit der Straße muss daher langfristige Erhaltungs- und Externalitätenpfade einbeziehen, nicht nur Erstinvestitionen.

**Monte-Carlo-Einordnung (M1, N = 10.000, Seed 20261225):** Der Punktwert +360,6 Mio. € (BCR 1,054) liegt am oberen Rand der eigenen Verteilung. Basis: NKI p10 −3.278, p50 −1.126, p90 +828 Mio. €; P(NKI > 0) = 23,4 %; Payback-Median 66,6 Jahre; CAPEX-Median 24,69 Mio. €/km. Mit 25 % Risikopuffer: P(NKI > 0) = 4,3 %; alle Multi-Utility-Optionen: 34,7 % (mit Puffer 7,4 %). Als isoliertes Güterprojekt ist der NKI in der Mehrzahl der Modellwelten negativ; die Tragfähigkeit hängt zentral an Sektorkopplung (Energie-Topf/HGÜ), Bündelung und dem stufenweisen Pilotstart (Baulos 0). Hinweis: 0,12 €/LKW-km externe Kosten sind eine eigene Modellannahme ohne externe Quelle und tragen rund 36 % des jährlichen NKI-Nutzens. Diskontierter TCO (1,8 %): TSB 6.627 vs. Schiene 17.971 Mio. € = +11,3 Mrd. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +7,25 Mrd. €. Der Personenverkehrsnutzen der NBS Dresden–Prag ist nicht enthalten (Vergleichsgrenze).

### 5.2 NKI/BCR-Trennung, ehrlicher Modus und Risikopuffer (Welle B)

| Kennzahl (P1, Basis) | Brutto-Referenz | Rebound 10 % | Stufe-9-Abzüge 13,36 % | Bauzeit 3,5 J. | Kombiniert (Abzug + Bauzeit) |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | +360,6 | −338,1 | −572,9 | +240,4 | −644,4 |
| BCR (Nutzen/Kosten) | 1,054 | 0,949 | 0,914 | 1,038 | 0,899 |

Der ehrliche Modus ist deterministisch in `js/economics.js` implementiert und durch `tests/simulation.test.mjs` abgesichert. Die TCO-Rechnung verwendet diskontierte Barwerte (1,8 %): TSB **6.627 Mio. €** vs. Schiene **17.971 Mio. €** = **+11,3 Mrd. €** (undiskontiert +16,6 Mrd. €). Die symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a.) ergibt **+7,25 Mrd. €** (60-Jahres-Vergleich, undiskontiert; diskontiert +5,63 Mrd. €). Der Personenverkehrsnutzen der NBS Dresden–Prag ist im Güter-Rechner nicht bewertet; der Vergleich ist eine Güter-Infrastrukturkosten-Gegenüberstellung, keine vollständige Bahnbewertung. Der Risiko-Puffer beträgt einheitlich **4.593,75 Mio. €** (25 % auf 3.675 Mio. € Basis-CAPEX inkl. Knoten).

## 5.1 Betriebswirtschaftliche Finanzierbarkeit (W1) & SCE-Cashflow-Bridge (W2)

**Strikte Trennung Volkswirtschaft / Betriebswirtschaft:** Die Volkswirtschaft bewertet ENPV/NKI und BCR bei 1,8 % bzw. 3,0 % mit Schattenpreisen (CO₂ + externe Kosten); die Betriebswirtschaft rechnet den realen Cashflow-Wasserfall bei **4,0 % real** (EC CBA Guide) mit Steuern, Re-CAPEX, Schuldendienst, DSCR und Funding Gap. Kapitalbasis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 Einheiten × 0,60 Mio. € = 300,0 Mio. €). `debtAmount = totalCapex × debt_share_pct/100` (Default 40 %, Annuität 30 J. zu 4,0 %), `grantAmount = totalCapex × grant_share_pct/100` (Default 10 %) und `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. Die 4 Baujahre folgen `construction_curve = [0,20, 0,35, 0,30, 0,15]` (t = 0..3); OPEX, Erlöse, Steuern, Rücklagen und Schuldendienst starten erst in Betriebsjahr 1 (t = 4), im ehrlichen volkswirtschaftlichen Modus wird auch der OPEX-Barwert erst ab Betriebsstart diskontiert. Re-CAPEX: Flotte + Leit-/Leistungselektronik (10 % `grossInfraCapex`) in Betriebsjahr 20 und 40, Stator-Komponenten (8 %) in Jahr 30; Steuer 30 % mit Verlustvortrag (lineare AfA Infrastruktur 60 J., Flotte 20 J.); Rückbau-Rücklage 0,15 % `grossInfraCapex` p. a. **DSCR-Zonen:** < 1,00 `breach` (Cash-Trap `distribution_locked = true`, FCFE = 0, `debtServiceShortfallMioEur > 0`); 1,00–1,19 `watch_below_covenant` (weder bankable noch gesperrt); ≥ 1,20 `bankable`. `fundingGapPct` ist durchgängig Prozentwert 0–100: `max(0, PV(CAPEX+ReCAPEX) − PV(EBITDA−Steuer−Rückbau)) / PV(CAPEX) × 100`.

| Kennzahl P1 (ehrlich, sofern nicht anders markiert) | Basis (ohne MU) | All-on (PV + HGÜ-Kofinanzierung + Fiber) |
|---|---:|---:|
| `totalCapex` (Mio. €) / davon Flotte | 3.975,0 / 300,0 | 3.675,0 / 300,0 |
| `debtAmount` (40 % `totalCapex`, Mio. €) | 1.590,0 | 1.470,0 |
| `grantAmount` (10 % `totalCapex`, Mio. €) | 397,5 | 367,5 |
| `equityAndAnchorAmount` (Rest, Mio. €) | 1.987,5 | 1.837,5 |
| Annuität 30 J. / 4 % (Mio. €/a) | 91,95 | 85,01 |
| EBITDA Betriebsjahr 1 (Mio. €) | 47,466 | 80,016 |
| Min-DSCR (Status) | 0,516 (`breach`, gesperrt) | 0,941 (`breach`, gesperrt) |
| FNPV(C) @ 4 % (Mio. €) | −3.396,566 | −2.457,738 |
| FIRR (%) | −3,395 | −0,754 |
| Funding Gap (Mio. € / %) | 3.396,566 / 80,101 % | 2.457,738 / 62,124 % |
| FCFE Betriebsjahr 1 (Mio. €) | 0 | 0 |

*Hinweis:* Basis Brutto (ohne 13,36 % Abzug): Min-DSCR 0,731 (`breach`), FNPV −2.998,616 Mio. €, Funding Gap 70,716 %, FCFE J1 = 0. All-on Brutto: Min-DSCR 1,174 (`watch_below_covenant`), FNPV −2.084,861 Mio. €, Funding Gap 52,699 %, FCFE J1 = 9,280 Mio. €. Alle Werte `[Modellannahme]`, reproduziert in `tests/simulation.test.mjs`.

### 5.1.1 SCE-Cashflow-Bridge (W2) und Verteilungsregeln

Die SCE-Schicht (Governance: `docs/03` Abschnitt 3.1; Parameter: `data/cooperative_model.json`; Engine: `js/cooperative_model.mjs`; Tests: `tests/cooperative_model.test.mjs`) verteilt ausschließlich **reale Cashflows** aus `cashflowLedger` (`js/economics.js#buildCashflowLedger`). Der Welle-2-`cost_ledger` (`js/power_core.mjs`) bleibt Wohlfahrts-, PV-/CAPEX-Referenz und Anti-Double-Counting-Audit; `transport_benefit` (CO₂-/externe Schattenpreise) ist für jede Ausschüttung gesperrt. Fehlt `cashflowLedger`, bricht die Funktion deterministisch ab (kein Legacy-Welfare-Payout-Modus).

| Cashflow-Zeile (`cashflowLedger`) | Disposition | Verwendung |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Güter-Topf (realer Netto-Cashflow) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energie-Topf |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Vorrangabzug vor jeder Ausschüttung |
| `transport_benefit` | `excluded_welfare_shadow` | Schattenpreis – für Ausschüttung gesperrt |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Wohlfahrts-/Systemkosten, nicht verteilt |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Kostensynergie, nicht verteilt |
| `tsb_capex` | `financing_reference_only` | Nur Finanzierungs-/Sicherheitenreferenz |

**Wasserfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − Steuer) / senior_debt_service`. Bei `DSCR < 1,0` oder `G_cash + E_cash <= SD` gilt `distribution_locked = true` und **alle** Teilnehmer-Ausschüttungen sind exakt 0. Sonst gilt `fcfe_distributable = max(0, cfads − SD)` und der Vorrangabzug wird standardmäßig `goods_first` vom Güter-Topf bedient (Rest inkl. negativem Güter-Cash aus dem Energie-Topf); alternativ `pro_rata` proportional zu den positiven Topfanteilen (`debt_service_allocation`). Es gilt stets `G_dist + E_dist = fcfe_distributable`. Zwei-Stufen-Pool (65 % direkt / 35 % Netzpool), Tranchen-Staffel (`T0 1,50 / T1 1,25 / T2 1,00`), Transfer-Reset, SCE-Stimmrechtsdeckel und Core-Cap (10 % T2 im direkten Energie-Topf) arbeiten unverändert auf `G_dist`/`E_dist`; die 100-%-FCFE-/Pool-Konservierung bleibt erhalten. Neue Invarianten: `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation`; Fault-Injections `welfare_in_goods_pot` und `payout_under_dscr_breach` müssen `guard.ok = false` auslösen.

**Deterministischer Nachweis (Fixture P1-Betriebsjahr, bankable):** `G_cash = 126,000`, `E_cash = 29,950`, `SD = 90,000`, DSCR `1,949` (`bankable`), `goods_first`: `G_dist = 36,000`, `E_dist = 29,950`, `fcfe_distributable = 65,950 Mio. €`; Netzpool `23,0825 Mio. €`; P1 gesamt `44,140104` / ALPS `21,809896 Mio. €`, Solidaritätstransfer P1 `−1,722396` / ALPS `+1,722396 Mio. €`; Core-Cap 5 % bindet in ALPS (Überschuss `0,188667`), 10 %/15 % nicht. Gegenprobe ehrlicher All-on-Cashflow: DSCR 0,941 < 1,0 → `distribution_locked = true`, alle Ausschüttungen 0; Brutto-All-on (Watch-Zone 1,174): `fcfe = 9,279754 Mio. €` vollständig aus dem Energie-Topf. Mutation von `transport_benefit` verändert keine Ausschüttung; `pv_energy_value` und `transport_opex` wirken genau einmal im jeweiligen Topf.

## 5.2 Eigener Baulos-0-Business-Case (W4, strikt getrennt von P1)

`data/cost_model.json#baulos0_business_case` ist ein eigenständiger Business Case für den Nukleus Bayern (**112,5 km** = 38,0 km 0a Nordwest + 6,5 km Feucht-Loop + 68,0 km 0b Regensburg) und fließt nicht in P1-Kennzahlen oder `computed_results` ein. Eigene Verkehrsbasis: 8.500 LKW/Tag (3.200 / 1.300 / 4.000 je Abschnitt), 350 Tage, 60 % Verlagerung; Pilot-Baulogistik-Bandbreite `[-2,0; -0,5]` Mio. €/km (Mittel −1,25 → 21,25 Mio. €/km), 3 Knoten à 150 Mio. €, Flotte 120 × 0,60 = 72,0 Mio. €; Multi-Utility: HGÜ-Kofinanzierung 2,0 Mio. €/km und Pacht 0,10 Mio. €/km/a, PV 1 MWp/km, Dark Fiber 40.000 €/km/a. Deterministische Werte (`computed`): Brutto-ENPV −2.253,1 Mio. € (BCR 0,522), ehrlich (13,36 % + Bauzeit) −2.519,8 Mio. € (BCR 0,445); `totalCapex` ehrlich 2.687,625 Mio. € (davon Flotte 72,0), `debtAmount` 1.075,05 Mio. €, Annuität 62,17 Mio. €/a, EBITDA J1 18,405 Mio. €, Min-DSCR 0,296 (`breach`, gesperrt), FNPV(C) @ 4 % −2.534,089 Mio. €, FIRR −5,967 %, Funding Gap 2.534,089 Mio. € / 89,908 %; Spanne der Baulogistik (20,5–22,0 Mio. €/km): ENPV ehrlich −2.373,3 bis −2.666,4 Mio. €. **Baulos 0 ist damit ohne Förderung/De-Risking nicht bankfähig** – genau dafür ist die zweiphasige Refinanzierungs-Kaskade (`data/cooperative_model.json#financing_layer.refinancing_cascade`, `docs/03` Abschnitt 4) ausgelegt.

### 5.2a W5-Bankability-Szenarien (DSCR-Pfad & T2-Reife)

W5 ergänzt eine explizite Sensitivitätsebene auf W1–W4. Die **W1-Referenzformel bleibt unverändert** (`debtAmount = 40 % × totalCapex`; eine höhere Zuschussquote allein ändert weder DSCR noch FNPV). Für die Zuschuss-Sensitivität reduziert der separate Modus `financing_mode = "debt_reducing_grant"` zuerst die Debt-Basis (`debtBase = max(0, totalCapex − grantAmount)`, `debtAmount = 40 % × debtBase`); der Zuschuss ändert den Projekt-FNPV/die Funding Gap vor Finanzierung nicht. **T2-Refinanzierungsreife** wird nur markiert, wenn `minDscr >= 1,20` und `distribution_locked === false`; das Pensionsfonds-Zielband ist `minDscr >= 1,25`.

| W5-Szenario (P1 All-on ehrlich, sofern nicht anders markiert) | Min-DSCR (Jahr 1) | DSCR-Status | T2-reif | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Referenz (Zuschuss 10 %, HGÜ-Pacht 0, Take-or-Pay 0 %) | 0,941 (0,941) | `breach`, gesperrt | nein | −2.457,7 | 62,1 % |
| `grant_share` 10–85 % im W1-Modus `contract_base` | 0,941 (unverändert) | `breach`, gesperrt | nein | −2.457,7 | 62,1 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | 1,345 / 1,883 / 3,138 | `bankable` | ja | −2.457,7 | 62,1 % |
| HGÜ-Pacht 30 Mio. €/a | 1,169 (1,294) | `watch_below_covenant` | nein | −1.916,5 | 48,3 % |
| HGÜ-Pacht 60 Mio. €/a | 1,416 (1,612) | `bankable` | ja | −1.475,5 | 37,3 % |
| Take-or-Pay-Uplift 15 % / 20 % | 1,168 / 1,243 | `watch` / `bankable` | nein / ja | −2.094,0 / −1.986,8 | 53,0 % / 50,2 % |
| Kombiniert: HGÜ-Pacht 30 + Take-or-Pay 15 % | 1,327 | `bankable` | ja | −1.626,9 | 41,1 % |
| Kombiniert: `debt_reducing_grant` 50 % + Pacht 30 + Take-or-Pay 15 % | 2,643 | `bankable` | ja | −1.722,1 | 43,5 % |

**Break-even-Schwellen für `Min-DSCR >= 1,20` (Bisektion):** P1 All-on: Zuschuss 21,5624 % (`debt_reducing_grant`), HGÜ-Pacht 33,7789 Mio. €/a, Take-or-Pay-Uplift 17,1423 %. P1 Basis: Zuschuss 56,9820 %, Pacht 75,9681 Mio. €/a, Take-or-Pay 59,2040 %. **Baulos 0 (112,5 km, ehrlich):** Referenz-Min-DSCR 0,296; `contract_base`-Zuschüsse 10–85 % bleiben 0,296; `debt_reducing_grant` 70 % = 0,987 (nicht reif), 85 % = 1,974 (reif), Break-even-Zuschuss 75,3305 %; Default-HGÜ-Pacht 11,25 Mio. €/a; Break-even-Pacht 78,1724 Mio. €/a; Break-even-Take-or-Pay 147,941 % (allein nicht realistisch); kombiniert `debt_reducing_grant` 70 % + Pacht 30 + Take-or-Pay 15 % erreicht Min-DSCR 2,356 (T2-reif).

**MC-Ergebnisse (N = 10.000, P1 All-on ehrliche Basisvariablen):** `w5_grant_reduces_debt` (50 %) `P(DSCR >= 1,2) = 70,3 %`, FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) `P(DSCR >= 1,2) = 44,8 %`, FNPV-P50 −2.174,3 Mio. €; `w5_take_or_pay_floor` (+20 %) `P(DSCR >= 1,2) = 32,0 %`, FNPV-P50 −2.422,1 Mio. €. **Konsequenz:** Baulos 0 bleibt ein Förder-/Pilotkorridor ohne T2-Bond-Case; P1 All-on wird erst in Szenarien mit verifiziertem `Min-DSCR >= 1,20`, ohne Distribution Lock und idealerweise im Pensionsfonds-Zielband ≥ 1,25 zum T2-Refinanzierungskandidaten. Daten: `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`, `scripts/run_uncertainty.py`, Tests in `tests/simulation.test.mjs`.

### 5.2b Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` trennt den Speditionstarif explizit in drei Bausteine: **Infrastruktur-Slot/Maut** (Default 26 ct/km, Band 20–35 ct/km, Güter-Topf), **Traktion & Leitbetrieb** (Default 18 ct/km, Band 14–28 ct/km, ohne Fahrerlohn) und **Terminal-Handling** (Default 35 €/Container, Band 25–55 €, umgelegt auf die Korridorlänge). Der Rechnerwert `routePriceCtPerKm = 26` ist damit ausdrücklich nur der Slot, nicht der Gesamtpreis. Take-or-Pay-Staffeln: `spot` 0 %, `anchor_commit` ab 30 % Grundkontingent 5 % Slot-Rabatt, `multi_year_take_or_pay` ab 60 % 10 % Slot-Rabatt; Rückvergütungen laufen ausschließlich über Güter-Punkte ohne parallelen Kostenabzug.

| Kennzahl | P1 (150 km) | Baulos 0 (112,5 km) |
|---|---:|---:|
| Slot / Traktion / Handling-Anteil (ct/km) | 26,0 / 18,0 / 23,3 | 26,0 / 18,0 / 31,1 |
| All-in Spot (ct/Container-km) | 67,33 | 75,11 |
| All-in Anchor 30 % (−5 % Slot) | 66,03 | 73,81 |
| All-in Take-or-Pay 60 % (−10 % Slot) | 64,73 | 72,51 |
| Gesamtkosten Spot je Container (€) | 101,00 | 84,50 |
| Break-even-Distanz vs. Diesel-Lkw (Spot, Bereich; distanzunabhängig) | 36,5–38,5 km | 36,5–38,5 km |
| Break-even-Distanz vs. mautfreier E-Lkw bis 2031 (Spot) | 57,2–62,3 km | 57,2–62,3 km |

**E-Lkw-Gegenprobe (Mautbefreiung bis 30.06.2031):** Im reinen Mautvergleich liegt der TSB-Slot mit 26 ct/km um 8,8 ct/km unter der Diesel-Maut Klasse 1 (34,8 ct/km) und um 0,9 ct/km unter Klasse 4 (26,9 ct/km), aber 26 ct/km über dem mautfreien E-Lkw (0 ct/km). Unter der Annahme, dass die Mautbefreiung 1:1 auf die Lkw-Gesamtkosten wirkt (`[Modellannahme]`), steigt die Break-even-Distanz von rund 37 km auf rund 60 km; auf der 150-km-Referenz bleibt der TSB-All-in-Tarif mit ~67 ct/km dennoch deutlich unter dem Diesel-Lkw (~1,38 €/km) und auch unter dem abgeleiteten mautfreien E-Lkw-All-in (~1,03 €/km). Die Break-even-Spanne über Handling-, Traktions- und Straßenbandbreiten (alle Staffeln) reicht je nach Annahme von ca. 24–68 km (Diesel) bzw. 37–119 km (mautfreier E-Lkw) – die Tarifannahmen sind daher im Outreach und in der Sensitivitätskurve offen zu prüfen. Reproduktion über `computeShipperTariff()` in `js/economics.js`, Fixture in `tests/simulation.test.mjs`.

**Zeitscheibe statt Dauerrabatt (Bank-/Investoren-Review):** Die Mautbefreiung bis 30.06.2031 wird ausschließlich als befristete Ramp-up-Sensitivität im Fenster Jahre 1–5 geführt (`horizon_treatment`, `affects_fcfe = false`, `affects_dscr = false`, kein pauschaler Abzug auf `route_price_ct_per_km`). Nach dem 30.06.2031 ist der Post-Window-Satz bewusst offen (`e_truck_toll_after_window_ct_per_km = null`): `deltaVsETruckTollCtPerKm` und der E-Lkw-Break-even bleiben dann `null` (`postWindowTollPending = true`), statt still gegen `0,0` zu rechnen; Sensitivitäten sind z. B. 26,9 ct/km (CO₂-Klasse 4) oder der volle Mautanker 34,8 ct/km. Für die T2-Pensionsfonds-Argumentation ist die Befreiung ein kurzfristiges Ramp-up-Risiko, das über Take-or-Pay-Verträge, HGÜ-Pacht und Zuschüsse abgefedert wird; die 30–60-jährige Rendite hängt an den strukturellen Treibern Durchsatz, OPEX, HGÜ-Pacht und Schuldendienst.

## 5.1a Genossenschaftliche Verteilungs- und Finanzierungsschicht (Kurzreferenz)

Die frühere Welle-2-Netting-Tabelle (`goods_pot_netting`/`energy_pot`) ist durch die Cashflow-Bridge in Abschnitt 5.1.1 ersetzt. Die Finanzierungsschicht (`financing_layer.instruments`) bleibt indikativ: SCE-Geschäftsanteile/Sacheinlagen 35 %, Vorzugsanteile/grüne Infrastruktur-Anleihen ohne Stimmrechtsdominanz 40 %, nachrangige/gedeckelte öffentliche Ankeranteile 15 %, CEF-/TEN-T-Zuschüsse 10 %; CAPEX bleibt reine Sicherheiten- und Finanzierungsreferenz. Rechtliche und beihilferechtliche Prüfpunkte (SCE-Verordnung, Art. 107 AEUV/GBER/DAFI, CEF-/TEN-T-Open-Access, Bewertung von Sacheinlagen) sind in `docs/03` Abschnitt 3.1 und `data/cooperative_model.json` dokumentiert; es handelt sich um ein Strukturkonzept, nicht um Rechtsberatung.

## 6. Grenzen und offene Punkte

- Alle CAPEX-Werte sind Planungsannahmen; Ausschreibungsergebnisse und standortspezifische Baugrund-/Naturschutzprüfungen können erheblich abweichen. Die Spannweite 20–35 Mio. €/km im Rechner macht dieses Risiko sichtbar.
- Der NKI-Rechner ist eine vereinfachte, transparente Kosten-Nutzen-Überschlagsrechnung, keine vollständige BVWP-Bewertung (keine Reisezeit-, Erreichbarkeits- oder induzierten Effekte, keine Schattenpreise für Arbeit/Boden).
- **Rebound, Bauzeit und Abzüge:** Der ehrliche Modus weist Rebound (10 %), Stufe-9-Abzüge (13,36 %) und 3,5 Jahre Bauzeit separat sowie kombiniert aus; die Simulation zeigt Trichter, Backpressure und physikalische Kantenkapazität (5.760 LKW-Äq./Tag) separat.
- Der EU-Vollausbau ist als Obergrenze (Summe aller Netzsegmente) zu lesen und nicht als finanzierbares Einzelprogramm.
- Die urbane Kostenkritik (`src_03`) und der Nürnberger Projektstopp (`src_02`) sind bewusst als Gegenpositionen dokumentiert; sie stärken die Fokussierung auf intermodale Fernkorridore statt innerstädtischer Inselsysteme.

> **M7-Framing: `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben (Szenario-Inputs), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.**

### P0-2 Energiebilanz, Brutto-OPEX & Ledger-Trennung

`calculator.financial.opex_base = "gross_capex"`: OPEX wird auf Brutto-CAPEX berechnet, damit die HGÜ-Kofinanzierung (Finanzierungs-/Transfergröße, `is_welfare_resource_saving: false`) die Instandhaltung nicht senkt. `calculator.multi_utility_capex` weist PV-Module (75 Mio. €), Batteriespeicher (120 Mio. €), Netzanschluss (15 Mio. €) und Leerrohre (5 Mio. €) für den P1-Referenzfall explizit aus; `calculator.energy_balance_params` bilanziert Traktionsenergie (3,3 kWh/km), Hilfsbetriebe (15 %), Strompreis (0,14 €/kWh) und PV-Ertrag (950 kWh/kWp·a). Die Jahresdeckung wird ohne Zeitreihen-/Batterieprofil nur als `unverified_annual_ratio` geführt (`self_consumption_mode: "time_resolved_pending"`). Im Wohlfahrts-Ledger ist `pv_energy_value` als `private_revenue_or_transfer` isoliert und nicht mehr in `W` enthalten.

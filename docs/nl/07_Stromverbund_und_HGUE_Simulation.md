# TSB Europa-Backbone – Stroomnetkoppeling, HVDC-laag en gekoppelde sectorkoppelingssimulatie

> **Openbaar planningsdeel:** Dit document beschrijft het deterministische stroomnetkoppelings- en sectorkoppelingsmodel van de kaart (`map.html`) en van het paper (`paper.html`). Alle netparameters, reactanties, zonebalansen, convertervermogens, batterijen en sectorbelastingsaannames zijn **modelaannames [Modelaanname]** (`src_18`, `src_20`, `src_21`, `src_22`) en geen netwerksimulatie van de transmissienetbeheerders.

## 1. Doel en architectuur

Het platform breidt de goederenvervoersimulatie uit met een schakelbare **laag voor stroomtracés en HVDC-koppeling** („Stroomnetkoppeling & HVDC (525 kV)") evenals een **gekoppelde sectorkoppelingssimulatie** tussen TSB-goederenstroom en stroomnet. Het leidende idee blijft **„beter ÉN slechter"**: naast ontlasting en zelfvoorziening worden convertersaturatie, **Ringstroom (loop flow)**, overbelastingen van 380-kV-koppelleidingen en geforceerde productiebeperking (curtailment) openlijk getoond.

De implementatie blijft volledig statisch en zonder build-stap:

| Bouwsteen | Bestand | Taak |
|---|---|---|
| Netgegevens | `data/power_grid.json` | Zones, converters, baseline-HVDC, 380-kV-koppelleidingen, TSB-HVDC-randen (fase 1–9), belastingsscenario's, modelparameters |
| Simulatie-engine | `js/power_simulation.js` | DC-vermogensstroom (B-theta), sectorkoppeling, saturatie/curtailment, Redispatch-ontlasting, N-1-herverdeling |
| Live-collector | `scripts/fetch_live_power.py` | Energy-Charts `public_power` en `cbet`, schrijft `power_snapshot` in `data/live_snapshot.json` |
| Kaart-UI | `map.html`, `js/app.js`, `css/style.css` | Lagen, 4 presets, 4 KPI's, popups, N-1-klik, GeoJSON-export, tab 07 |
| Paper | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Afb. 7 in subhoofdstuk 5.1, 3 inline live-KPI's uit `power_snapshot` |
| Teksten | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | Alle nieuwe UI-, popup-, legenda- en presetteksten tweetalig |

## 2. Datamodel `data/power_grid.json`

### 2.1 Baseline-HVDC (bestaand & NEP-/TYNDP-planning)

De baseline beeldt bestaande en geplande HVDC-verbindingen met afgeronde nominale vermogens en steunpunten af (`src_21`, `src_22`). Elke rand eindigt op eigen converterknooppunten die via een converter-interface aan de betreffende netzone zijn gekoppeld.

| Rand | Nominaal vermogen | Status | Rol in het model |
|---|---|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | NEP-planning | Noord-zuid-ruggengraat DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | NEP-planning | Oost-zuid-ruggengraat DE |
| A-Nord / Ultranet (Noordzee – Osterath – Philippsburg) | 2,0 GW | NEP-planning | Noordzee-wind richting west/zuid |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | bestaand | Noorwegen-compensatie |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | bestaand | Noordzee-interconnector |
| Baltic Cable (Lübeck – Arrie, SE) | 0,6 GW | bestaand | Scandinavië-koppeling |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | bestaand | West-koppeling |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | bestaand | Pyreneeën-koppeling |

### 2.2 380-kV-AC-koppelleidingen en ringstromen (loop flows)

**Ringstroom (loop flow)** wordt zichtbaar via centrale grenskoppelpunten die de netzones verbinden:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Straatsburg, 3,0 GW).
- Aanvullende grenskoppelingen (o.a. DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) evenals binnenlandse 380-kV-backboneranden (DE Noord–Oost/West, DE West–Zuid, DE Oost–Zuid, PL Noord–Midden, IT Noord–Zuid) sluiten het net voor N-1-omleidingen en loop-flow-paden.
- Alle capaciteiten zijn afgeronde **modelaannames** (`src_21`, `src_22`, `src_18`); de reactanties zijn synthetische planningswaarden.

### 2.3 TSB-gekoppelde 525-kV-HVDC-randen (fase 1–9)

Langs de TSB-uitbouwfasen ontstaan 33 gekoppelde 525-kV-randen. Elke rand draagt uniform:

- `hvdc_capacity_gw`: **2,0 GW** [Modelaanname]
- `pv_mwp_per_km`: **1,0 MWp/km** [Modelaanname] (750-V-DC-geleidingsbaan-PV, `src_18`)
- `stage`: 1–9 (activering met de betreffende TSB-uitbouwfase)
- `network_ref`: referentie naar pilot-/ruit-/dwarsverbindingscorridors (bijv. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Voorbeelden: fase 1 P1 Dresde–Praag (150 km) en P4b Rotterdam–Duisburg (205 km); fase 2 P2 Neurenberg–Pilsen–Praag (282 km) en P3 Neurenberg–Stuttgart (200 km); fase 3 Boheemse ruit (Neurenberg–Dresde–Praag–Wenen–Neurenberg, Linz–München); fase 4 Z3 Haven–binnenland en Z10 Donau–Adrië; fase 5 P7 Hamburg–Berlijn–Warschau en P6 Gdańsk–Warschau; fase 6 Z4/Z9 Berlijn–Brno–Katowice–Praag; fase 7 Z2/Z5/P10 Frankfurt–Bazel–Lyon–Turijn, Bazel–Milaan, Verona–Wenen; fase 8 P5 Barcelona–Marseille, Parijs–Frankfurt, Milaan–Napels; fase 9 Balkan-/Zwarte Zee-assen en dwarsverbindingen (Boedapest–Belgrado–Sofia–Piraeus, Boedapest–Constanța–Sofia, Brno–Katowice, Frankfurt–Lehrte, Parijs–Duisburg).

### 2.4 Multi-terminal HVDC-converterknooppunten

De converterknooppunten zijn gekoppeld aan reële TSB-terminals (o.a. Neurenberg-Feucht, Dresde, Praag, Hamburg, Rotterdam, Gdańsk, Wenen, Lyon, Milaan evenals Lehrte, Duisburg, Stuttgart, Frankfurt, Berlijn, Warschau, Katowice, Brno, Linz, München, Boedapest, Bazel, Turijn, Triëst, Verona, Parijs, Marseille, Barcelona, Napels, Belgrado, Sofia, Piraeus, Constanța). Elk knooppunt bezit:

- `converter_gw`: convertervermogen (2,0–3,2 GW per TSB-locatie; 0,6–4,0 GW bij baseline-eindpunten)
- `battery_mwh`: terminalbatterijbuffer (200–600 MWh op TSB-locaties, 0 MWh op baseline-eindpunten)
- `zone`: toegewezen netzone (bijv. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Modelparameters ([Modelaanname])

| Parameter | Waarde | Bron / opmerking |
|---|---:|---|
| TSB-HVDC-capaciteit per rand | 2,0 GW | `src_18`, `src_21` |
| Geleidingsbaan-PV | 1,0 MWp/km | `src_18` |
| TSB-tractie | 3,3 kWh/km | `src_01` |
| Portaalkranen | 1,8 kWh/TEU | `src_18` (modelaanname) |
| Megawatt-laadsysteem (MCS) | 12 % van de verlegde vrachtwagens × 180 kWh | `src_18` (modelaanname) |
| Batterijbuffer | 85 % bruikbaar over 4-uursvenster | `src_18` (modelaanname) |
| Redispatch-kostenbenadering | 120 €/MWh × 1.200 h/jaar | `src_18` (modelaanname) |
| Converter-interface-reactantie | 0,02 p.u. | `src_21` (modelaanname) |

## 3. Simulatie `js/power_simulation.js`

### 3.1 DC-vermogensstroombenadering (B-theta)

Het net wordt als graaf van 23 netzones en de actieve converterknooppunten gemodelleerd. Elke rand bezit een capaciteit en een relatieve reactantie; de susceptantie wordt capaciteitsgewogen gevormd (`b = Capaciteit / Reactantie`), zodat hoge nominale vermogens ook hogere belastingsaandelen dragen. Voor elke samenhangende component wordt de gereduceerde Laplace-vergelijking `B·θ = P` met Gauss-eliminatie en kolompivotering opgelost; een slackknooppunt fixeert het hoekreferentieniveau. Randstroom en belasting volgen als:

- `f_ij = b_ij · (θ_i − θ_j)` in GW
- `load_pct = |f_ij| / capacity_gw · 100`

Knooppuntinjecties zijn positief voor overschot en negatief voor belasting. Het sector-nettoeffect uit geleidingsbaan-PV en TSB-belasting wordt over de actieve TSB-converters verdeeld (evenredig aan `converter_gw`), zodat goederen- en stroomsimulatie gekoppeld zijn. Eilanden of niet-compenseerbare deelnetten worden herkend en als productiebeperking/lastafworp weergegeven.

### 3.2 Sectorkoppeling: TSB-belasting ↔ geleidingsbaan-PV

Uit de goederensimulatie (`js/simulation.js`) worden per uitbouwfase en regelaarstand overgenomen:

- **Goederenstroom:** Som `loadLkw × km` over alle actieve TSB-randen → voertuig-km/dag; daaruit `Tractie [MW] = Voertuig-km/dag × 3,3 kWh/km / 1.000 / 24`.
- **Portaalkranen:** `TEU/dag` van alle aangesloten, niet-uitgevallen terminals × 1,8 kWh/TEU / 1.000 / 24.
- **Regionale E-vrachtwagens met MCS-laadpunten:** `servedLkw/dag × 12 % × 180 kWh / 1.000 / 24`.
- **Geleidingsbaan-PV:** `TSB-km × 1,0 MWp/km × Capaciteitsfactor` (750-V-DC, bifaciale modules).
- **Terminalbatterijen:** Som `battery_mwh` actieve TSB-converters × 0,85 / 4 h als buffervermogen.

De **zelfvoorzieningsgraad** is:

`Zelfvoorziening [%] = (min(Belasting, PV) + min(Belasting − min(Belasting, PV), Batterijvermogen)) / Belasting × 100`

De capaciteitsfactor van de PV bedraagt in de presets `wind_north` 0,10, `solar_south` 0,72 en `dunkelflaute` 0,03; in de live-preset wordt hij afgeleid uit de Duitse zonne-opwekking van de `power_snapshot` (`0,10 + Solar_GW / 45`, begrensd op 5–75 %). Het verschil `PV − Belasting` wordt als netto-invoeding resp. extra belasting aan de TSB-converters gegeven.

### 3.3 Convertersaturatie, productiebeperking (curtailment) en Redispatch-ontlasting

- Overschrijdt de doorvoer van een converter zijn `converter_gw` of een rand zijn nominale vermogen (`load_pct > 100`), dan schakelt de weergave naar **waarschuwingsmagenta** (`#ff2d95`). De overschrijding wordt in MW als **Productiebeperking (curtailment)** weergegeven. Om dubbele telling te voorkomen wordt de overschrijding van een HVDC-/TSB-rand die aan een al verzadigde converter hangt, slechts één keer geteld.
- De **ontlasting via Redispatch (congestiemanagement)** wordt via een tegenscenario zonder TSB-gekoppelde 525-kV-randen berekend: `Ontlasting [GW] = Knelpuntvolume_zonder_TSB − Knelpuntvolume_met_TSB`. Aan de monetarisering ligt `120 €/MWh × 1.200 h/jaar` ten grondslag ([Modelaanname], `src_18`). Negatieve waarden worden eerlijk als extra belasting weergegeven.

### 3.4 Belastingsscenario's (presets)

| Preset | Beschrijving | Typisch effect |
|---|---|---|
| `live` | Live-belastingsgeval uit `power_snapshot` (Energy-Charts), fallbackwaarden bij API-uitval | Matige belasting, live-KPI's in het paneel |
| `wind_north` | Sterke wind noord met noord-zuidstress en ringstromen via PL/CZ in fase 0–3 | Hoge HVDC-/converterbelasting, curtailment, positieve Redispatch-ontlasting met TSB-uitbouw |
| `solar_south` | Zonnemiddag zuid met hoge geleidingsbaan-PV | Hoge zelfvoorzieningsgraad (tot 100 %), geringe netknelpunten |
| `dunkelflaute` | Europese dunkelflaute met compensatie via interconnectors | Lage zelfvoorziening, hoge importbelasting op NordLink/NorNed/Baltic Cable, knelpunten eerlijk zichtbaar |

### 3.5 N-1-uitvaltest (click-to-fail)

In de bestaande storingsmodus kunnen bovendien HVDC-/380-kV-randen en converters per klik worden uitgeschakeld. Uitgevallen randen worden rood gestreept weergegeven, uitgevallen converters rood gemarkeerd; de B-theta-oplossing verdeelt de stroom live via naburige HVDC- en 380-kV-paden om. Via URL-parameters zijn uitvallen reproduceerbaar: `fail=power:hvdc_suedlink` of `fail=converter:cv_nue`.

## 4. Live-energiedaten `scripts/fetch_live_power.py`

De collector gebruikt uitsluitend de Python-standaardbibliotheek (`urllib.request`, `json`, `datetime`) en vraagt zonder API-key af:

- `https://api.energy-charts.info/public_power?country=<cc>` voor `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (wind- en zonne-opwekking in GW, som van de windseries incl. offshore)
- `https://api.energy-charts.info/cbet?country=de` voor grensoverschrijdende stromen (netto-export per buurland)

Het resultaat wordt als object `power_snapshot` in `data/live_snapshot.json` geschreven, **zonder** de bestaande snelweggegevens te overschrijven. Het bevat `generated_at`, `status` (`"ok"` of `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` per land (zowel onder `countries.<cc>` als als landenmaps) evenals foutmeldingen. Bij timeout, HTTP-fout of `--offline` worden plausibele fallbackwaarden ([Modelaanname]) geschreven en `status: "fallback"` gezet. De bestaande workflow `.github/workflows/live-data.yml` roept de collector aanvullend op de verkeerscollector aan; de trigger `gh workflow run pages.yml --ref main` blijft ongewijzigd.

## 5. Integratie in kaart, paper en export

- **Laag:** selectievakje „Stroomnetkoppeling & HVDC (525 kV)" (standaard uit) of URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Paneel:** 4 presetknoppen en 4 KPI's: gemiddelde HVDC-belasting, zelfvoorziening geleidingsbaan-PV, curtailment (MW), overbelaste converters/koppelleidingen; daaronder belastingverdeling en Redispatch-ontlasting (GW / mln. €) evenals snapshotstatus.
- **Popups:** klik op HVDC-rand, 380-kV-koppelleiding of converter toont type, stroom/nominaal vermogen, belasting, lengte, evt. geleidingsbaan-PV, curtailmentbijdrage, batterij en bronnen. Alle teksten lopen via `tr()` en `Intl.NumberFormat`.
- **Paper:** subhoofdstuk 5.1 vult **afb. 7** aan (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) evenals drie inline live-KPI's uit `power_snapshot` (wind DE, zon DE, netto-export DE) via `i18n/*/paper.json`.
- **GeoJSON-export:** actieve stroomnetkoppelingsfeatures (`power_edge`, `power_converter`) met stroom, belasting, saturatie, curtailment en bronnen evenals `power_kpis`/`power_sector` op topniveau.
- **Documentatie:** tab 07 in de conceptmodal laadt `docs/<lang>/07_Stromverbund_und_HGUE_Simulation.md`.

## 6. Voorbeeldige modelbevindingen

Met de huidige fallback-snapshot en standaardregelaars (fase 5, wind sterk noord) toont het model circa 49 % gemiddelde HVDC-belasting, ca. 26 % zelfvoorziening en circa 2.300 MW curtailment bij overbelaste converters; in het scenario `solar_south` stijgt de zelfvoorziening in fase 7–9 naar 100 %, terwijl `dunkelflaute` de importafhankelijkheid via NordLink, NorNed en Baltic Cable met knelpunten openlegt. Een N-1-uitval van SuedLink verhoogt de curtailmenthoeveelheid zichtbaar en belast de resterende noord-zuidpaden – de HVDC-ruit is dus niet automatisch redundant. De waarden zijn deterministische modelresultaten, geen prognoses.

## 7. Grenzen en bronnen

Het model is een **DC-vermogensstroombenadering** met afgeronde capaciteiten en synthetische reactanties; het vervangt noch de load-flowberekening noch de netveiligheidsanalyse van de transmissienetbeheerders. Batterijen worden als 4-uursbuffer gemodelleerd, niet als tijdsopgeloste opslagdispatch. De Energy-Charts-API kan tijdelijk onbereikbaar zijn; dan grijpt de gedocumenteerde fallback.

| Bestand / veld | Inhoud | Bronnen |
|---|---|---|
| `data/power_grid.json` | Zones, 48 converters, 8 baseline-HVDC, 31 AC-randen, 33 TSB-HVDC-randen, 3 presets + live-model | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` in `data/live_snapshot.json` incl. fallback | `src_20` |
| `js/power_simulation.js` | B-theta-stroom, sectorkoppeling, curtailment, Redispatch, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | Dit document | – |

> **M7-kadering: `reliefRules` en `tsbShiftPct` zijn exogene verleggingsinvoer (scenario-inputs), geen endogeen vraag-, routekeuze- of elasticiteitsmodel; het model toetst deterministisch routing, bundeling, fysieke randcapaciteit, knelpunten en backpressure.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.

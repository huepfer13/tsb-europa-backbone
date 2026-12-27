# TSB Europa-Backbone – Multi-utility-corridor en geologisch-topologische contourtracering

> **Openbaar architectuurdeel:** Dit document beschrijft uitsluitend algemene, openbare plannings- en techniekbouwstenen. Persoons-, werkgevers- of opdrachtgerelateerde gegevens en vertrouwelijke gespreksdocumenten maken geen deel uit van deze repository.

## 1. Van verkeerstracé naar multi-utility-platform

Een verhoogde TSB-geleidingsbaan is meer dan een goederenvervoerlijn: dragers, pijlers en tracésleuf bieden beschermde ruimte voor leidingen, energie en sensortechniek. Worden deze medegebruiken vanaf het begin meegepland, dan delen goederenvervoer, transmissienetbeheerders, telecomaanbieders en gemeentelijke nutsvoorzieners de grondwerk-, vergunnings- en grondverwervingskosten. Het tracé wordt daarmee een **refinancierbare infrastructuurplatform**.

Alle volgende kengetallen zijn **planningsaannames [Modelaanname]** (`src_18`) en variabel in de kostenrekenmachine van het paper. Zij zijn geen aanbiedingen, toezeggingen of contracten van netbeheerders, telco's of gemeenten.

### 1.1 Fotovoltaïsche energie op de geleidingsbaan (750-V-DC-synergie)

- **Principe:** Het TSB-geleidingsbaansysteem werkt met 750 V gelijkstroom; fotovoltaïsche energie levert eveneens DC. Bifaciale modules aan de zijflanken van de geleidingsbaan of een lichte gedeeltelijke overkapping voeden via lokale DC/DC-omvormers en bufferbatterijen direct in de onderstations in – zonder dure omvormer- en netoverdrachtsverliezen.
- **Potentieel:** Bij circa 5–6 m² moduleoppervlak per lopende meter dubbele baan worden **0,8–1,2 MWp/km** aangenomen (`src_18`). Voor de 150-km-pilotcorridor P1 geeft dat bij 1,0 MWp/km en 950 vollasturen circa **142,5 GWh/jaar** – genoeg om een aanzienlijk deel van de 24/7-cargo-baselaststroom lokaal op te wekken.
- **Constructief neveneffect:** De overkapping beschermt de geleidingsbaan tegen sneeuw, ijs en vallend loof.
- **Voorwaarden:** Hogere windbelastingen moeten vanaf het begin in de pijler- en funderingsstatica worden meegerekend; langs autosnelwegen is verblindingsvrij glas verplicht.

### 1.2 HVDC / hoogspanningsgelijkstroom-tracés (525 kV) – de grootste cofinancieringshefboom

Het meeleggen van een **525-kV-verbinding voor HVDC / hoogspanningsgelijkstroom** lost twee knelpunten in één vergunningsprocedure op: goederentransit en stroomtransport. Als medefinanciers komen de transmissienetbeheerders **50Hertz, TenneT, Amprion en TransnetBW** in aanmerking.

| Optie | Voordeel | Aandachtspunt |
|---|---|---|
| **Gemeenschappelijke pijler-tracésleuf (voorkeur)** | Grondkabel in de sowieso beveiligde onderhouds- en funderingsstrook; omzeilt gewichts- en voegproblemen op de brug; bespaart onteigening en milieutoetsen | Toegang voor netbeheerder en TSB-onderhoud strikt scheiden |
| **Kokerligger (op pijlers)** | Beschermd kabelkanaal, onderhoud/koeling/foutopsporing zonder opgraven | Hoog kabelgewicht, thermische uitzetting aan elke liggervoeg, zware moffen elke 1–2 km |

**Elektromagnetische compatibiliteit:** HVDC veroorzaakt statische magneetvelden (geen 50-Hz-wisselveld); de beïnvloeding van de TSB-besturingstechniek is daardoor beter beheersbaar dan bij driefasige wisselstroom. Gescheiden bedrijfs- en onderhoudstoegangen blijven verplicht.

**Modelaanname:** Cofinanciering door de transmissienetbeheerder (TNB) van **2,0 mln. €/km** (bandbreedte 1,0–3,0 mln. €/km, `src_18`) – voor P1 (150 km) komt dat overeen met **300 mln. €** of circa 8,2 % van de basis-CAPEX. De effectieve netto-CAPEX daalt van 3.675 naar 3.375 mln. € (24,5 → 22,5 mln. €/km incl. knooppunten).

### 1.3 Hogesnelheidsglaskabel / dark fiber

Voor de TSB-besturing ligt sowieso glasvezel in de geleidingsbaan. Extra **kabels door buizen (speedpipes/dark fiber)** in de kokerligger veroorzaken bij de bouw slechts marginale meerkosten, maar creëren een **veilig tegen graafwerk, hoogbeschikbaar ultra-low-latency-backbone** tussen grote economische regio's. Aanbieders van telecommunicatie en datacenterexploitanten betalen pachten voor dergelijke beschermde tracés.

**Modelaanname:** Pacht **40.000 €/km/jaar** (bandbreedte 25.000–70.000 €/km/jaar, `src_18`) → voor P1 **6,0 mln. €/jaar** lopende inkomsten.

### 1.4 Lokale warmtenetten / anergienetten (plaatselijk)

Klassieke stadsverwarming over 300 km open veld is wegens warmteverliezen, buisgewicht en thermische uitzetting onrendabel. Zinvol zijn **koude stadsverwarmings- of anergienetten** uitsluitend op **5–25 km lange agglomeratie- en bedrijventerreintrajecten** – bijvoorbeeld restwarmte uit industrie, afvalverbrandingscentrales, datacenters of geothermie direct naar steden en logistieke parken (bijv. Neurenberg/Feucht). Lichte composietbuizen kunnen in de pijlersleuf of drager worden gevoerd.

**Modelaanname:** 0,8 mln. €/km/jaar nutspotentieel op geschikte 5–25-km-trajecten (`src_18`). Voor de 150-km-langeafstandscorridor P1 is deze bouwsteen **niet** meegenomen; hij wordt locatiespecifiek in de knooppuntplanning getoetst.

### 1.5 Structurele gezondheidsmonitoring (SHM)

Geïntegreerde pijlersensortechniek (trilling, helling, zetting) waarborgt de aangenomen **levensduur van 60–80 jaar** voorspellend: funderingszettingen, eigenfrequentieverschuivingen, temperatuurspanningen of luchtspleetafwijkingen worden herkend voordat schade of exploitatiestoringen ontstaan. De SHM-kosten zijn in de OPEX-aanname begrepen (`src_18`); verdergaande sensortechniek- of samenwerkingsconcepten zijn geen onderwerp van dit openbare document.

### 1.6 Interaction in the cost and NKI calculator

The calculator offers three checkboxes: **PV revenues**, **HVDC co-financing** and **dark-fibre lease**. For P1 (150 km, 5,760 served trucks/day of 10,850 requested, 26 ct/km slot, €300/t CO₂; OPEX incl. electricity €160.7m/yr):

| Scenario | Net CAPEX | Net CAPEX/km incl. nodes | Annual revenue (toll + multi-utility) | Payback | 60-yr TCO discounted | 60-yr NKI NPV |
|---|---|---|---|---|---|---|
| Base without multi-utility | €3,675.0m | €24.5m/km | €78.6m | not amortisable | €13,758.3m | −€8,782.7m |
| PV revenues only | €3,885.0m | €25.9m/km | €98.6m | not amortisable | €20,640.9m | −€9,161.3m |
| HVDC co-financing only | €3,375.0m | €22.5m/km | €78.6m | not amortisable | €20,094.9m | −€8,782.7m |
| Dark-fibre lease only | €3,680.0m | €24.5m/km | €84.6m | not amortisable | €20,107.9m | −€8,791.7m |
| **all three options** | **€3,590.0m** | **€23.9m/km** | **€104.6m** | **not amortisable** | **€20,653.9m** | **−€9,170.3m** |

**Reading note:** PV and dark-fibre revenues are private revenues and improve payback/TCO; they are not added to NKI. HVDC co-financing is a financing transfer and thus NKI/TCO-neutral (gross CAPEX remains the resource basis). With the 25 % risk buffer economic viability remains sensitive.

### 1.7 Uniform risk buffer, honest mode and discounted TCO (Wave B)

The 25 % risk buffer applies uniformly to total base CAPEX incl. nodes: P1 = (150 km × €22.5m/km + 2 × €150m) × 1.25 = **€4,593.75m**; OPEX €261.73m/yr (incl. electricity), discounted 60-yr TCO €15,567.3m, NKI **−€10,439.3m** (BCR 0.262). All three multi-utility options + buffer: gross CAPEX €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255).

The calculator separates **NKI (€m)** and **BCR** and shows the honest mode (10 % rebound, stage-9 deduction 13.36 %, 3.5 yrs construction, optional 3-year ramp-up). Discounted TCO (1.8 %): TSB **€13,758.3m** vs rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger benefits of the Dresden–Prague NBS are excluded.

## 2. Geological-topological contour alignment (variant B): DEM finding

### 2.1 Technical difference from conventional rail

Conventional new rail lines require **curve radii of 1,500–4,000 m** and **gradients of mostly 1.25–4 %**. TSB technology cites **45 m minimum radius** and **up to 10 % gradient** (`src_01`) as reference values; for TSB Cargo these are **not physically validated** (H2: 45 m / 10 % / 150 km/h = `open_research_question`/`unvalidated`). EU-DEM 25 m profiles of the three variants B show maximum gradients of **27.247 % (P1-B, 162.955 km)**, **12.691 % (P2-B, 268.446 km)** and **15.037 % (P3-B, 165.577 km)**, contradicting the 10 % design assumption. Variants B are therefore **contradicted and require retracing**; tunnel demand remains open. DEM lengths feed CAPEX/OPEX/NKI (P1-B €4,883.1m; P2-B €8,000.0m; P3-B €4,956.9m base CAPEX).

### 2.2 Variant B of the core corridors

| Corridor | Variant B (DEM finding) | Radius used | Tunnel demand | Status |
|---|---|---|---|---|
| P1 Dresden–Prague | DEM 162.955 km (nominal 132 km), max 27.247 % gradient, CAPEX €4,883.1m | 45 m design target (not proven); profile radius 4,843.7 m | open after retracing | contradicted, retrace required |
| P2 Nuremberg–Pilsen–Prague | DEM 268.446 km (nominal 254 km), max 12.691 % gradient, CAPEX €8,000.0m | 45 m design target (not proven); profile radius 9,568.4 m | open after retracing | contradicted, retrace required |
| P3 Nuremberg–Stuttgart | DEM 165.577 km (nominal 184 km), max 15.037 % gradient, CAPEX €4,956.9m | 45 m design target (not proven); profile radius 5,335.5 m | open after retracing | contradicted, retrace required |

**Planning assessment:** Variant A (motorway bundling) remains the simplest route but requires detours and bundling compromises. Variant B is not a proven low-tunnel route: DEM profiles contradict the 10 % gradient; retracing, ground investigation, EIA/FFH and DE/CZ coordination are required before planning. Map popups show `min_radius_used_m` (= profile radius), `design_min_radius_target_m` (45 m) and DEM status.

**Limits:** DEM elevations are an elevation model, not a ground-investigated alignment; horizontal geometry remains a sketch (`gis_used = false`). 45 m radius and 10 % gradient are unvalidated reference values, no guarantee for any terrain.

## 3. Data model and sources

| File / field | Content | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variants; B with DEM profile, `dem_profile_length_km`, `max_gradient_pct`, `h2_status`, `min_radius_used_m`, `design_min_radius_target_m` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV, HVDC, dark-fibre, heat, SHM and geology parameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenarios (PV, HVDC, fibre, all three, with risk buffer) | `src_17`, `src_18` |
| `paper.html` | Subchapter “Multi-utility infrastructure corridor” and calculator checkboxes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

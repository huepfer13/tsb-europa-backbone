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

### 1.6 Samenspel in de kosten- en BCR-rekenmachine

De rekenmachine in `paper.html` biedt drie selectievakjes: **PV-opbrengsten**, **HVDC-cofinanciering** en **dark-fiber-pacht**. Voor de P1-referentiecorridor (150 km, 15.500 vrachtwagens/dag, 70 % verlegging, 26 ct/km tracéprijs, 300 €/t CO₂) resulteren in het basisscenario (`src_17`, `src_18`):

| Scenario | Netto-CAPEX | Netto-CAPEX/km incl. knooppunten | Opbrengsten p.j. (tol + multi-utility) | Terugverdientijd | TCO 60 jr. | Netto contante waarde (BCR) 60 jr. |
|---|---|---|---|---|---|---|
| Basis zonder multi-utility | 3.675,0 mln. € | 24,5 mln. €/km | 148,1 mln. € | 54,6 jaar | 8.526,0 mln. € | +360,6 mln. € |
| alleen PV-opbrengsten | 3.675,0 mln. € | 24,5 mln. €/km | 168,1 mln. € | 42,1 jaar | 7.329,0 mln. € | +360,6 mln. € |
| alleen HVDC-cofinanciering | 3.375,0 mln. € | 22,5 mln. €/km | 148,1 mln. € | 45,7 jaar | 7.830,0 mln. € | +901,6 mln. € |
| alleen dark-fiber-pacht | 3.675,0 mln. € | 24,5 mln. €/km | 154,1 mln. € | 50,2 jaar | 8.166,0 mln. € | +360,6 mln. € |
| **alle drie opties** | **3.375,0 mln. €** | **22,5 mln. €/km** | **174,1 mln. €** | **33,8 jaar** | **6.273,0 mln. €** | **+901,6 mln. €** |

**Leeswijzer:** PV- en dark-fiber-opbrengsten zijn private opbrengsten en verbeteren de terugverdientijd en de TCO; zij worden in de BCR niet extra als maatschappelijk nut geboekt. De HVDC-cofinanciering verlaagt daarentegen de publiek/operationeel te dragen netto-CAPEX en verbetert daarmee ook de netto contante waarde (BCR). Met 25 % risicobuffer blijft de rentabiliteit gevoelig (`computed_results.multi_utility.all_on_with_risk_buffer` in `data/cost_model.json`).

### 1.7 Uniforme risicobuffer, eerlijke modus en verdisconteerde TCO (Golf B)

De 25 %-risicobuffer geldt uniform voor de **totale basis-CAPEX incl. knooppunten**: P1 = (150 km × € 22,5 mln/km + 2 × € 150 mln) × 1,25 = **€ 4.593,75 mln** (netto na € 300 mln HVDC-cofinanciering € 4.293,75 mln; OPEX € 94,46 mln/jr; terugverdientijd 53,9 jr; TCO 60 jr € 8.404,5 mln; NKI −€ 755,1 mln).

De rekenmachine scheidt **NKI (mln €)** en **BCR (baten/kosten-quotiënt)** en toont naast de bruto-referentie de **eerlijke modus** (rebound 10 %, fase-9-aftrek incl. rebound 13,36 %, bouwtijd 3,5 jaar, optionele ramp-up 3 jaar). Verdisconteerde TCO (1,8 %): TSB **€ 6.627 mln** vs spoor **€ 17.971 mln** = **+€ 11,3 mld** (niet-verdisconteerd +€ 16,6 mld); symmetrische OPEX-gevoeligheid 2,2 % vs 2,2 % p.a. = **+€ 7,25 mld**. Reizigersbaten van de NBS Dresden–Praag zijn niet inbegrepen (vergelijkingsgrens).

## 2. Geologisch-topologische contourtracering (variant B)

### 2.1 Technisch verschil met het conventionele spoor

Conventionele nieuwbouwlijnen voor spoor dwingen wegens hoge snelheden en wiel-railgeleiding tot **boogstralen van 1.500–4.000 m** en **hellingen van meestal 1,25–4 %**. Komt de daardoor bijna rechte lijnvoering op karst, grondwaterlagen, schuifhellingen, hoogwaterzones of dure bouwgrond uit, dan blijven vaak alleen miljarden kostende tunnels of lange omwegen over.

De TSB-technologie staat **45 m minimale radius** en **tot 10 % helling** toe (`src_01`). Variant B wordt daarom consequent als **geologisch-topologisch contourtraject** gepland:

- Zij volgt **dragende hoogtelijnen en terreinkanten** en daarmee gunstige bouwgrond- en funderingsomstandigheden.
- Zij **buigt kleinschalig om** hoogwaterzones (bijv. Elbedal), karst- en storingszones, schuifhellingen, nederzettingen en natuurbehoudsgebieden – in plaats van ze met tunnels of lange bruggen te overwinnen.
- Zij **vermijdt dure tunnelbouwwerken** en verlaagt het geologische kostenrisico drastisch ten opzichte van het conventionele spoor.
- De prijs daarvoor zijn grotere booglengtes, omslachtigere tracé-optimalisatie en een hogere specifieke CAPEX per km (+25 % in het middelgebergte, `src_12`).

### 2.2 Variant B van de kerncorridors

De geometrieën in `data/route_variants.json` zijn gebogen, aan de topografie aangepaste benaderingen (planningskengetallen `length_km` en CAPEX blijven als corridorwaarden bestaan; `geometry_length_km` documenteert de lengte van de kaartlijn). Elke variant B bevat de velden `geology_advantage`, `tunnel_avoided_km` en `min_radius_used_m` (`src_19`).

| Corridor | Variant B | Gebruikte radius | Vermeden tunnel ten opzichte van C | Geologisch voordeel |
|---|---|---|---|---|
| P1 Dresde–Praag | Contourtracé Ertsgebergte, 132 km, tot 9,8 % helling, CAPEX 4.013 mln. € | 45 m | **ongeveer 30 km** (Ertsgebergte-basistunnel) | Hoogtelijnen/rotsruggen in plaats van rechte NBS-lijn; Elbedal-hoogwaterzones, storingszones, schuifhellingen en beschermingsgebieden worden kleinschalig omzeild |
| P2 Neurenberg–Pilsen–Praag | Contourtracé Boven-Palts–Bohemerwoud, 254 km, tot 9,9 % helling, CAPEX 7.594 mln. € | 45 m | **35,0 km** | Gebogen tracé langs terreinkanten en rotsruggen; omzeilt Bohemerwoud-storingszones, schuifhellingen en FFH-gebieden |
| P3 Neurenberg–Stuttgart | Contourtracé Frankenhöhe, 184 km, tot 9,7 % helling, CAPEX 5.475 mln. € | 45 m | 0 km (referentie C is bovengrondse weg-/spooruitbouw) | Volgt terreinkanten van de Frankenhöhe, omzeilt schuifhellingen en beschermingsgebieden; geen tunnels en geen langdurige snelwegbouwplaatsen |

**Planologisch-juridische indeling:** Variant A (bundeling met de autosnelweg) blijft planologisch de eenvoudigste weg, maar koopt dat met omwegen en bundelingsconflicten. Variant B is de technisch-geologische optimalisatie van het TSB-voordeel; zij vervangt de starre rechte lijn van de spoorreferentie C door een gebogen tracé dat bouwgrond, water en beschermde goederen respecteert. De kaartpopups tonen `geology_advantage`, `tunnel_avoided_km` en `min_radius_used_m` direct.

**Grenzen:** De weergegeven contouren zijn planningsbenaderingen, geen op bouwgrondonderzoek gebaseerde tracéontwerpen. Vóór een vergunning staan bouwgrondonderzoek, hydrogeologische en geotechnische adviezen, MER/FFH-toets evenals afstemming met deelstaten, gemeenten en buurlanden. De 45 m radius en 10 % helling zijn technische bovengrenzen, geen garantie voor elke topografie.

## 3. Datamodel en bronnen

| Bestand / veld | Inhoud | Bronnen |
|---|---|---|
| `data/route_variants.json` | 9 varianten; B met contourgeometrie, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV-, HVDC-, dark-fiber-, warmte-, SHM- en geologieparameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | scenario's (PV, HVDC, fiber, alle drie, met risicobuffer) | `src_17`, `src_18` |
| `paper.html` | subhoofdstuk „Multi-utility-infrastructuurcorridor" en rekenmachine-selectievakjes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | Dit document | – |

> **M7-kadering: `reliefRules` en `tsbShiftPct` zijn exogene verleggingsinvoer (scenario-inputs), geen endogeen vraag-, routekeuze- of elasticiteitsmodel; het model toetst deterministisch routing, bundeling, fysieke randcapaciteit, knelpunten en backpressure.**

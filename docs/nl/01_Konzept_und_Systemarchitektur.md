# TSB Europa-Backbone – Concept en systeemarchitectuur

> **Leidende regel:** Goederen eerst – een verhoogd, geautomatiseerd en discriminatievrij toegankelijk transportsysteem voor het Europese langeafstandsgoederenvervoer. Personenvervoer wordt meegenomen in de overwegingen, maar bepaalt niet het tracé.

## 1. Uitgangssituatie en doelbeeld

Het Europese wegvervoer van goederen groeit verder, terwijl centrale transitsnelwegen in 2026 op veel plaatsen al boven hun nominale capaciteitsgrens liggen. Tegelijkertijd staan het TEN-T-spoor, binnenwaterwegen en short sea voor eigen capaciteits-, onderhouds- en klimaatrisico's (bijv. hoogwater, laagwater, bouwplaatsen, gebrek aan vakmensen). Een extra, **verhoogde en geautomatiseerde backbone** kan het langeafstandsverkeer van vrachtwagens van de snelwegen halen, zonder met de bestaande netwerken te concurreren.

De **TSB Europa-Backbone** gebruikt het **TSB (Transport System Bögl)** als dragende technologie: slanke, op pijlers staande geleidingsbanen van prefab betondelen, automatisch geëxploiteerde transporteeneenheden en compacte overslagknooppunten bij bestaande KV-terminals, zeehavens en binnenhavens. De netwerkbenadering is een **kettinghemel van ringen (macroruiten)** in plaats van een radiale ster. Elke cel is zo ontworpen dat bij uitval van één rand een omloop via de aangrenzende randen mogelijk blijft (**N-1-redundantie**).

**Doelstellingen tot 2055**

- Verlegging van **90.202 vrachtwagenritten per dag** (door TSB bediend volume: 103.680 van 515.887 totaal vrachtwagens/dag, −17,5 %) naar de TSB-backbone (simulatiewaarde fase 9, 2055, fysieke randcapaciteit 5.760 vrachtwagenequiv./dag per dubbelspoor, incl. 10 % rebound; spill 222.385 vrachtwagens/dag).
- Aansluiting van alle **41 reële goederenoverslagplaatsen** in 16 landen.
- Aanleg van **10 ongevulde macroruiten**, **11 pilottracés** (P1–P10 incl. P4a/P4b) en **8 dwarsverbindingen/aanvoerlijnen** met circa 21.800 km opgetelde lengte van tracés en ruiteomtrekken.
- **Geen concurrentie** met het TEN-T-spoor, waterwegen en short sea: deze netwerken vormen het taboe-bestand en worden gericht als aanvoerlijn gebruikt.
- **Open Access** voor alle toegelaten exploitanten en verladers.

## 2. Systeemarchitectuur

| Laag | Bouwsteen | Taak in het totale systeem |
|---|---|---|
| Geleidingsbaan | Verhoogde TSB-draagrails op betonnen pijlers en prefab liggers | Kruisingsvrij, onafhankelijk tracé; modulaire bouwwijze; onafhankelijk van het wegverkeer |
| Voertuig | Geautomatiseerde, elektrisch aangedreven transporteeneenheden | Opname van ISO-containers (20'/40') en BDF-wisselbakken; geen machinist in de reguliere exploitatie |
| Energie | Geëlektrificeerde geleidingsbaan, onderstations, recuperatie, PPA's met energieleveranciers | Klimaatneutrale exploitatie, lage energiekosten, teruglevering bij remmen |
| Knooppunten | TSB-overslagmodules bij bestaande terminals (KV, havens, GVZ) | Gestandaardiseerde container-/wisselbakoverslag, korte routes naar spoor en waterweg |
| Superknooppunt | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Centrale draaischijf voor de Boheemse ruit en meerdere pilottracés; bundeling, buffering, prioritering |
| Besturing | TSB-leidcentrale, capaciteits- en slotmarktplaats, open interfaces | Geautomatiseerde exploitatie, transparante tracétoewijzing, storings- en noodbeheer |
| Bedrijfsmodel | Open netbeheerder, technologiepartner, verladers, overheid | Discriminatievrije toegang, eerlijke financiering, opschaling via uitbouwfasen |

### 2.1 Goederen eerst, personenvervoer meegenomen

De geleidingsbaan, de frequentie en de knooppunten worden uitsluitend gedimensioneerd op goederenstromen, overslagtijden en leveringsketenstabiliteit. Personenvervoer is een **optioneel tweede gebruik**: waar voertuigtechniek en geleidingsbaan dit toelaten, kunnen buiten de hoofdperiodes voor goederen of op daarvoor geschikt gemaakte trajecten personencapaciteiten worden aangeboden. Er worden geen omwegen, extra haltes of tracés uitsluitend voor het personenvervoer aangelegd. Zo blijft het systeem een goederenbackbone met een optioneel personenvoordeel – geen nieuw personennetwerk.

### 2.2 Superknooppunt Neurenberg-Feucht

Neurenberg/Feucht bundelt als enige superknooppunt de functies **Bayernhafen Nürnberg** (binnenwaterweg Main-Donau), **GVZ Nürnberg** en **Gewerbepark Feucht** op het knooppunt van de A3, A6 en A9. De ligging in het centrum van de geplande Boheemse ruit (Neurenberg–Dresden–Praag–Wenen–Linz–Neurenberg) maakt van het knooppunt een natuurlijke locatie voor prioritering en buffering:

- samenvoeging van de pilottracés P2 (richting Pilsen/Praag) en P3 (richting Stuttgart/Kornwestheim),
- koppeling met het TEN-T-spoor en het Main-Donaukanaal,
- korte voor- en natransporten per E-vrachtwagen naar de metropoolregio Neurenberg en heel Zuid-Duitsland,
- mogelijkheid om zendingen van verschillende verladers op vaste afvaarttijden te bundelen.

## 3. Technische en bedrijfseconomische kaders

### 3.1 De `<250-km-E-LKW-Regel` (250-km-regel voor elektrische vrachtwagens)

*Als planningskader voor de taakverdeling tussen weg en backbone.*

Batterij-elektrische vrachtwagens zijn op korte en middellange afstanden nu al de efficiëntste oplossing – mits de rit met depot- of gelegenheidsladen kan worden georganiseerd. Als planningskader geldt:

- **Tot ongeveer 250 km dagbereik** neemt de E-vrachtwagen het voor- en natransport en het directe verkeer voor zijn rekening. Hij laadt aan de terminal, in het depot of tijdens de overslagtijd.
- **Boven ongeveer 250 km** nemen laadtijden, extra voertuiggewicht en afhankelijkheid van infrastructuur zo sterk toe dat een TSB-backbone met geautomatiseerd, continu transport economischer en robuuster kan zijn.
- TSB en E-vrachtwagens zijn daarom **complementair**: de E-vrachtwagen bedient de oppervlakte en de laatste kilometer, TSB de lange assen tussen de overslagplaatsen. Waar de E-vrachtwagen economisch is, ontstaat geen parallel TSB-aanbod.

### 3.2 ISO-containers en BDF-wisselbakken

TSB vervoert **standaard-ISO-containers (20', 40')** en **BDF-wisselbakken** – precies de laadeenheden die vandaag het gecombineerde vervoer en het wegvervoer van goederen domineren. Daardoor zijn er geen speciale containers, nieuwe verpakkingsstandaarden of een ombouw bij de verladers nodig. Voorwaarde is een uniforme overslagmodule op de knooppunten (kraan-/portaalconcept, aangrijpingspunten, twistlocks, weeg- en douane-interfaces). De compatibiliteit met bestaande KV-terminals, zeehavens en binnenhavens – of het nu om een ISO-container of een BDF-wisselbak gaat – is een centraal onderdeel van de architectuur.

### 3.3 10 % helling

De TSB-technologie is ontworpen voor **hellingen tot 10 %**. Dat maakt het mogelijk:

- opritten en hoogteaanpassingen bij terminals, havens en rivierdalen zonder lange tunnels of kostbare kunstwerken,
- aansluiting van binnenhavens en GVZ's op hellingen,
- Alpiene aanvoerroutes en overgangen met aanzienlijk minder grondverzet dan bij conventionele spoor- of wegtracés.

Bergafwaarts wordt energie teruggewonnen (recuperatie) en in het net of de voertuigaccu ingevoed.

### 3.4 Geen slijtage aan de geleidingsbaan

In tegenstelling tot weg en klassiek spoor ontstaat bij TSB **geen klassieke wiel-rail- of asfaltslijtage** door rollende lasten. De geleidingsbaan is ontworpen voor een lange levensduur en weinig onderhoud; slijtonderdelen concentreren zich op voertuigen, energieoverdracht en overslagtechniek. Dat verlaagt de lopende onderhoudskosten en verhoogt de beschikbaarheid – mits geleidingsbaan en voertuigen systematisch worden onderhouden en de bouwkwaliteit klopt.

### 3.5 OPEX vs. CAPEX

| Kostenblok | TSB-backbone | Klassieke alternatieven |
|---|---|---|
| Investering (CAPEX) | Hoog: geleidingsbaan, pijlers, knooppunten, voertuigen, onderstations | Weg: gemiddeld tot hoog (verbouwing/nieuwbouw); spoor: hoog (nieuwbouw, elektrificatie) |
| Exploitatie (OPEX) | Laag: geautomatiseerd, weinig personeel, geen slijtage aan de geleidingsbaan, energie met recuperatie | Weg: chauffeurs, brandstof/tol, slijtage van de rijbaan; spoor: traject- en onderhoudskosten |
| Opschaling | Modulair in secties en uitbouwfasen | Lange plannings- en bouwtijden, grote afhankelijkheid van het netwerk |
| Levenscyclus | Lange gebruiksduur, lage vervolgkosten – maar hoge aanvangslast | Lagere aanvangsinvestering, voortdurend stijgende onderhouds- en personeelskosten |

De centrale uitdaging is daarmee niet de exploitatie, maar de **financiering van de initiële CAPEX**. Daarom zet het project in op modulaire pilots, publieke aanjaagfinanciering (EU/TEN-T/CEF, bond, deelstaten), private cofinanciering door verladers en logistieke dienstverleners en een stapsgewijze uitbouwlogica met robuuste kosten- en vraagtoetsen (zie document 03).

### 3.6 Energie en exploitatie

De geleidingsbaan is geëlektrificeerd; onderstations voeden de voertuigen, remenergie wordt teruggewonnen. Energieleveranciers worden vroeg bij de netplanning betrokken, zodat aansluitvermogens, transformatorstations en PPA's voor hernieuwbare energie synchroon lopen met het uitbouwtempo. De exploitatie verloopt geautomatiseerd vanuit een leidcentrale; veiligheidsconcept, cyberbeveiliging en een discriminatievrije slotmarktplaats maken deel uit van de systeemarchitectuur.

## 4. Netwerkprincipe: kettinghemel in plaats van ster

Het TSB-netwerk bestaat uit **10 macroruiten** (Z1–Z10), die als een kettinghemel over Europa liggen. Elke ruit is een gesloten ring van reële terminals en tussenpunten. Valt een rand uit, dan kan het verkeer via de overige randen van de ring worden omgeleid (N-1). **Dwarsverbindingen** verbinden aangrenzende ruiten en verhogen de redundantie verder. De ruiten worden op de kaart bewust **ongevuld** weergegeven: het zijn corridors, geen ruimteclaims, en ze laten bestaande netwerken en autosnelwegassen zichtbaar.

De gedetailleerde topologie met alle ruiten, pilottracés, dwarsverbindingen en uitbouwfasen wordt beschreven in document 02.

## 5. Afbakening van de modal split

| Vervoerswijze / afstand | Primair netwerk | Rol van de TSB-backbone |
|---|---|---|
| Korte afstand tot ca. 250 km | E-vrachtwagen (depot-/terminalladen) | **Geen** – TSB vult alleen de overslag nabij de terminal aan |
| Lange afstand stukgoed/containers, > 250 km | TSB-backbone + E-vrachtwagen voor-/natransport | **Kernrol**: geautomatiseerde, betrouwbare landbrug |
| Bloktrein-/massagoedvervoer | TEN-T-spoor (DB Cargo, overige spoorvervoerders) | Geen concurrentie; TSB levert aanvoer en ontlasting |
| Zwaar goed, stortgoed, gevaarlijk goed (voor zover geschikt voor spoor) | Spoor / waterweg | Geen verlegging; eventueel aanvullende terminalaansluiting |
| Binnenwaterweg | Rijn, Donau, kanalen enz. | Geen concurrentie; landbrug bij laagwater en storingen |
| Zee-/shortsea-vervoer | Short sea en havens | Haven-hinterlandvervoer per TSB, geen concurrentie met de zeevaart |
| Personenvervoer | Bestaande spoor- en wegennetten | Optioneel tweede gebruik op TSB-tracés, nooit voorrang boven goederen |

## 6. Effectmodel en kerncijfers

Het interactieve model koppelt 41 reële overslagplaatsen, 18 transitsnelwegen en de TSB-uitbouwfasen 0–9 (2026–2055). Voor elke snelweg worden **belasting zonder TSB** (basis 2026 plus jaarlijkse groei) en **belasting met TSB** (minus de in de betreffende fase geactiveerde ontlastingsaandelen) tegenover elkaar gezet. Daaruit volgen de live-KPI's van de kaart:

- **TSB-km**: opgetelde lengte van de actieve pilottracés, ruiteomtrekken en dwarsverbindingen,
- **bespaarde vrachtwagens/dag**: verschil tussen prognose zonder TSB en prognose met TSB,
- **aangesloten terminals**: overslagplaatsen waarvan de aansluitfase is bereikt,
- **gemiddelde snelwegbeblasting**: rekenkundig gemiddelde over alle 18 corridors, telkens zonder en met TSB.

Het model is een transparant plannings- en communicatie-instrument, geen officiële verkeersprognose. Aannames, formules en grenzen worden uiteengezet in document 02.

## 7. Ontwikkelingsrichtlijnen

1. **Reële knooppunten in plaats van generieke steden:** Elk tracé eindigt bij een reële terminal, haven of GVZ.
2. **Eerst bestaande infrastructuur benutten:** Bestaande KV-terminals, havens en bedrijventerreinen worden aangesloten, niet gedupliceerd.
3. **Redundantie boven snelheid:** Een dicht ringennetwerk met N-1-capaciteit is robuuster dan één enkele snelle as.
4. **Open toegang:** Geleidingsbaan en slotmarktplaats staan open voor alle toegelaten exploitanten.
5. **Bewijs vóór opschaling:** Elke uitbouwfase heeft meetbare criteria voor stopzetting en voortzetting (ontlasting van vrachtwagens, beschikbaarheid, kosten per container-km, veiligheid, acceptatie).
6. **Technologie-openheid ten aanzien van partners:** TSB is de dragende technologie; interfaces met spoor, water, weg en energienet blijven gestandaardiseerd en open.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.

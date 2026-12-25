# TSB Europa-Backbone – Koncept a architektura systému

> **Hlavní myšlenka:** Nákladní doprava na prvním místě – zvýšený, automatizovaný a nediskriminačně přístupný dopravní systém pro evropskou dálkovou nákladní dopravu. Osobní doprava je zohledněna, ale neurčuje trasování.

## 1. Výchozí situace a cílový obraz

Evropská silniční nákladní doprava dále roste, zatímco klíčové tranzitní dálnice jsou již v roce 2026 na mnoha místech za svou nominální výkonnostní hranicí. Současně čelí železnice TEN-T, vnitrozemské vodní cesty a short sea vlastním kapacitním, údržbovým a klimatickým rizikům (např. povodně, nízká voda, staveniště, nedostatek odborníků). Dodatečná, **zvýšená a automatizovaná páteř** může stáhnout dálkovou kamionovou dopravu z dálnic, aniž by konkurovala stávajícím sítím.

**TSB Europa-Backbone** využívá **Transport System Bögl (TSB)** jako nosnou technologii: štíhlá, na pilířích nesena traťová tělesa z prefabrikovaných betonových dílů, automatizovaně provozované přepravní jednotky a kompaktní překladové uzly ve stávajících terminálech kombinované dopravy, námořních a vnitrozemských přístavech. Síťový přístup je **řetězové pletivo z okruhů (makro-kosočtverců)** místo radiální hvězdy. Každá buňka je navržena tak, aby při výpadku jedné hrany zůstal možný oběh po sousedních hranách (**redundance N-1**).

**Cíle do roku 2055**

- Přesun **90 202 jízd kamionů denně** (objem obsluhovaný TSB 103 680 z 515 887 celkových kamionů/den, −17,5 %) na páteř TSB (simulační hodnota etapa 9, 2055, fyzikální kapacita hran 5 760 ekv. kamionu/den na dvojstopu, vč. 10 % rebound; spill 222 385 kamionů/den).
- Napojení všech **41 skutečných překladišť** v 16 zemích.
- Vybudování **10 nevyplněných makro-kosočtverců**, **11 pilotních tras** (P1–P10 včetně P4a/P4b) a **8 příčných spojení/přivaděčů** s celkovou přidanou délkou tras a obvodů kosočtverců zhruba 21 800 km.
- **Žádná konkurence** železnici TEN-T, vodním cestám a short sea: tyto sítě tvoří stávající vrstvu tabu a jsou cíleně využívány jako přivaděče.
- **Open access** pro všechny povolené operátory a nakladatele.

## 2. Architektura systému

| Vrstva | Prvek | Úloha v celkovém systému |
|---|---|---|
| Traťové těleso | Zvýšená nosná kolejnice TSB na betonových pilířích a prefabrikovaných nosnících | Mimoúrovňová, nezávislá trasa; modulární výstavba; nezávislá na silničním provozu |
| Vozidlo | Automatizované, elektricky poháněné přepravní jednotky | Přeprava ISO kontejnerů (20'/40') a výměnných nástaveb BDF; v pravidelném provozu bez strojvedoucího |
| Energie | Elektrifikované traťové těleso, trafostanice, rekuperace, PPA s energetickými společnostmi | Klimaticky neutrální provoz, nízké náklady na energii, zpětné dodávání při brzdění |
| Uzly | Překladové moduly TSB ve stávajících terminálech (KV, přístavy, GVZ) | Standardizovaná překládka kontejnerů/výměnných nástaveb, krátké cesty k železnici a vodní cestě |
| Super-uzel | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Centrální uzel Českého kosočtverce a několika pilotních tras; sdružování, bufferování, prioritizace |
| Řízení | Řídicí centrum TSB, kapacitní a slotové tržiště, otevřená rozhraní | Automatizovaný provoz, transparentní přidělování tras, řízení poruch a krizí |
| Obchodní model | Otevřený provozovatel sítě, technologický partner, nakladatelé, veřejný sektor | Nediskriminační přístup, spravedlivé financování, škálování po etapách výstavby |

### 2.1 Nákladní doprava na prvním místě, osobní doprava zohledněna

Traťové těleso, taktování a uzly jsou dimenzovány výhradně podle nákladních toků, překladových časů a stability dodavatelských řetězců. Osobní doprava je **volitelné druhotné využití**: tam, kde to technologie vozidel a traťové těleso umožňují, lze mimo hlavní nákladní časy nebo na k tomu upravených úsecích nabídnout osobní kapacity. Kvůli osobní dopravě nejsou budovány žádné okliky, dodatečné zastávky ani samostatné trasy. Systém tak zůstává nákladní páteří s volitelným osobním užitkem – nikoli novou osobní sítí.

### 2.2 Super-uzel Norimberk-Feucht

Norimberk/Feucht jako jediný super-uzel sdružuje funkce **Bayernhafen Nürnberg** (vnitrozemská vodní cesta Mohan–Dunaj), **GVZ Nürnberg** a **Gewerbepark Feucht** na průsečíku A3, A6 a A9. Poloha ve středu plánovaného Českého kosočtverce (Norimberk–Drážďany–Praha–Vídeň–Linec–Norimberk) činí z uzlu přirozené místo prioritizace a bufferování:

- spojení pilotů P2 (směr Plzeň/Praha) a P3 (směr Stuttgart/Kornwestheim),
- propojení s železnicí TEN-T a průplavem Mohan–Dunaj,
- krátké předvozby a dovozby elektrickými kamiony do metropolitní oblasti Norimberk a do celého jižního Německa,
- možnost sdružování zásilek různých nakladatelů do pevných taktů.

## 3. Technické a ekonomické mantinely

### 3.1 Pravidlo elektrických kamionů do 250 km

*Jako plánovací mantinel pro dělbu práce mezi silnicí a páteří.*

Bateriové elektrické kamiony jsou na krátkých a středních vzdálenostech již dnes nejefektivnějším řešením – za předpokladu, že trasu lze zorganizovat s nabíjením v depu nebo při příležitosti. Jako plánovací mantinel platí:

- **Do zhruba 250 km denního dojezdu** přebírá elektrický kamion předvozbu, dovozbu a přímou dopravu. Nabíjí v terminálu, v depu nebo během překladu.
- **Nad zhruba 250 km** rostou doby nabíjení, dodatečná hmotnost vozidla a závislost na infrastruktuře tak silně, že páteř TSB s automatizovanou, nepřetržitou přepravou může být ekonomičtější a robustnější.
- TSB a elektrické kamiony jsou proto **komplementární**: elektrický kamion obsluhuje plochu a poslední míli, TSB dlouhé osy mezi překladišti. Kde je elektrický kamion ekonomický, nevzniká paralelní nabídka TSB.

### 3.2 ISO kontejnery a výměnná nástavba BDF

TSB přepravuje **standardní ISO kontejnery (20', 40')** a **výměnnou nástavbu BDF** – tedy právě přepravní jednotky, které dnes dominují kombinované dopravě a silniční nákladní dopravě. Odpadají tak speciální nádoby, nové standardy balení nebo přestavba nakladatelů. Předpokladem je jednotný překladový modul v uzlech (jeřábový/portálový koncept, úchopové body, twist-locky, vážicí a celní rozhraní). Kompatibilita se stávajícími terminály KV, námořními a vnitrozemskými přístavy je ústřední součástí architektury.

### 3.3 Sklon 10 %

Technologie TSB je navržena pro **sklony až 10 %**. To umožňuje:

- rampy a výškové přizpůsobení u terminálů, přístavů a říčních údolí bez dlouhých tunelů nebo náročných inženýrských staveb,
- napojení vnitrozemských přístavů a GVZ ve svahu,
- alpské přístupy a přechody s výrazně menším objemem zemních prací než u konvenčních železničních nebo silničních tras.

Při klesání se energie regeneruje (rekuperace) a dodává do sítě nebo baterie vozidla.

### 3.4 Žádné opotřebení jízdní dráhy

Na rozdíl od silnice a klasické železnice nevzniká u TSB **žádné klasické opotřebení kolo–kolejnice nebo asfaltu** od valivých zatížení. Traťové těleso je navrženo na dlouhou životnost a nízkou údržbu; opotřebitelné díly se soustředí na vozidla, přenos energie a překladovou techniku. To snižuje běžné náklady na údržbu a zvyšuje dostupnost – za předpokladu, že traťové těleso a vozidla jsou systematicky udržovány a kvalita stavby odpovídá požadavkům.

### 3.5 OPEX vs. CAPEX

| Nákladová položka | Páteř TSB | Klasické alternativy |
|---|---|---|
| Investice (CAPEX) | Vysoké: traťové těleso, pilíře, uzly, vozidla, trafostanice | Silnice: střední až vysoké (rekonstrukce/novostavba); železnice: vysoké (novostavba, elektrifikace) |
| Provoz (OPEX) | Nízké: automatizovaný, málo personálu, žádné opotřebení jízdní dráhy, energie s rekuperací | Silnice: řidiči, palivo/mýto, opotřebení vozovky; železnice: náklady na trasu/údržbu |
| Škálování | Modulární v úsecích a etapách výstavby | Dlouhé doby plánování a výstavby, vysoká závislost na síti |
| Životní cyklus | Dlouhá životnost, nízké následné náklady – ale vysoké počáteční zatížení | Nižší počáteční investice, trvale rostoucí náklady na údržbu a personál |

Ústřední výzvou tedy není provoz, ale **financování počátečního CAPEX**. Proto projekt sází na modulární piloty, veřejné startovací financování (EU/TEN-T/CEF, federace, spolkové země), soukromé spolufinancování nakladatelů a logistických firem a postupnou logiku rozvoje s robustními kontrolami nákladů a poptávky (viz dokument 03).

### 3.6 Energie a provoz

Traťové těleso je elektrifikované; trafostanice napájejí vozidla, brzdná energie se regeneruje. Energetické společnosti jsou zapojeny včas do plánování sítě, aby se příkony, transformovny a PPA obnovitelných zdrojů synchronizovaly s tempem výstavby. Provoz probíhá automatizovaně z řídicího centra; bezpečnostní koncept, kybernetická bezpečnost a nediskriminační slotové tržiště jsou součástí architektury systému.

## 4. Síťový princip: topologie řetězového pletiva místo hvězdy

Síť TSB se skládá z **10 makro-kosočtverců** (Z1–Z10), které leží jako řetězové pletivo nad Evropou. Každý kosočtverec je uzavřený okruh ze skutečných terminálů a mezilehlých bodů. Při výpadku jedné hrany lze dopravu přesměrovat přes ostatní hrany okruhu (N-1). **Příčná spojení** propojují sousední kosočtverce a dále zvyšují redundanci. Kosočtverce jsou na mapě záměrně zobrazeny **nevyplněné**: jsou to koridory, nikoli plošné nároky, a ponechávají viditelné stávající sítě a dálniční osy.

Pro vedení tras platí **princip sdružování koridorů** (zásada sdružování koridorů): přednostně se využívají stávající dálniční a železniční koridory. Detailní topologii se všemi kosočtverci, pilotními trasami, příčnými spojeními a etapami výstavby popisuje dokument 02.

## 5. Vymezení dělby dopravy

| Druh dopravy / vzdálenost | Primární síť | Role páteře TSB |
|---|---|---|
| Krátká vzdálenost do cca 250 km | Elektrický kamion (nabíjení v depu/terminálu) | **Žádná** – TSB doplňuje jen překládku blízko terminálu |
| Dálková doprava kusové zboží/kontejnery, > 250 km | Páteř TSB + předvozba/dovozba elektrickým kamionem | **Klíčová role**: automatizovaný, spolehlivý pozemní most |
| Vlaky celovlakové/hromadné zboží | Železnice TEN-T (DB Cargo, další EVU) | Žádná konkurence; TSB dodává přivaděče a odlehčení |
| Těžký náklad, sypký materiál, nebezpečný náklad (pokud vhodný pro železnici) | Železnice / vodní cesta | Žádný přesun; případně doplňkové napojení terminálu |
| Vnitrozemská vodní cesta | Rýn, Dunaj, průplavy atd. | Žádná konkurence; pozemní most při nízké vodě a poruchách |
| Námořní/krátká námořní doprava | Short sea a přístavy | Doprava v zázemí přístavů po TSB, žádná konkurence námořní plavbě |
| Osobní doprava | Stávající železniční a silniční sítě | Volitelné druhotné využití tras TSB, nikdy přednost před nákladem |

## 6. Model účinků a ukazatele

Interaktivní model propojuje 41 skutečných překladišť, 18 tranzitních dálnic a etapy výstavby TSB 0–9 (2026–2055). Pro každou dálnici se staví proti sobě **vytížení bez TSB** (základ 2026 plus roční růst) a **vytížení s TSB** (po odečtení podílů odlehčení aktivovaných v dané etapě). Z toho vycházejí živé ukazatele mapy:

- **TSB km**: součet délky aktivních pilotních tras, obvodů kosočtverců a příčných spojení,
- **ušetřené kamiony/den**: rozdíl mezi prognózou bez TSB a prognózou s TSB,
- **připojená překladiště**: překladiště, jejichž etapa napojení byla dosažena,
- **Ø vytížení dálnic**: aritmetický průměr přes všech 18 koridorů, vždy bez TSB a s TSB.

Model je transparentní plánovací a komunikační nástroj, nikoli úřední dopravní prognóza. Předpoklady, vzorce a hranice jsou zveřejněny v dokumentu 02.

## 7. Rozvojové zásady

1. **Skutečné uzly místo generických měst:** Každá trasa končí ve skutečném intermodálním překladišti, přístavu nebo GVZ.
2. **Nejprve využít stávající:** Stávající terminály KV, přístavy a průmyslové plochy jsou napojeny, nikoli duplikovány.
3. **Redundance před rychlostí:** Husté okruhové propojení se schopností N-1 je robustnější než jediná rychlá osa.
4. **Otevřený přístup:** Traťové těleso a slotové tržiště jsou otevřeny všem povoleným operátorům.
5. **Důkaz před škálováním:** Každá etapa výstavby má měřitelná kritéria pro zastavení a pokračování (odlehčení kamionů, dostupnost, náklady na kontejner-km, bezpečnost, akceptace).
6. **Technologická otevřenost vůči partnerům:** TSB je nosná technologie; rozhraní k železnici, vodě, silnici a energetické síti zůstávají standardizovaná a otevřená.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.

# TSB Europa-Backbone – Korytarz multi-utility i geologiczno-topologiczne trasowanie konturowe

> **Część architektury publicznej:** Dokument opisuje wyłącznie ogólne, publiczne elementy planistyczne i techniczne. Dane osobowe, pracownicze lub zleceniowe ani poufne dokumenty rozmów nie są częścią tego repozytorium.

## 1. Od trasy transportowej do platformy multi-utility

Wyniesione torowisko TSB to więcej niż trasa transportu towarowego: dźwigary, filary i rów trasowy oferują chronioną przestrzeń dla przewodów, energii i sensoryki. Jeśli te dodatkowe zastosowania są planowane od początku, transport towarowy, operatorzy systemów przesyłowych, dostawcy telekomunikacyjni i dostawcy komunalni dzielą koszty prac ziemnych, pozwoleń i nabycia gruntów. Trasa staje się w ten sposób **refinansowalną platformą infrastrukturalną**.

Wszystkie poniższe wskaźniki są **założeniami planistycznymi `[Założenie modelowe]`** (`src_18`) i można je zmieniać w kalkulatorze kosztów dokumentu. Nie są ofertami, zobowiązaniami ani umowami operatorów sieci, telekomów lub gmin.

### 1.1 Fotowoltaika na torowisku (synergia 750 V DC)

- **Zasada:** System torowiska TSB pracuje z prądem stałym 750 V; fotowoltaika również dostarcza DC. Bifacjalne moduły na bocznych krawędziach torowiska lub lekkie częściowe zadaszenie zasilają przez lokalne przetwornice DC/DC i baterie buforowe bezpośrednio podstacje – bez kosztownych strat falowników i przesyłu sieciowego.
- **Potencjał:** Przy około 5–6 m² powierzchni modułów na bieżący metr podwójnej trasy przyjmuje się **0,8–1,2 MWp/km** (`src_18`). Dla 150-kilometrowego korytarza pilotażowego P1 daje to przy 1,0 MWp/km i 950 pełnych godzin obciążenia około **142,5 GWh/rok** – wystarczająco, aby wytworzyć znaczną część całodobowego zapotrzebowania podstawowego na prąd bezpośrednio na miejscu.
- **Efekt konstrukcyjny:** Zadaszenie chroni torowisko przed śniegiem, lodem i opadaniem liści.
- **Warunki:** Większe obciążenia wiatrem muszą być od początku uwzględnione w statyce filarów i fundamentów; wzdłuż autostrad obowiązkowe jest szkło nieoślepiające.

### 1.2 Trasy elektroenergetyczne HVDC (525 kV) – największa dźwignia współfinansowania

Wspólne ułożenie **połączenia HVDC 525 kV** rozwiązuje dwa wąskie gardła w jednej procedurze pozwoleniowej: tranzyt towarowy i przesył energii. Jako współfinansujących można rozważyć operatorów systemów przesyłowych **50Hertz, TenneT, Amprion i TransnetBW**.

| Opcja | Zaleta | Trudny punkt |
|---|---|---|
| **Wspólny rów trasowy filarów (preferowany)** | Kabel ziemny w już zabezpieczonym pasie serwisowym i fundamentowym; omija problemy masy i spoin na moście; oszczędza nabycie gruntów i oceny środowiskowe | Ściśle oddzielić dostęp operatora sieci od serwisu TSB |
| **Pusty dźwigar skrzynkowy (wyniesiony)** | Chroniony kanał kablowy, serwis/chłodzenie/lokalizacja awarii bez rozkopywania | Duża masa kabla, rozszerzalność cieplna przy każdej spoinie dźwigara, ciężkie mufy co 1–2 km |

**Kompatybilność elektromagnetyczna:** HVDC wytwarza statyczne pola magnetyczne (brak pola przemiennego 50 Hz); oddziaływanie na technikę sterującą TSB jest przez to łatwiejsze do opanowania niż przy prądzie trójfazowym. Oddzielne dostępy eksploatacyjne i serwisowe pozostają obowiązkiem.

**Założenie modelowe:** Współfinansowanie przez operatora systemu przesyłowego **2,0 mln €/km** (zakres 1,0–3,0 mln €/km, `src_18`) – dla P1 (150 km) odpowiada to **300 mln €** lub około 8,2 % bazowego CAPEX. Efektywny CAPEX netto spada z 3 675 do 3 375 mln € (24,5 → 22,5 mln €/km wraz z węzłami).

### 1.3 Światłowód wysokiej prędkości / dark fiber

Dla sterowania TSB w torowisku i tak leży światłowód. Dodatkowe **wiązki pustych rur (speedpipes/dark fiber)** w pustym dźwigarze skrzynkowym powodują przy budowie tylko marginalne dodatkowe koszty, ale tworzą **odporną na koparki, wysoce dostępną ultra-niskolatencyjną sieć szkieletową** między dużymi regionami gospodarczymi. Dostawcy telekomunikacyjni i operatorzy centrów danych płacą dzierżawę za tak chronione trasy.

**Założenie modelowe:** Dzierżawa **40 000 €/km/rok** (zakres 25 000–70 000 €/km/rok, `src_18`) → dla P1 **6,0 mln €/rok** bieżących przychodów.

### 1.4 Lokalne sieci ciepłownicze / sieci anergiczne (punktowo)

Klasyczne ciepłownictwo na 300 km otwartego terenu jest nieekonomiczne z powodu strat ciepła, masy rur i rozszerzalności cieplnej. Sensowne są **niskotemperaturowe sieci ciepłownicze, względnie anergiczne** wyłącznie na **5–25 km długich odcinkach aglomeracji i parków przemysłowych** – np. ciepło odpadowe z przemysłu, spalarni odpadów, centrów danych lub geotermii bezpośrednio do miast i parków logistycznych (np. Norymberga/Feucht). Lekkie rury kompozytowe można prowadzić w rowie filarów lub dźwigarze.

**Założenie modelowe:** 0,8 mln €/km/rok potencjału korzyści na odpowiednich odcinkach 5–25 km (`src_18`). Dla 150-kilometrowego korytarza dalekobieżnego P1 ten element **nie** jest uwzględniony; jest sprawdzany specyficznie dla lokalizacji w planowaniu węzłów.

### 1.5 Monitorowanie stanu konstrukcji (SHM)

Zintegrowana sensoryka filarów (drgania, przechył, osiadanie) predykcyjnie zabezpiecza zakładaną **żywotność 60–80 lat**: osiadanie fundamentów, przesunięcia częstotliwości własnych, naprężenia termiczne lub odchyłki szczeliny powietrznej są rozpoznawane, zanim dojdzie do uszkodzeń lub zakłóceń eksploatacji. Koszty SHM są zawarte w założeniu OPEX (`src_18`); dalsze koncepcje sensoryki lub współpracy nie są przedmiotem tego publicznego dokumentu.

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

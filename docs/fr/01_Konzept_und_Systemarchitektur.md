# TSB Europa-Backbone – Concept et architecture du système

> **Principe directeur :** Fret d'abord – un système de transport surélevé, automatisé et accessible sans discrimination pour le fret européen longue distance. Le transport de voyageurs est pris en compte, mais ne détermine pas le tracé.

## 1. Situation de départ et objectif

Le transport routier de marchandises européen continue de croître, tandis que les autoroutes de transit centrales dépassent déjà largement, en 2026 et à de nombreux endroits, leur limite de capacité nominale. En parallèle, le rail TEN-T, les voies navigables intérieures et le short sea sont confrontés à leurs propres risques de capacité, de maintenance et climatiques (p. ex. crues, basses eaux, chantiers, pénurie de main-d'œuvre qualifiée). Un **backbone supplémentaire, surélevé et automatisé** peut retirer le trafic poids lourds longue distance des autoroutes sans entrer en concurrence avec les réseaux existants.

Le **TSB Europa-Backbone** utilise le **TSB (Transport System Bögl)** comme technologie porteuse : voies surélevées légères en éléments préfabriqués en béton, unités de transport exploitées de manière automatisée et nœuds de transbordement compacts aux terminaux combinés (KV), ports maritimes et ports intérieurs existants. L'approche réseau est une **topologie en chaîne / maillage constituée d'anneaux (macro-losanges)** plutôt qu'une étoile radiale. Chaque cellule est conçue pour qu'en cas de défaillance d'une arête, un contournement par les arêtes voisines reste possible (**Redondance N-1**).

**Objectifs à l'horizon 2055**

- Transfert de **90 202 trajets de poids lourds par jour** (volume desservi par TSB : 103 680 sur 515 887 poids lourds/jour, −17,5 %) vers le TSB-Backbone (valeur simulée étape 9, 2055, capacité physique des arêtes 5 760 équiv. PL/jour par double voie, incl. rebond 10 % ; spill 222 385 PL/jour).
- Raccordement des **41 sites réels de transbordement de marchandises** dans 16 pays.
- Création de **10 macro-losanges non remplis**, de **11 tracés pilotes** (P1–P10 incl. P4a/P4b) et de **8 traverses/raccordements** totalisant environ 21 800 km de longueur cumulée de tracés et de périmètres de losanges.
- **Aucune concurrence** avec le rail TEN-T, les voies navigables et le short sea : ces réseaux constituent le patrimoine tabou et sont utilisés de manière ciblée comme feeders.
- **Open Access** pour tous les opérateurs et chargeurs agréés.

## 2. Architecture du système

| Niveau | Composant | Fonction dans le système global |
|---|---|---|
| Voie | Voie porteuse TSB surélevée sur piliers en béton et poutres préfabriquées | Tracé sans croisement et indépendant ; construction modulaire ; indépendant du trafic routier |
| Véhicule | Unités de transport automatisées à propulsion électrique | Prise en charge de conteneurs ISO (20'/40') et de caisses mobiles BDF ; pas de conducteur en exploitation normale |
| Énergie | Voie électrifiée, sous-stations, récupération d'énergie, PPA avec les fournisseurs d'énergie | Exploitation climatiquement neutre, faibles coûts énergétiques, réinjection lors du freinage |
| Nœuds | Modules de transbordement TSB aux terminaux existants (KV, ports, GVZ) | Transbordement standardisé de conteneurs/caisses mobiles, trajets courts vers le rail et la voie navigable |
| Super-nœud | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Plateforme centrale pour le losange de Bohême et plusieurs tracés pilotes ; regroupement, mise en tampon, priorisation |
| Commande | Centre de contrôle TSB, marché des capacités et des slots, interfaces ouvertes | Exploitation automatisée, attribution transparente des capacités, gestion des incidents et des urgences |
| Modèle économique | Gestionnaire de réseau ouvert, partenaire technologique, chargeurs, secteur public | Accès non discriminatoire, financement équitable, montée en puissance par paliers de déploiement |

### 2.1 Fret d'abord, voyageurs pris en compte

La voie, la cadence et les nœuds sont dimensionnés exclusivement en fonction des flux de marchandises, des temps de transbordement et de la stabilité des chaînes d'approvisionnement. Le transport de voyageurs est une **utilisation secondaire optionnelle** : là où la technique des véhicules et la voie le permettent, des capacités voyageurs peuvent être proposées en dehors des heures principales du fret ou sur des sections aménagées à cet effet. Aucun détour, arrêt supplémentaire ou tracé n'est construit au seul bénéfice du transport de voyageurs. Le système reste ainsi un backbone fret avec un bénéfice voyageurs optionnel – et non un nouveau réseau de transport de personnes.

### 2.2 Super-nœud Nürnberg-Feucht

Nürnberg/Feucht concentre, en tant qu'unique super-nœud, les fonctions de **Bayernhafen Nürnberg** (voie navigable Main-Danube), du **GVZ Nürnberg** et du **Gewerbepark Feucht** à l'intersection des autoroutes A3, A6 et A9. Sa situation au centre du losange de Bohême prévu (Nuremberg–Dresde–Prague–Vienne–Linz–Nuremberg) fait de ce nœud le point naturel de priorisation et de mise en tampon :

- convergence des pilotes P2 (direction Pilsen/Prague) et P3 (direction Stuttgart/Kornwestheim),
- liaison avec le rail TEN-T et le canal Main-Danube,
- courts trajets de pré- et post-acheminement par camion électrique vers la région métropolitaine de Nuremberg et toute l'Allemagne du Sud,
- possibilité de regrouper des envois de différents chargeurs à des cadences fixes.

## 3. Garde-fous techniques et économiques

### 3.1 Règle des camions électriques < 250 km (`<250-km-E-LKW-Regel`)

*Comme garde-fou de planification pour la répartition des tâches entre la route et le backbone.*

Les camions électriques à batterie constituent déjà aujourd'hui la solution la plus efficiente sur les courtes et moyennes distances – à condition que le tour puisse être organisé avec une recharge au dépôt ou opportuniste. Comme garde-fou de planification, on retient :

- **Jusqu'à environ 250 km d'autonomie journalière**, le camion électrique assure le pré- et post-acheminement ainsi que le trafic direct. Il se recharge au terminal, au dépôt ou pendant le temps de transbordement.
- **Au-delà d'environ 250 km**, les temps de recharge, le surpoids du véhicule et la dépendance aux infrastructures augmentent tellement qu'un TSB-Backbone avec un transport automatisé et continu peut être plus économique et plus robuste.
- Le TSB et le camion électrique sont donc **complémentaires** : le camion électrique dessert la surface et le dernier kilomètre, le TSB les longs axes entre les sites de transbordement. Là où le camion électrique est économique, aucune offre TSB parallèle n'est créée.

### 3.2 Conteneurs ISO et caisses mobiles BDF

**Caisse mobile BDF** et conteneurs ISO standard (20', 40') : le TSB transporte précisément les unités de chargement qui dominent aujourd'hui le transport combiné et le fret routier. Il n'est donc pas nécessaire de recourir à des conteneurs spéciaux, à de nouveaux standards d'emballage ou à une reconversion des chargeurs. La condition préalable est un module de transbordement uniforme aux nœuds (concept de grue/portique, points de préhension, twist-locks, interfaces de pesage et de douane). La compatibilité avec les terminaux combinés (KV), ports maritimes et ports intérieurs existants fait partie intégrante de l'architecture.

### 3.3 Pente de 10 %

La technologie TSB est conçue pour des **pentes allant jusqu'à 10 %**. Cela permet :

- des rampes et des adaptations au relief aux terminaux, ports et vallées fluviales sans longs tunnels ni ouvrages d'art coûteux,
- le raccordement de ports intérieurs et de GVZ situés à flanc de coteau,
- des accès et traversées alpins avec nettement moins de terrassement que les tracés ferroviaires ou routiers conventionnels.

En descente, l'énergie est récupérée (freinage récupératif) et injectée dans le réseau ou dans la batterie du véhicule.

### 3.4 Aucune usure de la chaussée

Contrairement à la route et au rail classique, le TSB ne subit **aucune usure classique roue-rail ou asphalte** due aux charges roulantes. La voie est conçue pour une longue durée de vie et une faible maintenance ; les pièces d'usure se concentrent sur les véhicules, la transmission d'énergie et la technique de transbordement. Cela réduit les coûts de maintenance courants et augmente la disponibilité – à condition que la voie et les véhicules soient entretenus systématiquement et que la qualité de construction soit au rendez-vous.

### 3.5 OPEX vs. CAPEX

| Bloc de coûts | TSB-Backbone | Alternatives classiques |
|---|---|---|
| Investissement (CAPEX) | Élevé : voie, piliers, nœuds, véhicules, sous-stations | Route : moyen à élevé (réfection/construction neuve) ; rail : élevé (construction neuve, électrification) |
| Exploitation (OPEX) | Faible : automatisée, peu de personnel, aucune usure de la chaussée, énergie avec récupération | Route : personnel de conduite, carburant/péage, usure de la chaussée ; rail : coûts de sillons/maintenance |
| Mise à l'échelle | Modulaire par sections et par paliers de déploiement | Longs délais de planification et de construction, forte dépendance au réseau |
| Cycle de vie | Longue durée d'utilisation, faibles coûts ultérieurs – mais charge initiale élevée | Investissement initial plus faible, coûts d'entretien et de personnel en hausse continue |

Le défi central n'est donc pas l'exploitation, mais le **financement du CAPEX initial**. C'est pourquoi le projet mise sur des pilotes modulaires, un financement public d'amorçage (UE/TEN-T/CEF, État fédéral, Länder), un cofinancement privé par les chargeurs et logisticiens ainsi qu'une logique de déploiement progressive fondée sur des examens solides des coûts et de la demande (voir document 03).

### 3.6 Énergie et exploitation

La voie est électrifiée ; des sous-stations alimentent les véhicules et l'énergie de freinage est récupérée. Les fournisseurs d'énergie sont associés très tôt à la planification du réseau afin que les puissances de raccordement, les postes de transformation et les PPA d'énergies renouvelables soient synchronisés avec le rythme de déploiement. L'exploitation est automatisée depuis un centre de contrôle ; le concept de sécurité, la cybersécurité et un marché des slots non discriminatoire font partie de l'architecture du système.

## 4. Principe de réseau : Topologie en chaîne / maillage plutôt qu'étoile

Le réseau TSB se compose de **10 macro-losanges** (Z1–Z10) qui s'étendent sur l'Europe telle une chaîne / un maillage. Chaque losange est un anneau fermé constitué de terminaux réels et de points intermédiaires. En cas de défaillance d'une arête, le trafic peut être dévié par les autres arêtes de l'anneau (N-1). Des **traverses** relient les losanges voisins et accroissent encore la redondance. Sur la carte, les losanges sont délibérément représentés **non remplis** : ce sont des corridors, et non des revendications de surfaces, ce qui laisse visibles les réseaux existants et les axes autoroutiers.

La topologie détaillée avec tous les losanges, tracés pilotes, traverses et paliers de déploiement est décrite dans le document 02.

## 5. Délimitation de la répartition modale

| Type de transport / distance | Réseau primaire | Rôle du TSB-Backbone |
|---|---|---|
| Courte distance jusqu'à environ 250 km | Camion électrique (recharge au dépôt/terminal) | **Aucun** – le TSB ne complète que le transbordement à proximité des terminaux |
| Longue distance, colisage/conteneurs, > 250 km | TSB-Backbone + pré-/post-acheminement par camion électrique | **Rôle central** : pont terrestre automatisé et fiable |
| Trains complets / marchandises en vrac | Rail TEN-T (DB Cargo, autres EF) | Aucune concurrence ; le TSB assure les accès et le délestage |
| Charges lourdes, vrac, matières dangereuses (dans la mesure où elles sont aptes au rail) | Rail / voie navigable | Aucun transfert ; le cas échéant, raccordement complémentaire au terminal |
| Voie navigable intérieure | Rhin, Danube, canaux, etc. | Aucune concurrence ; pont terrestre en cas de basses eaux et de perturbations |
| Trafic maritime / short sea | Short sea et ports | Trafic hinterland portuaire par TSB, aucune concurrence avec la navigation maritime |
| Transport de voyageurs | Réseaux ferroviaires et routiers existants | Bénéfice secondaire optionnel sur les tracés TSB, jamais prioritaire sur le fret |

## 6. Modèle d'impact et indicateurs

Le modèle interactif relie 41 sites réels de transbordement, 18 autoroutes de transit et les paliers de déploiement TSB 0–9 (2026–2055). Pour chaque autoroute sont comparés le **taux de charge sans TSB** (base 2026 plus croissance annuelle) et le **taux de charge avec TSB** (diminué des parts de délestage activées au palier considéré). Il en résulte les KPI en direct de la carte :

- **TSB-km** : longueur cumulée des tracés pilotes, périmètres de losanges et traverses actifs,
- **poids lourds/jour évités** : différence entre la prévision sans TSB et la prévision avec TSB,
- **terminaux raccordés** : sites de transbordement dont le palier de raccordement est atteint,
- **taux de charge autoroutier moyen** : moyenne arithmétique sur les 18 corridors, chaque fois sans et avec TSB.

Le modèle est un instrument de planification et de communication transparent, et non une prévision officielle de trafic. Les hypothèses, formules et limites sont explicitées dans le document 02.

## 7. Lignes directrices de développement

1. **Des nœuds réels plutôt que des villes génériques :** chaque tracé se termine à un terminal, un port ou un GVZ réels.
2. **Utiliser d'abord l'existant :** les terminaux KV, ports et terrains industriels existants sont raccordés, et non dupliqués.
3. **La redondance avant la vitesse :** un maillage dense d'anneaux capable d'assurer N-1 est plus robuste qu'un axe rapide isolé.
4. **Accès ouvert :** la voie et le marché des slots sont ouverts à tous les opérateurs agréés.
5. **La preuve avant la mise à l'échelle :** chaque palier de déploiement dispose de critères d'arrêt et de poursuite mesurables (délestage des poids lourds, disponibilité, coût par conteneur-km, sécurité, acceptation).
6. **Ouverture technologique envers les partenaires :** le TSB est la technologie porteuse ; les interfaces avec le rail, l'eau, la route et le réseau énergétique restent standardisées et ouvertes.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.

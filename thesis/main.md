---
title: "TSB Europa-Backbone – Unabhängige Wissenschaftliche Systemstudie"
subtitle: "Güter-Backbone, 525-kV-HGÜ-Kopplung, offene SCE-Governance und Realoptionen für die europäische Infrastruktur der nächsten Generation"
author: "Offenes Studienkonsortium TSB Europa-Backbone"
date: "Stand: 28. Dezember 2026"
lang: de-DE
bibliography: references.bib
link-citations: true
---

# Abstract (Deutsch)

Diese Systemstudie untersucht, ob ein aufgeständerter, automatisierter Güterverkehrs- und Stromkorridor nach dem Vorbild des Transport System Bögl (TSB) in Europa tragfähig ist. Die Arbeit stellt nicht die Frage, ob eine einzelne Pilotstrecke technisch fahrbar wäre, sondern ob ein isolierter Güterkorridor makro- und mikroökonomisch aus eigener Kraft bestehen kann. Die Antwort ist bewusst unbequem: **Ein isolierter Güterkorridor ist weder volkswirtschaftlich noch betriebswirtschaftlich selbsttragend.** Die P1-Referenz erreicht einen Nettokapitalwert von −8.782,7 Mio. € und einen Nutzen-Kosten-Faktor von 0,297; selbst der beste H₂-freie Pfad `C,C,C,B,C` erreicht nur einen NKI von −4.213,9 Mio. €, einen BCR von 0,468 und eine Förderlücke von 92,4 %. Die kalibrierte Monte-Carlo-Simulation (10.000 Läufe, Latin-Hypercube mit kopulierter Rangkorrelation) bestätigt den negativen Median.

Die Kernthese dieser Studie lautet dementsprechend: **Der isolierte Güterkorridor wird erst als modulare multifunktionale Plattform tragfähig.** Diese Plattform ruht auf vier Säulen: (1) Minimalimpact-Logistik mit einer strikt komponentenweisen 3-Anker-Logistik (Hafen, Schiene, Werk) ohne fiktive Insel-Synergien; (2) Sektorkopplung und Asset-Splitting durch gebündelte 525-kV-HGÜ-Korridore, Fahrweg-PV, Terminalbatterien und getrennte Finanzierungsträger; (3) eine demokratische SCE-Open-Share-Ökonomie mit offenen Anteilen, Tranchen, Anti-Übernahme-Guards und partizipativer Modellierung, die NIMBY-Konflikte produktiv wendet statt sie zu tabuisieren; und (4) eine offene Plattform- und Realoptionsarchitektur, die spätere autonome ÖPNV-Nutzungen in einem freien Mesh als qualitative, bewusst nicht im Güter-NKI monetarisierte Option mitdenkt.

Methodisch verbindet die Studie ein deterministisches Verkehrs- und Logistikmodell (41 Terminals, 10 Makro-Rauten, 10 Ausbaustufen, 576 Pfade), eine kalibrierte Eclipse-SUMO-Stufe-B-Untersuchung (vier 24-h-Läufe, Seed 20261227), eine 23-Zonen-PyPSA-8760-h-Overlay-Rechnung mit HiGHS-Dual-Simplex (`pypsa_23zone_overlay`, Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`, ausdrücklich kein vollständiger PyPSA-Eur-Stack), eine EU-DEM-Trassierungsprüfung, eine 60-Jahres-Screening-LCA und ein deterministisches Unsicherheits- und Strategiemodell. Der vollständige PyPSA-Eur-Vollstack bleibt als `pending_offline_run` markiert; die 23-Zonen-Kalibrierung ist fail-closed mit Manifest-, NetCDF- und Artefakt-Hashes exportiert.

Die wichtigsten belastbaren Ergebnisse: Die SUMO-Stufe-B-Kalibrierung trifft die BASt-Zählstelle 9753 mit 43.205 statt 43.676 Kfz/24 h (−1,1 %), ohne Einfädelungsstau (maximale Warteschlange 0) und mit 171 Teleportationen (0,22 %). Die 23-Zonen-PyPSA-Rechnung weist für das Joint-Szenario mit TSB-Stufe-5-Kanten eine Redispatch-Entlastung von 22.315,444 GWh/a (2.677,853 Mio. €/a), eine Curtailment-Reduktion von 7.891,288 GWh/a und einen Systemkostenvorteil von 5.383,759 Mio. €/a aus; diese Werte sind Modellresultate der 23-Zonen-Overlay-Klasse und keine operative Netzsicherheitsgarantie. Die SUMO-Shift-Kurven sind Straßen-Entlastungssensitivitäten, keine Kapazitätszusagen einer TSB-Doppelspur; die 55-%- und 75-%-Szenarien überschreiten die kapazitätsgedeckelte Grenze von 5.760 LKW-Äquivalenten pro Tag. Die LCA zeigt einen CO₂-Amortisationszeitraum von 2,06 Jahren beim TSB-Standardbeton und 0,9 Jahren bei CEM III/B plus RC-Gesteinskörnung und Elektrostahl.

Die Studie trennt streng zwischen quantitativen Güterverkehrs- und Infrastrukturmetriken und qualitativen Realoptionen. Ein späterer autonomer ÖPNV in einem freien Mesh, stadtregionale Synergien oder eine optionale H₂-Nutzung werden ausdrücklich **nicht** in den Güter-NKI eingerechnet; H₂ bleibt eine offene Forschungsfrage (`open_research_question`, `unvalidated`). Es werden keine Optionen normativ ausgeschlossen. Die Arbeit liefert damit ein reproduzierbares, quellengebundenes und offen prüfbares Entscheidungsgerüst für eine Infrastruktur, deren Rechtfertigung nicht in einer einzelnen Schiene, Straße oder Stromleitung liegt, sondern in der integrierten, demokratisch kontrollierten Mehrfachnutzung einer Trasse.

# Abstract (English)

This system study examines whether an elevated, automated freight and power corridor modelled on the Transport System Bögl (TSB) can be viable in Europe. It asks not whether a single pilot line could technically operate, but whether an isolated freight corridor can stand on its own macro- and micro-economically. The answer is deliberately uncomfortable: **an isolated freight corridor is neither socio-economically nor commercially self-supporting.** The P1 reference reaches a net present value of −8,782.7 million € and a benefit-cost ratio of 0.297; even the best H₂-free path `C,C,C,B,C` reaches only an NPV of −4,213.9 million €, a BCR of 0.468 and a funding gap of 92.4 %. The calibrated Monte Carlo simulation (10,000 runs, Latin hypercube with Gaussian-copula rank correlation) confirms the negative median.

The core thesis of this study is therefore: **the isolated freight corridor becomes viable only as a modular multi-functional platform.** This platform rests on four pillars: (1) minimal-impact logistics with a strictly connected-component-wise 3-anchor logistics model (port, rail, plant) without fictitious island synergies; (2) sector coupling and asset splitting through bundled 525 kV HVDC corridors, guideway PV, terminal batteries and separate financing vehicles; (3) a democratic SCE open-share economy with open shares, tranches, anti-takeover guards and participatory modelling that turns NIMBY conflicts into productive design input rather than taboos; and (4) an open platform and real-option architecture that keeps later autonomous public transport (ÖPNV) in a free mesh as a qualitative option explicitly not monetised in the freight NPV.

Methodologically, the study combines a deterministic transport and logistics model (41 terminals, 10 macro-loops, 10 expansion stages, 576 paths), a calibrated Eclipse SUMO stage-B study (four 24 h runs, seed 20261227), a 23-zone PyPSA 8760 h overlay with HiGHS dual simplex (`pypsa_23zone_overlay`, scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`, explicitly not the full PyPSA-Eur stack), an EU-DEM routing check, a 60-year screening LCA and a deterministic uncertainty and strategy model. The full PyPSA-Eur stack remains marked `pending_offline_run`; the 23-zone calibration is exported fail-closed with manifest, NetCDF and artefact hashes.

Key robust findings: The SUMO stage-B calibration matches BASt counting station 9753 with 43,205 instead of 43,676 vehicles/24 h (−1.1 %), with no insertion queue (maximum queue 0) and 171 teleports (0.22 %). The 23-zone PyPSA calculation finds, for the joint scenario with TSB stage-5 links, redispatch relief of 22,315.444 GWh/a (2,677.853 million €/a), curtailment reduction of 7,891.288 GWh/a and a system cost advantage of 5,383.759 million €/a; these are results of the 23-zone overlay class, not an operational grid-security guarantee. The SUMO shift curves are road-relief sensitivities, not capacity commitments of a single TSB double track; the 55 % and 75 % scenarios exceed the capacity-capped limit of 5,760 truck equivalents per day. The LCA shows a CO₂ payback period of 2.06 years for standard TSB concrete and 0.9 years for CEM III/B with recycled aggregate and electric steel.

The study strictly separates quantitative freight and infrastructure metrics from qualitative real options. A later autonomous ÖPNV service in a free mesh, urban-regional synergies or optional H₂ use are explicitly **not** included in the freight NPV; H2 remains an open research question (`open_research_question`, `unvalidated`). No option is normatively excluded. The thesis thus provides a reproducible, source-bound and openly verifiable decision framework for infrastructure whose justification lies not in a single rail, road or power line, but in the integrated, democratically governed multi-use of a corridor.

# 1. Einleitung: Problem, Kernthese und Forschungsfragen

## 1.1 Ausgangslage: Warum ein neuer Güter- und Stromkorridor?

Europas Straßengüterverkehr wächst weiter, während zentrale Transitautobahnen bereits heute vielerorts an ihrer Leistungsgrenze stehen. Brückensperrungen wie die A45-Rahmedetalbrücke zeigen, wie schnell ein single point of failure Ausweichverkehre, Zeitverluste und regionale Wohlfahrtskosten erzeugt \cite{sihk2022a45}. Gleichzeitig kämpfen TEN-T-Schiene, Binnenwasserstraßen und Short Sea mit eigenen Kapazitäts-, Instandhaltungs- und Klimarisiken – von Hochwasser und Niedrigwasser bis zu Baustellen, Fachkräftemangel und jahrelangen Genehmigungsverfahren. Die naheliegende Antwort, einfach mehr Straße zu bauen, scheitert an Flächenverbrauch, langen Verfahren, steigenden Erhaltungskosten und den Klimazielen; die Alternativen, mehr Schiene oder mehr Wasserstraße, sind ihrerseits kapazitiv und finanziell überlastet. Die Europäische Union hat mit der TEN-V-Verordnung 2024/1679 und den CEF-Finanzierungsinstrumenten den Rahmen für integrierte Korridore gesetzt \cite{tent_reg_2024}, doch die Sektoren Verkehr und Strom werden in der Planungspraxis weiterhin weitgehend getrennt bewertet.

Das Projekt **TSB Europa-Backbone** untersucht einen anderen Weg: ein elevierter, automatisierter Güterverkehrsträger nach dem Vorbild des Transport System Bögl (TSB), der entlang bestehender Autobahn- und TEN-V-Korridore verläuft, Container und Wechselbehälter zwischen realen Umschlagplätzen bewegt und die Trasse zugleich für eine 525-kV-HGÜ-Stromverbindung, Fahrweg-Photovoltaik und weitere Multi-Utility-Nutzungen öffnet. Die dokumentierten Cargo-Kennwerte des Systems nennen bis zu 150 km/h Regelbetrieb, 180 Container pro Stunde und Richtung im 20-Sekunden-Takt und eine bislang dokumentierte Streckenlänge von etwa 50 km; die Übertragung auf 150-km-Fernkorridore bleibt eine offene technische Validierungsfrage \cite{src_01}. Die städtischen Erfahrungen mahnen zur Nüchternheit: Der Nürnberger TSB-Versuch wurde im April 2026 wegen geringen Nutzens eingestellt \cite{src_02}, und die Berliner Kosteneinschätzung für Spandau lag bei 592,1 bis 888,1 Mio. € für rund 13 km \cite{src_03}. Das Fernkonzept ist gerade die Antwort auf diese urbanen Kostenspitzen, weil es auf aufgeständerte Serienfertigung, Korridorbündelung und intermodale Fernverkehre setzt.

## 1.2 Problemstellung: Das isolierte Güterprojekt ist nicht selbsttragend

Die bisherigen projektinternen Vorarbeiten haben eine unbequeme Wahrheit sichtbar gemacht. Ein isolierter Güterkorridor – also eine Trasse, die ausschließlich über Transporttarife finanziert wird und ihre übrigen Potenziale ungenutzt lässt – ist weder volkswirtschaftlich noch betriebswirtschaftlich selbsttragend. Die P1-Referenz Dresden–Prag kommt in der deterministischen 60-Jahres-Rechnung auf einen Nettokapitalwert von −8.782,7 Mio. € und einen Nutzen-Kosten-Faktor (BCR) von 0,297. Selbst der beste H₂-freie Strategiepfad `C,C,C,B,C` erreicht nur einen NKI von −4.213,9 Mio. €, einen BCR von 0,468 und eine Förderlücke von 92,4 %. Der Geschäftsbetrieb erwirtschaftet im ersten Jahr einen negativen EBITDA; die DSCR liegt im Basis-Szenario bei −1,772. Die Monte-Carlo-Simulation mit 10.000 Läufen bestätigt den negativen Median mit −11.381,5 Mio. €. Ein Projekt, das diese Zahlen verschweigt, wäre keine Wissenschaft, sondern eine Werbebroschüre.

Die entscheidende Frage lautet deshalb nicht, ob die reine Gütertrasse einen positiven Business Case hat – die Antwort darauf ist nach dem aktuellen Modellstand klar negativ. Die entscheidende Frage lautet, **unter welchen Bedingungen und mit welcher Architektur ein solcher Korridor als modulare multifunktionale Plattform tragfähig werden kann**, ohne seine Kostenwahrheit zu verlieren. Die vorliegende Systemstudie beantwortet diese Frage mit vier systematisch getrennten, aber aufeinander bezogenen Säulen.

## 1.3 Kernthese in vier Säulen

**Kernthese:** Der isolierte Güterkorridor ist weder makro- noch mikroökonomisch selbsttragend, wird aber als modulare multifunktionale Plattform tragfähig, wenn vier Säulen zusammenwirken:

1. **Säule 1 – Minimalimpact-Logistik und 3-Anker-Logistik.** Die Logistik wird nicht als additives Ersparnisversprechen modelliert, sondern als strikt komponentenweise, kapazitätsgedeckelte und transparente Transportkette. Drei Anker – Hafen, Schiene, Werk – senken CAPEX, Bauzeit, Bau-CO₂ und erhöhen die politische Trägerschaft, wirken aber ausschließlich innerhalb derselben Zusammenhangskomponente eines Ausbauplans. Es gibt keine fiktive Insel-Synergie zwischen getrennten Netzen; eine Brücke zwischen Inseln kostet explizit 4,5 Mio. € je fehlender Verbindung und Quartal. Die kalibrierte Eclipse-SUMO-Untersuchung Stufe B liefert dafür belastbare Straßen-Entlastungssensitivitäten, nicht aber eine Kapazitätszusage einer TSB-Doppelspur.
2. **Säule 2 – Sektorkopplung und Asset-Splitting.** Die Trasse wird zur gekoppelten Energie- und Verkehrsachse: 525-kV-HGÜ, Fahrweg-PV, Terminalbatterien und Multi-Utility-Reserven werden mitgeplant und getrennt bilanziert. Die 23-Zonen-PyPSA-Overlay-Rechnung zeigt, dass die TSB-Stufe-5-Kanten Redispatch und Curtailment messbar reduzieren; zugleich bleibt der Unterschied zwischen realem Systemnutzen, Finanzierungstransfer und privatwirtschaftlichem Cashflow sauber getrennt. Asset-Splitting erlaubt es, stabile Teil-Assets in getrennte Finanzierungsträger zu legen, statt das Gesamtrisiko in einem einzigen Projektvehikel zu bündeln.
3. **Säule 3 – Demokratische SCE-Open-Share-Ökonomie, Partizipation und NIMBY-Produktivität.** Eine Europäische Genossenschaft (SCE) mit offenen Anteilen, Tranchenstaffel, Transfer-Reset und Anti-Übernahme-Guards kann die lokale Wertschöpfung und Akzeptanz sichern \cite{sce_reg_2003, ostrom_1990}. NIMBY-Konflikte werden nicht als Störfaktor eliminiert, sondern als partizipative Design- und Kompensationsaufgabe produktiv gemacht. Partizipative Modellierung, Dynamic Adaptive Policy Pathways (DAPP) und Robust Decision Making (RDM) liefern die Methodik, um Unsicherheit und lokale Expertise in die Planung zurückzuführen \cite{haasnoot_2013, kwakkel_2016, lempert_2003, witte2014corridor}. Die Governance ist ausdrücklich unter Rechts- und Counsel-Vorbehalt gestellt; alle Regeln sind Modellannahmen.
4. **Säule 4 – Offene Plattformarchitektur und Realoptionen.** Die Trasse ist eine offene Plattform: Zugang für alle zugelassenen Operatoren, standardisierte Schnittstellen, dokumentierte Daten und ein modularer Ausbaupfad. Später denkbare Nutzungen – insbesondere ein autonomer ÖPNV-Betrieb in einem freien Mesh – werden als qualitative Realoptionen mitgedacht, aber **nicht** in den Güter-NKI eingerechnet. Auch eine optionale H₂-Nutzung bleibt als offene Forschungsfrage markiert (`open_research_question`, `unvalidated`) und wird nicht normativ ausgeschlossen.

Die vier Säulen sind keine Additionsliste, sondern eine Architektur: Ohne Säule 1 bleibt der Güterverkehr zu teuer und zu langsam; ohne Säule 2 bleibt die Trasse ein reiner Kostenblock; ohne Säule 3 fehlen Legitimation, Flächenzugang und Kapital; ohne Säule 4 verschenkt das Projekt Pfadflexibilität und Anschlussfähigkeit. Keine Säule allein rettet das Projekt; die These ist die der **integrierten Modularität unter Offenlegung aller Lasten**.

## 1.4 Forschungsfragen und Aufbau der Studie

Die Studie gliedert sich in zehn Kapitel und beantwortet folgende Forschungsfragen:

- **FF1 (Systemarchitektur):** Welche Topologie, Ausbaustufen und Governance-Strukturen kennzeichnen das TSB-Europa-Backbone, und wie werden Annahmen, Daten und Modellgrenzen getrennt?
- **FF2 (Forschungslücke):** Wie positioniert sich die Studie gegenüber etablierten Vergleichsstudien aus Netzplanung, Verkehrs-CBA, alternativen Güter-Backbones und Korridor-Governance?
- **FF3 (Theorie):** Welche mathematischen Herleitungen begründen NKI, BCR, TCO, DSCR, 3-Anker-Logistik, Brückenmechanik, Asset-Splitting, SCE-Tranchen, DC-Lastfluss, Redispatch und Unsicherheitsrechnung?
- **FF4 (Evidenz):** Welche belastbaren Ergebnisse liefern EU-DEM, SUMO Stufe B, P1- und Baulos-0-Kostenmodell, 576 Strategiepfade, Screening-LCA und die 23-Zonen-PyPSA-8760-h-Kalibrierung?
- **FF5 (Governance):** Wie lassen sich SCE, Partizipation, NIMBY-Kompensation und offene Plattformregeln konkret so ausgestalten, dass sie prüfbar und nicht nur programmatisch sind?
- **FF6 (Realoptionen):** Welche Rolle spielen spätere autonome ÖPNV-Nutzungen, freie Meshes und H₂-Optionen, und wie verhindert die Studie eine unzulässige Vermischung qualitativer Optionen mit dem quantitativen Güter-NKI?

Kapitel 2 beschreibt Systemarchitektur und Untersuchungsgegenstand. Kapitel 3 ordnet die Arbeit in den Stand der Forschung ein und führt die methodischen Vergleichsstudien ein. Kapitel 4 legt die mathematischen Herleitungen offen. Kapitel 5 dokumentiert Daten, Kalibrierung und Reproduzierbarkeit. Kapitel 6 vertieft Säule 1 (Güterverkehr und Logistik), Kapitel 7 Säule 2 (Stromverbund und Sektorkopplung), Kapitel 8 die ökonomische Bewertung und Finanzierung, Kapitel 9 Säule 3 (Governance, SCE, Partizipation) und Kapitel 10 verbindet Säule 4 (offene Plattform und Realoptionen) mit Fazit und Forschungsagenda.

## 1.5 Forschungsdesign, Hypothesen und Prüfmethodik

Die Untersuchung folgt einem erklärenden Mixed-Methods-Design mit Design-Science-Anteil, das quantitative Modellrechnungen, deterministische Simulations- und Spielexperimente sowie dokumenten- und literaturbasierte Governance-Analyse trianguliert. Vier Prinzipien strukturieren das Vorgehen: (1) explizite Modellgrenzen (jede Kennzahl ist einer Datenquelle, einer Modellklasse oder einer `[Modellannahme]` zugeordnet), (2) Reproduzierbarkeit (alle Skripte, Seeds, Eingabe-Hashes und Testergebnisse liegen offen), (3) Falsifikationsorientierung (Annahmen werden aktiv gegen reale Daten geprüft, wie die EU-DEM-Widerlegung der B-Varianten zeigt) und (4) strikte Bilanzkreistrennung (volkswirtschaftlicher NKI, betriebswirtschaftlicher Cashflow und qualitative Realoptionen werden nicht vermischt).

Aus der Kernthese und dem Stand der Forschung werden sechs prüfbare Hypothesen abgeleitet:

- **H1 (Kapazitäts- und Erlösgrenze):** Der isolierte Güterkorridor ist unter den dokumentierten Annahmen weder volkswirtschaftlich noch betriebswirtschaftlich selbsttragend; ein positiver NKI tritt weder im Basisszenario noch in den ehrlichen Monte-Carlo- oder Spielvarianten auf.
- **H2 (Minimalimpact-Logistik):** Eine komponentenweise 3-Anker-Logistik verbessert CAPEX, Bauzeit und Bau-CO₂ signifikant, ohne die Grundgrenze aus H1 aufzuheben; unverbundene Inseln erzeugen Brückenkosten und Inseldämpfung, die Scheinsynergien verhindern.
- **H3 (Sektorkopplung):** Die 23-Zonen-PyPSA-Overlay-Rechnung zeigt für die TSB-Stufe-5-Kanten eine positive Redispatch- und Curtailment-Entlastung; diese ist als Overlay-Effekt der Modellklasse `pypsa_23zone_overlay` zu behandeln und ersetzt weder den PyPSA-Eur-Vollstack noch eine operative Netzsicherheitsrechnung.
- **H4 (Governance und Verteilung):** Eine SCE-Open-Share-Ökonomie mit Tranchen, Stimmrechtsdeckel, Anti-Übernahme-Guards und partizipativer Modellierung kann Legitimation und lokale Wertschöpfung erhöhen, ohne das negative Güter-NKI zu verstecken; die Regeln sind deterministisch testbar, aber rechtlich counsel-vorbehalten.
- **H5 (Realoptionen):** Qualitative Realoptionen (autonomer ÖPNV im freien Mesh, unterirdische H₂-/CO₂-Wegerechte, Konverter-Abwärme, Dark Fiber, spätere Verdichtung) besitzen strategischen Wert, dürfen aber nicht in den quantitativen Güter-NKI eingerechnet werden; H₂ bleibt `open_research_question`/`unvalidated`.
- **H6 (Robustheit der negativen Kernaussage):** Die Kernaussage aus H1 bleibt unter Variation von CAPEX, OPEX, Nachfrage, CO₂-Preis, Diskontsatz und Multi-Utility-Optionen robust; nur strukturelle Änderungen (Förderung, Preisniveau, Nachfrage oberhalb des Kapazitätsdeckels oder neue Erlösmodelle) verändern die Größenordnung.

Die Prüfmethodik verbindet fünf Evidenzstränge. Erstens prüft sie Daten und Provenance über `data/sources.json` (71 Quellen), Manifest-Hashes, fail-closed Exporte und den Thesis-Consistency-Check (Altwerte, Quellen-Dreieck, SVGs, SSOT, Evidenzprotokoll, PyPSA-Status). Zweitens analysiert sie Verkehr und Standort über 41 Terminals, 10 Makro-Rauten, 10 Ausbaustufen, 576 Strategiepfade, die Eclipse-SUMO-Stufe-B-Kalibrierung und die EU-DEM-Trassierungsprüfung. Drittens optimiert sie das Energiesystem über das 23-Zonen-PyPSA-8760-h-Overlay mit vier LOPFs, Dual-Simplex (`threads=1`), Konverterrestriktionen, Bound-Folding und N-1-Screening, während der PyPSA-Eur-Vollstack `pending_offline_run` bleibt. Viertens bewertet sie Ökonomie und Ökobilanz über NKI/BCR/TCO/FNPV/DSCR, Reverse-CBA, 10.000 Monte-Carlo-Läufe mit Latin-Hypercube und Gaussian-Copula, 60-Jahres-Screening-LCA und W5-Bankability-Sensitivität. Fünftens untersucht sie Governance und Spielverhalten über ausführbare SCE-Invarianten, Fault-Injection-Tests, das 576-Pfad-Strategiespiel, die freie Kampagne mit `evaluateFreeBuildPlan` und die Zero-Trust-Community-Verifikation.

Das Evidenzprotokoll `thesis/evidence.json` wird deterministisch aus den versionierten Repo-Daten erzeugt (`python3 scripts/build_thesis_evidence.py`) und vom Consistency-Check gegen das Manuskript geprüft. Dadurch ist jede im Text zitierte Evidenzzahl an eine reproduzierbare Datenquelle gebunden und nicht nur rhetorisch behauptet. Die Ergebnisprüfung ist bewusst mehrstufig: Zuerst werden die Rohdaten und Kalibrierungen validiert (Kapitel 5), dann die Simulations- und Netzmodelle ausgewertet (Kapitel 6 und 7), anschließend die ökonomische und Governance-Evidenz trianguliert (Kapitel 8 und 9) und schließlich in einer Hypothesen- und Gütekriterienbilanz zusammengeführt (Kapitel 10).

## 1.6 Wissenschaftsverständnis, Forschungsethik und Grenzen

Die Arbeit versteht sich nicht als Machbarkeitszusage, sondern als **unabhängige wissenschaftliche Systemstudie auf Masterarbeitsniveau**. Sie folgt der Einsicht der Megaprojektforschung, dass Kostenüberschreitungen, Nutzenverkürzungen und Terminverzögerungen bei großen Infrastrukturprojekten die Regel und nicht die Ausnahme sind \cite{flyvbjerg_2003, flyvbjerg_2014}. Sie orientiert sich an den Methodenrahmen von BVWP 2030 und den EU-/CEF-Richtlinien, ohne deren Vollständigkeit zu beanspruchen \cite{bmdv2016bvwp, eu_cba_guide, cinea_cef}. Wo Daten fehlen, wird dies ausdrücklich als `[Modellannahme]`, `open_research_question` oder `unvalidated` gekennzeichnet. Wo ein Realoptionswert plausibel, aber nicht monetarisierbar ist, wird er qualitativ geführt und aus dem Güter-NKI herausgehalten. Die Arbeit schließt keine Option normativ aus; sie macht Alternativen und ihre Risiken sichtbar und überlässt die demokratische Entscheidung den legitimierten Gremien.

Die Untersuchung verwendet keine personenbezogenen Daten und führt keine Befragung mit menschlichen Probanden durch; die Spiel- und Community-Daten sind anonyme, deterministisch erzeugte bzw. aggregierte Laufdaten. Die Arbeit entstand im Kontext eines offenen Infrastrukturprojekts. Dieser Nähe wird durch Offenlegung aller Quellen, Annahmen, Interessenbezüge und Modellgrenzen sowie durch die Trennung von Projektzielen und wissenschaftlicher Prüfung begegnet. Wo die Studie eigene Annahmen widerlegt – etwa bei der DEM-Trassierung oder der Höhe der Förderlücke –, wird dies ausdrücklich berichtet. Als Gütekriterien dienen Objektivität (Nachvollziehbarkeit und Offenlegung), Reliabilität (deterministische Reproduzierbarkeit), Validität (interne Konsistenz und externe Übertragbarkeitsgrenzen) sowie Nützlichkeit für demokratische Entscheidungsprozesse.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) bildet den Logistikkern; Säule 2 (Sektorkopplung/Asset-Splitting) den Energie- und Finanzierungskern; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) den Legitimationskern; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) den Pfadflexibilitätskern.


# 2. Systemarchitektur und Untersuchungsgegenstand

## 2.1 Vom urbanen Inselsystem zum europäischen Korridor

Die Systemarchitektur des TSB Europa-Backbone folgt keiner radialen Sternlogik, sondern einem **Kettenhemd aus Ringen (Makro-Rauten)**. Zehn Makro-Rauten (Z1–Z10) bilden die Maschen; elf Pilottrassen (P1–P10 inkl. P4a/P4b), acht Querstreben und zehn Ausbaustufen von 2026 bis 2055 verdichten sie. Jede Raute ist topologisch so ausgelegt, dass bei Ausfall einer Kante ein Umlauf über die übrigen Kanten möglich bleibt. Diese **topologische N-1-Redundanz** ist ausdrücklich nicht mit einer kapazitativen Netzsicherheit zu verwechseln: Sie sagt etwas über die Existenz eines Alternativpfads, nicht darüber, ob dieser Pfad im Lastfall ausreichend Kapazität besitzt. Die Unterscheidung wird in Kapitel 4 formalisiert und in Kapitel 6 anhand der SUMO- und Netzmodelle operationalisiert.

Die elf Pilottrassen und Querstreben verbinden 41 reale Güterumschlagplätze in 16 Ländern, darunter Seehäfen, Binnenhäfen, KV-Terminals und Werkstandorte. Die Ausbauplanung orientiert sich an 18 Transit-Autobahnen und an den TEN-V-Korridoren; TEN-T-Schiene, zehn Binnenwasserstraßen und drei Short-Sea-Verbindungen bleiben als Tabu-Bestand erhalten und werden gezielt als Zubringer genutzt. Das Netz ist damit kein Ersatz für bestehende Verkehrsträger, sondern ein zusätzlicher, intermodaler Fernverkehrs-Layer, der nur dort sinnvoll ist, wo er reale Umschlagplätze erreicht und Bestandsnetze entlastet.

Der geografische Fokus der ersten Ausbaustufen liegt auf dem **Nukleus Bayern (Baulos 0)** und den drei Pilotkorridoren **P1 Dresden–Prag**, **P2 Nürnberg–Pilsen–Prag** und **P3 Nürnberg–Stuttgart**. Baulos 0 umfasst 112,5 km – die Achse 0a Sengenthal–Feucht (38 km), den 6,5 km langen Feucht-Loop und die Achse 0b Feucht–Nürnberg/GVZ–Regensburg (68 km) – und nutzt den Max-Bögl-Werkstandort Sengenthal mit der bestehenden 860-m-Teststrecke für den Vor-Kopf-Bau \cite{maxboegl_standorte, gnf_daten_fakten, bayernhafen_nbg_2023}. Die Pilotparameter der Baulogistik sind strikt `pilot_only` und dürfen nicht auf P1/P2/P3 oder den EU-Vollausbau übertragen werden; die Regel-Kilometerkosten bleiben 22,5 Mio. €/km mit einer Bandbreite von 20–25 Mio. €/km \cite{src_12}. Diese Trennung ist eine zentrale Qualitätsregel: Ein gelungener Pilot-Nukleus darf nicht als versteckte allgemeine CAPEX-Senkung dienen.

## 2.2 Datenmodell und Anlagenklassen

Die Systemarchitektur wird im Repository durch mehrere kanonische Datenbestände abgebildet:

| Datenbestand | Inhalt | Verwendung in dieser Studie |
|---|---|---|
| `data/sources.json` | 71 Quellen mit URL, Typ, Claims und Metadaten | Quellenbindung, Bibliografie, Provenance-Checks |
| `data/cost_model.json` | P1/P2/P3, Varianten, Multi-Utility, Baulos 0 | Ökonomie, NKI/BCR/TCO/DSCR, Kapitel 4, 5, 8 |
| `data/sustainability_lca.json` | 60-Jahres-Screening-LCA, Versiegelung, Hubs | Kapitel 5 und 6 |
| `data/power_grid.json` | 23 Zonen, 48 Konverter, 8 Baseline-HGÜ, TSB-HGÜ Stufe 1–9 | Kapitel 7, 23-Zonen-PyPSA, PTDF-Kern |
| `data/game_runs.json` / `data/game_pareto.json` | 576 Strategiepfade, Pareto-Front, Lever-Dominanz | Kapitel 8 und 9 |
| `data/calibration_surrogate.json` | SUMO Stufe B kalibriert, PyPSA-23-Zonen kalibriert, PyPSA-Eur pending | Kapitel 5, 6, 7 |
| `data/uncertainty_summary.json` | 10.000 Monte-Carlo-Läufe, Break-even, W5 | Kapitel 4 und 8 |
| `data/dem_profiles/*.json` | EU-DEM-25-m-Profile P1-B/P2-B/P3-B | Kapitel 5 und 6 |
| `assets/charts/*.svg` | 16 deterministische SVG-Charts | Visualisierung in allen Kapiteln |

Die Anlagenklassen unterscheiden sich in ihren Bewertungslogiken. **Regelnetz-Infrastruktur** (P1–P10, Rauten, Querstreben) wird mit den Regel-Kilometerkosten und den Standard-CAPEX-Annuitäten bewertet. **Pilot-Baulogistik** (Baulos 0) nutzt eigene, streng getrennte Parameter. **Multi-Utility-Assets** (Fahrweg-PV, HGÜ-Kofinanzierung, Dark Fiber, lokale Wärme, Structural Health Monitoring) werden als getrennte Erlös- oder Finanzierungströme geführt, damit sie nicht doppelt in CAPEX, OPEX und Nutzen auftauchen. **Stromnetz-Assets** (525-kV-HGÜ, Konverter, Terminalbatterien) werden im PyPSA-Overlay und im PTDF-Kern getrennt von der Verkehrsinfrastruktur bilanziert. Diese Architektur ist die Voraussetzung dafür, dass die spätere Aussage „Sektorkopplung hilft“ nicht zu einer unbelegten Pauschale wird.

## 2.3 Topologie, Ausbaustufen und Kapazitätsdeckel

Die zehn Ausbaustufen verbinden die ersten Pilotbaulose mit dem schrittweisen Aufbau der Makro-Rauten. Stufe 5 aktiviert die in Kapitel 7 verwendeten TSB-HGÜ-Kanten mit 2,0 GW je Kante sowie die zugehörigen Multi-Terminal-Konverter. Das Strommodell unterscheidet 23 Netzzonen: vier deutsche Teilzonen (DE_N, DE_W, DE_S, DE_E), zwei polnische (PL_N, PL_C), zwei italienische (IT_N, IT_S) und 15 weitere europäische Zonen (AT, BE, BG, CH, CZ, DK, ES, FR, GR, HU, NL, NO, RO, RS, SE). Die Zuschnitt-Entscheidung folgt der Idee, Engpässe innerhalb großer Länder sichtbar zu machen, ohne ein vollständiges europäisches Übertragungsnetz nachzubauen; sie ist eine `[Modellannahme]` und ausdrücklich keine Netznachbildung der Übertragungsnetzbetreiber \cite{bnetza_nep, entsoe_tyndp, entsoe2024tyndp}.

Die Kapazität einer TSB-Doppelspur ist im Gütermodell auf **5.760 LKW-Äquivalente pro Tag** gedeckelt. Diese Deckelung ist zentral für die ehrliche Interpretation der SUMO-Szenarien: Die 55-%- und 75-%-Verlagerungsszenarien liegen mit 9.724 bzw. 13.259 LKW/Tag deutlich oberhalb der kapazitätsgedeckelten Grenze und beschreiben daher Straßen-Entlastungssensitivitäten, nicht die von einer einzelnen TSB-Doppelspur beförderte Menge. Ein Ausbau auf mehr Spuren wäre eine eigene Investitionsentscheidung mit eigenen CAPEX-, Flächen- und Genehmigungsfolgen; die Studie rechnet ihn nicht stillschweigend in die Basiskapazität ein.

## 2.4 Vier Säulen im Systembild

Die Systemarchitektur lässt sich entlang der vier Säulen lesen:

- **Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik):** Umschlagplätze, Baulogistik, Vor-Kopf-Bau, Werk-/Hafen-/Schienenanschlüsse und die komponentenweise 3-Anker-Logistik bestimmen die physische Güterkette. Die Brücke zwischen getrennten Inseln wird nicht als Gratis-Synergie behandelt, sondern mit 4,5 Mio. € je fehlender Verbindung und Quartal bepreist.
- **Säule 2 (Sektorkopplung/Asset-Splitting):** 525-kV-HGÜ, Fahrweg-PV, Terminalbatterien und Multi-Utility-Strukturen werden als getrennte Assets mit eigenen Erlösströmen modelliert. Die Strom- und Gütertrasse teilen sich Tiefbau, Genehmigung und Grunderwerb, nicht aber automatisch das Risiko.
- **Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY):** Die Betreibergesellschaft ist als offene Europäische Genossenschaft mit Tranchen und Anti-Übernahme-Guards angelegt. Bürger, Kommunen und regionale Unternehmen können Anteile halten; NIMBY-Konflikte werden über Kompensation, Transparenz und partizipative Szenarioarbeit adressiert.
- **Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh):** Die Trasse ist eine offene Plattform mit standardisierten Schnittstellen. Ein späterer autonomer ÖPNV-Betrieb auf einem freien Mesh ist eine qualitative Realoption, die Architektur offenhält, ohne den Güter-NKI zu schönen.

## 2.5 Systemgrenzen und was die Studie nicht behauptet

Die Arbeit erhebt ausdrücklich nicht den Anspruch, einen TSB-Fahrweg für 150-km-Fernkorridore mit 40-t-Containern bereits technisch validiert zu haben. Die Kennwerte zu Steigung, Mindestradius, Energieverbrauch und Instandhaltung stammen teils aus Passagier- oder Straßenbahnreferenzen und sind für TSB-Cargo nicht belegt \cite{src_01}. Ebenso ersetzt die 23-Zonen-PyPSA-Rechnung weder ein vollständiges PyPSA-Eur-Szenario noch eine operative Netzsicherheitsrechnung; sie ist eine deterministische 8760-h-Overlay-Kalibrierung der Modellklasse `pypsa_23zone_overlay` mit dem Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`. Die partizipative Governance ist kein rechtsverbindliches Satzungswerk, sondern ein prüfbarer Entwurf unter Counsel-Vorbehalt. Und qualitative Realoptionen wie ein späterer autonomer ÖPNV oder eine H₂-Nutzung werden nicht als wertlos behandelt; sie gehören nur nicht ohne belastbare Methode in den quantitativen Güter-NKI.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) strukturiert die physische Netztopologie; Säule 2 (Sektorkopplung/Asset-Splitting) die Energie- und Anlagenklassen; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) die Betreiber- und Beteiligungsarchitektur; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) die Schnittstellen- und Pfadflexibilität.

# 3. Stand der Forschung und Herleitung der Forschungslücke

## 3.1 Auswahlkriterien und Struktur des Literaturüberblicks

Die Verortung des TSB Europa-Backbone erfolgt nicht in einem einzigen Literaturstrang, weil das Untersuchungsobjekt an der Schnittmenge mehrerer Disziplinen liegt: automatisierte Güterlogistik, Verkehrsökonomie und Brückenresilienz, europäische Stromnetzplanung und Korridor-Governance. Der Literaturüberblick wählt deshalb sechs empirisch und methodisch maßgebliche Referenzarbeiten aus, die in vier bislang getrennt geführten Forschungssträngen verankert sind. Ergänzend werden der nationale Netzentwicklungsplan Strom \cite{bnetza_nep}, die PyPSA-Eur-Methodik \cite{pypsa_eur_2018}, die TYNDP-CBA-Implementierungsleitlinien \cite{entsoe2024tyndp}, die BVWP-Methodik \cite{bmdv2016bvwp} und der Flyvbjerg-Realismus der Megaprojektforschung \cite{flyvbjerg_2003, flyvbjerg_2014} herangezogen, ohne daraus einen unzulässigen Vollständigkeitsanspruch abzuleiten.

Die sechs Kernreferenzen decken die Domänen Güter-Backbones, Verkehrs-CBA/Brückenengpässe, europäische Stromnetzplanung und Korridor-Governance ab. Jede Referenz wird anhand von vier Prüfkriterien bewertet: (1) **physische Infrastruktur und Kapazität** (Was kann der Korridor tatsächlich transportieren, wo liegen Engpässe?), (2) **energiewirtschaftliche Kopplung** (Gibt es eine belastbare Verbindung zu Stromnetzen, HGÜ oder Sektorkopplung?), (3) **Finanzierungs- und Bewertungsmethodik** (Wie werden CAPEX, OPEX, externe Effekte, Risiken und Förderung behandelt?), und (4) **Governance und lokale Akzeptanz** (Wer entscheidet, wer trägt Risiko, wie werden NIMBY-Konflikte und regionale Wertschöpfung adressiert?). Diese vier Kriterien entsprechen bewusst nicht eins zu eins den vier Säulen der Kernthese, sondern dienen als gemeinsames Analyseraster, um die Sektor-Silos sichtbar zu machen.

## 3.2 Automatisierte und elektrifizierte Güter-Backbones im Systemvergleich

### 3.2.1 Unterirdische Güter-Backbones – Cargo sous terrain (`cst2022system`)

Cargo sous terrain (CST) ist der engste Verwandte des TSB-Europa-Backbones: ein vollautomatisiertes, konsortial finanziertes Güterlogistiksystem mit eigenen unterirdischen Tunneln, Hubs und einer 24/7-Taktung. Das schweizerische Systemkonzept sieht autonome, elektrisch angetriebene Transportfahrzeuge vor, die palettierte Güter zwischen großen Logistik-Hubs befördern, wobei die City-Logistik als feinmaschiges Zubringernetz gedacht ist \cite{cst2022system}. Als Referenzstudie liefert CST drei übertragbare Prinzipien: die konsequente Trennung von Grundnetz und Logistik-Hubs, die private bzw. konsortiale Kapitalmobilisierung jenseits kurzfristiger Haushaltsfinanzierung und die Idee eines vom Straßenverkehr physisch entkoppelten, automatisierten Betriebs. Die wesentliche Abgrenzung liegt in der Trassierungs- und Kapitalstruktur: CST verursacht durch seinen vollständig unterirdischen Tunnelanteil einen sehr hohen CAPEX und kann keine oberirdische 525-kV-HGÜ-Stromübertragung entlang derselben Schneise mitführen. Zudem ist CST auf palettierte bzw. kleinteilige Güter ausgelegt und öffnet keine offene Plattform-Option für einen späteren autonomen ÖPNV in einem freien Mesh. CST zeigt daher, dass ein automatisiertes Güter-Backbone technisch und organisatorisch denkbar ist, liefert aber keine Evidenz für die spezifische Bündelungs- und Governance-Architektur des TSB-Projekts.

### 3.2.2 Straßengebundene Elektrifizierung – eHighway-Feldversuche (`joehrens2022ehighway`)

Die eHighway-Feldversuche ELISA (A5), FESH (A1) und eWayBW untersuchten die direkte Oberleitungs-Elektrifizierung von Lkw auf Bestandsautobahnen \cite{joehrens2022ehighway}. Die technischen Auswertungen des IFEU zeigen, dass eine direkte Stromversorgung schwerer Nutzfahrzeuge während der Fahrt grundsätzlich betriebsstabil funktioniert und den direkten Antriebsenergiebedarf im Vergleich zu batterieelektrischen oder wasserstoffbasierten Antrieben effizient decken kann. Die empirischen Befunde zeigen, dass die Technik im Grundsatz funktioniert, aber drei systemische Grenzen bestehen bleiben: Erstens lastet der Schwerlastverkehr weiterhin auf Brücken und Fahrbahn, sodass die alternde Autobahninfrastruktur nicht entlastet wird; zweitens bleibt der Fahrerbedarf bestehen, was angesichts des Fachkräftemangels ein zentrales Skalierungshindernis ist; drittens bleibt der Flächenverbrauch der Straße bestehen. Die eHighway-Studien sind damit eine wichtige empirische Gegenfolie: Sie belegen, warum eine Elektrifizierung innerhalb des Straßenraums die strukturellen Probleme nicht löst und warum ein physisch entkoppeltes Güter-Backbone auf hochbelasteten Transitkorridoren eine andere Systemklasse darstellt. Die Systemstudie übernimmt aus den eHighway-Feldforschungen aber auch die Lehre, dass technische Feldtests allein keine Systemwirtschaftlichkeit belegen; sie müssen mit einer ehrlichen Kapazitäts-, Flächen- und Governance-Bilanz verbunden werden.

## 3.3 Verkehrsökonomische Bewertung und reale Engpasskosten

### 3.3.1 Nutzen-Kosten-Methodik im Verkehrssektor – BVWP 2030 (`bmdv2016bvwp`)

Der Bundesverkehrswegeplan 2030 und sein Methodenhandbuch bilden den Referenzstandard für die volkswirtschaftliche Nutzen-Kosten-Analyse im deutschen Verkehrssektor \cite{bmdv2016bvwp}. Sie priorisieren ausdrücklich den Erhalt vor dem Neubau, bewerten Bauzeit- und Ramp-up-Effekte und monetarisieren Reisezeit-, Betriebs- und Umweltkosten. Der Vergleich mit dem TSB-Güter-NKI ist aufschlussreich: Ein Projekt wie der Deutschlandtakt kann in der BVWP-Logik einen hohen BCR erreichen, weil Personen-Reisezeiten, Netzresilienz und Taktverkehrsgewinne in die monetarisierte Nutzenseite eingehen. Ein reiner Güterkorridor hat diese Erlösquellen nicht. Die Systemstudie übernimmt daher die BVWP-Tugend der transparenten Trennung von volkswirtschaftlichem NKI und betriebswirtschaftlichem FNPV/DSCR, behauptet aber nicht, ein vollständiges BVWP-Gutachten zu ersetzen. Sie hält umgekehrt fest, dass die BVWP-Methodik systemische Resilienz- und Brückenausfallkosten sowie Sektorkopplungsnutzen bislang nicht vollständig abbildet; genau hier liegt der Ergänzungsbedarf einer integrierten Systemstudie.

### 3.3.2 Empirische Folgekosten von Brückensperrungen – A45 Rahmedetalbrücke (`sihk2022a45`)

Die A45-Vollsperrung an der Rahmedetalbrücke ist ein realer Belastungstest für das deutsche Schwerlastnetz: Umleitungen, Zeitverluste, lieferkettenseitige Anpassungen, Überlastungen kommunaler Ausweichstrecken und regionale Wertschöpfungsverluste wurden in der SIHK/IW-Consult-Studie quantifiziert \cite{sihk2022a45}. Für die vorliegende Arbeit ist diese Studie in zweifacher Hinsicht wichtig. Erstens liefert sie den empirischen Kontext für die SUMO-Stufe-B-Kalibrierung und für die Brückenentlastungswirkung von Baulos 0: Wenn eine einzelne Brückensperrung schon erhebliche Ausweich- und Logistikkosten verursacht, dann ist die Resilienz des Straßennetzes selbst ein knappes Gut. Zweitens zeigt sie die Grenzen einer konventionellen Einzelprojekt-CBA: Die Zahlungsbereitschaft für Brückenentlastung und Ausfallsicherheit ist im klassischen NKI nur unzureichend abgebildet. Die Systemstudie verbucht solche Resilienz- und Brückenentlastungswirkungen deshalb als qualitative bzw. kontextuelle Argumente und rechnet sie nicht als erfundene Erlöse in den Güter-NKI.

## 3.4 HGÜ-Netzplanung und Sektorkopplung auf europäischer Ebene

### 3.4.1 Stromnetz-Bewertung und CBA 4.0 – ENTSO-E TYNDP 2024 (`entsoe2024tyndp`)

Der ENTSO-E Ten-Year Network Development Plan 2024 und die vierte Leitlinie zur Kosten-Nutzen-Analyse von Netzausbauprojekten (CBA 4.0) definieren den europäischen Bewertungsrahmen für grenzüberschreitende HGÜ-Korridore \cite{entsoe2024tyndp, entsoe_tyndp}. Im Zentrum stehen das Socio-Economic Welfare (SEW), die Reduktion von Erneuerbaren-Abregelung (B1_RES), CO₂-Vermeidung (B2) sowie Lastfluss- und Redispatch-Größen. Die Systemstudie greift diese Logik auf, um die 23-Zonen-PyPSA-Rechnung in Kapitel 7 zu interpretieren: Ausgewiesen werden Redispatch-Entlastung, Curtailment-Reduktion, Systemkostendifferenz, Eigenversorgungsanteile und N-1-Lastindikatoren – getrennt von privatwirtschaftlichen Durchleitungs- oder Pacht-Cashflows. Die energiewirtschaftliche Kopplung wird dabei in drei disjunkte Ebenen zerlegt: (1) volkswirtschaftliche Wohlfahrt (SEW, B1_RES, B2), (2) betrieblicher Eigenversorgungsnutzen aus Fahrweg-PV und Terminalbatterien zur Senkung der Strom-OPEX und (3) regulierte Durchleitungs-Cashflows (HGÜ-Pacht) im kapitalistischen Cashflow-Wasserfall für DSCR/Bankability. Eine Vermischung dieser Ebenen ist durch die Cost-Ledger-Identität ausgeschlossen. Zugleich zeigt der Vergleich die offene Flanke des TYNDP: Die europäische Netzplanung behandelt Stromtrassen isoliert von Verkehrs-Bündelungskorridoren. Sie modelliert weder die Mitnutzung einer TSB-Trasse noch die Eigenlogistik der Bauphase noch eine offene SCE-Beteiligung. In der nationalen Netzplanung gilt dasselbe für den Netzentwicklungsplan Strom \cite{bnetza_nep}; die PyPSA-Eur-Literatur liefert zwar die offene Modellmethodik für 8760-h-Sektorkopplung \cite{pypsa_eur_2018}, aber kein physisches Güterverkehrs- oder Terminalmodell.

### 3.4.2 Weitere Vergleichsstudien und Programme

Neben den sechs Kernreferenzen sind für die Einordnung weitere europäische Programme und Forschungsstränge relevant, ohne dass sie als quantitative Datenquellen in die Berechnung eingehen: die europäische CEF-/CBA-Methodik \cite{cinea_cef, eu_cba_guide}, die TEN-V-Verordnung 2024/1679 \cite{tent_reg_2024}, die Wasserstoff- und Sektor-Kopplungsdebatte um den offenen H₂-Forschungsbedarf sowie das ALICE/Physical-Internet-Konzept, das standardisierte Ladungsträger und offene Netzschnittstellen propagiert. Integrated Corridor Management (ICM) und empirische Korridor-Governance-Studien zeigen zudem, dass Ausgleichs- und Akzeptanzmaßnahmen einen erheblichen Anteil der Projektkosten ausmachen können – eine Beobachtung, die SCE- und Kompensationsarchitektur in Kapitel 9 motiviert. Diese Programme werden hier als qualitative Benchmarks geführt; ihre Kennzahlen sind nicht Teil des kanonischen Rechenwerks, solange sie nicht über `data/sources.json` und die reproduzierbaren Datenpipelines angebunden sind.

## 3.5 Integriertes Korridor-Management und Akzeptanzökonomie

### 3.5.1 Multi-Level-Governance in europäischen Korridoren – Witte (`witte2014corridor`)

Wittes „Corridor Chronicles“ analysieren europäische Verkehrskorridore als Mehrebenen-Governance-Systeme, in denen nationale, regionale und lokale Akteure, Infrastrukturgesellschaften, Kommunen und Bürger unterschiedliche Interessen und Zeithorizonte haben \cite{witte2014corridor}. Die zentrale Erkenntnis lautet: Europäische Infrastrukturkorridore scheitern selten an der Physik, sondern an fragmentierten Zuständigkeiten, fehlender Politikintegration (vgl. Runhaar et al. 2014) und lokalen Akzeptanzkonflikten. Für Infrastrukturprojekte bedeutet das eine ökonomische Konsequenz: Klassische Kompensations- und Genehmigungsverzögerungen treiben Projektkosten und Bauzeiten massiv nach oben. NIMBY ist aus dieser Perspektive kein irrationaler Widerstand, sondern ein Signal für ungelöste Verteilungs- und Verfahrensfragen.

Die Systemstudie übersetzt diese Governance-Literatur in konkrete Designregeln: eine Europäische Genossenschaft (SCE) mit offenen Anteilen, Stimmrechtsdeckel und Anti-Übernahme-Guards \cite{sce_reg_2003}, die sich an polyzentrischer Commons-Governance im Sinne Ostroms orientiert \cite{ostrom_1990}, ergänzt um Elemente bürgerschaftlicher Energiefinanzierung und Bürger-Energie-Tranchen \cite{yildiz_2014, bauwens_2016} sowie partizipative Modellierung mit DAPP/RDM \cite{haasnoot_2013, kwakkel_2016, lempert_2002, lempert_2003}. Hinzu kommen Stützpfeiler-Pachten, kommunale Gewerbesteuerbeteiligung, ein offener Ombudsdienst und ein freies Aufbauspiel als Human-in-the-Loop-Instrument. Damit werden lokale Akzeptanz, Tunnel-/Strohhalm-Effekte und NIMBY-Konflikte nicht als externe Störgrößen behandelt, sondern als gestaltbare Governance-Variablen. Die Governance-Architektur ist dabei ausdrücklich als Modell gekennzeichnet und steht unter Rechts- und Counsel-Vorbehalt. Sie ist kein fertiges Gesellschaftsvertragswerk, sondern ein prüfbarer Entwurf, der in Kapitel 9 anhand von Tranchen, Stimmrechtsdeckeln, Transfer-Reset und Kündigungsregeln operationalisiert wird.

## 3.6 Methodologische Positionierung und Hypothesenableitung

Die Literaturanalyse zeigt drei methodologische Lücken, die das Design der Systemstudie bestimmen. Erstens existiert keine integrierte Komponentenlogik, die Bau-, Logistik- und Governance-Anker (Hafen, Schiene, Werk) systematisch mit Finanzierung und Netzkopplung verbindet. Zweitens fehlt eine doppelzählungsfreie Bilanzarchitektur, die volkswirtschaftliche Wohlfahrt (SEW, Redispatch, Curtailment, CO₂), privatwirtschaftliche Bankability (DSCR, FNPV) und Finanzierungstransfers (HGÜ-Kofinanzierung, Pacht) sauber trennt. Drittens fehlt eine empirische Brücke zwischen deterministischen Modellen und partizipativer Strategieexploration: Klassische CBA-Raster liefern Punktwerte, während DAPP/RDM und partizipative Modellierung Lernpfade benötigen, die durch ein offenes, deterministisches Spiel operationalisiert werden können.

Aus dieser Lücke leitet die Studie sechs Hypothesen ab (H1–H6, Kapitel 1.5). H1 und H6 prüfen die Robustheit der negativen Kernaussage mittels Monte-Carlo- und 576-Pfad-Analyse; H2 prüft die 3-Anker-Logistik über Komponentenrechnungen und SUMO-Sensitivitäten; H3 prüft die Sektorkopplung über den 23-Zonen-PyPSA-Lauf; H4 prüft die Governance-Architektur über ausführbare SCE-Invarianten und Fault-Injection-Tests; H5 sichert die strikte Trennung qualitativer Realoptionen vom Güter-NKI methodisch ab. Die Vergleichsstudien (TYNDP/CBA 4.0, BVWP 2030, Cargo sous terrain, eHighway, A45-Rahmedetalbrücke, ICM/Witte) dienen als externe Referenzpunkte, nicht als Datenquellen für das TSB-NKI; ihre unterschiedlichen Systemgrenzen und Methodologien werden explizit offengelegt. Damit wird der Vorwurf eines beliebigen „Benchmarkings“ vermieden: Jede Vergleichsstudie wird nur für die Dimension herangezogen, für die sie methodisch einschlägig ist.

## 3.7 Synopse: Sektor-Silos und präzise Forschungslücke

| Referenzstudie | Güter-Backbone (entkoppelt) | 525-kV-HGÜ / Strom-CBA | Brücken- & Engpass-Resilienz | Baulogistik (Werk/Schiene/Hafen) | Partizipative Governance / SCE | Offene Plattform (ÖPNV-Option) |
|:--- |:---: |:---: |:---: |:---: |:---: |:---: |
| **ENTSO-E TYNDP 2024 / CBA 4.0** \cite{entsoe2024tyndp} | — | Voll | — | — | — | — |
| **BVWP 2030 / Methodenhandbuch** \cite{bmdv2016bvwp} | Teilweise (Schiene) | — | Teilweise | — | — | Getrennt |
| **Cargo sous terrain** \cite{cst2022system} | Voll (Tunnel) | — | Indirekt | Teilweise | Konsortium (keine SCE) | — |
| **eHighway / IFEU** \cite{joehrens2022ehighway} | — (Straße) | Teilweise (Oberleitung) | — | — | — | — |
| **A45 Rahmedetalbrücke** \cite{sihk2022a45} | — | — | Voll (empirisch) | — | — | — |
| **ICM / Witte 2014** \cite{witte2014corridor} | Konzept | — | — | — | Voll (Governance-Theorie) | — |
| **Vorliegende Systemstudie** | **Voll (eleviert)** | **Voll (23-Zonen-LOPF)** | **SUMO + Kapazitätsdeckel** | **3-Anker-Modell** | **Ausführbare SCE + Spiel** | **Realoption (nicht monetarisiert)** |

Die Synopse macht die **Forschungslücke** präzise: Keine der untersuchten Referenzarbeiten modelliert die gekoppelte Wirtschaftlichkeit, Netzphysik und Governance eines oberirdischen, eigenlogistisch errichteten Güter- und 525-kV-Strom-Backbones in einem durchgängig deterministischen, quelloffenen Rechenmodell – und keine verbindet diese Modellierung mit einem verifizierten Human-in-the-Loop-Aufbauspiel zur kollektiven Strategie-Exploration über den starren Suchraum deterministischer Raster-Solver hinaus. Konkret fehlt eine Methodik, die (1) den CAPEX-, Bauzeit- und CO₂-Effekt einer eigenlogistischen 3-Anker-Bauphase (Hafen, Gleisanschluss, Betonwerk) komponentenweise abbildet, (2) volkswirtschaftliche Wohlfahrt (NKI) und kapitalistische Bankability (DSCR inklusive HGÜ-Durchleitung) doppelzählungsfrei trennt, (3) partizipative Open-Share-Economy-Regeln als ausführbaren Code verifiziert und (4) ein freies, GitHub-verifiziertes Aufbauspiel als Human-in-the-Loop-Instrument nutzt. Die Sektor-Silos sind dabei nicht bloß ein Literaturproblem: Sie haben reale Konsequenzen, weil ohne integrierte Bewertung entweder der Güterverkehr allein an seinem negativen NKI scheitert, die Stromnetzplanung die Bündelungschance nicht sieht oder die Governance-Debatte bei unverbindlichen Absichtserklärungen stehen bleibt. Die vorliegende Arbeit schließt diese Lücke nicht durch eine vereinfachende Gesamtformel, sondern durch eine modular gekoppelte, offen prüfbare Systemstudie mit klar getrennten Bilanzkreisen und dokumentierten Grenzen; aus der Lücke leiten sich unmittelbar die Anforderungen an die vier gekoppelten Rechenkerne (Verkehr, DC-LOPF, Finanzierung/3-Anker-Logistik, NUTS-2-Pull) und die empirischen Validierungsstufen (EU-DEM 25 m, SUMO Stufe B, PyPSA 23-Zonen-Overlay) ab.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) adressiert die Baulogistik- und Kapazitätslücke, die CST, eHighway und BVWP offenlassen; Säule 2 (Sektorkopplung/Asset-Splitting) schließt die Lücke zwischen TYNDP/PyPSA-Eur und physischer Verkehrstrasse; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) übersetzt die Governance-Literatur in prüfbare Regeln; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) hält die Pfadflexibilität offen, die in keiner der sechs Referenzarbeiten systematisch bilanziert wird.

# 4. Theorie und mathematische Herleitungen

## 4.1 Bewertungslogik: NKI, BCR, TCO, FNPV und DSCR

Die Systemstudie trennt volkswirtschaftliche und betriebswirtschaftliche Rechnung strikt. Das ist keine Formalie, sondern verhindert eine der häufigsten Verzerrungen in Infrastrukturdebatten: Die Vermischung von gesellschaftlichem Nutzen mit privatwirtschaftlichem Cashflow. Die **volkswirtschaftliche Nutzen-Kosten-Rechnung** folgt dem Barwertprinzip. Für einen Horizont $T$ und einen realen Diskontsatz $r$ gilt für den Nettokapitalwert (NKI, englisch ENPV):

$$
\mathrm{NKI} = \sum_{t=0}^{T} \frac{B_t - C_t}{(1+r)^t} = -C_0 + \sum_{t=1}^{T} \frac{B_t - C_t}{(1+r)^t},
$$

wobei $B_t$ die gesellschaftlichen Nutzen und $C_t$ die gesellschaftlichen Kosten (einschließlich Investitionen, Betrieb, Erhaltung und externer Kosten) im Jahr $t$ bezeichnen. Der **Nutzen-Kosten-Faktor** ist das Verhältnis der abgezinsten Nutzen zu den abgezinsten Kosten:

$$
\mathrm{BCR} = \frac{\sum_{t=0}^{T} \frac{B_t}{(1+r)^t}}{\sum_{t=0}^{T} \frac{C_t}{(1+r)^t}}.
$$

Ein BCR unter 1 bedeutet, dass die abgezinsten Nutzen die abgezinsten Kosten nicht decken. Der Rentenbarwertfaktor (PV-Faktor) für eine konstante jährliche Zahlung über $T$ Jahre lautet

$$
\mathrm{PVF}(r,T) = \sum_{t=1}^{T} \frac{1}{(1+r)^t} = \frac{1-(1+r)^{-T}}{r}.
$$

Für $T=60$ Jahre und $r=1{,}8\,\%$ ergibt sich der in `data/canonical_metrics.json` hinterlegte Faktor $36{,}5071$; für $r=3{,}0\,\%$ wird analog diskontiert. Die **Total Cost of Ownership (TCO)** über den Lebenszyklus ist

$$
\mathrm{TCO}_{\mathrm{TSB}} = C_{\mathrm{net,infra}} + C_{\mathrm{fleet}} + \sum_{t=1}^{T}\frac{\mathrm{OPEX}_t - R_t^{\mathrm{PV/Fiber}}}{(1+r)^t},
$$

wobei $R_t^{\mathrm{PV/Fiber}}$ getrennt ausgewiesene Erlöse aus Multi-Utility-Nutzungen sind. Die 60-Jahres-TCO des TSB wird der Referenz-TCO der Schiene gegenübergestellt; die Differenz wird als diskontierter TCO-Vorteil berichtet. **Wichtig:** Ein TCO-Vorteil ist kein NKI. Er vergleicht zwei Technologien bei gleicher Verkehrsleistung, während der NKI auch die gesellschaftlichen Nutzen und die Finanzierungslücke abbildet.

Die **betriebswirtschaftliche** Rechnung verwendet den Financial Net Present Value (FNPV) und den Debt Service Coverage Ratio (DSCR). Für ein Finanzierungsjahr $t$ gilt

$$
\mathrm{DSCR}_t = \frac{\mathrm{CFADS}_t}{\mathrm{DebtService}_t}, \qquad \mathrm{CFADS}_t = \mathrm{EBITDA}_t - \mathrm{Steuern}_t - \Delta \mathrm{WC}_t - \mathrm{Reserven}_t,
$$

wobei CFADS der für den Schuldendienst verfügbare Cashflow und DebtService die Summe aus Zins und Tilgung ist. Der **minimale DSCR** $\min_t \mathrm{DSCR}_t$ ist die zentrale Bankability-Kennzahl: Liegt er unter dem Covenant (im Modell 1,2), gilt das Projekt als nicht bankfähig, Ausschüttungen sind gesperrt und die Förderlücke steigt auf 100 %. Die **Finanzierungslücke** wird als Barwert der negativen freien Cashflows bzw. des nicht gedeckten Kapitalbedarfs definiert:

$$
\mathrm{Gap} = \sum_{t=0}^{T}\frac{\max\left(0, -(\mathrm{FCFE}_t + \mathrm{Grants}_t + \mathrm{DebtDraws}_t)\right)}{(1+r_f)^t}.
$$

Die Systemstudie hält fest: Ein negativer FNPV oder ein DSCR unter 1 ist kein Modellfehler, sondern ein zentrales Ergebnis. Es zeigt, dass die reine Gütertrasse ohne Quersubventionierung oder getrennte Asset-Finanzierung nicht tragfähig ist.

## 4.2 Cost-Ledger-Identität und Doppelzählungsverbot

Die Kosten- und Nutzenrechnung wird über ein **Ledger** formalisiert, das jede Position genau einem Bilanzkreis zuordnet. Sei $\mathcal{L}$ die Menge der Ledger-Positionen mit Vorzeichen $s_\ell \in \{+1,-1\}$, Strom $x_\ell(t)$ und Kategorie $k(\ell) \in \{\mathrm{Infra},\mathrm{Fleet},\mathrm{Fuel},\mathrm{CO_2},\mathrm{Opex},\mathrm{Financing},\mathrm{Transfer}\}$. Die Grundidentität lautet

$$
\sum_{\ell \in \mathcal{L}} s_\ell\, x_\ell(t) = 0 \quad \forall t
$$

für die geschlossene Finanzierungsbilanz, während die **volkswirtschaftliche Ressourcenbilanz** nur echte Ressourcenverbräuche und -einsparungen enthält:

$$
\mathrm{ResourceCost}(t) = \sum_{\ell:\, k(\ell)\notin\{\mathrm{Transfer},\mathrm{Financing}\}} s_\ell\, x_\ell(t).
$$

Ein HGÜ-Kofinanzierungsbeitrag eines Netzbetreibers ist beispielsweise ein **Finanzierungstransfer** ($k=\mathrm{Transfer}$): Er reduziert die Finanzierungslücke des Projektvehikels, ist aber keine volkswirtschaftliche Ressourceneinsparung, weil der Netzbetreiber die Leitung andernfalls selbst finanzieren müsste. Umgekehrt ist eine echte eingesparte Redispatchmenge eine Ressourcenposition, die nur einmal – entweder in der Stromrechnung oder im Verkehrs-NKI – verbucht werden darf. Für die Kopplung zwischen TSB und Stromnetz wird die **Kopplungsrente** als Differenz der Systemkosten ohne und mit TSB-Kopplung definiert:

$$
\Delta C_{\mathrm{sys}} = C_{\mathrm{sys}}^{\mathrm{Baseline}} - C_{\mathrm{sys}}^{\mathrm{Joint}},
$$

und darf nicht zusätzlich als separate Einnahme im TSB-Business-Case erscheinen, wenn sie bereits über reduzierte Strombezugskosten, Pacht oder Trassenentgelte an das Projekt fließt. Das Doppelzählungsverbot wird technisch durch getrennte Ledger-Kategorien, Fault-Injection-Tests und eine explizite Transfer-Kennzeichnung abgesichert.

## 4.3 Minimalimpact-Logistik und 3-Anker-Logistik

### 4.3.1 Komponentenweise 3-Anker-Faktoren

Die 3-Anker-Logistik modelliert die These, dass ein Ausbauplan umso günstiger, schneller und emissionsärmer wird, je besser er an bestehende Hafen-, Schienen- und Werkstandorte angebunden ist. Die Faktoren wirken jedoch **strikt innerhalb jeder Zusammenhangskomponente** des Ausbauplans; zwischen getrennten Inseln gibt es keine fiktive Synergie. Für einen Ausbauplan mit Komponenten $c \in \mathcal{C}$ seien $a_c^{\mathrm{port}}, a_c^{\mathrm{rail}}, a_c^{\mathrm{plant}} \in \{0,1\}$ die Ankerindikatoren der Komponente. Die multiplen Faktoren für Kapitalkosten ($\alpha_c$), Bauzeit ($\beta_c$), Bau-CO₂ ($\gamma_c$) und politische Unterstützung ($\delta_c$ in Prozentpunkten) sind in der folgenden Tabelle festgelegt:

| Ankerkombination in Komponente $c$ | $\alpha_c$ (CAPEX) | $\beta_c$ (Bauzeit) | $\gamma_c$ (Bau-CO₂) | $\delta_c$ (Unterstützung, +%-Punkte) |
|:--- |:---: |:---: |:---: |:---: |
| keine Anker | 1,00 | 1,00 | 1,00 | 0 |
| Hafen | 0,96 | 0,98 | 0,88 | +2 |
| Schiene | 0,95 | 0,96 | 0,86 | +3 |
| Hafen + Schiene | 0,93 | 0,95 | 0,83 | +4 |
| Werk | 0,95 | 0,90 | 0,92 | +4 |
| Werk + Schiene oder Werk + Hafen | 0,90 | 0,85 | 0,78 | +6 |
| Werk + Schiene + Hafen | 0,88 | 0,84 | 0,75 | +7 |

Für eine Komponente mit Basiswerten $K_c^0$ (CAPEX), $T_c^0$ (Bauzeit), $E_c^0$ (Bau-CO₂) und Basisunterstützung $U_c^0$ gilt:

$$
K_c = \alpha_c K_c^0, \qquad T_c = \beta_c T_c^0, \qquad E_c = \gamma_c E_c^0, \qquad U_c = \min\left(100,\; U_c^0 + \delta_c\right).
$$

Der **Standardfall ohne Anker** bleibt bit-identisch zum Basismodell: $\alpha_c=\beta_c=\gamma_c=1$, $\delta_c=0$. Die Faktoren werden ausschließlich auf die jeweilige Komponente angewendet; die Gesamtbilanz ist die Summe der Komponenten:

$$
K^{\mathrm{Plan}} = \sum_{c \in \mathcal{C}} K_c,\qquad T^{\mathrm{Plan}} = \max_{c} T_c,\qquad E^{\mathrm{Plan}} = \sum_{c \in \mathcal{C}} E_c.
$$

### 4.3.2 Brückenmechanik zwischen Inseln

Getrennte Zusammenhangskomponenten sind erlaubt, aber nicht kostenlos. Für einen Plan mit $|\mathcal{C}|$ Komponenten fällt eine Brücken-/Kopplungsgebühr an:

$$
\mathrm{BridgeCostMioQ} = \left(|\mathcal{C}| - 1\right) \times 4{,}5\ \text{Mio. €/Quartal}.
$$

Diese Formel verhindert, dass ein Plan viele kleine, unverbundene Inseln als „Synergie“ verkauft: Jede zusätzliche Insel kostet eine explizite Brücke. Zusätzlich wird eine **Inseldämpfung** auf die Güterverkehrserlöse angewendet, wenn eine Komponente weder Hafen- noch Kernanbindung besitzt:

$$
R_c^{\mathrm{eff}} = \eta_c \, R_c, \qquad \eta_c = \begin{cases} 0{,}85 & \text{wenn Komponente ohne Hafen/Kern},\\ 1{,}00 & \text{sonst.}\end{cases}
$$

Die Dämpfung ist eine `[Modellannahme]` dafür, dass eine isolierte Insel ohne Seehafen- oder Kernnetzanbindung geringere internationale Verkehrsanteile und höhere Leerfahrtenrisiken trägt. Sie ist kein Strafmechanismus im normativen Sinn, sondern eine transparente Bewertungsregel, die in der freien Kampagne sichtbar gemacht wird.

### 4.3.3 Freie Kampagne: vier getrennte Achsen

Die freie Kampagnenarchitektur bewertet einen Ausbauplan deterministisch und DOM-frei über die Funktion `evaluateFreeBuildPlan`. Sie liefert **vier getrennte Achsen** und ausdrücklich keinen kombinierten „Win-Score“:

1. **Gesellschaftlich-ökologischer Nutzen** (CO₂-Vermeidung, Flächen-/Lärm-/Ressourcenwirkung, Versorgungssicherheit, Netzrelief),
2. **Finanzielle Tragfähigkeit** (NKI, BCR, FNPV, Förderbedarf, DSCR),
3. **Gesellschaftliche Akzeptanz und Governance** (Unterstützung, Beteiligung, NIMBY-Kompensation, SCE-Tranchen),
4. **Widerstandsfähigkeit und Pfadflexibilität** (Resilienz, Modularität, offene Realoptionen, Anschlussfähigkeit an ÖPNV/H₂).

Die vier Achsen werden nie zu einer einzigen Zahl verrechnet. Ein Plan kann auf Achse 1 stark und auf Achse 2 schwach sein; das Ergebnis muss diese Spannung sichtbar halten. Die Kampagne erlaubt einen beliebigen Startpunkt, entfernt harte `prereq`-Sperren, setzt `maxProjects = null` und verwendet den Horizont **Q1 2027–Q4 2050** (96 Quartale). Optional kann die Kampagne über „Kampagne abschließen & auswerten“ beendet werden. Die Bewertung ist deterministisch: Gleiche Eingaben erzeugen bitgleiche Ausgaben.

## 4.4 Stromnetz: DC-Lastfluss, LOPF und Redispatch

Das 23-Zonen-Strommodell approximiert das europäische Übertragungsnetz als verlustbehaftete, aber DC-Lastfluss-basierte Optimierung. Für jede Netzzone $i$ gilt die Wirkleistungsbilanz

$$
\sum_{g \in \mathcal{G}_i} p_{g,t} + \sum_{\ell \in \delta^+(i)} f_{\ell,t} - \sum_{\ell \in \delta^-(i)} f_{\ell,t} + p^{\mathrm{dis}}_{i,t} - p^{\mathrm{store}}_{i,t} - p^{\mathrm{shed}}_{i,t} = d_{i,t},
$$

wobei $p_{g,t}$ die Einspeisung der Erzeuger, $f_{\ell,t}$ die gerichteten Linkflüsse, $p^{\mathrm{dis}}_{i,t}$ die Speicherentladung, $p^{\mathrm{store}}_{i,t}$ die Speicherladung, $p^{\mathrm{shed}}_{i,t}$ die Lastabwurfvariable und $d_{i,t}$ die Last darstellen. Für Wechselstromleitungen wird der DC-Lastfluss über die Suszeptanzmatrix $B$ und die Knotenwinkel $\theta_t$ beschrieben:

$$
f^{\mathrm{AC}}_{t} = B_{\mathrm{red}} A_{\mathrm{red}} \theta_t, \qquad |f^{\mathrm{AC}}_{\ell,t}| \le S_\ell,
$$

bzw. kompakt über die PTDF-Matrix:

$$
f^{\mathrm{AC}}_{t} = \mathrm{PTDF}\, P^{\mathrm{inj}}_{\mathrm{red},t}.
$$

Die DC-Näherung ist für Wirkleistungsflüsse und Planungsfragen etabliert \cite{stott_2009, purchala_2005}, blendet aber Blindleistung, Spannungsniveau und Verlustdetails aus. Die TSB- und Baseline-HGÜ-Kanten werden als **gerichtete Linkpaare** modelliert, damit die Linkeffizienz in beide Richtungen konsistent ist und keine Rückfluss-Energieerzeugung entsteht:

$$
f^{\mathrm{rev}}_{\ell,t} = \eta_\ell\, f^{\mathrm{fwd}}_{\ell,t},\qquad 0 \le f^{\mathrm{fwd}}_{\ell,t}, f^{\mathrm{rev}}_{\ell,t} \le \bar f_\ell.
$$

Der Durchsatz jedes Konverters wird zusätzlich begrenzt:

$$
\sum_{\ell \in \delta(c)} f_{\ell,t} \le \bar P^{\mathrm{conv}}_c \qquad \forall c,t,
$$

wobei am Empfangsende der Linkwirkungsgrad berücksichtigt wird. Die Zielfunktion minimiert die Summe aus variablen Erzeugungskosten, CO₂-Kosten und Lastabwurfkosten:

$$
\min \sum_{t}\sum_{g} \left(c_g^{\mathrm{var}} + c^{\mathrm{CO_2}} e_g\right) p_{g,t} + \mathrm{VOLL}\sum_{t,i} p^{\mathrm{shed}}_{i,t},
$$

mit $c^{\mathrm{CO_2}} = 300\ \text{€/t}$, $\mathrm{VOLL}=3000\ \text{€/MWh}$ und Redispatch-Kosten von $120\ \text{€/MWh}$. Der **Redispatch-Bedarf** wird als die Hälfte der absoluten Differenz zwischen Netz-LOPF und Kupferplatten-Marktlauf über alle Erzeuger und Stunden gemessen:

$$
\mathrm{RD} = \frac{1}{2}\sum_{t,g}\left|p_{g,t}^{\mathrm{net}} - p_{g,t}^{\mathrm{mkt}}\right|,
$$

und die monetarisierte Entlastung als

$$
\Delta C_{\mathrm{RD}} = \frac{120\ \text{€/MWh}}{10^6}\left(\mathrm{RD}_{\mathrm{baseline}} - \mathrm{RD}_{\mathrm{joint}}\right)\ \text{Mio. €/a}.
$$

Die **Curtailment-Reduktion** ist analog die Differenz der nicht eingespeisten erneuerbaren Energie zwischen Baseline und Joint. Das Modell führt zusätzlich eine **N-1-Prüfung** auf den Top-24-Stresstunden (8 Wind-, 8 Solar-, 8 Lastspitzenstunden) über kritische 380-kV-Kuppelleitungen, zwei HGÜ-Kanten und drei TSB-Konverter durch. Das 23-Zonen-Modell ist ausdrücklich kein vollständiger PyPSA-Eur-Stack; seine Modellklasse lautet `pypsa_23zone_overlay`, sein Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`. Der vollständige PyPSA-Eur-Stack bleibt als `pending_offline_run` markiert.

## 4.5 SCE-Governance, Tranchen und Anti-Übernahme-Guards

Die Europäische Genossenschaft (SCE) wird formal als Mitgliederorganisation mit offenen Anteilen modelliert \cite{sce_reg_2003}. Sei $q_j$ die Anzahl der Anteile von Mitglied $j$, $Q=\sum_j q_j$ die Gesamtzahl der Anteile und $q_{\max}$ die maximale Stimmrechts-/Anteilsgrenze einer Einzelpartei. Die **Anti-Übernahme-Guards** lassen sich als Nebenbedingungen formulieren:

$$
q_j \le \rho\, Q \quad \forall j, \qquad \rho < 1,
$$

mit einem Core-Cap von $10\,\%$ für nicht-institutionelle Einzelakteure bzw. einer Staffelung für institutionelle Anker. Die **Tranchenstaffel** $T_0, T_1, T_2$ ordnet Kapitalbeiträge nach Risiko und Dauer: Tranche $T_0$ ist die Basis-/Ankerfinanzierung mit stabilen Rechten, $T_1$ die kommunale/regionale Beteiligung und $T_2$ die offene Bürgerbeteiligung. Der **Transfer-Reset** legt fest, unter welchen Bedingungen übertragbare Anteile oder Nutzungsrechte zurückfallen bzw. neu bewertet werden. Die Stimmrechts- und Ausschüttungsregeln werden durch deterministische Invarianten geprüft (z. B. kein Akteur überschreitet $\rho Q$, Sperre bei DSCR-Verletzung, kein automatischer Kontrollwechsel). Alle Governance-Regeln sind Modellannahmen und stehen unter Rechts- und Counsel-Vorbehalt.

## 4.6 Unsicherheit: Monte-Carlo, LHS und DAPP/RDM

Die Unsicherheitsanalyse verwendet eine **Latin-Hypercube-Stichprobe** mit kopulierter Rangkorrelation (Gaussian Copula) über $N=10.000$ Läufe und den Seed 20261225. Für jede Ziehung $\omega$ werden Inputparameter (CAPEX, OPEX, Verlagerungsquote, Diskontsatz, CO₂-Preis, Multi-Utility-Faktoren) gezogen und daraus die Zielgrößen NKI, BCR, TCO-Differenz, DSCR und Förderlücke berechnet. Aus den $N$ Ergebnissen werden Quantile (p05, p50, p95) und Wahrscheinlichkeiten wie $\Pr(\mathrm{DSCR}\ge 1{,}2)$ bestimmt. Die Monte-Carlo-Ergebnisse sind **bedingte Szenariowahrscheinlichkeiten unter Annahmen**, keine frequentistischen Prognosen. Ergänzend liefern Dynamic Adaptive Policy Pathways (DAPP) und Robust Decision Making (RDM) einen qualitativen Rahmen für adaptive Entscheidungen unter tiefer Unsicherheit \cite{haasnoot_2013, kwakkel_2016, lempert_2002, lempert_2003}. Sie werden in Kapitel 9 für die Governance- und Beteiligungsarchitektur genutzt, nicht als Ersatz für die quantitative Rechnung.

## 4.7 Realoptionen: Formale Trennung vom Güter-NKI

Ein Realoptionswert lässt sich theoretisch als Differenz zwischen dem Wert eines flexiblen Projekts und dem Wert eines starren Projekts definieren:

$$
V^{\mathrm{RO}} = V^{\mathrm{flex}} - V^{\mathrm{starr}}.
$$

Für die vorliegende Studie wird diese Differenz **nicht** im Güter-NKI monetarisiert, weil die zugrunde liegenden Zahlungsströme (z. B. ein späterer autonomer ÖPNV-Betrieb in einem freien Mesh, stadtregionale Umnutzungen oder eine H₂-Beimischung) nicht mit derselben Evidenz wie die Güterverkehrsdaten belegt sind. Stattdessen werden Realoptionen qualitativ in einer eigenen Matrix geführt (Option, Auslöser, Investitionsbedarf, Risiko, Evidenzgrad) und aus dem quantitativen Güter-NKI herausgehalten. Die Studie schließt keine Option normativ aus; sie verhindert lediglich, dass spekulative Chancen die belastete Güterbilanz künstlich verbessern. Der H₂-Pfad bleibt als `open_research_question` und `unvalidated` markiert.

## 4.8 Statistische Validierung, Sensitivitätsmaße und Evidenzprotokoll

Über die deterministischen Herleitungen hinaus benötigt eine Masterarbeits-Systemstudie nachvollziehbare Gütekriterien für Simulation, Spiel und Datenanalyse. Die Unsicherheitsanalyse nutzt $N=10.000$ Latin-Hypercube-Ziehungen mit kopulierter Rangkorrelation. Für eine Zielgröße $Y$ werden die order statistics $Y_{(1)}\le\cdots\le Y_{(N)}$ bestimmt; die Quantile werden als $q_p = Y_{(\lceil pN\rceil)}$ bzw. interpoliert berichtet, der Median als $q_{0.5}$, und die Streuung über die 5-%- und 95-%-Bänder ($q_{0.05}, q_{0.95}$) dokumentiert. Die Monte-Carlo-Schätzung ist deterministisch, weil Ziehungsfolge und Seed (20261225) festgelegt sind; die Wahrscheinlichkeitsschätzung $\hat p = N^{-1}\sum_{\omega=1}^N \mathbf{1}\{Y(\omega)\ge y\}$ besitzt eine binomiale Standardunsicherheit von höchstens $\sqrt{0{,}25/N}\approx 0{,}005$ (0,5 Prozentpunkte), was bei den berichteten Extremwerten (0 % bzw. 100 %) als Robustheitsaussage zu lesen ist.

Für Sensitivitäten werden partielle Elastizitäten bzw. Break-even-Schwellen ausgewiesen. Eine Break-even-Bedingung $\mathrm{NKI}(x)=0$ wird nur dann als endlicher Schwellenwert berichtet, wenn sie innerhalb der untersuchten Wertebereiche liegt; andernfalls wird explizit `null` (nicht erreichbar im Sampling) ausgewiesen. Dies verhindert scheinpräzise „Break-even“-Punkte außerhalb des Modellgebiets. Die Modellvalidierung folgt fünf Kriterien: (1) Konstruktvalidität (Bildet das Modell die definierten Konstrukte wie Kapazität, Redispatch, DSCR und Akzeptanz korrekt ab?), (2) interne Validität (Sind die Rechenschritte konsistent, doppelzählungsfrei und deterministisch reproduzierbar?), (3) externe Validität (Sind die Ergebnisse auf reale Korridore übertragbar, und wo endet die Übertragbarkeit?), (4) Reliabilität (Ergeben identische Eingaben und Seeds bitgleiche Ergebnisse?) und (5) Objektivität (Sind Quellen, Annahmen, Grenzen und Interessen offengelegt?).

Das Evidenzprotokoll `thesis/evidence.json` operationalisiert diese Kriterien: Es fasst die 576 Pfade, die 10.000-Monte-Carlo-Szenarien, die Kosten- und LCA-Kennzahlen, die EU-DEM-Profile, die SUMO-Kurven und den PyPSA-Status deterministisch zusammen. Die Kennzahlen werden im Manuskript über `evidence:`-Prüfmarker referenziert und vom Consistency-Check gegen das Protokoll geprüft; das Protokoll selbst wird gegen die versionierten `data/`-Dateien verifiziert. Ein Auseinanderlaufen von Text, Protokoll und Daten führt zu Exit-Code 1. Damit wird die wissenschaftliche Forderung nach Nachvollziehbarkeit nicht nur behauptet, sondern technisch erzwungen.

## 4.9 Spieltheoretische und robustheitsorientierte Bewertungslogik

Das Strategiespiel ist kein Optimierungssolver, der eine einzige beste Antwort sucht, sondern ein deterministischer Explorationsraum über fünf Entscheidungsrunden. In den Runden 1–3 stehen jeweils vier Optionen zur Wahl, in den Runden 4–5 jeweils drei, woraus $4^3\cdot 3^2=576$ vollständige Pfade resultieren. Für jeden Pfad $\pi$ werden die Kennzahlen $(\mathrm{NKI}_\pi,\mathrm{BCR}_\pi,\mathrm{DSCR}_\pi,\mathrm{Gap}_\pi)$ berechnet. Die Pareto-Dominanz ist definiert als $\pi \succ \pi' \iff \mathrm{NKI}_\pi \ge \mathrm{NKI}_{\pi'} \wedge \mathrm{BCR}_\pi \ge \mathrm{BCR}_{\pi'} \wedge \mathrm{DSCR}_\pi \ge \mathrm{DSCR}_{\pi'} \wedge \mathrm{Gap}_\pi \le \mathrm{Gap}_{\pi'}$ mit mindestens einer strikten Ungleichung; Pfade mit undefiniertem DSCR (schuldenfreie Finanzierung) werden nicht über einen künstlichen DSCR-Wert mit definierten Pfaden verglichen. Die No-Regret-Bedingung wird über den Top-Dezil-Anteil je Option operationalisiert: Eine Option gilt nur dann als No-Regret, wenn sie in mindestens 95 % der besten Pfade gewählt wird. Da im Modell keine Option diese Schwelle erreicht, bleibt die Entscheidung demokratisch offen; das Spiel liefert keine normative Empfehlung, sondern eine strukturierte Konflikt- und Lerndarstellung.

## 4.10 Evidenzbasierte Grenzen der Aussagen

Die Studie unterscheidet drei Aussagetypen: Modellkonsequenzen (z. B. NKI unter gegebenen Annahmen), empirische Befunde (z. B. SUMO-Kalibrierung gegen BASt, EU-DEM-Steigungen, OPSD-Zeitreihen) und qualitative Einordnungen (z. B. Akzeptanzwirkung von SCE-Beteiligung, Realoptionspotenzial). Nur die ersten beiden Typen sind quantitativ im Evidenzprotokoll gebunden; qualitative Einordnungen werden als solche gekennzeichnet und nicht als gemessene Zahlen ausgegeben. Diese Disziplin ist Voraussetzung dafür, dass die Systemstudie trotz ihrer interdisziplinären Breite den Anforderungen an wissenschaftliche Integrität genügt.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) wird über die Faktoren- und Brückenformeln formalisiert; Säule 2 (Sektorkopplung/Asset-Splitting) über DC-LOPF, Konverterrestriktionen und die Cost-Ledger-Identität; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) über Tranchen, Caps und DAPP/RDM; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) über die explizite Realoptionsdefinition und ihre Nicht-Monetarisierung im Güter-NKI.

# 5. Daten, Kalibrierung und Reproduzierbarkeit

## 5.1 Quellen- und Datenarchitektur

Die Systemstudie stützt sich auf einen offenen, versionierten Datenbestand. `data/sources.json` enthält 71 Quellen mit Identifikatoren, Typ, URL, Claims und – soweit vorhanden – akademischen Metadaten. Die 67 Bestandsquellen decken technische Kennwerte, Megaprojektkosten, Governance, Netzplanung, Nachhaltigkeit und regionale Infrastruktur ab. Von den sechs Kernvergleichsstudien waren TYNDP/CBA 4.0 und BVWP 2030 bereits im Bestand enthalten; vier weitere – Cargo sous terrain, eHighway-Feldversuche, A45-Rahmedetalbrücke und Integrated Corridor Management – wurden als eigene Einträge ergänzt, sodass der Korpus 71 Quellen umfasst. Jede Kennzahl im Rechenwerk ist entweder direkt aus einer Quelle abgeleitet oder als `[Modellannahme]` gekennzeichnet. Der Provenance-Check `scripts/check_provenance.py` prüft, dass alle `src_*`-Verweise existieren, keine verwaisten Quellen entstehen und die Baulos-0-Pilotparameter strikt von den Regelkilometerkosten getrennt bleiben. Der Semantic-Check prüft Altstrings, Chart-Schema, Quellenmetadaten und Platzhalter. Im v2.1-Stand umfasst die reproduzierbare Basis 108 workflow-gezählte Tests (90 Node-Tests); mit der v2.2-Erweiterung steigt die Zahl auf 123 workflow-gezählte Tests bzw. 105 Node-Tests inklusive 15 Multi-Utility-/3-Anker-Tests. Hinzu kommen 576 Strategiepfade, 16 deterministische SVGs und sieben Sprachfassungen des Portals.

Die zentrale Trennung lautet: **Beobachtung – Entwurf – Annahme**. Beobachtet sind beispielsweise OPSD-Zeitreihen, BASt-Zählwerte, EU-DEM-Höhenprofile oder Brückenereignisse. Entworfen sind die Netztopologie, die Tarif- und Governance-Regeln und die Modellstruktur. Annahmen sind unter anderem die spezifischen CAPEX-Sätze, die Reaktanzen, die Lastprofile der TSB-Sektorlast und die Gap-Fill-Konvertierung. Wer diese Ebenen vermischt, erzeugt Scheinpräzision. Die Studie vermeidet das durch explizite Kennzeichnung, Quellen-IDs, Summen-Summarys und fail-closed Validatoren.

## 5.2 EU-DEM-Trassierungsprüfung

Die geologisch-topologische Kontur-Trassierung der Varianten B wurde gegen reale EU-DEM-25-m-Höhendaten (OpenTopoData EU-DEM 25 m, abgerufen am 26.12.2026) geprüft. Die Polyline wird im 1-km-Raster densifiziert; Steigung und minimale Kurvenradien werden aus den Stützpunkten angenähert. Die Ergebnisse sind bewusst ernüchternd:

| Profil | Länge DEM (km) | Nominal (km) | Delta (km / %) | max. Steigung (%) | mittlere Steigung (%) | min. Kurvenradius (m, Näherung) |
|---|---:|---:|---:|---:|---:|---:|
| P1-B | 162,955 | 132,0 | +30,96 / +23,5 % | 27,247 | 2,906 | 4.843,7 |
| P2-B | 268,446 | 254,0 | +14,45 / +5,7 % | 12,691 | 2,933 | 9.568,4 |
| P3-B | 165,577 | 184,0 | −18,42 / −10,0 % | 15,037 | 2,490 | 5.335,5 |

Alle drei Varianten überschreiten mit ihren maximalen DEM-Steigungen die in der Studie angesetzte 10-%-Grenze; bei P1-B liegt der Extremwert bei 27,247 %. Die Profilprüfung widerlegt damit die Annahme, dass eine reine Höhenlinien-Konturtrasse ohne technische Nachbearbeitung auskommt. Die betroffenen Varianten werden als `h2_status = contradicted_by_dem_profile_requires_retracing` geführt: Eine belastbare Trassierung erfordert weitere Ingenieurplanung, Brücken-/Tunnelbauteile oder eine Anpassung der Linienführung. Die DEM-Profile dienen als Screening und nicht als Design-Trassierung; die Abweichung zwischen nomineller und DEM-Länge ist ein zentrales Beispiel dafür, warum die Studie keine Scheingenauigkeit beansprucht.

![Abbildung 5.1: EU-DEM-Höhen- und Steigungsprofile der Pilotkorridore P1-B, P2-B und P3-B.](../assets/charts/dem_profiles_gradients.svg){width=\linewidth}

## 5.3 SUMO Stufe B: Mikroskopische Verkehrskalibrierung

Die Verkehrswirkung des Korridors A3/A6/A73 (Sengenthal–Feucht–Nürnberg–Regensburg) wurde mit Eclipse SUMO 1.25.0 mikroskopisch untersucht. Vier 24-h-Läufe mit dem Seed 20261227 und einem verifizierten OSM-Extrakt (SHA-256 `42fe8dc9…`) wurden gegen die BASt-Zählstelle 9753 kalibriert. Das Ergebnis:

- **Kalibriergüte:** 43.205 Kfz/24 h im Modell gegenüber 43.676 Kfz/24 h an der BASt-Zählstelle 9753 – eine Abweichung von −1,1 %. Die maximale Einfügewarteschlange beträgt 0 Fahrzeuge; 171 Teleportationen entsprechen 0,22 %.
- **Shift-Kurven:** Bei 25 %, 55 % und 75 % TSB-Verlagerung werden 4.421, 9.724 und 13.259 LKW/Tag verlagert. Die mittleren Geschwindigkeitsgewinne betragen +0,26, +0,41 und +0,46 km/h; die Verzögerungsersparnisse 12.885,0, 23.017,5 und 28.262,5 h/a (37,6 %, 67,2 % und 82,5 % der Baseline-Verzögerung).
- **Kapazitätsdeckel:** Die 55-%- und 75-%-Szenarien liegen oberhalb der kapazitätsgedeckelten TSB-Grenze von 5.760 LKW-Äquivalenten pro Tag je Doppelspur. Die Shift-Kurven sind daher **Straßen-Entlastungssensitivitäten, keine Kapazitätszusagen einer einzelnen TSB-Doppelspur**.
- **Ökonomische Einordnung:** Die Zeitersparnis ist real und messbar, aber bei üblichen Zeitwerten ökonomisch klein (deutlich unter 1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht. Der Nutzenhebel liegt bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit.

![Abbildung 5.2: Highway-Damping-Ledger der SUMO-Stufe-B-Kalibrierung (Verzögerungsersparnis und Kapazitätsdeckel).](../assets/charts/highway_damping_ledger.svg){width=\linewidth}

## 5.4 PyPSA-23-Zonen-Overlay: Modellklasse, Provenance und Grenzen

Das Strommodell ist ein eigenständiges, deterministisches **23-Zonen-PyPSA-Overlay** der Modellklasse `pypsa_23zone_overlay` mit dem Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`. Es ist ausdrücklich **nicht** der vollständige PyPSA-Eur-Snakemake-Stack und trägt kein „PyPSA-Eur“-Etikett \cite{pypsa_eur_2018}. Die Eingangsdaten sind in `calibration/pypsa/input_manifest.json` mit URL, Lizenz und SHA-256 verankert (Manifest-SHA `659e3f42ea64…`, 10 Dateien): OPSD `time_series` 2020-10-06 (CC-BY-4.0), OPSD `national_generation_capacity` 2020-10-01 (CC-BY-4.0), PyPSA `technology-data` v0.9.2 `costs_2025.csv` (MIT/CC-BY-4.0) sowie Open-Meteo-/ERA5-Reanalyse-Gap-Fills (CC-BY-4.0) für PL/NL/HU/FR/ES/GR/RS. Jede Lücke über 3 h, jeder Kapazitätsjahres-Fallback und jede beobachtete Spitzenkapazitäts-Anhebung ist im Summary protokolliert; fehlende Dateien oder Hash-Mismatches brechen den Lauf ab.

Aufgebaut ist das Netz aus 23 Zonen, 31 AC-Linien, 8 Baseline-HGÜ-Paaren (16 gerichtete Links mit η = 0,98), 22 Joint-Links-Paaren inklusive TSB-Stufe-5-Kanten (44 gerichtete Links, η = 0,985), 204 Generatoren, 27 Speichern und dem TSB-Sektorlastprofil mit 2.844,072 MW aus dem kanonischen Stufe-5-Lauf von `js/simulation.js`. Vier LOPF-Läufe (Baseline-Markt, Baseline-Netz, Joint-Markt, Joint-Netz) werden als getrennte Prozesse mit HiGHS 1.8.1 im Dual-Simplex-Modus (`threads=1`, `random_seed=20261227`, `presolve=on`) gelöst; ergänzt wird eine N-1-Prüfung auf den Top-24-Stresstunden. Die gerichtete Linkzerlegung verhindert die asymmetrische Energieerzeugung bidirektionaler Links mit η < 1, das Bound-Folding faltet Millionen Einzelvariablen-Grenzen in LP-Schranken, und die Konverterdurchsatzrestriktion begrenzt die Summe inzidenter Flüsse je Konverter auf `converter_gw`. Der Lauf ist fail-closed: unvollständige N-1-Werte, inkonsistente NetCDF-Skalare oder ein Peak-RSS über 7,5 GB führen zum Abbruch statt zu stillschweigend geschätzten Zahlen.

> **SSOT-Hinweis:** Der vollständige PyPSA-Eur-Stack (`power_8760h`) bleibt bis zu einem echten Vollstack-Lauf `pending_offline_run`. Die kalibrierte 23-Zonen-Overlay-Kennzahlen werden in Kapitel 7 aus dem deterministischen SSOT-Block synchronisiert (`python3 scripts/check_thesis_consistency.py --sync`); sie sind keine Werte des Vollstacks.

## 5.5 Ökonomische und Ökobilanzielle Basisdaten

Das Kostenmodell `data/cost_model.json` ist deterministisch aus `js/economics.js` gebaut und prüft die wirtschaftlichen Kennzahlen gegen Drift. Die P1-Referenz Dresden–Prag (150 km, Variante A, 2 Knoten, 60 Jahre) hat 3.675 Mio. € CAPEX, 241,52 Mio. €/a OPEX, 78,6 Mio. €/a Erlöse und einen operativen Fehlbetrag von −162,89 Mio. €/a. Der 60-Jahres-NKI beträgt −8.782,7 Mio. €, der BCR 0,297, der NKI ohne externe Kosten −10.107,4 Mio. €. Mit 25 % Risikopuffer steigt der CAPEX auf 4.593,75 Mio. €, der NKI sinkt auf −10.439,3 Mio. € und der BCR auf 0,262. Die TCO-Differenz zur Schiene beträgt diskontiert +1.041,4 Mio. €, was den TSB im Betriebskostenvergleich leicht begünstigt, ohne die Kapitaldienstfähigkeit zu retten.

Baulos 0 (112,5 km, 3 Knoten, 8.500 LKW/Tag, 60 % Verlagerung, 350 Betriebstage) wird streng getrennt von P1 geführt. Im ehrlichen Szenario mit 10 % Rebound, 3,36 % Trichter-/Backpressure-Abzug, 4 Baujahren S-Kurve und optionalem 3-Jahres-Ramp-up ergibt sich ein NKI von −6.882,7 Mio. €, ein BCR von 0,227, ein minimaler DSCR von −1,469 und eine Förderlücke von 100 %. Die Pilot-Baulogistik verbessert den NKI auf einer Bandbreite von −6.736,1 bis −7.029,2 Mio. € – sie bleibt ein Pilotvorteil, keine allgemeine CAPEX-Senkung.

Die Screening-LCA nach DIN EN 15978 / ÖKOBAUDAT/UBA-Faktoren vergleicht vier Szenarien pro Kilometer über 60 Jahre: TSB Standardbeton/Stahl 2.984,5 t CO₂e/km (Bau 2.422,5; Erhaltung 312,0; Rückbau 250,0) mit 2,06 Jahren CO₂-Amortisation; TSB CEM III/B + RC-Gesteinskörnung + Elektrostahl 1.301,0 t CO₂e/km (Bau 1.062,5) mit 0,9 Jahren; Autobahnausbau 6→8 Spuren 3.195,0 t CO₂e/km; Schienen-NBS 7.110,0 t CO₂e/km mit 4,9 Jahren. Die Bodenversiegelung zeigt einen ähnlichen Gradienten: TSB elevated 4.270 m²/km Gesamtkorridor (davon 320 m²/km vollversiegelt), Autobahnausbau 37.000 m²/km, Schienen-NBS 19.500 m²/km. Diese Werte sind Screening-Annahmen mit Bandbreiten, keine zertifizierten EPD.

![Abbildung 5.3: 60-Jahres-Material- und CO₂-Bilanz der LCA-Szenarien.](../assets/charts/lca_60y_material_co2.svg){width=\linewidth}

![Abbildung 5.4: Bodenversiegelung im Korridorvergleich (TSB elevated, Autobahnausbau, Schienen-NBS).](../assets/charts/soil_sealing_comparison.svg){width=\linewidth}

## 5.6 Quantitative Evidenzübersicht und Validierungsbilanz

Die folgende Übersicht fasst die belastbaren, im Evidenzprotokoll (`thesis/evidence.json`) gebundenen Prüfergebnisse zusammen. Sie ist bewusst als Validierungsbilanz und nicht als Ergebniswerbung formuliert: Jede Zahl ist mit einer Datenquelle, einem Modell oder einer Testsuite verbunden.

### 5.6.1 EU-DEM-Prüfung

| Profil | DEM-Länge (km) | Nominal (km) | Delta (%) | max. Steigung (%) | min. Radius (m) |
|---|---:|---:|---:|---:|---:|
| P1-B | 162,955 | 132 | +23,45 <!-- evidence:dem.P1-B.delta_length_pct=23.45 --> | 27,247 <!-- evidence:dem.P1-B.max_grade_pct=27.247 --> | 4.843,7 <!-- evidence:dem.P1-B.min_curve_radius_m=4843.7 --> |
| P2-B | 268,446 | 254 | +5,69 <!-- evidence:dem.P2-B.delta_length_pct=5.69 --> | 12,691 <!-- evidence:dem.P2-B.max_grade_pct=12.691 --> | 9.568,4 <!-- evidence:dem.P2-B.min_curve_radius_m=9568.4 --> |
| P3-B | 165,577 | 184 | −10,01 <!-- evidence:dem.P3-B.delta_length_pct=-10.01 --> | 15,037 <!-- evidence:dem.P3-B.max_grade_pct=15.037 --> | 5.335,5 <!-- evidence:dem.P3-B.min_curve_radius_m=5335.5 --> |

Die DEM-Prüfung widerlegt die Annahme einer reinen Konturtrasse ohne technische Nachbearbeitung für alle drei B-Varianten (10-%-Grenze überschritten). Sie ist ein Beispiel für Falsifikation eigener Planungsannahmen.

### 5.6.2 SUMO Stufe B, LCA und Quellenbindung

Die SUMO-Kalibrierung trifft die BASt-Zählstelle 9753 mit 43.205 statt 43.676 Kfz/24 h <!-- evidence:sumo.stations.0.dtv_kfz_24h=43676 --> und erreicht 0 Warteschlangen sowie 171 Teleportationen (0,22 %). Die Shift-Kurven reichen von 4.421 LKW/Tag <!-- evidence:sumo.shift_curves.0.trucks_shifted_day=4421 --> über 9.724 <!-- evidence:sumo.shift_curves.1.trucks_shifted_day=9724 --> bis 13.259 LKW/Tag <!-- evidence:sumo.shift_curves.2.trucks_shifted_day=13259 -->; die Verzögerungsersparnis steigt von 12.885,0 auf 28.262,5 h/a, bleibt aber ökonomisch klein und ist als Straßen-Entlastungssensitivität – nicht als TSB-Kapazitätszusage – zu lesen (Kapazitätsdeckel 5.760 LKW-Äq./Tag).

Die 60-Jahres-Screening-LCA weist für TSB Standardbeton 2.984,5 t CO₂e/km <!-- evidence:lca.scenarios.tsb_standard_concrete.lifecycle_tco2e_per_km.base=2984.5 --> und für die kohlenstoffarme Variante 1.301,0 t CO₂e/km <!-- evidence:lca.scenarios.tsb_low_carbon.lifecycle_tco2e_per_km.base=1301.0 --> aus; die CO₂-Amortisationszeiten betragen 2,06 bzw. 0,9 Jahre. Die Gesamtkorridorversiegelung liegt beim TSB elevated bei 4.270 m²/km <!-- evidence:lca.soil_sealing_total_m2_per_km.tsb_elevated.base=4270 --> gegenüber 37.000 m²/km beim Autobahnausbau und 19.500 m²/km bei der Schienen-NBS. Diese Werte sind Screening-Annahmen mit Bandbreiten; eine zertifizierte Projekt-EPD bleibt Prüfauftrag.

Die Quellenbasis umfasst 71 Quellen <!-- evidence:sources.total=71 -->: 67 Bestandsquellen (darunter TYNDP/CBA 4.0 und BVWP 2030) sowie vier neu ergänzte Vergleichsquellen (Cargo sous terrain, eHighway, A45-Rahmedetalbrücke, Integrated Corridor Management); die Provenance-Prüfung bestätigt 0 verwaiste Referenzen und eine vollständige Quellen-Bib-Abbildung. Der Vergleich der sechs Kernstudien (Kapitel 3) zeigt, dass keine von ihnen die integrierte Schnittmenge aus elevierter Güterlogistik, 525-kV-Sektorkopplung, Baulogistik, partizipativer Governance und offener Öffnung abdeckt.

### 5.6.3 Strategiespiel und Monte-Carlo-Evidenz

Über alle 576 Pfade <!-- evidence:game.paths_total=576 --> beträgt der Median-NKI −7.979,2 Mio. € <!-- evidence:game.nki_mio_eur.median=-7979.238 -->, der Median-BCR 0,337 <!-- evidence:game.bcr.median=0.337 -->; die Förderlücke liegt bei mindestens 84,17 % <!-- evidence:game.funding_gap_pct.min=84.17 --> und im Median bei 100 %. Nur 6 Pfade sind Pareto-optimal <!-- evidence:game.pareto_count=6 -->. Von den 576 Pfaden haben 192 keinen definierten DSCR (schuldenfreie Finanzierung) <!-- evidence:game.dscr_debt_free_null_count=192 -->; die übrigen 384 besitzen einen definierten DSCR. Der beste H₂-freie Pfad `C,C,C,B,C` erreicht −4.213,862 Mio. € <!-- evidence:game.pareto_paths.0.nki_mio_eur=-4213.862 -->, BCR 0,4682, minimalen DSCR 0,2429 und Förderlücke 92,38 %.

Die Monte-Carlo-Simulation umfasst 10.000 Läufe (Seed 20261225). Im ehrlichen Basisszenario liegt der NKI-Median bei −10.800,2 Mio. € <!-- evidence:uncertainty.scenarios.honest_base.nki_mio_eur.p50=-10800.2 --> (p05 −16.944,8; p95 −7.283,6), im ehrlichen All-on-Szenario bei −11.160,7 Mio. € (p05 −17.317,2; p95 −7.614,0). Die Wahrscheinlichkeit eines positiven NKI beträgt in beiden Szenarien 0,0 % <!-- evidence:uncertainty.scenarios.honest_base.prob_nki_positive=0.0 -->, die Wahrscheinlichkeit eines DSCR ≥ 1,2 ebenfalls 0,0 % <!-- evidence:uncertainty.scenarios.honest_base.prob_dscr_ge_1_2=0.0 -->. Die Break-even-Analyse liefert keinen endlichen CAPEX-, Shift-, CO₂- oder Diskontsatz-Schwellenwert für NKI = 0; für eine 60-Jahres-Amortisation wäre ein Straßenpreis von 100,12 ct/km im Basisszenario <!-- evidence:uncertainty.break_even.honest_base.min_route_price_ct_per_km_for_payback_60y=100.12 --> bzw. 92,64 ct/km im All-on-Szenario <!-- evidence:uncertainty.break_even.all_on.min_route_price_ct_per_km_for_payback_60y=92.64 --> erforderlich. Die W5-Sensitivität zeigt zudem, dass selbst eine HGÜ-Pacht von 249,65 Mio. €/a nötig wäre, um DSCR = 1,2 zu erreichen <!-- evidence:uncertainty.w5.breakeven_hvdc_lease_mio_eur_dscr_1_2=249.6515 --> – ein unrealistischer Wert, der die strukturelle Finanzierungslücke unterstreicht.

### 5.6.4 Validierungsbilanz der Daten und Modelle

| Dimension | Prüfung | Ergebnis | Grenze |
|---|---|---|---|
| Provenance | Manifest-SHA, Quellen-Dreieck, Bib/Sources | bestanden (10 Eingangsdateien, 71 Quellen) | Rohdaten git-ignoriert, aber per Hash gepinnt |
| EU-DEM | 25-m-Höhenprofil, 1-km-Raster | 3/3 B-Varianten über 10 % Steigung, Neu-Trassierung nötig | Näherung, keine Design-Trassierung |
| SUMO Stufe B | 4×24 h, Seed 20261227, BASt 9753 | −1,1 % Abweichung, 0 Queue, 171 Teleports | ein Korridor, vier Tage; keine Langzeitprognose |
| PyPSA-Overlay | 4 LOPFs, Dual-Simplex, N-1 | deterministisch optimal, Export fail-closed | 23-Zonen-Overlay, kein Vollstack, keine operative Netzsicherheit |
| LCA | 4 Szenarien, A1–A3/B2–B4/C1–C4 | CO₂-Amortisation 0,9–4,9 Jahre | Screening-Faktoren, keine EPD |
| Strategiespiel | 576 Pfade, deterministisch | 6 Pareto-Pfade, 0 No-Regret, 0 positive NKI | exogene Szenario-/Optionslogik |
| Monte Carlo | 10.000 LHS-Läufe, Seed 20261225 | 0 % positive NKI, Break-even nicht erreicht | bedingte Szenariowahrscheinlichkeiten |

## 5.7 Reproduzierbarkeit, Unsicherheit und OOM-Härtung

Die Unsicherheitsrechnung ist deterministisch: 10.000 Monte-Carlo-Läufe (Seed 20261225, Latin Hypercube mit Gaussian-Copula) reproduzieren die Referenzwerte mit dokumentierter Toleranz. Die 576 Pfade der Planungsspiel-Engine sind vollständig ausgewertet und deterministisch geprüft; 6 Pfade liegen auf der Pareto-Front. Die Kalibrierung des 23-Zonen-Modells ist in getrennte Szenario-Prozesse zerlegt (`baseline_mkt`, `baseline_net`, `joint_mkt`, `joint_net`, `n1_and_summary`), damit Linopy-/HiGHS-Speicher nach jedem Prozess an das Betriebssystem zurückgegeben wird. Der Wrapper `calibration/pypsa/run_all_scenarios.sh` misst den Peak-RSS mit `/usr/bin/time -v`, protokolliert ihn in `outputs/peak_rss_kb.tsv` und bricht oberhalb von 7,5 GB kontrolliert ab; der GitHub-Actions-Fallback `.github/workflows/compute-batch.yml` stellt für jeden Matrix-Job 16 GB RAM bereit. Die Exportvalidierung prüft Manifest-, NetCDF- und Artefakt-Hashes sowie die Konsistenz der Summary- und NetCDF-Skalare fail-closed. Der Thesis-Consistency-Check stellt sicher, dass alle hier genannten Kennzahlen mit den SSOT-Dateien übereinstimmen und keine Altwerte enthalten sind.

**Daten- und Codeverfügbarkeit:** Alle verwendeten Daten, Skripte, Schemas und Tests liegen im Repository `huepfer13/tsb-europa-backbone` offen. Die Systemstudie selbst liegt auf dem Branch `docs/master-thesis`, die 23-Zonen-PyPSA-Kalibrierung auf `feat/v2.1-pypsa-calibration` und die freie Kampagne samt Zero-Trust-Verifier auf `feat/v2.2-free-campaign`. Geschützte oder personenbezogene Daten werden nicht verwendet; die Rohinputs der PyPSA-Kalibrierung sind über `input_manifest.json` mit Quellen, Lizenzen und SHA-256-Hashes reproduzierbar. Der PyPSA-Eur-Vollstack ist als `pending_offline_run` dokumentiert und wird nicht als vorhandene Evidenz ausgegeben.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) wird über SUMO Stufe B, Baulos-0-Pilotlogistik und die 3-Anker-Faktoren empirisch unterlegt; Säule 2 (Sektorkopplung/Asset-Splitting) über die 23-Zonen-PyPSA-Kalibrierung und die getrennten Multi-Utility-Bilanzen; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) über die deterministische Governance- und Unsicherheitsprüfung; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) über die strikt getrennte Markierung von `pending_offline_run` und nicht monetarisierten Realoptionen.

# 6. Güterverkehr, Logistik und Straßenentlastung (Säule 1)

## 6.1 Von der Wunschverlagerung zur kapazitätsgedeckelten Flussrechnung

Die Güterverkehrsrechnung des Projekts ist bewusst keine Werbebilanz. Sie modelliert 41 Terminals, 18 Autobahnen und alle je Ausbaustufe aktiven TSB-Kanten auf einem deterministischen Graphen und ergänzt die Verkehrsrechnung um ein Gravitationsmodell regionaler Wohlstandseffekte auf NUTS-2-Ebene. Das Modell ist eine Szenario-Envelope, kein Wardrop-User-Equilibrium und kein stochastisches Nachfragemodell. Es prüft für exogen vorgegebene Verlagerungsquoten, was auf dem Netz tatsächlich passiert – einschließlich Trichter-Effekten bei Teilausbau, Terminal-Backpressure, Rebound-Verkehr und N-1-Ausfällen. Die Verlagerungsquote ist daher ein politischer/planerischer Regler und keine Prognose.

Die Kapazität einer TSB-Doppelspur ist auf 5.760 LKW-Äquivalente pro Tag gedeckelt. Diese Deckelung ist das zentrale Korrektiv gegen unbegründete Großversprechen. Im P1-Referenzszenario werden 10.850 LKW/Tag nachgefragt, aber nur 5.760 LKW/Tag bedient; 5.090 LKW/Tag werden als Spill ausgewiesen, die Kapazitätsauslastung liegt bei 100 %, die Nachfrage-/Kapazitätsquote bei 188,37 %. Das Modell zeigt damit offen, dass die reine Straßenverlagerung an der Infrastrukturgrenze endet, wenn nicht zusätzliche Spuren, andere Korridore oder eine andere Nachfragesteuerung hinzukommen. Eine Ausbaustufe 9 oder ein höherer Shift-Regler sind keine kostenlosen Hebel: Sie erhöhen CAPEX, Flächenverbrauch, Bauzeit und CO₂-Rucksack.

## 6.2 SUMO Stufe B: Was die Mikrosimulation belegt – und was nicht

Die Eclipse-SUMO-Untersuchung Stufe B wurde als vier 24-h-Läufe mit SUMO 1.25.0, Seed 20261227 und dem OSM-Extrakt `42fe8dc9…` durchgeführt und gegen die BASt-Zählstelle 9753 kalibriert. Das Modell trifft 43.205 Kfz/24 h gegenüber 43.676 Kfz/24 h (−1,1 %), erzeugt keine Einfügewarteschlange (maximal 0 Fahrzeuge) und nur 171 Teleportationen (0,22 %). Die drei Shift-Kurven zeigen für 25 %, 55 % und 75 % Verlagerung:

| Shift-Szenario | Verlagerte LKW/Tag | Mittlerer Geschwindigkeitsgewinn (km/h) | Verzögerungsersparnis (h/a) | Anteil an Baseline-Verzögerung (%) | Warteschlange (max. LKW) |
|---|---:|---:|---:|---:|---:|
| 25 % | 4.421 | +0,26 | 12.885,0 | 37,6 | 0 |
| 55 % | 9.724 | +0,41 | 23.017,5 | 67,2 | 0 |
| 75 % | 13.259 | +0,46 | 28.262,5 | 82,5 | 0 |

Die Interpretation ist zweigeteilt. Positiv: Die Verzögerungsersparnis ist real und mikroskopisch messbar; die Kalibriergüte ist gut, und die Straßenentlastung nimmt monoton zu. Nüchtern: Die 55-%- und 75-%-Szenarien überschreiten mit 9.724 bzw. 13.259 LKW/Tag die kapazitätsgedeckelte Grenze von 5.760 LKW-Äquivalenten pro Tag je Doppelspur. Sie sind **Straßen-Entlastungssensitivitäten, keine Kapazitätszusagen einer einzelnen TSB-Doppelspur**. Zudem ist die Zeitersparnis bei üblichen Zeitwerten ökonomisch klein (deutlich unter 1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht. Der Nutzenhebel liegt bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit – nicht in der reinen Fahrzeitdifferenz.

Die A45-Rahmedetalbrücke zeigt, warum Brückenentlastung dennoch ein realer Kontextfaktor ist \cite{sihk2022a45}. Eine Vollsperrung verursacht Umwege, Zeitverluste und Lieferkettenstörungen; die Vermeidung solcher Ausfälle ist ein Resilienzgewinn, der aber nicht als erfundener Erlös im Güter-NKI verbucht wird. Die Systemstudie verbucht ihn qualitativ und prüft ihn über Sensitivitäten.

![Abbildung 6.1: Kopplung von Verkehrsverlagerung, Straßenentlastung und Kapazitätsdeckel (Modulation Traffic Coupling).](../assets/charts/modulation_traffic_coupling.svg){width=\linewidth}

## 6.3 3-Anker-Logistik: Hafen, Schiene, Werk

Die 3-Anker-Logistik operationalisiert die Beobachtung, dass eine Baustelle umso effizienter ist, je enger sie an vorhandene Logistikinfrastruktur angebunden ist. Ein Hafen liefert Schwergut und Container per Schiff; ein Schienenanschluss bündelt Zuschlagstoffe, Zement, Spannstahl und Kabeltrommeln; ein Werkstandort mit Fertigteilproduktion und Teststrecke ermöglicht Vor-Kopf-Bau. In der freien Kampagne wirken diese Anker ausschließlich innerhalb derselben Zusammenhangskomponente eines Ausbauplans. Die Faktoren (CAPEX, Bauzeit, Bau-CO₂, Unterstützungszuwachs) reichen von (1,00 / 1,00 / 1,00 / 0) ohne Anker bis (0,88 / 0,84 / 0,75 / +7) bei Werk + Schiene + Hafen. Der Standardfall bleibt bit-identisch zum Basismodell.

Zwei Mechanismen verhindern, dass die 3-Anker-Logistik zur Wunschrechnung wird. Erstens die **Brückenkosten** zwischen getrennten Inseln: `BridgeCostMioQ = (componentCount − 1) × 4,5 Mio. €/Quartal`. Jede zusätzliche unverbundene Komponente kostet eine explizite Brücke; Inseln werden nicht als Gratis-Synergie addiert. Zweitens die **Inseldämpfung** von 0,85 auf die Güterverkehrserlöse einer Komponente ohne Hafen- oder Kernanbindung: Wer keinen Anschluss an das Kernnetz oder einen Hafen hat, trägt höhere Leerfahrten- und Vermarktungsrisiken. Beide Regeln sind `[Modellannahme]` und im freien Explorer sichtbar.

Die freie Kampagne bewertet einen Ausbauplan deterministisch und DOM-frei über `evaluateFreeBuildPlan`. Sie liefert vier getrennte Achsen – gesellschaftlich-ökologischer Nutzen, finanzielle Tragfähigkeit, gesellschaftliche Akzeptanz/Governance und Resilienz/Pfadflexibilität – und keinen kombinierten „Win-Score“. Es gibt keine harten `prereq`-Sperren, jeder Startpunkt ist wählbar, `maxProjects = null`, der Horizont reicht von Q1 2027 bis Q4 2050, und die Kampagne kann optional über „Kampagne abschließen & auswerten“ beendet werden. Diese Offenheit ist bewusst: Sie lädt zum Experimentieren ein, ohne eine einzige „richtige“ Strategie normativ vorzugeben.

## 6.4 Baulos 0, Pilotkorridore und die Trennung der Maßstabsebenen

Baulos 0 umfasst 112,5 km mit drei Knoten und nutzt 8.500 LKW/Tag, 350 Betriebstage, 60 % Verlagerung und die A3/A6-/bayernhafen-Umschlagsbasis. Der Werkstandort Sengenthal mit 860-m-Teststrecke und Vor-Kopf-Bau ist ein realer Standortvorteil \cite{maxboegl_standorte, gnf_daten_fakten, bayernhafen_nbg_2023}. Die Pilot-Baulogistik senkt den spezifischen CAPEX um 0,5 bis 2,0 Mio. €/km; der Business Case bleibt mit einem ehrlichen NKI von −6.882,7 Mio. € und einem BCR von 0,227 dennoch deutlich negativ. Die Pilotparameter sind `pilot_only`; eine Übertragung auf P1/P2/P3 oder den EU-Vollausbau ist ausdrücklich unzulässig. Diese Trennung verhindert, dass ein erfolgreicher Nukleus als allgemeine CAPEX-Senkung missverstanden wird.

Die Pilotkorridore P1 (Dresden–Prag, 150 km, Variante A), P2 (Nürnberg–Pilsen–Prag, 282 km) und P3 (Nürnberg–Stuttgart, 205 km) dienen als Regelnetz-Referenzen. Die geologisch-topologische Variante B wurde gegen EU-DEM-25-m-Profile geprüft; die maximale DEM-Steigung liegt bei P1-B bei 27,247 %, P2-B bei 12,691 % und P3-B bei 15,037 %. Die Profile widerlegen damit die Annahme, dass eine reine Konturtrasse ohne technische Nachbearbeitung auskommt, und sind ein Beispiel für ergebnisoffene Prüfung statt Wunschdenken. Die Brücken- und Flächenentlastung des TSB ist dennoch ein realer Vorteil: Die elevierte Bauweise versiegelt im Screening nur 320 m²/km vollversiegelt (4.270 m²/km Gesamtkorridor) gegenüber 32.000 m²/km vollversiegelt (37.000 m²/km Gesamtkorridor) beim Autobahnausbau.

![Abbildung 6.2: Kapazitäts- und Spill-Wasserfall des Güterverkehrsmodells (Nachfrage, Kapazitätsdeckel, Spill).](../assets/charts/capacity_spill_waterfall.svg){width=\linewidth}

## 6.5 Sensitivitäts- und Kompensationsanalyse der 3-Anker-Logistik

Die 3-Anker-Logistik wird nicht nur tabellarisch beschrieben, sondern als komponentenweise Rechenregel geprüft. Für eine Komponente $c$ mit Ankerkombination $a_c$ gilt $K_c=\alpha(a_c)K_c^0$, $T_c=\beta(a_c)T_c^0$, $E_c=\gamma(a_c)E_c^0$ und $U_c=U_c^0+\delta(a_c)$; zwischen Komponenten werden weder CAPEX-Faktoren noch Erlöse saldiert. Die Brückenkosten $\mathrm{BridgeCostMioQ}=(|\mathcal C|-1)\cdot 4{,}5$ Mio. €/Quartal und die Inseldämpfung $\eta_c=0{,}85$ für Komponenten ohne Hafen-/Kernanbindung wirken als Kompensationsmechanismen gegen Scheinsynergien. Ein Plan mit drei getrennten Inseln kann daher trotz günstiger Einzelstandorte schlechter abschneiden als ein zusammenhängender Korridor, weil jede zusätzliche Insel laufende Brückenkosten verursacht und die Ertragsbasis unverbundener Komponenten gedämpft wird.

Die SUMO-Sensitivitäten sind mit dieser Logistiklogik kompatibel, dürfen aber nicht mit ihr verwechselt werden. Die SUMO-Kurven beschreiben, wie sich Straßenverkehrsverzögerungen verändern, wenn ein bestimmter Anteil des LKW-Verkehrs auf ein TSB-System verlagert wird; sie sagen nichts über die baulogistische Anbindung eines konkreten Ausbaus oder über die Kapazität einer einzelnen Doppelspur aus. Erst die Kombination beider Modelle – SUMO für die Straßenwirkung, 3-Anker-Logistik für Baukosten, Bauzeit, Bau-CO₂ und politische Unterstützung – ergibt eine belastbare Planungsbilanz. Die Trennung ist auch für die freie Kampagne zentral: `evaluateFreeBuildPlan` bewertet vier getrennte Achsen und berechnet keinen kombinierten „Win-Score“; der Standardfall ohne Anker und ohne Multi-Utility bleibt bit-identisch zum Basismodell.

Ein weiterer Prüfpunkt ist die Kapazitäts- und Nachfragekonsistenz. Der P1-Referenzfall fragt 10.850 LKW/Tag nach, bedient aber nur 5.760 LKW/Tag und weist 5.090 LKW/Tag als Spill aus; die Nachfrage-/Kapazitätsquote liegt bei 188,37 %. Eine Erhöhung der Verlagerungsquote über den Kapazitätsdeckel hinaus würde den Spill nicht reduzieren, sondern nur die Nichtbedienung erhöhen. Die SUMO-Szenarien 55 % und 75 % sind deshalb ausdrücklich Sensitivitäten oberhalb des Deckels; sie zeigen, wie viel Straßenentlastung theoretisch möglich wäre, wenn zusätzliche TSB-Kapazität (z. B. Mehrspurausbau) bestünde, nicht aber, dass eine Doppelspur diese Menge befördert. Die Studie schließt eine spätere Verdichtung nicht aus, behandelt sie aber als eigene Investitionsentscheidung mit eigenen CAPEX-, Flächen- und Genehmigungsfolgen.

Schließlich zeigt die SUMO-Kalibrierung eine wichtige Asymmetrie zwischen **Verkehrs- und Klimanutzen**: Die Verzögerungsersparnis von 12.885 bis 28.262,5 h/a ist real und lokal wirksam, aber bei üblichen Zeitwerten monetär klein (<1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht. Der wesentliche Nutzen liegt in der Kombination aus CO₂-Vermeidung, Brückenentlastung, Flächeneinsparung und Netzkopplung. Diese Einsicht ist für die Kommunikation zentral: Das Projekt darf nicht mit übertriebenen Zeitgewinnversprechen verkauft werden; seine Stärke liegt in der systemischen Entlastung und der Mehrfachnutzung der Trasse.

## 6.6 Zwischenfazit Säule 1

Säule 1 liefert keinen Freifahrtschein, sondern eine belastbare, kapazitätsgedeckelte und transparente Logistikbilanz. Die SUMO-Kalibrierung belegt reale Straßenentlastungseffekte, aber nur als Sensitivität und nur unterhalb der Kapazitätsgrenze; die 3-Anker-Logistik liefert komponentenweise Effizienzgewinne, bestraft aber unverbundene Inseln über Brückenkosten und Inseldämpfung; Baulos 0 bleibt ein Pilotnukleus mit eigenem, negativem Business Case. Der Beitrag der Säule liegt in der **Ehrlichkeit der Grenzen**: Sie zeigt, was Logistik allein leisten kann – und was nicht.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) ist das Kernthema dieses Kapitels; Säule 2 (Sektorkopplung/Asset-Splitting) liefert die getrennten Energie- und Finanzierungsströme, ohne die Logistik nicht finanzierbar ist; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) rahmt die freie Kampagne als partizipatives Experiment; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) hält die Logistiktrasse für spätere Nutzungen offen, ohne deren Wert in den Güter-NKI einzurechnen.

# 7. Stromverbund, Sektorkopplung und Asset-Splitting (Säule 2)

## 7.1 Doppelbilanz statt Allheilmittel

Die Kopplung von Güterverkehr und Stromnetz ist kein Marketing-Nebeneffekt, sondern ein eigener physikalischer Eingriff mit Chancen und Nebenwirkungen. Ein 525-kV-HGÜ-Korridor entlang einer TSB-Trasse kann Netzkapazität bündeln, Erneuerbare besser integrieren und Redispatch verringern; er kann aber auch Konverter sättigen, Ringflüsse verstärken, Kuppelleitungen überlasten und neue Abhängigkeiten schaffen. Das Modell zeigt deshalb bewusst „besser UND schlechter“ und trennt drei Bilanzkreise: (1) volkswirtschaftliche Systemwirkung (Redispatch, Curtailment, CO₂, Versorgungssicherheit), (2) betriebliche Eigenversorgung (Fahrweg-PV, Terminalbatterien, Strom-OPEX) und (3) Finanzierungstransfers (HGÜ-Kofinanzierung, Pacht, Multi-Utility). Eine Doppelzählung derselben Einsparung in mehreren Kreisen ist durch die Cost-Ledger-Identität aus Kapitel 4 ausgeschlossen.

Die Systemstudie verwendet dafür zwei komplementäre Strommodelle: den schnellen, deterministischen **DC-PTDF-Kern** für die interaktive Karte und das Planungsspiel sowie die **23-Zonen-PyPSA-8760-h-Overlay-Rechnung** für die Offline-Kalibrierung. Beide sind DC-Näherungen und keine operativen Lastfluss- oder Netzsicherheitsrechnungen der Übertragungsnetzbetreiber \cite{stott_2009, purchala_2005, bnetza_nep, entsoe_tyndp}. Die Offline-Rechnung ist ausdrücklich als `pypsa_23zone_overlay` mit Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur` klassifiziert; sie ist kein vollständiger PyPSA-Eur-Stack. Der Vollstack `power_8760h` bleibt bis zu einem echten Vollstack-Lauf `pending_offline_run`.

## 7.2 23-Zonen-PyPSA-Overlay: Architektur und Kalibrierung

Das 23-Zonen-Modell bildet 23 Zonen (vier deutsche, zwei polnische, zwei italienische und 15 weitere europäische Zonen), 31 AC-Kuppelleitungen, 8 Baseline-HGÜ-Paare, 22 Joint-Link-Paare der TSB-Stufe 5, 204 Generatoren und 27 Speicher ab. Die Eingangsdaten stammen aus OPSD-Zeitreihen und -Kapazitäten (CC-BY-4.0), PyPSA `technology-data` v0.9.2 (MIT/CC-BY-4.0) und dokumentierten Open-Meteo-/ERA5-Gap-Fills (CC-BY-4.0); jede Lücke über 3 h und jeder Kapazitäts-Fallback ist im Summary ausgewiesen. Das Modell rechnet vier LOPFs (Baseline-Markt, Baseline-Netz, Joint-Markt, Joint-Netz) als getrennte Prozesse mit HiGHS 1.8.1 Dual-Simplex (`threads=1`, `random_seed=20261227`, `presolve=on`) und prüft N-1 auf den Top-24-Stresstunden über kritische Kuppelleitungen, zwei HGÜ-Verbindungen und drei TSB-Konverter.

Drei technische Entscheidungen sichern die Belastbarkeit: Erstens werden HGÜ- und TSB-Kanten als zwei gerichtete Links modelliert, damit die Effizienz in beide Richtungen korrekt abgebildet wird und keine Rückfluss-Energieerzeugung entsteht. Zweitens wird der Summendurchsatz jedes Konverters auf `converter_gw` begrenzt; ohne diese Restriktion würden Multi-Terminal-Konverter mit mehreren 2-GW-Kanten über ihre Nennleistung belastet. Drittens faltet der Solver Einzelvariablen-Ungleichungen in LP-Variablenschranken und hält den Peak-RSS durch Prozessisolation und `threads=1` unter der 7,5-GB-Schwelle. Der Export ist fail-closed: Manifest-Hash, NetCDF-Skalare, Summary-Werte und `artifact_sha256` müssen konsistent sein; unvollständige N-1-Felder führen zum Abbruch.

### 7.2.1 Kalibrierte Kennzahlen (SSOT, 23-Zonen-Overlay)

Der folgende Block wird ausschließlich aus `data/calibration_surrogate.json` erzeugt (`python3 scripts/check_thesis_consistency.py --sync`) und ist damit an den fail-closed Export gebunden. Ein `pending_offline_run`-Status würde hier automatisch als offener Validierungsstatus erscheinen; im aktuellen Stand ist die 23-Zonen-Overlay-Kalibrierung abgeschlossen, während der vollständige PyPSA-Eur-Stack `pending_offline_run` bleibt.

<!-- BEGIN:SSOT:power_grid_pypsa -->
**SSOT-Status:** `calibrated` – Modellklasse `pypsa_23zone_overlay`, Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`.

| Kennzahl | Wert |
|---|---:|
| `redispatch_relief_gwh_a` | 22316.634 |
| `redispatch_relief_mio_a` | 2677.996 |
| `system_cost_delta_mio_a` | 5383.759 |
| `curtailment_reduction_gwh_a` | 7891.288 |
| `pv_self_consumption_8760h_pct` | 100 |
| `pv_load_coverage_8760h_pct` | 18.2 |
| `max_loading_ac_n0_pct` | 100 |
| `max_loading_ac_n1_pct` | 100 |
| `max_loading_converter_n0_pct` | 100 |
| `max_loading_converter_n1_pct` | 100 |
| `n1_overloaded_hours_count` | 0 |
| `n1_worst_contingency_id` | ac_de_ch |

**Provenance:** `pypsa_version=0.31.1`, `solver=highs`, `solver_method=dual_simplex`, `weather_year=2019`, `snapshots=8760`, `seed=20261227`, `generated_at_utc=2026-12-28T14:17:22Z`, `input_manifest_sha256=659e3f42ea64b92b397d6f07c6a45cdaf6d065ca3ae20e414e859baf02115ffb`, `artifact_sha256=2a466595027053f88dbf15dff2318aaf5cc7a72afa54cffb9943abef0a5bb5c3`.

Quelle: `data/calibration_surrogate.json` (deterministisch synchronisiert via `python3 scripts/check_thesis_consistency.py --sync`).
<!-- END:SSOT:power_grid_pypsa -->

Die Zahlen sind wie folgt zu lesen. Die **Redispatch-Entlastung** ist die Differenz des Redispatch-Volumens zwischen Baseline-Netz und Joint-Netz, monetarisiert mit 120 €/MWh. Die **Systemkostendifferenz** vergleicht die Gesamtzielfunktion von Baseline-Netz und Joint-Netz inklusive der zusätzlichen TSB-Sektorlast und der Netz-/Konverterrestriktionen; sie ist daher nicht mit der Redispatch-Entlastung identisch. Die **Curtailment-Reduktion** misst die zusätzlich integrierte erneuerbare Energie. Die **PV-Kennzahlen** beziehen sich auf Fahrweg-PV und Terminalbatterien im Joint-Szenario. Die **N-1-Lastindikatoren** sind das Ergebnis eines Redispatch-LOPF auf den Stresstunden; sie sind kein Nachweis operativer Netzsicherheit, sondern ein Screening der Modellklasse.

## 7.3 Asset-Splitting und Multi-Utility-Bilanz

Die zweite Säule ist nicht nur eine technische, sondern eine Finanzarchitektur. Ein elevierter Fahrweg kann mehrere Asset-Klassen tragen: die eigentliche Gütertrasse, eine 525-kV-HGÜ-Stromtrasse, Fahrweg-PV, Dark-Fiber-Leitungen, lokale Wärme und Structural Health Monitoring. Diese Assets haben unterschiedliche Risiken, Lebensdauern und Cashflow-Profile. **Asset-Splitting** bedeutet, sie nicht in einem einzigen undifferenzierten Projekt-CAPEX zu verschmelzen, sondern getrennt zu bilanzieren und, wo sinnvoll, in getrennte Finanzierungsträger zu legen. Ein Netzbetreiber kann eine HGÜ-Leitung in seinem regulierten Regime finanzieren und dem TSB-Projekt eine Mitnutzungspacht zahlen; das entlastet die Finanzierungslücke des TSB, ist aber kein volkswirtschaftlicher Ressourcenverzicht des Netzbetreibers.

Die räumliche Zuordnung folgt dem Prinzip des Asset-Splittings und trennt die Mehrfachnutzung in drei disjunkte Ebenen, damit weder Sicherheitsrisiken kumuliert noch ungesicherte Zusatzerlöse in den Güter-NKI eingerechnet werden:

| Ebene | Medium / Leistung | Physische Verortung | Regulatorischer & technischer Rahmen | Behandlung im Rechenmodell |
|---|---|---|---|---|
| **1. Integrierter Kern** | **TSB-Fahrweg + 525-kV-HGÜ + Dark Fiber** | direkt im/am elevierten Fahrweg-Kabelkanal | Dark Fiber passiv, leicht, ohne Störfallrelevanz; 525-kV-HGÜ im 23-Zonen-Modell abgebildet | **quantifiziert:** Kern-CAPEX, HGÜ-Durchleitung, Redispatch; Dark Fiber als margenstarke Zusatzpacht (`[Modellannahme]`) |
| **2. Lokale Terminal-Synergie** | **Konverter-Abwärme** | Bodenleitung ab Multi-Terminal-Konverter (lokal, max. 15–30 km) | keine Langstrecken-Wärmeleitung; ~1 % Umrichterverluste ergeben ca. 15–30 MW Grundlastwärme je 2-GW-Station | **nicht im Kern-NKI:** lokaler Wertschöpfungs- und Akzeptanzhebel für Anliegerkommunen (SCE-Einbindung) |
| **3. Korridor-Real-Option** | **H₂-/CO₂-Wegerechtspacht** | **unterirdisch** entlang der Stützenreihe (niemals auf dem Fahrweg) | 60–100 bar, ATEX/StörfallV, kathodischer Korrosionsschutz (KKS) gegen 525-kV-Streuströme (DVGW/AfK); Bau/Betrieb durch externe regulierte Netzbetreiber | **unmonetarisierte Real-Option:** reine Pachtoption für gebündelte Dienstbarkeiten; kein Gasnetz-Risiko im TSB-SPV |

**Dark Fiber** ist margenstarker Beifang: Leerrohre und unbeleuchtete Glasfaserkabel im ohnehin vorhandenen Kabelkanal verursachen vernachlässigbare Grenzkosten, kein relevantes Zusatzgewicht und unterliegen keinem komplexen Konzessions- oder Störfallrecht. Entlang europäischer Transitachsen zwischen Rechenzentrums-Hubs liefert die Vermietung einen risikoarmen Cashflow (`[Modellannahme]`), der aber nur bei langfristig gesicherten Nutzungsrechten (IRU) und mit Abschlag in die Bankability einfließen darf.

**Konverter-Abwärme** ist eine lokale, keine kontinentale Synergie: Ein Wärmetransport quer durch Europa scheidet wegen thermischer Verluste und Pumpleistung aus. Punktförmig an den 525-kV-Multi-Terminal-Konvertern fallen bei rund 1 % Umrichterverlust an einer 2-GW-Station dauerhaft etwa 15–30 MW thermische Grundlast an (`[Modellannahme]`). Eine kurze Bodenleitung kann angrenzende Gewerbegebiete oder kommunale Wärmenetze versorgen und stärkt die lokale Akzeptanz; im Basismodell wird dieser Nutzen bewusst nicht in den Güter-NKI monetarisiert.

**H₂-/CO₂-Wegerechte** gehören ausdrücklich **nicht in den aufgeständerten Kastenträger** und nicht auf den Fahrweg. Fünf harte physikalische, sicherheits- und genehmigungstechnische Gründe sprechen dagegen: (1) **Explosions-/Raumluftrisiko (ATEX/Einschluss):** Ein geschlossener Hohlkasten wirkt bei einer Leckage als Gassammelfalle – Wasserstoff sammelt sich oben, CO₂ verdrängt Sauerstoff; zusammen mit 525-kV-HGÜ-Lichtbögen/Erdschlüssen und elektrischen Güterfahrzeugen entsteht ein extrem aufwendiges oder nicht genehmigungsfähiges Störfall-Cluster. (2) **Wärmedehnung und dynamische Lasten:** Temperaturschwankungen sowie Schwingungen und Bremskräfte der TSB-Fahrzeuge stehen einer ruhigen, thermisch gedämpften Hochdruck-Stahlleitung entgegen; massive Kompensatoren und Dehnungsbögen würden Gewicht und Fehleranfälligkeit erhöhen. (3) **Eigengewicht und CAPEX:** 60–100-bar-Stahlrohre, Sicherheitsarmaturen, Schutzrohre und Wartungsgänge verteuern Stützen, Fundamente und Trägerquerschnitt auf der gesamten Strecke – auch dort, wo nie Gas fließt. (4) **Wartungs-, Prüf- und Unfallzugänglichkeit:** Im Schadensfall muss eine Gasleitung sofort absperrbar, belüftbar und unabhängig vom Fahrweg erreichbar sein; zwischen 525-kV-Systemen ist das kaum leistbar. (5) **Der bessere Kompromiss bleibt minimalinvasiv:** Im Boden neben der Stützenreihe sind sensible Abschnitte mit grabenlosen Verfahren (Horizontal Directional Drilling/HDD) oder einem kompakten flachen Kabel-/Rohrgraben realisierbar – mit deutlich geringerem Flächeneingriff als ein durchgehender 34-m-Arbeitsstreifen. Im Untergrund teilen sich die Leitungen Dienstbarkeiten, UVP und Baustellenlogistik; kathodischer Korrosionsschutz (KKS) und Streustromschutz nach DVGW-/AfK-Regelwerk (u. a. AfK-Empfehlung Nr. 3) sind Standardtechnik, kosten aber Engineering. Das TSB-Konsortium wird nicht Gasnetzbetreiber, sondern verpachtet reine Wegerechte an regulierte Fernleitungsnetzbetreiber in einer eigenen SPV; eine Aktivierung erfolgt erst nach deren externer Investitionsentscheidung (FID). So entsteht eine risikoarme Pachtoption ohne Seveso-III-/Störfallregulierung im Kernprojekt.

Die Akzeptanzkommunikation folgt deshalb der klaren Botschaft: Der Trassenträger ist eine **„Multi-Utility-Brücke“ für Strom (525 kV) und Daten (Dark Fiber)** – leicht, passiv, wartbar und ohne breiten Erdkabel-Graben. Hochdruck-Gas bleibt bewusst draußen und wird – wenn überhaupt – nur als entkoppelte, grabenlos oder kompakt verlegte Wegerechts-Option im Boden darunter/daneben geführt. Diese Trennung macht die Trasse genehmigungsfähiger, leichter und wartungsärmer, ohne die Akzeptanzidee des minimalen Bodenverbrauchs aufzugeben.

### 7.3.1 Physische Verortung: Warum HGÜ und Dark Fiber in den Trassenträger gehören, Hochdruck-H₂/CO₂ jedoch nicht

Aus Sicht der Flächenschonung und gesellschaftlichen Akzeptanz ist das Ziel eindeutig: Durch die Konzentration auf Punkt-Fundamente für die Stützenreihe sollen offene Grabenbaustellen entlang von Agrar- und Waldflächen vermieden werden. Bei der Frage, welche Medien tatsächlich in den aufgeständerten **Hohlkasten-Träger** integriert werden können, ergibt sich jedoch eine klare technische Trennlinie zwischen **Strom/Daten** und **Hochdruck-Gasen**:

| Prüfkriterium | Dark Fiber & 525-kV-HGÜ *(im Trassenträger)* | Hochdruck-H₂ / CO₂ (60–100 bar) *(im Untergrund)* |
|:--- |:--- |:--- |
| **Leckage- & Einschlussrisiko** | Keine Gasfreisetzung; bei HGÜ beherrschbare Brand- und Erdschlussabschnitte. | Geschlossener Hohlkasten wirkt als **Gassammelfalle** (H₂ ist leicht entzündlich; CO₂ verdrängt Sauerstoff). |
| **Wechselwirkung mit 525 kV & Verkehr** | Standard-Isolations- und Abschirmtechnik; keine explosive Atmosphäre bei Lichtbogen oder Fahrzeugbrand. | Unzulässiges Risiko-Cluster aus Hochdruckgas, 525-kV-Lichtbogenpotenzial und automatisiertem Schwerlastverkehr (ATEX / StörfallV). |
| **Dynamik & Wärmedehnung** | Flexible Kabel gleichen Träger-Schwingungen und Temperaturdehnung problemlos aus. | Dickwandige Stahlrohre reagieren empfindlich auf Bremskräfte und Tag/Nacht-Temperaturwechsel; zahlreiche Kompensatoren wären nötig. |
| **Eigengewicht & CAPEX** | Geringe Zusatzlast; kein Aufblähen der Stützen- und Fundamentquerschnitte auf der Gesamtstrecke. | Hohes Rohr- und Armaturengewicht verteuert Stützen und Träger durchgängig – auch ohne konkreten Gas-Abnehmer. |
| **Wartung & Notfallzugang** | Wartungsarm bzw. fernüberwacht; sichere Trennung in elektrischen Abschnitten. | Im Schadensfall müssen Absperrung, Entlüftung und Feuerwehrzugang unabhängig vom Fahrweg gewährleistet sein. |
| **Lösung für den Bodenschutz** | Vollständige Integration im Träger **eliminiert** klassische Erdkabel-Baustellen. | **Entkoppelte Verlegung im Untergrund** entlang der Stützenreihe; auf sensiblen Abschnitten über **grabenlose Bohrverfahren (HDD)** oder kompakte Mitverlegung statt breiter 34-m-Arbeitsstreifen. |

Das Argument des minimalen Bodeneingriffs bleibt vollständig erhalten – es wird lediglich technisch sauber zugeordnet: Der **Trassenträger** fungiert als Multi-Utility-Brücke für **525-kV-HGÜ und Dark Fiber** und vermeidet damit genau jene großflächigen Erdkabelgräben, die heute viele HGÜ-Projekte verzögern. **Hochdruck-H₂ und CO₂** bleiben bewusst aus dem aufgeständerten Hohlkasten ausgeschlossen. Die optionale Wegerechtspacht beschränkt sich auf den **Untergrund**, wo Standard-Schutzkonzepte (kathodischer Korrosionsschutz / KKS nach DVGW-/AfK-Regelwerk) und grabenlose Querungen eine sichere, genehmigungsfähige und vom TSB-Kernprojekt entkoppelte Koexistenz ermöglichen.

### 7.3.2 Verankerung in Achse 1 (Bankability) und Achse 4 (Umsetzungsreife)

Im 4-Achsen-Bewertungsmodell erfüllen die drei Multi-Utility-Optionen unterschiedliche Rollen. Zwei Leitprinzipien gelten: (1) Nicht vertraglich gesicherte Nebenerlöse dürfen die Schuldentragfähigkeit im Basismodell nicht künstlich anheben und keine operativen Risiken fremder Sektoren in die Kern-SPV ziehen. (2) Lokale Zusatznutzen wirken dort, wo Infrastruktur sichtbar wird (insbesondere an Konverterknoten), während regulierungsintensive Bündelungen zusätzlichen Prüf- und Abstimmungsaufwand auslösen. Die Einordnung ist als `[Modellannahme]` gekennzeichnet:

| Option | Tier | Achse 1: Basis-Bankability (`DSCR_base`) | Achse 1: Upside (`DSCR_opt`) | Achse 4: lokale Akzeptanz | Achse 4: Genehmigungs-/Baurisiko | SPV-/Haftungsgrenze |
|---|---|---|---|---|---|---|
| **Dark Fiber** | Tier A/B: Kern-Beifang | nur mit langfristigem IRU-Vertrag + Abschlag | konservativer Pachtkorridor | leicht positiv (Gewerbe/Kommunen) | sehr gering | eigenes Verpachtungsmandat bzw. Telecom-Sparte |
| **Konverter-Abwärme** | Tier B: Terminal-Synergie | **ausgeschlossen** (100-%-Abschlag im Debt Sizing) | Contracting-/Pachtbeitrag nach Anschluss | **hoch am Konverterstandort** | gering bis mittel (Stadtwerke/Netzbetreiber) | Betrieb durch Stadtwerke/Contractor, keine Betreiberhaftung im TSB-SPV |
| **H₂-/CO₂-Wegerechtspacht** | Tier C: Korridor-Real-Option | **ausgeschlossen** (100-%-Abschlag) | Dienstbarkeitspacht erst nach externem FID | **ambivalent** (Flächenbündelung vs. Sicherheitsdebatten) | **erhöht bei Aktivierung** (UVP, KKS, ATEX/StörfallV) | strikt ausgelagert an regulierte Fernleitungsnetzbetreiber |

Formal werden die Cashflows in zwei Ebenen getrennt:

$$
\mathrm{CFADS}_{\mathrm{base},t} = \mathrm{CFADS}_{\mathrm{Kern},t} + h_{\mathrm{DF}}^{\mathrm{base}}\,R_{\mathrm{DF},t},
$$

$$
\mathrm{CFADS}_{\mathrm{opt},t} = \mathrm{CFADS}_{\mathrm{Kern},t} + h_{\mathrm{DF}}^{\mathrm{opt}}\,R_{\mathrm{DF},t} + h_{\mathrm{Abw}}^{\mathrm{opt}}\,R_{\mathrm{Abw},t} + h_{\mathrm{ROW}}^{\mathrm{opt}}\,R_{\mathrm{ROW},t},
$$

wobei $h_i\in[0,1]$ die Sicherheitsabschläge (`Haircuts`, `[Modellannahme]`) und $R_i$ die jährlichen Netto-Pachtüberschüsse nach eigenen Grenzkosten bezeichnen. Das Debt Sizing und die Bankability-Schwelle $\mathrm{DSCR}\ge 1{,}20$ stützen sich ausschließlich auf $\mathrm{CFADS}_{\mathrm{base}}$: Dark Fiber nur mit gesichertem IRU-Vertrag (Teilsatz z. B. 0,5–0,7), Konverter-Abwärme und H₂-/CO₂-Wegerecht mit $h=0$. Die Upside-Ebene entlastet die Eigenkapitalrendite bzw. die Pfadresilienz, nicht den erstrangigen Schuldendienst. Im freien Explorer werden die drei Optionen deshalb getrennt auf Achse 1 (Basis vs. Upside) und Achse 4 geführt; die H₂-/CO₂-Pacht wird nicht pauschal als Akzeptanzbonus gewertet, und die Gas-Pipeline-Genehmigung läuft zeitlich und verfahrensrechtlich nachgelagert, damit sie den Baubeginn von TSB und 525-kV-HGÜ nicht blockiert. Für das Kampagnen-Cockpit werden die Optionen in Alltagssprache erklärt (ohne Fachkürzel wie CAPEX, DSCR oder NKI) und als „nicht in die Grundfinanzierung eingerechnet“ gekennzeichnet. Für die P1-Referenz (150 km) nennt das Modell als `[Modellannahme]` unter anderem 1,0 MWp/km Fahrweg-PVFür die P1-Referenz (150 km) nennt das Modell als `[Modellannahme]` unter anderem 1,0 MWp/km Fahrweg-PV mit 950 Volllaststunden und 0,14 €/kWh, was im Beispiel 142,5 GWh/a und rund 19,95 Mio. €/a PV-Erlös entspricht. Die HGÜ-Kofinanzierung wird mit 2 Mio. €/km (Bandbreite 1–3) angesetzt, also rund 300 Mio. € für 150 km; sie ist ausdrücklich als **Finanzierungstransfer** und nicht als Ressourceneinsparung gekennzeichnet. Dark-Fiber-Pacht und lokale Wärme sind weitere optionale, getrennt zu bilanzierende Erlösströme. Die Betriebskosten werden auf den effektiven Netto-CAPEX bezogen; wer die HGÜ-Kofinanzierung als CAPEX-Senkung verbucht, muss die OPEX-Basis entsprechend anpassen, um keine Scheinrentabilität zu erzeugen.

![Abbildung 7.1: Energie- und OPEX-Ledger mit getrennten Bilanzkreisen für Infrastruktur, Multi-Utility und Betrieb.](../assets/charts/energy_opex_ledger.svg){width=\linewidth}

### 7.3.3 H₂-/CO₂-Koexistenz im Untergrund: Regelwerksmatrix und Falsifikationsbedarf

Die unterirdische Wegerechtsoption ist bewusst als `open_research_question` und `unvalidated` markiert. Die folgende qualitative Regelwerksmatrix fasst den Prüfrahmen zusammen, ohne daraus ungeprüfte Abstands- oder Kostenwerte abzuleiten; die genannten Regelwerke sind als Prüfrahmen zu verstehen und nicht als Kurzquellen im SSOT-Korpus geführt.

| Prüffeld | Einschlägiger Rahmen | Zu klärende Frage | Benötigte Falsifikationsdaten |
|---|---|---|---|
| Leitungssicherheit und Abstände | DVGW-Regelwerk für Stahl-Gasleitungen (G 462/G 463), Planfeststellungsrecht (NABEG, UVP) | Welche Mindestabstände zu Stützenfundamenten, Gründungen und Fahrweg gelten bei 60–100 bar? | Vermessene Bestandsabstände, Baugrund- und Setzungsgutachten, statische Interaktionsprüfung |
| Korrosions- und Streustromschutz | AfK-Empfehlung Nr. 3, DVGW-/KKS-Regelwerk | Welche induzierten Wechselspannungen und Streuströme entstehen aus 525-kV-HGÜ im Erdschluss-/Betriebsfall, und welche KKS-Auslegung ist normgerecht? | Messung von Bodenwiderstand, KKS-Potenzialen und induzierten Spannungen an einem Testabschnitt |
| Störfall-, Brand- und Arbeitsschutz | ATEX-Richtlinien, Störfallverordnung (Seveso-III), DVGW-/Feuerwehrkonzepte | Wie werden Absperrung, Belüftung, Abstand und Notfallzugang unabhängig vom Fahrweg sichergestellt? | Sicherheitsgutachten, explosionsschutzfachliche Bewertung, Notfallübungs- und Zugangsprotokoll |
| Bauverfahren und Flächeneingriff | HDD-/grabenlose Verfahren, kompakter Rohrgraben | Welcher Flächeneingriff und welche Kosten entstehen auf sensiblen Abschnitten im Vergleich zum 34-m-Arbeitsstreifen? | Kostenkalkulation je km nach Bodenklasse, Bauzeiten- und Flächenerhebung aus Referenzprojekten |
| Institutionelle und Haftungsgrenze | SPV-/Konzessionsvertrag, Beihilfe- und Vergaberecht | Wie werden Bau-, Betriebs-, Störfall- und Wärmeabsatzrisiken sauber beim externen Netzbetreiber/Contractor gehalten? | Verbindliche Haftungs-, Versicherungs- und Pachtvertragsentwürfe (SPV-Gutachten) |

Daraus folgt ausdrücklich keine Freigabe der Option, sondern ein präziser **Falsifikationsplan**: Erst wenn Messdaten zu KKS/Streuströmen, Baugrund, Sicherheitsabständen, HDD-Kosten und Genehmigungszeiten vorliegen, kann die Option aus dem qualitativen Status in eine quantitative Bewertung überführt werden. Bis dahin bleibt sie außerhalb des Güter-NKI und wird nicht in `evaluateFreeBuildPlan` als Basiserlös behandelt.

### 7.3.4 Bauwerks- und Brandschutzprinzip des Trassenträgers

Die These, dass 525-kV-HGÜ und Dark Fiber im Trassenträger klassische Erdkabel-Baustellen vermeiden, verlangt eine belastbare bauwerks- und brandschutzseitige Prinzipskizze. Die folgende Spezifikation ist eine qualitative Anlage und ausdrücklich **keine Bauartzulassung oder statische Prüfstatik**; sie benennt die offenen Prüfpunkte für ein späteres Gutachten.

| Baustein | Prinzipielle Anforderung | Offener Prüf-/Nachweispunkt |
|---|---|---|
| Kabelkammer | Getrennte, zugängliche Kammern für 525-kV-HGÜ und Dark Fiber im Hohlkasten; Muffen nur in zugänglichen Schächten | Querschnitts- und Lüftungskonzept, statische Zusatzlast, Befestigung und Dehnungsausgleich |
| Brandabschnitte | Kapselung/Firebreaks in definierten Abschnitten, brandbeständige Trennungen, Rauch-/Temperaturdetektion | Brandversuch/Bauartzulassung, Rettungs- und Angriffswege für die Feuerwehr |
| Thermische Auslegung | Wärmeabfuhr für HGÜ-Volllast im Sommer, Vermeidung von Hotspots und Kabelderating | Thermische Simulation, Messung im Testträger, Lüftungs-/Kühlkonzept |
| Zugänglichkeit und Wartung | Schächte/Mannlöcher in definierten Abständen, fernüberwachte Sensorik, sichere Abschalt- und Erdungsmöglichkeiten | Schachtabstands- und Zugangsnorm, Betriebs- und Instandhaltungshandbuch |
| Trennung von Verkehr und Störfall | Bauliche Trennung von Fahrweg, Entwässerung, Kabelschacht und Gas-Wegerecht; klare Rettungswege | Gutachten zu Fahrzeugbrand, Entgleisung, Erdschluss und Feuerwehrzugang |
| Digitale Überwachung | Temperatur-, Feuchte-, Rauch- und Teilladungs-/Isolationsmonitoring; offene Schnittstelle | Sensorik- und Datenschutz-/Betriebskonzept, Kalibrierung und Redundanz |

Die Prinzipskizze macht sichtbar, dass die Multi-Utility-Brücke kein „Selbstläufer“ ist: Sie verlangt eine integrierte Bauwerks-, Brandschutz- und Instandhaltungsplanung. Genau deshalb bleibt der integrierte Kern auf 525-kV-HGÜ und Dark Fiber begrenzt; Hochdruck-H₂/CO₂ und lokale Wärme werden räumlich und institutionell getrennt geführt.

### 7.3.5 Planungs- und Schnittstellen-Sensitivität

Die Multi-Utility-Optionen sind in Achse 1 über `CFADS_base` und `CFADS_opt` getrennt. Unabhängig davon können sie auf Achse 4 **Zeit- und Schnittstellenrisiken** erzeugen: zusätzliche Abstimmungen mit Kommunen, Wärmenetzbetreibern, Fernleitungsnetzbetreibern oder Genehmigungsbehörden, selbst wenn die Haftung formal über eine SPV getrennt ist. Diese Risiken dürfen den Basis-DSCR nicht verändern, müssen aber als Stress-Szenario sichtbar sein.

Der freie Explorer weist deshalb eine **Planungs- und Schnittstellen-Sensitivität** für einen Verzug von 6 bzw. 12 Monaten getrennt auf Achse 4 aus. Die Kapitalbindungskosten werden als `[Modellannahme]` mit einem Jahressatz von 3 % auf den CAPEX periodisiert:

$$
K_{\mathrm{delay}}(\Delta m) = \mathrm{CAPEX} \cdot r_{\mathrm{carry}} \cdot \frac{\Delta m}{12}, \qquad r_{\mathrm{carry}} = 0{,}03.
$$

Für 6 Monate Verzug ergeben sich damit 1,5 % des CAPEX, für 12 Monate 3,0 % – nicht als Änderung von `dscrBase`/`dscrOpt`, sondern als separater Stresswert. Die Verzögerung wird nicht in den Güter-NKI eingerechnet; sie dient der Risikokommunikation und der Priorisierung von Schnittstellenmaßnahmen (z. B. frühzeitige Leerrohr-/Wegerechtssicherung, entkoppelte Genehmigungsverfahren, verbindliche Abnahmeverträge).

## 7.4 Energiepreis-, Nachfrage- und Diskontsatzsensitivitäten

Die Energie- und Strompreissensitivität ist ein eigener Risikokanal: Höhere Strompreise verteuern die Traktion und die Kühlung, während sie die Erlöse der Fahrweg-PV erhöhen. Das Modell trennt deshalb die Strombezugskosten der TSB-Sektorlast von den PV-Erlösen und bildet beide separat ab. Die Modulation „Energy Price“ zeigt, dass die Netto-Abhängigkeit vom Strompreis positiv (also kostensteigernd) bleibt, solange der Eigenversorgungsanteil der PV unter dem Verbrauch liegt; die PV deckt im kalibrierten Joint-Szenario nur einen Teil der TSB-Last, nicht die gesamte Stromrechnung. Die N-1- und Redispatch-Ergebnisse sind entsprechend sensitiv gegenüber der angenommenen Lastverteilung, der Wetterjahr-Stichprobe und der Konverterkapazität.

![Abbildung 7.2: Sensitivität der Energie-OPEX gegenüber dem Strompreis (Modulation Energy Price).](../assets/charts/modulation_energy_price.svg){width=\linewidth}

## 7.5 Was die Sektorkopplung nicht leistet

Die 23-Zonen-Rechnung zeigt eine deutliche Redispatch- und Curtailment-Entlastung, aber sie löst nicht alle Finanzierungsprobleme. Erstens bleibt die Förderlücke des Güterkorridors auch mit Multi-Utility-Optionen hoch; die Stromtrasse allein kann die negative Güterbilanz nicht in einen positiven Gesamt-NKI verwandeln, ohne dass die HGÜ-Finanzierung als Transfer sauber verbucht wird. Zweitens sind die N-1-Ergebnisse der Modellklasse keine Garantie dafür, dass ein reales Netz mit denselben Konvertern und Leitungen unter allen Betriebszuständen sicher bleibt. Drittens bleibt die H₂-Option (`open_research_question`, `unvalidated`) ausdrücklich außerhalb der quantitativen Kernaussagen. Und viertens gilt: Die 23-Zonen-Overlay-Ergebnisse sind keine PyPSA-Eur-Vollstack-Ergebnisse; der Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur` ist in jeder Veröffentlichung mitzuführen.

## 7.6 Modellkritik, Validität und Grenzen der 23-Zonen-Kalibrierung

Die 23-Zonen-PyPSA-Rechnung ist ein deterministischer Prüfstand, keine operative Netzleitstelle. Ihre Belastbarkeit hängt von fünf methodischen Entscheidungen ab, die offengelegt und kritisch bewertet werden: (1) Die DC-Näherung und Netzreduktion aggregiert 23 Zonen mit Planungsreaktanzen und -kapazitäten aus `data/power_grid.json`; Blindleistung, Spannungsstabilität, Schaltzustände und detaillierte Verlustmodelle bleiben ausgeblendet. Die Ergebnisse sind System-/Planungssignal, kein Lastflusszertifikat. (2) Die Zerlegung in gerichtete Linkpaare mit η = 0,98 (Baseline) bzw. 0,985 (TSB) verhindert die physikalisch unsinnige Energieerzeugung durch negative Flüsse bei asymmetrischer Effizienzabbildung; die verbleibende Vereinfachung ist die symmetrische Behandlung beider Richtungen. (3) Die Summe inzidenter Flüsse je Konverter wird auf `converter_gw` begrenzt; ohne diese Nebenbedingung würden Multi-Terminal-Konverter mit mehreren 2-GW-Kanten überlastet. (4) HiGHS 1.8.1 Dual-Simplex mit `threads=1`, Seed 20261227 und Bound-Folding liefert deterministische Optima und hält den Peak-RSS unter 7,5 GB; die Umstellung von IPM+Crossover vermeidet Swap-Spitzen ohne Optimumsänderung. (5) Die N-1-Prüfung über kritische Kuppelleitungen, zwei HGÜ-Kanten und drei TSB-Konverter ist ein Screening der Modellklasse, kein probabilistisches Netzsicherheitsgutachten.

Die kalibrierte 23-Zonen-Overlay-Kennzahl `redispatch_relief_mio_a` von 2.677,996 Mio. €/a <!-- evidence:pypsa.metrics.redispatch_relief_mio_a=2677.996 --> und die Curtailment-Reduktion von 7.891,288 GWh/a <!-- evidence:pypsa.metrics.curtailment_reduction_gwh_a=7891.288 --> sind daher als Modellresultate der Klasse `pypsa_23zone_overlay` zu zitieren. Der vollständige PyPSA-Eur-Stack `power_8760h` bleibt `pending_offline_run` <!-- evidence:pypsa.full_stack_status=pending_offline_run -->; eine Gleichsetzung mit einem PyPSA-Eur-Vollstack wäre wissenschaftlich unzulässig. Die Plausibilitätsprüfung vergleicht Baseline- und Joint-Ergebnisse (Markt- vs. Netz-LOPF) und zeigt, dass die Redispatch-Entlastung nicht mit der Systemkostendifferenz identisch ist: Letztere enthält zusätzlich die TSB-Sektorlast (2.844,072 MW), Fahrweg-PV, Terminalbatterien und Netz-/Konverterrestriktionen. Die PV-Lastdeckung von 18,2 % <!-- evidence:pypsa.metrics.pv_load_coverage_8760h_pct=18.2 --> belegt, dass Fahrweg-PV einen relevanten, aber keinen vollständigen Beitrag zur TSB-Sektorlast leistet.

## 7.7 Was die Sektorkopplung für die vier Säulen bedeutet

Für Säule 2 ist die zentrale Erkenntnis, dass die 525-kV-HGÜ-Mitführung ein realer, quantifizierbarer Systemnutzen ist, aber kein automatischer Finanzierungstransfer. Der Systemnutzen muss über Regulierung, Pacht oder Netzentgelte an das Projekt zurückfließen, ohne doppelt im NKI und im TCO zu erscheinen. Für Säule 1 liefert die TSB-Sektorlast (2.844,072 MW aus dem kanonischen Stufe-5-Lauf) die Kopplung zwischen Güter- und Strommodell; für Säule 3 ist die Verteilung der HGÜ- und PV-Erträge über die SCE entscheidend; für Säule 4 bleibt die unterirdische H₂-/CO₂-Wegerechtsoption eine getrennte, nicht im Güter-NKI monetarisierte Realoption. Die drei Multi-Utility-Ebenen – integrierter Kern (TSB + 525 kV + Dark Fiber), lokale Konverter-Abwärme und unterirdische H₂-/CO₂-Wegerechte – werden entsprechend getrennt bilanziert und im freien Explorer auf Achse 1 (Bankability) und Achse 4 (Umsetzungsreife) geführt. Der Trassenträger bleibt dabei leicht und genehmigungsfähig; Hochdruckgas wird nur unterirdisch und vom Kernprojekt entkoppelt gedacht.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) liefert die Last- und Bauprofilgrundlage für die TSB-Sektorlast; Säule 2 (Sektorkopplung/Asset-Splitting) ist der Kern dieses Kapitels und wird über 23-Zonen-PyPSA, Konverterrestriktionen und getrennte Ledger operationalisiert; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) regelt, wem die HV-Gleichstrom- und Multi-Utility-Erträge zugutekommen; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) hält die energiewirtschaftliche Pfadflexibilität offen, ohne sie im Güter-NKI zu monetarisieren.

# 8. Ökonomische Bewertung, Finanzierung und Risiko

## 8.1 P1-Referenz und Baulos 0: Die unbequeme Ausgangslage

Die ökonomische Bewertung beginnt mit dem Ergebnis, das die weitere Arbeit überhaupt erst motiviert: Der isolierte Güterkorridor ist nicht selbsttragend. Für die P1-Referenz Dresden–Prag (150 km, Variante A, 2 Knoten, 60 Jahre) weist das deterministische Kostenmodell einen NKI von **−8.782,7 Mio. €** <!-- ssot:baseline.p1.nki_mio_eur=-8782.655 --> und einen BCR von **0,297** <!-- ssot:baseline.p1.bcr=0.297 --> aus. Der CAPEX beträgt 3.675 Mio. €, der jährliche OPEX 241,52 Mio. €, die jährlichen Erlöse 78,6 Mio. € und der operative Fehlbetrag −162,89 Mio. €/a. Ohne externe Kosten verschlechtert sich der NKI auf −10.107,4 Mio. € (BCR 0,191). Mit 25 % Risikopuffer steigen der CAPEX auf 4.593,75 Mio. €, der NKI fällt auf −10.439,3 Mio. € und der BCR auf 0,262. Der minimale DSCR des Basis-Szenarios beträgt **−1,772** <!-- ssot:baseline.p1.min_dscr_base=-1.772 -->; im All-on-Szenario bleibt er mit **−1,574** <!-- ssot:baseline.p1.min_dscr_all_on=-1.574 --> tief negativ. Die Förderlücke liegt bei **100 %** <!-- ssot:baseline.p1.funding_gap_pct=100 -->. Die diskontierte TCO-Differenz zur Schiene beträgt +1.041,4 Mio. € <!-- ssot:baseline.p1.tco_diff_disc_mio_eur=1041.433 --> zugunsten des TSB – ein betrieblicher Vorteil, der die Kapitaldienstfähigkeit nicht rettet.

Baulos 0 (Nukleus Bayern, 112,5 km) wird strikt getrennt von P1 bewertet. Im ehrlichen Szenario mit 10 % Rebound, 3,36 % Trichter-/Backpressure-Abzug, 4 Baujahren S-Kurve und optionalem 3-Jahres-Ramp-up ergibt sich ein NKI von **−6.882,7 Mio. €** <!-- ssot:baseline.baulos0.nki_mio_eur=-6882.7 -->, ein BCR von **0,227** <!-- ssot:baseline.baulos0.bcr=0.227 -->, ein minimaler DSCR von **−1,469** <!-- ssot:baseline.baulos0.min_dscr=-1.469 --> und eine Förderlücke von **100 %** <!-- ssot:baseline.baulos0.funding_gap_pct=100 -->. Die Pilot-Baulogistik verbessert den NKI nur auf einer Bandbreite von −6.736,1 bis −7.029,2 Mio. €. Das ist ein ehrlicher Nukleus, aber kein Selbstläufer.

![Abbildung 8.1: NKI-BCR-Brücke von der P1-Referenz zu den Strategiepfaden.](../assets/charts/nki_bcr_bridge.svg){width=\linewidth}

## 8.2 Monte-Carlo-Unsicherheit und ehrliche Bänder

Die 10.000-Läufe-Monte-Carlo-Simulation (Seed 20261225, Latin Hypercube mit Gaussian-Copula) bestätigt, dass der negative Befund nicht auf einer einzelnen Punktannahme beruht. Der Median des NKI im Basisszenario liegt bei **−11.381,5 Mio. €** <!-- ssot:baseline.p1.mc_p50_mio_eur=-11381.5 -->; das ehrliche All-on-Szenario erreicht im Median **−11.160,7 Mio. €** <!-- ssot:baseline.p1.honest_all_on_mio_eur=-11160.7 -->. Die Verteilung ist breit, aber nicht symmetrisch rettbar: Die Break-even-Analyse zeigt, dass weder CAPEX-Senkung noch Verlagerungsquote, CO₂-Preis oder Diskontsatz allein einen NKI von null erreichen; für eine Amortisation innerhalb von 60 Jahren wäre im Basisszenario ein Straßenpreis von 100,12 ct/km erforderlich, im All-on-Szenario 92,64 ct/km und im All-on-Risikopuffer-Szenario 104,38 ct/km. Diese Preise liegen weit über den heute durchsetzbaren Mautsätzen. Die Monte-Carlo-Ergebnisse sind bedingte Szenariowahrscheinlichkeiten unter Annahmen, keine Prognosen.

Die scheinbare Differenz zwischen dem deterministischen NKI von −8.782,7 Mio. € und dem Monte-Carlo-Median von −11.381,5 Mio. € ist methodisch erklärbar und kein Widerspruch: Die deterministische Referenzrechnung verwendet den sozialen Referenzdiskontsatz von 1,8 %, während die Monte-Carlo-Simulation den Diskontsatz als unsicheren Input mit einer Verteilung um einen Median von 2,4 % (p05 1,9 % <!-- evidence:uncertainty.input_summary.discount_rate.p05=0.019 -->, p50 2,4 % <!-- evidence:uncertainty.input_summary.discount_rate.p50=0.024 -->, p95 2,9 % <!-- evidence:uncertainty.input_summary.discount_rate.p95=0.029 -->) zieht. Die höhere Diskontierung ist als `[Modellannahme]` für Unsicherheits-/Risikoprämien deklariert; sie verschiebt die Verteilung systematisch nach unten und ist im Szenariovergleich (Kapitel 8.6) offengelegt. Zudem ist `simple_payback_years.p50 = 200,0` in der Szenariotabelle ein Modell-Cap und als „≥ 200 Jahre (nicht innerhalb von 60 Jahren amortisierbar)“ zu lesen, nicht als exakte Amortisationsdauer.

Der `honest_reference`-Ledger in `data/cost_model.json` ist ebenfalls konsistent, sofern seine Konvention beachtet wird: Alle Felder sind Level-Werte (keine Delta-Werte); Deltas stehen separat in `*_delta_nki_vs_gross_mio_eur`. Bei 70 % Wunschverlagerung liegen sowohl der 10-%-Rebound als auch der Stufe-9-Abzug (13,36 %) oberhalb der Kapazitätsgrenze von 5.760 LKW/Tag und bleiben daher rechnerisch identisch mit dem Bruttofall (ΔNKI = 0); der Feldname `construction_3_5y` bezeichnet die nominale Bauzeit von 3,5 Jahren, modelliert als vier diskrete S-Kurven-Perioden `[0,20; 0,35; 0,30; 0,15]`. Die frühere Notiz mit abweichenden Delta-Werten und „4 Jahre“ ist damit entfallen.

![Abbildung 8.2: Monte-Carlo-Verteilung und Quantile des P1-NKI (ehrliche Bänder).](../assets/charts/mc_distribution_quantiles.svg){width=\linewidth}

![Abbildung 8.3: Ehrliche Monte-Carlo-Bänder für NKI und BCR im Zeitverlauf.](../assets/charts/mc_honest_bands.svg){width=\linewidth}

## 8.3 576 Strategiepfade: Pareto-Front, Lever-Dominanz und Finanzierung

Das Planungsspiel wertet **576 Pfade** <!-- ssot:provenance.evaluated_paths=576 --> über fünf Entscheidungsrunden vollständig deterministisch aus. **Sechs Pfade** <!-- ssot:strategy_pareto.pareto_count=6 --> liegen auf der Pareto-Front; **kein einziger Pfad** erfüllt die 95-%-No-Regret-Schwelle (`no_regret_count = 0` <!-- ssot:strategy_pareto.no_regret_count=0 -->, Schwelle 95 % <!-- ssot:strategy_pareto.no_regret_threshold_pct=95 -->). Das ist ein zentrales Ergebnis: Es gibt keine dominante Strategie, die in fast allen Zukunftsszenarien gewinnt. Die Hebeldominanz zeigt dennoch klare Muster: In Runde 1 erreicht Option C einen Top-Dezil-Anteil von **79,31 %** <!-- ssot:strategy_pareto.core_levers_ge_70pct.r1_c_top_decile_pct=79.31 -->, in Runde 2 **74,14 %** <!-- ssot:strategy_pareto.core_levers_ge_70pct.r2_c_top_decile_pct=74.14 -->; die kombinierte NKI-Verbesserung der Kernhebel beträgt **4.568,79 Mio. €** <!-- ssot:strategy_pareto.core_levers_ge_70pct.combined_nki_gain_mio_eur=4568.79 -->. Das ist eine starke Tendenz, aber kein Beweis für eine einzige richtige Strategie.

Der NKI-optimale und zugleich beste H₂-freie Pfad ist `C,C,C,B,C` mit einem NKI von **−4.213,9 Mio. €** <!-- ssot:strategy_pareto.nki_opt_and_best_h2_free.nki_mio_eur=-4213.862 -->, einem BCR von **0,468** <!-- ssot:strategy_pareto.nki_opt_and_best_h2_free.bcr=0.468 -->, einem minimalen DSCR von **0,243** <!-- ssot:strategy_pareto.nki_opt_and_best_h2_free.min_dscr=0.243 --> und einer Förderlücke von **92,38 %** <!-- ssot:strategy_pareto.nki_opt_and_best_h2_free.funding_gap_pct=92.38 -->. Der Pfad mit der geringsten Förderlücke ist `C,C,C,C,C` mit einem NKI von **−4.592,5 Mio. €** <!-- ssot:strategy_pareto.financing_opt.nki_mio_eur=-4592.525 -->, einem BCR von **0,447** <!-- ssot:strategy_pareto.financing_opt.bcr=0.447 -->, einem minimalen DSCR von **0,434** <!-- ssot:strategy_pareto.financing_opt.min_dscr=0.434 --> und einer Förderlücke von **84,17 %** <!-- ssot:strategy_pareto.financing_opt.funding_gap_pct=84.17 -->. Auch der finanzierungsoptimierte Pfad bleibt auf öffentliche Grundfinanzierung angewiesen; die Finanzierungslücke wird kleiner, verschwindet aber nicht. Die DSCR-Semantik ist dabei sauber: Bei schuldenfreier Finanzierung (Option R5=A, 192 Pfade) ist der DSCR nicht definiert (`null`), nicht null; die Engine unterscheidet diese Fälle explizit.

![Abbildung 8.4: Pareto-Front der 576 Strategiepfade (NKI vs. BCR/DSCR).](../assets/charts/game_pareto_scatter.svg){width=\linewidth}

![Abbildung 8.5: Hebeldominanz in den fünf Entscheidungsrunden (Top-Dezil-Anteile).](../assets/charts/game_lever_dominance.svg){width=\linewidth}

## 8.4 Reverse-CBA-Lücke und die Grenzen des Güter-NKI

Die Reverse-CBA-Rechnung fragt, welche zusätzlichen jährlichen Nutzen nötig wären, damit der BCR des Güterkorridors 1,0 erreicht. Für die P1-Referenz beträgt die Lücke **240,6 Mio. €/a** <!-- ssot:reverse_cba.annual_benefit_gap_to_bcr_1_mio_a.p1_baseline=240.6 -->, für Baulos 0 **198,9 Mio. €/a** <!-- ssot:reverse_cba.annual_benefit_gap_to_bcr_1_mio_a.baulos0=198.9 --> und für den besten Pareto-Pfad `C,C,C,B,C` **115,4 Mio. €/a** <!-- ssot:reverse_cba.annual_benefit_gap_to_bcr_1_mio_a.pareto_ccc_bc=115.4 -->; beim Pfad `C,C,C,C,C` sind es **125,8 Mio. €/a** <!-- ssot:reverse_cba.annual_benefit_gap_to_bcr_1_mio_a.pareto_ccc_cc=125.8 -->. Für den besten Pareto-Pfad wären insgesamt **217 Mio. €/a** <!-- ssot:reverse_cba.pareto_ccc_bc_required_annual_benefit_mio_a=217 --> an jährlichem Nutzen nötig, um BCR = 1 zu erreichen; bereits eingerechnet sind 101,6 Mio. €/a externe Nutzen (CO₂ 65,3 Mio. €/a plus sonstige externe Effekte 36,3 Mio. €/a). Der PV-Faktor für 60 Jahre bei 1,8 % beträgt **36,5071** <!-- ssot:reverse_cba.pv_factor=36.5071 -->.

In `data/canonical_metrics.json` sind die **nicht eingerechneten** Nutzenkategorien ausdrücklich als `unmodeled_non_claims` aufgeführt: Personen-Reisezeitersparnisse, vermiedener Redispatch und Netzrelief, Versorgungssicherheit/Resilienz, die H₂-Forschungsfrage sowie Rollout-Umwege-/Verzögerungs-/Stranded-Asset-Kosten. Dass die 23-Zonen-PyPSA-Rechnung in Kapitel 7 eine Redispatch- und Curtailment-Entlastung zeigt, ändert daran grundsätzlich nichts: Solche Effekte werden nur dann Teil einer Gesamtbewertung, wenn ihre Anrechenbarkeit, Doppelzählungsfreiheit und Finanzierungswirkung sauber geklärt sind. Die Systemstudie behauptet nicht, dass diese Nutzen null wären; sie behauptet, dass sie nicht ohne Methode in den Güter-NKI gehören.

## 8.5 Diskontsatz-, Preis- und Nachfragesensitivitäten

Die Modulationscharts zeigen, wie stark die Ergebnisse von den Rahmenannahmen abhängen. Eine Erhöhung des Diskontsatzes verschlechtert den NKI weiter, weil die positiven Nutzenströme später anfallen als die CAPEX-Spitze; eine niedrigere Diskontierung kann den Abstand zur Nulllinie verringern, aber nicht ohne zusätzliche Erlöse oder Förderung schließen. Höhere Energiepreise erhöhen die Betriebskosten der Traktion und können die PV-Erlöse nur teilweise kompensieren. Eine höhere Verlagerungsquote hilft bis zur Kapazitätsgrenze, danach steigt der Spill und der Grenznutzen sinkt. Die Modell-Evolution zeigt, wie sich die Kennzahlen durch frühere methodische Korrekturen (Kapazitätskopplung, S-Kurve, DEM-Prüfung, ehrliche Abzüge) verschoben haben – die jüngere Rechnung ist nicht „schlechter“, sondern ehrlicher.

![Abbildung 8.6: Diskontsatzsensitivität des NKI über die Modellannahmen.](../assets/charts/modulation_discount_rate.svg){width=\linewidth}

![Abbildung 8.7: Modell-Evolution und Ablation der bisherigen Bewertungsstufen.](../assets/charts/model_evolution_ablation.svg){width=\linewidth}

## 8.6 Empirische Spiel- und Unsicherheitsanalyse: 576 Pfade, Pareto-Front und Monte-Carlo

Die ökonomische Kernaussage dieser Arbeit ist nicht das Ergebnis eines einzelnen Rechenschritts, sondern das Ergebnis einer **mehrfachen, unabhängigen Evidenzprüfung** aus deterministischem Kostenmodell, 576-Pfad-Strategiespiel, 10.000-Läufe-Monte-Carlo-Simulation, Bankability-Wasserfall und Reverse-CBA. Die folgende Ergebnisdarstellung macht die Verteilungen und ihre statistische Interpretation transparent.

### 8.6.1 Verteilung über alle 576 Pfade

| Kennzahl | Minimum | p05 | Median | p95 | Maximum |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | −16.214,6 | −12.681,3 | −7.979,2 <!-- evidence:game.nki_mio_eur.median=-7979.238 --> | −5.398,0 | −4.213,9 |
| BCR | 0,228 | 0,251 | 0,337 <!-- evidence:game.bcr.median=0.337 --> | 0,468 | 0,533 |
| Förderlücke (%) | 84,17 <!-- evidence:game.funding_gap_pct.min=84.17 --> | 100,0 | 100,0 | 100,0 | 100,0 |

Kein einziger der 576 Pfade erreicht einen positiven NKI oder einen BCR ≥ 1. Der beste NKI-Pfad `C,C,C,B,C` erreicht −4.213,9 Mio. € und BCR 0,468; der beste BCR-Pfad `D,C,B,A,C` erreicht BCR 0,533 bei einem NKI von −6.132,5 Mio. € <!-- evidence:game.pareto_paths.4.bcr=0.5326 -->. Das zeigt den Zielkonflikt: Ein höherer BCR geht im Modell mit einem schlechteren NKI einher, weil BCR und NKI unterschiedliche Bezugsgrößen (Nutzen/Kosten versus Nutzen minus Kosten) verwenden. Genau dieser Zielkonflikt ist der Grund, warum die Studie **keinen kombinierten Score** bildet.

### 8.6.2 Pareto-Front (6 Pfade)

| Pfad | NKI (Mio. €) | BCR | min. DSCR | Förderlücke (%) | Risikoflags (Auszug) |
|---|---:|---:|---:|---:|---|
| `C,C,C,B,C` | −4.213,9 | 0,468 | 0,243 | 92,38 | `industrial_price_cap`, `dynamic_slot_pricing`, `hvdc_cofinancing` |
| `C,C,C,C,C` | −4.592,5 | 0,447 | 0,434 | 84,17 | `active_redispatch_coupling`, `ppp_availability_payment` |
| `C,C,B,A,C` | −5.398,0 | 0,504 | −0,258 | 100,00 | `double_track_expansion`, `standalone` |
| `C,C,B,C,C` | −5.776,7 | 0,487 | −0,105 | 100,00 | `active_redispatch_coupling` |
| `D,C,B,A,C` | −6.132,5 | 0,533 | −0,277 | 100,00 | `open_research_question`, `standalone` |
| `D,C,B,C,C` | −6.511,2 | 0,518 | −0,145 | 100,00 | `open_research_question`, `active_redispatch_coupling` |

Die Pareto-Front macht drei trade-offs sichtbar: (1) Der NKI-optimale Pfad `C,C,C,B,C` ist nicht der finanzierungsoptimale; (2) `C,C,C,C,C` opfert 378,7 Mio. € NKI, verbessert aber den minimalen DSCR von 0,243 auf 0,434 und senkt die Förderlücke um 8,2 Prozentpunkte; (3) die Pfade `C,C,B,...` und `D,C,B,...` erreichen höhere BCR-Werte, sind aber mit negativem DSCR und 100 % Förderlücke nicht bankfähig. Die Wahl zwischen diesen Pfaden ist eine politische Präferenzfrage, keine technische Optimallösung.

### 8.6.3 Hebeldominanz und Rollout-Bridge

Die Hebeldominanz in den ersten beiden Runden zeigt, dass Option C in Runde 1 von 79,31 % der Top-Dezil-Pfade gewählt wird und in Runde 2 von 74,14 %; die kombinierte NKI-Verbesserung der beiden Kernhebel beträgt 4.568,79 Mio. €. In den späteren Runden verlieren die Unterschiede an Dominanz; in Runde 4 und 5 erreicht keine Option die 95-%-No-Regret-Schwelle. Die Rollout-Bridge für `C,C,C,B,C` zeigt den kumulativen Pfad: NKI −8.782,7 Mio. € (Start), −7.565,5 Mio. € nach Runde 1, −4.213,9 Mio. € nach Runde 2, danach NKI-Stabilisierung bei weiterer DSCR-Verbesserung auf 0,243 in Runde 5. Der größte Teil der Verbesserung entsteht also früh; spätere Runden adressieren Risiko und Finanzierung, nicht mehr die grundsätzliche NKI-Lücke.

### 8.6.4 Monte-Carlo-Robustheit und Bankability-Wahrscheinlichkeiten

| Szenario | NKI p05 | NKI p50 | NKI p95 | BCR p50 | P(NKI>0) | P(DSCR≥1,2) |
|---|---:|---:|---:|---:|---:|---:|
| Ehrliche Basis | −16.944,8 | −10.800,2 <!-- evidence:uncertainty.scenarios.honest_base.nki_mio_eur.p50=-10800.2 --> | −7.283,6 | 0,205 | 0,0 % | 0,0 % |
| Ehrliches All-on | −17.317,2 | −11.160,7 <!-- evidence:uncertainty.scenarios.honest_all_on.nki_mio_eur.p50=-11160.7 --> | −7.614,0 | 0,200 | 0,0 % | 0,0 % |
| Ehrliches All-on + Risikopuffer | −21.073,3 | −13.353,0 | −9.015,3 | 0,173 | 0,0 % | 0,0 % |
| Ehrliches All-on + Ramp-up | −20.761,2 | −13.151,8 | −8.878,8 | 0,170 | 0,0 % | 0,0 % |

Die Wahrscheinlichkeiten werden über die 10.000 Läufe mit Seed 20261225 geschätzt; die Standardunsicherheit eines Anteils von 0 % bzw. 100 % liegt bei etwa 0,5 Prozentpunkten. Die Ergebnisse sind daher als **robuste Strukturaussage** zu lesen: Innerhalb der untersuchten Parameterräume gibt es keine Ziehung, in der isolierte Güterkorridor aus eigener Kraft einen positiven NKI oder DSCR ≥ 1,2 erreicht. Die Break-even-Analyse bestätigt dies: Für NKI = 0 existieren keine endlichen Schwellenwerte für CAPEX, Verlagerungsquote, CO₂-Preis oder Diskontsatz; der erforderliche Straßenpreis liegt bei 100,12 ct/km (Basis) bis 104,38 ct/km (All-on mit Risikopuffer). Die W5-Sensitivität zeigt zudem, dass selbst eine HGÜ-Pacht von 249,65 Mio. €/a <!-- evidence:uncertainty.w5.breakeven_hvdc_lease_mio_eur_dscr_1_2=249.6515 --> erforderlich wäre, um DSCR = 1,2 zu erreichen – weit oberhalb plausibler Pachtwerte.

### 8.6.5 Reverse-CBA und die vier Säulen als Strukturantwort

Die Reverse-CBA-Lücke beträgt 240,6 Mio. €/a für P1-Basis, 198,9 Mio. €/a für Baulos 0, 115,4 Mio. €/a für `C,C,C,B,C` und 125,8 Mio. €/a für `C,C,C,C,C`; für den besten Pfad wären 217 Mio. €/a an jährlichem Nutzen nötig, um BCR = 1 zu erreichen. Die 23-Zonen-PyPSA-Rechnung liefert einen quantifizierten Redispatch-/Systemnutzen, der jedoch nicht ohne Weiteres in den Güter-NKI überführt werden darf, weil er teils bereits in anderen Bilanzkreisen (Stromsystem, Netzbetreiber, Finanzierungstransfer) anfällt. Genau hier setzen die vier Säulen an: Sie senken die Förderlücke durch 3-Anker-Logistik (CAPEX/Bauzeit/CO₂), getrennte Multi-Utility- und HGÜ-Assets (Finanzierung), SCE-Open-Share-Beteiligung (Kapital und Akzeptanz) sowie offene Realoptionen (Pfadflexibilität), ohne die negative Güterbilanz zu verstecken. Die Ergebnisse belegen damit nicht, dass das Projekt „gut“ ist; sie zeigen vielmehr, dass die **isolierte Gütertrasse nicht trägt** und die hier begründete Plattformarchitektur ein wissenschaftlich verantwortbarer Weg ist, die Optionen offenzuhalten.

## 8.7 Strikte Trennung qualitativer Realoptionen

Die Studie trennt quantitative Gütermetriken und qualitative Realoptionen mit aller Konsequenz. Ein späterer autonomer ÖPNV-Betrieb in einem freien Mesh, kommunale Synergien, eine optionale H₂-/CO₂-Wegerechtspacht, Konverter-Abwärme oder eine spätere Verdichtung sind **qualitative Realoptionen**; sie werden in Kapitel 10 als Optionenmatrix geführt und **nicht im Güter-NKI monetarisiert**. Damit soll verhindert werden, dass ein negatives Güterprojekt durch spekulative Zusatzgeschichten rechnerisch gerettet wird. Die Studie schließt keine dieser Optionen normativ aus; sie hält sie offen und benennt die Bedingungen, unter denen sie später realisiert werden könnten. Der H₂-Pfad bleibt ausdrücklich `open_research_question` und `unvalidated`.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) beeinflusst CAPEX, Bauzeit und Betriebskosten direkt; Säule 2 (Sektorkopplung/Asset-Splitting) erschließt getrennte Erlös- und Finanzierungströme; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) verbessert die Finanzierbarkeit und Akzeptanz über offene Beteiligung; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) bleibt bewusst außerhalb des Güter-NKI und wird nur qualitativ bilanziert.

# 9. Governance, SCE, Partizipation und gesellschaftliche Akzeptanz (Säule 3)

## 9.1 Warum Governance über Erfolg oder Scheitern entscheidet

Ein europäisches Güter-Backbone scheitert nicht zuerst an der Technik, sondern an der Frage, wer Verantwortung, Risiko und Nutzen trägt. Ein einzelner Konzern kann ein solches Netz weder legitimieren noch finanzieren; ein loser Verbund aus Absichtserklärungen bleibt handlungsunfähig; und ein rein staatliches Projekt ohne regionale Wertschöpfung läuft Gefahr, an NIMBY-Konflikten, Verzögerungen und Akzeptanzmängeln zu zerbrechen. Kapitel 3 hat gezeigt, dass Integrated Corridor Management und Korridor-Governance-Forschung genau diese institutionelle Dimension als kritischen Erfolgsfaktor identifizieren \cite{witte2014corridor}. Die Studie wählt deshalb eine offene Partnerschaft mit klaren Rollen und einer neutralen Netzgesellschaft: Die Infrastruktur gehört einer Betreibergesellschaft, die Technologie kommt vom Systemanbieter, die Nachfrage von Verladern und Speditionen, die öffentliche Hand sichert Gemeinwohl, Finanzierung und Genehmigung. Alle Governance-Regeln sind Modellannahmen und stehen unter Rechts- und Counsel-Vorbehalt.

Die Kernfrage der Säule 3 lautet: Wie können Bürger, Kommunen, Grundstückseigentümer und regionale Unternehmen so beteiligt werden, dass sie nicht nur Lasten (Baustelle, Fläche, Lärm, Eingriff) tragen, sondern auch an der laufenden Wertschöpfung teilhaben – und zwar nachprüfbar, ohne dass einzelne Akteure das Projekt übernehmen oder die Allgemeinheit einseitig das Risiko trägt? Die Antwort ist eine **Europäische Genossenschaft (SCE) mit Open-Share-Ökonomie**, die in Code und Tests operationalisiert ist.

## 9.2 Europäische Genossenschaft: Zwei-Stufen-Weg und Haftungstrennung

Die Governance-Architektur folgt einem Zwei-Stufen-Weg. In **Stufe 1** agiert eine schlanke Projektentwicklungs-eG für Planung, Machbarkeit, Stakeholder-Bündelung und Fördermittelanträge; sie trägt keine Bau- oder Betriebsrisiken. In **Stufe 2** wird bei Baureife die Europäische Genossenschaft (SCE) gegründet, mit Gründungsmitgliedern aus mindestens zwei EU-Staaten (z. B. Bayern und Tschechien/Österreich) und einem gezeichneten Kapital von mindestens 30.000 €. Die Rechtsform ist an die SCE-Verordnung 2003/1435/EG angelehnt \cite{sce_reg_2003}; die konkrete Satzung ist vor Gründung durch einen Prüfungsverband und Rechtsberater zu prüfen.

Die Haftung wird strikt getrennt: Die **Besitz- und Bürger-Genossenschaft** hält Stützenrechte, Anteile und Pachtansprüche; sie trägt ein geringes Risiko. Die nachgelagerte **Bau- und Betriebs-GmbH** trägt Bau-, Statik-, Versicherungs- und Betriebsrisiko. Die Satzung schließt eine Nachschusspflicht zwingend aus; die Haftung der Mitglieder beschränkt sich auf ihre Kapitalbeteiligung. Das ist nicht nur genossenschaftsrechtliche Konvention, sondern Voraussetzung dafür, dass Kommunen nach den kommunalrechtlichen Vorgaben beitreten können und Landwirte/Grundstückseigentümer keine unkalkulierbaren Haftungsrisiken fürchten müssen.

## 9.3 Open-Share-Ökonomie: Tranchen, Stimmrechte und Anti-Übernahme-Guards

Die Genossenschaft ist keine geschlossene Investorenplattform, sondern eine offene Beteiligungsarchitektur. Drei Tranchen ordnen Beiträge nach Risiko, Dauer und Vorrang:

| Tranche | Rolle | Faktor | Mindesthaltedauer / Bedingung |
|---|---|---:|---|
| **T0** | Initiatoren / Planung / Baulos 0 vor Baubeginn | 1,50 | 10 Jahre; kein vorgezogener Vorteil für Träger hoheitlicher Genehmigungsentscheidungen vor bestandskräftiger Planfeststellung |
| **T1** | Früheinsteiger / Bauphase | 1,25 | 7 Jahre; personengebundener Bonus |
| **T2** | Regelbetrieb / Refinanzierung | 1,00 | offen; kein Durchgriff auf Satzung, Maut oder Open Access |

Der **Transfer-Reset** sorgt dafür, dass der Bonus personengebunden bleibt: Bei Weiterverkauf an Dritte fällt er auf 1,00 zurück. Die **Stimmrechtsregel** folgt dem genossenschaftlichen Grundsatz „ein Mitglied, eine Stimme“ bzw. gedeckelten Mehrstimmrechten nach Art. 59 SCE-VO (maximal fünf Stimmen); kein Investor kann die Kontrolle über Satzung, Maut oder Open Access erlangen. Die **Anti-Übernahme-Guards** sind als ausführbare Invarianten implementiert: Ein Akteur darf den Core-Cap im Energie-Topf nicht überschreiten; T2 ist auf 10 % des direkten Energie-Topfes je Segment begrenzt; Überschüsse fließen anteilig an T0/T1 im selben Segment. Der **Zwei-Stufen-Pool** verteilt 65 % direkt und 35 % in einen Netzausgleichspool (Leitplanken 60–70 % / 30–40 %), mit getrennten Güter- und Energie-Töpfen und exakter 100-%-Konservierung. Diese Regeln sind in `js/cooperative_model.mjs` und der Testsuite gegen Fault-Injection abgesichert.

Entscheidend ist die **Verteilungsgerechtigkeit**. Die Energie- und Flächenbeiträge von Grundstückseigentümern und Kommunen werden im Modell mit einem eigenen Gewicht berücksichtigt, ohne den Cashflow-Beitrag zu überzeichnen. Gleichzeitig gilt: Solange der DSCR unter 1,0 liegt, sind Ausschüttungen gesperrt (`distribution_locked`); private Überschüsse können nicht ausgeschüttet werden, solange öffentliche Zuschüsse oder Bürgschaften offen sind bzw. der minimale DSCR unter 1,20 liegt. Eine Clawback-/Public-Return-Regel ist Pflicht. Damit wird verhindert, dass die Allgemeinheit 100 % der PV-CAPEX-Basis trägt, während private Überschüsse vorrangig an Grundbesitz und T0/T1 fließen. Die Studie legt offen, dass die Förderlücke in den ehrlichen Fällen weiterhin 100 % beträgt; die SCE ist kein Vehikel für operativ defizitäre Gesamttrassen, sondern eine Struktur für regulierte, cashflow-stabile Teil-Assets und für die demokratische Kontrolle der Wertschöpfung.

## 9.4 NIMBY als produktive Designaufgabe

NIMBY-Konflikte werden in dieser Studie nicht als irrationaler Widerstand abgetan, sondern als Hinweis auf ungelöste Verteilungs-, Verfahrens- und Transparenzfragen. Die Governance-Architektur antwortet darauf mit vier Mechanismen: (1) **frühe und echte Beteiligung** über offene Daten, nachvollziehbare Modelle und ein öffentliches Aufbauspiel; (2) **ökonomische Teilhabe** über SCE-Anteile, Stützpfeiler-Pachten, kommunale Gewerbesteuer und Bürger-Energie-Tranchen; (3) **rechtliche Sicherheit** durch Haftungstrennung, Nachschussausschluss, Rückbaubürgschaft und transparente Gestattungsverträge; und (4) **Kompensations- und Ausgleichsregeln**, die nicht als Almosen, sondern als legitime Verhandlungsposition verstanden werden. Integrated-Corridor-Management-Erfahrungen deuten darauf hin, dass Ausgleichs- und Akzeptanzmaßnahmen einen erheblichen Teil der Projektkosten ausmachen können; die SCE-Architektur ist der Versuch, diese Kosten nicht nur zu bezahlen, sondern in produktives Miteigentum und langfristige regionale Wertschöpfung zu verwandeln \cite{witte2014corridor, ostrom_1990}.

Die Governance-Literatur zu polyzentrischen Commons zeigt, dass dauerhafte Nutzungsregeln dann funktionieren, wenn sie von den Betroffenen mitgestaltet, überwacht und sanktioniert werden \cite{ostrom_1990}. Bürgerbeteiligung an Energieinfrastruktur kann die Akzeptanz erhöhen, ist aber kein Automatismus; sie muss mit echten Entscheidungsrechten, transparenten Finanzen und glaubwürdigen Schutzregeln verbunden sein \cite{yildiz_2014, bauwens_2016}. Auch die SPV-Forschung warnt, dass Projektgesellschaften ohne klare Risikozuordnung und Kontrolle zu Intransparenz und Optimism Bias neigen \cite{sainati_2020}. Die SCE-Architektur begegnet dem mit getrennten Töpfen, öffentlicher Rechnungslegung und einer unabhängigen Ombudsstelle für Transparenz und Open Access.

## 9.5 Partizipative Modellierung und das menschliche Aufbauspiel

Die partizipative Modellierung geht über klassische Bürgerforen hinaus: Sie beteiligt Stakeholder direkt an der Exploration von Strategien. Das Planungsspiel (`game.html`) und der freie Kampagnen-Explorer machen die vier Bewertungsachsen sichtbar, ohne einen einzigen „Win-Score“ vorzugeben. Spielerinnen und Spieler können beliebig starten, Optionen ohne harte Voraussetzungssperren kombinieren und die Kampagne nach eigenem Ermessen abschließen. Die deterministische Engine liefert für dieselben Eingaben bitgleiche Ergebnisse; die freiwillige GitHub-Verifikation ist zero-trust und führt niemals fremden Issue-Code aus. So entsteht ein sicherer Experimentierraum, in dem lokale Expertise, politische Präferenzen und Unsicherheitswahrnehmungen erfasst und mit den quantitativen Rechenkernen verglichen werden können.

Methodisch stützt sich die partizipative Planung auf Dynamic Adaptive Policy Pathways (DAPP) und Robust Decision Making (RDM) \cite{haasnoot_2013, kwakkel_2016, lempert_2002, lempert_2003}. Beide Ansätze eignen sich für tiefe Unsicherheit, weil sie nicht eine einzige optimale Strategie voraussetzen, sondern robuste Pfade mit Auslösern, Rückfalloptionen und Lernschritten entwerfen. Die Spielauswertung zeigt, dass kein Pfad die No-Regret-Schwelle erreicht und mehrere Pareto-Pfade existieren; genau diese Offenheit macht die Strategieexploration demokratisch anschlussfähig. Das Aufbauspiel ist ausdrücklich kein Ersatz für repräsentative Beteiligung, sondern ein Werkzeug, das Diskussionen mit nachvollziehbaren Zahlen und Konflikten sichtbar macht.

![Abbildung 9.1: Strategischer Rollout-Pfad `C,C,C,B,C` mit kumulativen Kennzahlen und Entscheidungsschritten.](../assets/charts/game_rollout_bridge.svg){width=\linewidth}

## 9.6 Governance-Eckpunkte, Recht und offene Prüfaufträge

Die konkreten Eckpunkte sind in `GOVERNANCE_SCE_ECKPOINTS.md` und `REGULATORY_ROADMAP_Baulos0.md` dokumentiert: Mustersatzung mit Ausschluss der Nachschusspflicht, Anti-Finanzhai-Klauseln, Rückbaubürgschaft, Cashflow-Wasserfall, Kommunalbeteiligung nach den einschlägigen Gemeindeordnungen, Vergabe- und Beihilferecht (Art. 107 AEUV, GBER/DAFI/de-minimis), CEF-/TEN-T-Förderfähigkeit sowie VermAnlG-Konformität bei der Anteilsvermarktung. Keine dieser Fragen ist durch das Modell abschließend entschieden; sie sind Prüfaufträge an Rechtsberater, Prüfungsverband, Aufsicht und Fördergeber. Die Studie macht sie sichtbar, statt sie zu übertünchen.

## 9.7 Governance-Invarianten und empirische Spielbefunde

Die Governance-Architektur ist nicht nur normativ beschrieben, sondern in ausführbaren Invarianten getestet. Die SCE-Regeln – Tranchenfaktoren T0/T1/T2 (1,50/1,25/1,00), Mindesthaltedauern (10 bzw. 7 Jahre), Transfer-Reset bei Verkauf, Stimmrechtsdeckel (maximal fünf Stimmen nach Art. 59 SCE-VO), Core-Cap (T2 max. 10 % des direkten Energie-Topfes), Zwei-Stufen-Pool (65/35 mit Leitplanken 60–70/30–40) und Nachschussausschluss – werden durch deterministische Tests und Fault-Injection gegen Manipulationen abgesichert. Die Governance-Regeln sind ausdrücklich Modellannahmen und stehen unter Rechts- und Counsel-Vorbehalt; sie ersetzen keine Satzung und keine Beihilfe- oder Vergabeprüfung.

Die 576-Pfad-Auswertung liefert zusätzliche empirische Hinweise zur Governance-Dimension. Die Risikoflag-Zählung zeigt, dass 192 Pfade mit „standalone“ bzw. „public_100“ einhergehen, während 192 Pfade „bund_eu_coop“, „ppp_availability_payment“, „hvdc_cofinancing“ oder „active_redispatch_coupling“ tragen. Kein Pfad ist frei von Risiko- oder Förderflags: 384 Pfade tragen explizit Preis- oder Förderflags, und alle 576 Pfade sind durch Kombinationen aus Finanzierungs-, Kapazitäts-, Preis- oder Governance-Flags gekennzeichnet. Das ist kein Modellfehler, sondern Ausdruck der realen Governance-Herausforderung: Ohne öffentliche Grundfinanzierung, verbindliche Abnahmeverträge oder regulierte Finanzierungsträger bleibt die Kapitaldienstfähigkeit negativ. Die SCE kann Kapital und Legitimation mobilisieren, aber sie kann die negative Güterbilanz nicht in einen positiven Business Case verwandeln; ihre Stärke liegt in der **Verteilung von Risiko, Kontrolle und Wertschöpfung** sowie in der Absicherung gegen Übernahmen und einseitige Verteilung.

Das partizipative Aufbauspiel und der freie Explorer (`evaluateFreeBuildPlan`) operationalisieren die Governance-Prinzipien für die Praxis: Die vier Achsen werden getrennt ausgewiesen, es gibt keinen geheimen Gesamtscore, keine harten Voraussetzungssperren, beliebigen Start, unbegrenzte Projektzahl und den Horizont Q1 2027–Q4 2050. Die Zero-Trust-Community-Verifikation prüft eingereichte Pläne deterministisch, ohne fremden Code auszuführen; sie akzeptiert nur die erlaubten Action-Typen (`build_hub`, `build_corridor`, `set_logistics_anchor`, `toggle_dark_fiber`, `set_waste_heat_station`, `reserve_h2_row`) und setzt alle Modellparameter serverseitig ein. Damit wird Partizipation nicht nur behauptet, sondern als nachprüfbares Verfahren mit Fehler- und Duplikatschutz umgesetzt.

## 9.8 Offene Rechts- und Umsetzungsfragen

Die wichtigsten offenen Governance-Fragen sind: (1) die beihilferechtliche Zulässigkeit staatlicher T0-Beteiligungen (Art. 107 AEUV, GBER/DAFI/de-minimis); (2) die kommunalrechtliche Ausgestaltung der Beteiligung und die Trennung von Genehmigungsverfahren und Beteiligungsoptionen; (3) die Satzungsgestaltung mit Ausschluss der Nachschusspflicht, Rückbaubürgschaft und Anti-Übernahme-Klauseln; (4) die VermAnlG-konforme Vermarktung von Anteilen; (5) die steuerliche Behandlung von Pachten, Ausschüttungen und Gewerbesteuer; sowie (6) die vertragliche Ausgestaltung der unterirdischen H₂-/CO₂-Wegerechte mit kathodischem Korrosionsschutz, ATEX-/Störfallanforderungen und entkoppelter Genehmigung. Diese Fragen werden hier als Prüfaufträge dokumentiert, nicht als gelöst behauptet.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) wird durch regionale Bau- und Hafenanker an die lokale Wirtschaft angebunden; Säule 2 (Sektorkopplung/Asset-Splitting) liefert die getrennten Energie- und Infrastruktur-Töpfe, über die SCE verteilt; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) ist der Kern dieses Kapitels; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) wird über Open Access, offene Daten und das GitHub-verifizierte Spiel als Plattformprinzip abgesichert.

# 10. Offene Plattformarchitektur, Realoptionen und Fazit (Säule 4)

## 10.1 Die Trasse als offene Plattform

Die vierte Säule macht das TSB-Backbone anschlussfähig über den Güterverkehr der ersten Jahrzehnte hinaus. Eine offene Plattform ist mehr als ein technisches Schlagwort: Sie verlangt standardisierte Schnittstellen für Fahrzeuge, Terminals, Energie und Daten, diskriminierungsfreien Zugang für alle zugelassenen Operatoren und Verlader, transparente Preise und eine öffentlich nachprüfbare Governance. Die Studie versteht die Infrastruktur deshalb als **Plattform mit modularen Schichten**: einer physischen Trassenschicht (Fahrweg, Stützen, Kabelkanäle), einer Energieschicht (525-kV-HGÜ, Fahrweg-PV, Terminalbatterien, lokale Abwärmenutzung), einer Logistikschicht (Umschlag, Lagerung, Zustellung) und einer Datenschicht (Sensorik, Structural Health Monitoring, Dark Fiber, offene Betriebsdaten). Jede Schicht hat eigene Risiken und Lebensdauern; Asset-Splitting hält sie bilanziell und haftungsrechtlich getrennt.

Die Offenheit hat eine technische und eine soziale Dimension. Technisch bedeutet sie dokumentierte APIs, offene Dateiformate, deterministische Rechenkerne und reproduzierbare Builds. Sozial bedeutet sie, dass Kommunen, Landwirte, Bürger und regionale Unternehmen nicht nur informiert, sondern über die SCE an Entscheidungen und Wertschöpfung beteiligt werden. Das Aufbauspiel und der freie Kampagnen-Explorer sind die sichtbarsten Werkzeuge dieser Offenheit. Der freie Explorer bewertet jeden Ausbauplan deterministisch und DOM-frei in vier getrennten Achsen – gesellschaftlich-ökologischer Nutzen, finanzielle Tragfähigkeit, gesellschaftliche Akzeptanz/Governance und Resilienz/Pfadflexibilität – ohne einen kombinierten Win-Score. Es gibt keine harten Voraussetzungssperren, der Startpunkt ist frei wählbar, die Projektzahl ist nicht gedeckelt, der Horizont reicht von Q1 2027 bis Q4 2050, und die Kampagne kann optional abgeschlossen und ausgewertet werden. Die Zero-Trust-GitHub-Verifikation prüft eingereichte Strategien, ohne jemals fremden Issue-Code auszuführen. Damit bleibt die Plattform offen für Ideen, ohne ihre Rechenkerne zu gefährden.

## 10.2 Multi-Utility-Grenzen: Was auf den Fahrweg gehört und was in den Untergrund

Die Frage, welche Medien eine TSB-Trasse mitführen soll, ist keine Geschmacksfrage, sondern eine Frage von Sicherheit, Gewicht, regulatorischem Aufwand und Bilanzierung. Die Studie zieht eine klare **Asset-Splitting-Grenze**:

| Medium | Platzierung | Reichweite | Bewertung für das TSB-Backbone |
|---|---|---|---|
| **Dark Fiber / Glasfaser** | direkt im Fahrweg-Kabelkanal | Europaweit | **No-Brainer:** geringer CAPEX, passive Technik, sofortige Pacht- und Betriebserlöse |
| **525-kV-HGÜ** | am/im Fahrweg bzw. im Kabelgraben | Europaweit | **Kern-Synergie:** im 23-Zonen-Modell und im Cashflow-Wasserfall abgebildet |
| **Fernwärme** | Bodenleitung ab Terminal | lokal (max. ca. 15–30 km) | **Nur lokal sinnvoll:** Abwärme der Konverter (ca. 15–30 MW je 2-GW-Station, Größenordnung ~20 MW) in kommunale Netze einspeisen |
| **Wasserstoff (H₂) / CO₂** | **im Boden entlang der Stützenreihe**, nicht auf dem Fahrweg | Europaweit | **Stark als Wegerecht-Option:** keine eigene TSB-Gas-Pipeline, sondern Pacht des gebündelten Untergrund-Wegerechts an regulierte Netzbetreiber-SPV |

Die technischen Grenzen sind hart. Hochdruck-H₂-Leitungen (60–100 bar) benötigen dickwandige Stahlrohre, Dehnungsbögen und strenge Explosionsschutz-Zonen (ATEX, Störfallrecht/Seveso-III). Direkt auf der aufgeständerten Trasse neben automatisiertem Schwerlastverkehr und 525-kV-Hochspannung entstünde ein inakzeptables Risiko-Cluster und zusätzliches Stützengewicht. Im Boden entlang der Stützenreihe hingegen teilt sich die Leitung genau die teuersten und langsamsten Güter des Infrastrukturausbaus: Wegerechte/Dienstbarkeiten, Umweltverträglichkeitsprüfung und Baustellenlogistik. Parallel zu einer 525-kV-HGÜ-Trasse sind kathodischer Korrosionsschutz (KKS) und Schutz gegen Streuströme im Erdschlussfall nach den einschlägigen DVGW-/AfK-Empfehlungen (u. a. AfK-Empfehlung Nr. 3) als gelöste Standardtechnik einzuplanen; sie kosten reales Engineering, sind aber kein Show-Stopper.

Die Systemstudie hält deshalb die integrierte Kernplattform schlank: **TSB-Güterfahrweg + 525-kV-HGÜ + Glasfaser** sind der integrierte Kern und werden als **„Multi-Utility-Brücke“ für Strom und Daten** kommuniziert; **Konverter-Abwärme** ist eine lokale Terminal-Synergie für Anliegerkommunen; **H₂-/CO₂-Wegerechte im Untergrund** sind eine **Korridor-Pacht-Realoption** (grabenlos/HDD oder kompakter Rohrgraben, niemals im Kastenträger), die über eine eigene Netzbetreiber-SPV vermarktet wird. Das TSB-Konsortium baut keine eigene Gas-Pipeline und übernimmt keine Gasnetz-Regulierung; es vermietet das gebündelte Wegerecht und erhält einen risikoärmeren Pacht-Cashflow. Diese Option wird qualitativ geführt und **nicht** im Güter-NKI monetarisiert; der H₂-Pfad bleibt `open_research_question` und `unvalidated`.

## 10.3 Realoptionen: Qualitativ bilanziert, nicht im Güter-NKI monetarisiert

Die Studie verwendet eine Realoptionsmatrix, die strikt von der quantitativen Güterbilanz getrennt ist. Eine Option wird nur dann als quantitative Position zugelassen, wenn belastbare Zahlungsströme, technische Machbarkeit und regulatorische Zulässigkeit mit derselben Evidenz wie die Güterdaten belegt sind. Für die folgenden Optionen ist das nicht der Fall; sie bleiben qualitativ:

| Option | Auslöser / Bedingung | Evidenzgrad | Behandlung im Modell |
|---|---|---|---|
| **Autonomer ÖPNV im freien Mesh** | technische Reife, Betriebsgenehmigung, kommunale Nachfrage, freie Kapazitäten außerhalb der Güterpriorität | qualitativ / Szenario | nicht im Güter-NKI; Architektur offenhalten, vier Achsen getrennt ausweisen |
| **H₂-/CO₂-Untergrund-Wegerechtspacht** | regulatorische SPV-Struktur, Netzanschluss, KKS/ATEX/Störfallprüfung, Nachfrage | `open_research_question`, `unvalidated` | qualitative Option; keine Pacht im Güter-NKI, kein Scope Creep |
| **Konverter-Abwärme (Fernwärme)** | lokale Wärmenachfrage im 15–30-km-Radius, Leitungsrecht, Anschluss an Gewerbe/Kommune | `[Modellannahme]` | lokale Terminal-Synergie; separat zu bilanzieren |
| **Dark-Fiber-Pacht** | Kabelkanal, Netzbetreiber/Rechenzentrum, Vertrag | `[Modellannahme]` | im Multi-Utility-Rechner als getrennter Erlösstrom, nicht als NKI-Rettung |
| **Spätere Verdichtung / Mehrspurausbau** | Nachfrage oberhalb des Kapazitätsdeckels 5.760 LKW-Äq./Tag | Szenario | eigene Investitionsentscheidung; nicht stillschweigend eingerechnet |

Die Matrix macht transparent, dass die Studie keine Option normativ ausschließt – weder den späteren ÖPNV noch H₂ noch eine Verdichtung. Sie verhindert aber, dass spekulative Chancen die belastete Güterbilanz künstlich verbessern. Die Kernaussage aus Kapitel 8 bleibt unverändert: Der isolierte Güterkorridor ist nicht selbsttragend; die Realoptionen sind ein Grund, die Trasse **nicht zuzubauen**, nicht ein Grund, ihre Güterkosten zu verschweigen.

## 10.4 Beantwortung der Forschungsfragen

**FF1 (Systemarchitektur):** Das TSB-Europa-Backbone ist ein Kettenhemd aus zehn Makro-Rauten, elf Pilottrassen, acht Querstreben und zehn Ausbaustufen mit 41 realen Umschlagplätzen. Topologische N-1-Redundanz ist von kapazitativer Netzsicherheit zu unterscheiden. Die Systemgrenzen, `[Modellannahme]`-Kennzeichnungen und die Trennung von Pilot- und Regelnetz sind dokumentiert.

**FF2 (Forschungslücke):** Die Synopse in Kapitel 3 zeigt, dass keine der sechs Kernreferenzen die Schnittmenge aus elevierter Güterlogistik, 525-kV-HGÜ-Sektorkopplung, eigener Baulogistik, partizipativer SCE-Governance und offener ÖPNV-Plattform abbildet. ENTSO-E TYNDP/CBA 4.0 plant Strom ohne Verkehr, BVWP 2030 plant Verkehr ohne gekoppelte HGÜ, Cargo sous terrain bleibt unterirdisch und ohne SCE, eHighway bleibt straßengebunden, die A45-Studie liefert Engpasskontext, Witte liefert Governance-Theorie. Die vorliegende Studie adressiert diese Lücke mit einem offenen, deterministischen und quellenbasierten Rechengerüst.

**FF3 (Theorie):** Kapitel 4 leitet NKI, BCR, PV-Faktor, TCO, DSCR, Cost-Ledger-Identität, komponentenweise 3-Anker-Faktoren, Brückenkosten, Inseldämpfung, DC-LOPF/PTDF, Redispatch, Konverterrestriktionen, SCE-Anti-Übernahme-Regeln, Monte-Carlo-LHS und die strikte Realoptionstrennung her.

**FF4 (Evidenz):** Die EU-DEM-Prüfung widerlegt eine reine Konturtrasse ohne Nachbearbeitung (maximale Steigungen 27,247 %, 12,691 %, 15,037 %). SUMO Stufe B kalibriert die BASt-Zählstelle 9753 mit 43.205 statt 43.676 Kfz/24 h (−1,1 %), 0 Warteschlangen und 0,22 % Teleportationen; die Shift-Kurven sind Straßen-Entlastungssensitivitäten und die 55-%- und 75-%-Szenarien überschreiten den Kapazitätsdeckel von 5.760 LKW-Äq./Tag. Die 23-Zonen-PyPSA-Kalibrierung weist eine deutliche Redispatch- und Curtailment-Entlastung aus, bleibt aber eine Overlay-Rechnung der Klasse `pypsa_23zone_overlay`; der Vollstack bleibt `pending_offline_run`. Die Ökonomie bleibt im ehrlichen Szenario deutlich negativ (P1 NKI −8.782,7 Mio. €, BCR 0,297; Baulos 0 NKI −6.882,7 Mio. €, BCR 0,227; bester H₂-freier Pfad `C,C,C,B,C` NKI −4.213,9 Mio. €, BCR 0,468, Förderlücke 92,38 %). Die LCA zeigt CO₂-Amortisation in 2,06 Jahren (Standardbeton) bzw. 0,9 Jahren (CEM III/B + RC + Elektrostahl).

**FF5 (Governance):** Die SCE-Architektur verbindet offene Anteile, Tranchen T0/T1/T2, Stimmrechtsdeckel, Core-Cap, Zwei-Stufen-Pool und Transfer-Reset mit partizipativer Modellierung und produktiver NIMBY-Politik. Sie ist ausführbar getestet und zugleich unter Rechts- und Counsel-Vorbehalt gestellt.

**FF6 (Realoptionen):** Autonomer ÖPNV im freien Mesh, H₂-/CO₂-Wegerechte, Konverter-Abwärme, Dark Fiber und spätere Verdichtung sind qualitativ bilanziert und aus dem Güter-NKI herausgehalten. H₂ bleibt `open_research_question` und `unvalidated`; keine Option wird normativ ausgeschlossen.

## 10.5 Fazit und Forschungsagenda

Die Befunde stützen die Kernthese nachdrücklich: **Der isolierte Güterkorridor ist weder makro- noch mikroökonomisch selbsttragend.** Die vier Säulen – Minimalimpact-Logistik/3-Anker-Logistik, Sektorkopplung/Asset-Splitting, demokratische SCE-Open-Share-Ökonomie/Partizipation/NIMBY-Produktivität und offene Plattformarchitektur/Realoptionen inklusive späterer autonomer ÖPNV-Nutzung im freien Mesh – bilden den hier entwickelten, belastbaren Rahmen, den Korridor als modulare multifunktionale Plattform zu denken. Sie beseitigen die Förderlücke nicht durch Wunschzahlen, sondern senken sie durch komponentenweise Logistik, getrennte Energie- und Finanzierungströme, demokratische Wertschöpfung und optionale Pfadflexibilität.

Die Forschungsagenda umfasst fünf konkrete Prüfaufträge: (1) den vollständigen PyPSA-Eur-8760-h-Vollstack (`power_8760h`, derzeit `pending_offline_run`) mit realem Wetterjahr und Netzmodell nachzuholen und mit dem 23-Zonen-Overlay zu vergleichen; (2) die H₂-/CO₂-Wegerechtsoption regulatorisch, technisch (KKS, ATEX, Störfallrecht) und wirtschaftlich als eigene SPV zu prüfen, ohne sie vorher in den Güter-NKI zu buchen; (3) die TSB-Cargo-Parameter für 150-km-Fernkorridore (Steigung, Radius, Energie, Instandhaltung, Fahrzeug) in Feld- und Testträgern zu validieren; (4) die DEM-widerlegten B-Varianten ingenieurmäßig neu zu trassieren und mit belastbaren EPD-Daten zu unterlegen; (5) die partizipative Kampagne mit realen Stakeholdern zu erproben und die Zero-Trust-GitHub-Verifikation als offene Beteiligungsschnittstelle weiterzuentwickeln.

Die Arbeit schließt mit einem Appell an die Entscheidungspraxis: Infrastrukturprojekte sollten nicht danach beurteilt werden, ob sie in einer optimistischen Einzelzahl glänzen, sondern danach, ob sie ihre Kosten, Risiken, Verteilungswirkungen und Pfadoptionen ehrlich offenlegen. Das TSB-Europa-Backbone ist kein fertiges Projekt; es ist eine offene, prüfbare Systemarchitektur, deren Wert davon abhängt, ob Politik, Kommunen, Bürger, Netzbetreiber und Wissenschaft die vier Säulen gemeinsam tragen. Die Werkzeuge dafür liegen offen zutage.

## 10.6 Hypothesenbilanz, Beitrag und Gütekriterien

Die folgende Bilanz prüft die in Kapitel 1.5 aufgestellten Hypothesen gegen die Evidenz aus Simulation, Spiel und Daten:

| Hypothese | Evidenz | Bewertung |
|---|---|---|
| **H1** Isolierter Güterkorridor nicht selbsttragend | P1 NKI −8.782,7 Mio. €, BCR 0,297; Baulos 0 −6.882,7 Mio. €, BCR 0,227; MC-P(NKI>0)=0 %; 0 von 576 Pfaden mit positivem NKI | **bestätigt** |
| **H2** 3-Anker-Logistik komponentenweise wirksam, ohne H1 aufzuheben | Faktoren 0,88–1,00; Brückenkosten 4,5 Mio. €/Q; Inseldämpfung 0,85; SUMO-Entlastung real, aber unter Kapazitätsdeckel; Pilot-NKI bleibt negativ | **bestätigt** |
| **H3** 23-Zonen-PyPSA zeigt Redispatch-/Curtailment-Entlastung, bleibt Overlay | `redispatch_relief_mio_a` 2.677,996; `curtailment_reduction_gwh_a` 7.891,288; Klasse `pypsa_23zone_overlay`; Vollstack `pending_offline_run` | **bestätigt, mit Modellvorbehalt** |
| **H4** SCE-Governance erhöht Legitimation und Verteilung, nicht NKI | Ausführbare Invarianten/Tests, 65/35-Pool, Stimmrechtsdeckel, Anti-Übernahme-Guards; Förderlücke bleibt 100 % in ehrlichen Basisfällen; Counsel-Vorbehalt | **teilweise bestätigt / normativ zu prüfen** |
| **H5** Realoptionen qualitativ, nicht im Güter-NKI | ÖPNV/H₂-/CO₂-/Abwärme-/Fiber-Optionen in separater Matrix; H2 `open_research_question`/`unvalidated`; keine normative Exclusion | **bestätigt** |
| **H6** Kernaussage robust unter Parameteränderung | 10.000 MC-Läufe: 0 % positive NKI; Break-even ohne endliche Schwellenwerte für CAPEX/Shift/CO₂/Diskontsatz; Straßenpreis 92,64–104,38 ct/km; HGÜ-Pacht-Break-even 249,65 Mio. €/a | **bestätigt** |

Der **wissenschaftliche Beitrag** der Arbeit liegt in vier Punkten: (1) einer integrierten, doppelzählungsfreien Bilanzarchitektur für Güterverkehr, Stromnetz, Finanzierung und Governance; (2) der formalen 3-Anker-Logistik mit komponentenweiser Faktorenlogik, Brückenkosten und Inseldämpfung; (3) der 23-Zonen-PyPSA-Overlay-Kalibrierung mit gerichteten Linkpaaren, Konverterrestriktionen, Bound-Folding und fail-closed Export; sowie (4) der Evidenz- und Community-Infrastruktur, die deterministische Nachrechnung, Zero-Trust-Verifikation und transparente Partizipation verbindet. Die Arbeit macht damit sowohl die **negative Kernaussage** belastbar als auch die **Bedingungsstruktur** ihrer möglichen Überwindung durch die vier Säulen nachvollziehbar.

Hinsichtlich der Gütekriterien ist festzuhalten: *Interne Validität* ist durch deterministische Seeds, Hashes, Tests, Evidenzprotokoll und Konsistenzprüfungen hoch; *Reliabilität* ist durch bitgleiche Reproduzierbarkeit und gepinnte Pakete gesichert; *Objektivität* ist durch offene Quellen, Annahmenkennzeichnung und die Trennung qualitativer Optionen vom Güter-NKI gewahrt. *Externe Validität* bleibt eingeschränkt: Die 23-Zonen-Rechnung ist kein operatives Netzmodell, die SUMO-Studie deckt einen Korridor und vier 24-h-Läufe ab, die LCA ist eine Screening-Rechnung, und die TSB-Cargo-Parameter für 150-km-Korridore sind empirisch noch zu validieren. *Konstruktvalidität* ist dort begrenzt, wo qualitative Governance- und Akzeptanzwirkungen nicht in Geldgrößen abgebildet werden können; die Arbeit behandelt sie deshalb explizit als qualitative Dimensionen und nicht als versteckte NKI-Positionen.

**Forschungsagenda:** (1) vollständiger PyPSA-Eur-Stack (`power_8760h`, `pending_offline_run`) mit realem Wetterjahr-Cutout und Vergleich zum 23-Zonen-Overlay; (2) unabhängige Technikbegutachtung der TSB-Cargo-Fernkorridorparameter; (3) ingenieurmäßige Neu-Trassierung der DEM-widerlegten B-Varianten und belastbare EPD-Daten; (4) rechtliche Prüfung der SCE, Beihilfe, Kommunalbeteiligung, VermAnlG und der H₂-/CO₂-Wegerechts-SPV (KKS, ATEX, StörfallV, grabenlose Verlegung) einschließlich der in Abschnitt 7.3.3 benannten Falsifikationsdaten zu Abständen, KKS-Potenzialen, HDD-Kosten und Genehmigungszeiten; (5) Feldversuche und partizipative Kampagne mit realen Stakeholdern; (6) Weiterentwicklung des Zero-Trust-Community-Verifiers und der freien Kampagne um zusätzliche performative und lernorientierte Auswertungen.

**Säulenbezug:** Säule 1 (Minimalimpact-Logistik/3-Anker-Logistik) bleibt der physische Kern der Plattform; Säule 2 (Sektorkopplung/Asset-Splitting) sichert die Energie- und Finanzschichten; Säule 3 (Demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY) sichert Legitimation und Verteilung; Säule 4 (Offene Plattformarchitektur/Realoptionen/autonomer ÖPNV im freien Mesh) öffnet die Plattform für spätere Nutzungen, ohne den Güter-NKI zu verwässern.

# Anhang A: Glossar, Symbole und Datenprovenance

## A.1 Abkürzungen

| Abkürzung | Bedeutung |
|---|---|
| BCR | Benefit-Cost Ratio (Nutzen-Kosten-Faktor) |
| CAPEX / OPEX | Investitions- bzw. Betriebskosten |
| CBA | Cost-Benefit Analysis |
| DAPP | Dynamic Adaptive Policy Pathways |
| DSCR | Debt Service Coverage Ratio |
| ENPV / FNPV | Volkswirtschaftlicher / finanzieller Nettobarwert |
| EU-DEM | Europäisches Digitales Höhenmodell (25 m) |
| HGÜ / HVDC | Hochspannungs-Gleichstrom-Übertragung |
| LCA | Lebenszyklusanalyse / Life Cycle Assessment |
| LHS | Latin-Hypercube-Sampling |
| LOPF | Linear Optimal Power Flow |
| NKI | Nettokapitalwert / Netto-Kapitalwert (volkswirtschaftlich) |
| N-1 | Ein-Ausfall-Sicherheitskriterium (topologisch vs. kapazitiv zu unterscheiden) |
| PTDF | Power Transfer Distribution Factors |
| RDM | Robust Decision Making |
| SCE | Europäische Genossenschaft (Societas Cooperativa Europaea) |
| SSOT | Single Source of Truth |
| SUMO | Simulation of Urban MObility |
| TCO | Total Cost of Ownership |
| TSB | Transport System Bögl |
| VOLL | Value of Lost Load |

## A.2 Symbolverzeichnis (Auszug)

| Symbol | Bedeutung | Einheit |
|---|---|---|
| $r$ | realer Diskontsatz | 1/a |
| $T$ | Betrachtungshorizont (60 Jahre) | a |
| $\mathrm{NKI}$ / $\mathrm{BCR}$ | volkswirtschaftlicher Nettokapitalwert / Nutzen-Kosten-Faktor | Mio. € / – |
| $\mathrm{DSCR}_t$ | Schuldendienstdeckungsgrad im Jahr $t$ | – |
| $K_c, T_c, E_c, U_c$ | CAPEX, Bauzeit, Bau-CO₂, Unterstützung der Komponente $c$ | Mio. €, a, t CO₂e, % |
| $\alpha_c,\beta_c,\gamma_c,\delta_c$ | 3-Anker-Faktoren der Komponente $c$ | – / %-Punkte |
| $\mathrm{BridgeCostMioQ}$ | Brückenkosten zwischen Inseln | Mio. €/Quartal |
| $\eta_c$ | Inseldämpfungsfaktor | – |
| $p_{g,t}$ | Einspeisung Erzeuger $g$ zur Stunde $t$ | MW |
| $f_{\ell,t}$ | gerichteter Linkfluss | MW |
| $\mathrm{PTDF}$ | PTDF-Matrix | – |
| $\mathrm{RD}$ | Redispatch-Volumen | MWh/a |
| $\Delta C_{\mathrm{RD}}$ | monetarisierte Redispatch-Entlastung | Mio. €/a |
| $q_j, Q, \rho$ | Anteile Mitglied $j$, Gesamtanteile, Core-Cap | – |
| $V^{\mathrm{RO}}$ | qualitativer Realoptionswert (nicht im Güter-NKI) | – |

## A.3 Daten- und Provenance-Übersicht

| Datei | Status / Inhalt | Prüfmechanismus |
|---|---|---|
| `data/sources.json` | 71 Quellen, 44+ Cite-Keys, Quellen-IDs | `scripts/check_provenance.py`, `scripts/validate_i18n.py` |
| `data/calibration_surrogate.json` | `traffic_baulos0_sumo=calibrated`; `power_grid_pypsa=calibrated` (23-Zonen-Overlay); `power_8760h=pending_offline_run` | `scripts/validate_calibration_surrogate.mjs --check` |
| `calibration/pypsa/input_manifest.json` | 10 Eingangsdateien mit SHA-256, CC-BY/MIT-Lizenzen | fail-closed Manifestprüfung im Lauf |
| `data/costs_model.json` / `data/cost_model.json` | P1/P2/P3, Varianten, Multi-Utility, Baulos 0 | `scripts/build_cost_model.mjs --check` |
| `data/sustainability_lca.json` | 60-Jahres-Screening-LCA, Versiegelung | `scripts/build_sustainability_lca.mjs --check` |
| `data/game_pareto.json` | 576 Pfade, 6 Pareto-Punkte, Lever-Dominanz | `scripts/solve_game.mjs --objective pareto --check` |
| `data/canonical_metrics.json` | 108 workflow-gezählte Tests (v2.1; 123 nach v2.2-Integration), 16 Charts, 7 Sprachen | `scripts/build_canonical_metrics.mjs --check` |
| `assets/charts/*.svg` | 16 deterministische Diagramme | `scripts/build_charts.mjs --check` |
| `thesis/references.bib` | 71 BibTeX-Einträge aus `data/sources.json` | `python3 scripts/check_thesis_consistency.py --strict-all-charts` |

## A.4 Methodische Vergleichsstudien und Abgrenzung (Kurzreferenz)

Die sechs Kernvergleichsstudien aus Kapitel 3 sind: ENTSO-E TYNDP 2024/CBA 4.0 für die Stromnetz-CBA \cite{entsoe2024tyndp}, BVWP 2030 für die deutsche Verkehrs-NKI-Methodik \cite{bmdv2016bvwp}, Cargo sous terrain für das unterirdische automatisierte Güter-Backbone \cite{cst2022system}, die IFEU-eHighway-Feldversuche als straßengebundene Gegenfolie \cite{joehrens2022ehighway}, die SIHK/IW-Consult-Studie zur A45-Rahmedetalbrücke für reale Brückenengpasskosten \cite{sihk2022a45} und Witte 2014 zum Integrated Corridor Management und zur Korridor-Governance \cite{witte2014corridor}. Sie werden qualitativ und methodisch verglichen; ihre Kennzahlen werden nicht ungeprüft in das TSB-Rechenwerk übernommen.

## A.5 Grenzen der Arbeit

Die Arbeit ist eine Systemstudie auf Masterarbeitsniveau und keine rechtsverbindliche Planfeststellung, kein geprüftes EPD und keine operative Netzsicherheitsrechnung. Alle Modellannahmen sind im Repository offengelegt und prüfbar. Wo Evidenz fehlt – insbesondere bei den TSB-Cargo-Parametern für 150-km-Korridore, der H₂-Option und dem vollständigen PyPSA-Eur-Stack – wird dies ausdrücklich als offene Forschungsfrage oder `pending_offline_run` markiert. Die Studie schließt keine technologische oder governancebezogene Option normativ aus; sie verlangt nur, dass jede Option mit derselben Evidenz- und Bilanzdisziplin geprüft wird wie die Gütertrasse selbst.

## A.6 Abbildungsverzeichnis

- Abbildung 5.1: EU-DEM-Höhen- und Steigungsprofile der Pilotkorridore P1-B, P2-B und P3-B. (`assets/charts/dem_profiles_gradients.svg`)
- Abbildung 5.2: Highway-Damping-Ledger der SUMO-Stufe-B-Kalibrierung (Verzögerungsersparnis und Kapazitätsdeckel). (`assets/charts/highway_damping_ledger.svg`)
- Abbildung 5.3: 60-Jahres-Material- und CO₂-Bilanz der LCA-Szenarien. (`assets/charts/lca_60y_material_co2.svg`)
- Abbildung 5.4: Bodenversiegelung im Korridorvergleich (TSB elevated, Autobahnausbau, Schienen-NBS). (`assets/charts/soil_sealing_comparison.svg`)
- Abbildung 6.1: Kopplung von Verkehrsverlagerung, Straßenentlastung und Kapazitätsdeckel (Modulation Traffic Coupling). (`assets/charts/modulation_traffic_coupling.svg`)
- Abbildung 6.2: Kapazitäts- und Spill-Wasserfall des Güterverkehrsmodells (Nachfrage, Kapazitätsdeckel, Spill). (`assets/charts/capacity_spill_waterfall.svg`)
- Abbildung 7.1: Energie- und OPEX-Ledger mit getrennten Bilanzkreisen für Infrastruktur, Multi-Utility und Betrieb. (`assets/charts/energy_opex_ledger.svg`)
- Abbildung 7.2: Sensitivität der Energie-OPEX gegenüber dem Strompreis (Modulation Energy Price). (`assets/charts/modulation_energy_price.svg`)
- Abbildung 8.1: NKI-BCR-Brücke von der P1-Referenz zu den Strategiepfaden. (`assets/charts/nki_bcr_bridge.svg`)
- Abbildung 8.2: Monte-Carlo-Verteilung und Quantile des P1-NKI (ehrliche Bänder). (`assets/charts/mc_distribution_quantiles.svg`)
- Abbildung 8.3: Ehrliche Monte-Carlo-Bänder für NKI und BCR im Zeitverlauf. (`assets/charts/mc_honest_bands.svg`)
- Abbildung 8.4: Pareto-Front der 576 Strategiepfade (NKI vs. BCR/DSCR). (`assets/charts/game_pareto_scatter.svg`)
- Abbildung 8.5: Hebeldominanz in den fünf Entscheidungsrunden (Top-Dezil-Anteile). (`assets/charts/game_lever_dominance.svg`)
- Abbildung 8.6: Diskontsatzsensitivität des NKI über die Modellannahmen. (`assets/charts/modulation_discount_rate.svg`)
- Abbildung 8.7: Modell-Evolution und Ablation der bisherigen Bewertungsstufen. (`assets/charts/model_evolution_ablation.svg`)
- Abbildung 9.1: Strategischer Rollout-Pfad `C,C,C,B,C` mit kumulativen Kennzahlen und Entscheidungsschritten. (`assets/charts/game_rollout_bridge.svg`)

# Anhang B: Methodische Detailprüfungen und Kennzahlenregister

## B.1 Quellenkritik und Annahmenkatalog

Die Belastbarkeit einer Systemstudie hängt weniger von der Zahl ihrer Kennzahlen als von der Offenlegung ihrer Quellenarten ab. Die 71 Einträge in `data/sources.json` lassen sich in fünf Kategorien ordnen: Primärquellen mit direktem Projekt- oder Infrastrukturbezug (z. B. TSB-Kennwerte \cite{src_01}, Nürnberger Machbarkeitsstudie \cite{src_02}, Berliner Kosteneinschätzung \cite{src_03}), offizielle Planungs- und Methodenquellen (BVWP 2030 \cite{bmdv2016bvwp}, TEN-V-Verordnung \cite{tent_reg_2024}, TYNDP/CBA 4.0 \cite{entsoe2024tyndp}, Netzentwicklungsplan \cite{bnetza_nep}), wissenschaftliche Methodenliteratur (Flyvbjerg \cite{flyvbjerg_2003, flyvbjerg_2014}, Ostrom \cite{ostrom_1990}, Stott \cite{stott_2009}, Purchala \cite{purchala_2005}, Haasnoot \cite{haasnoot_2013}, Kwakkel \cite{kwakkel_2016}, Lempert \cite{lempert_2002, lempert_2003}), Datenquellen und APIs (OPSD, Open-Meteo, BASt, Eurostat) sowie Modellannahmen (`src_11`–`src_19`) und Vergleichsstudien (CST \cite{cst2022system}, eHighway \cite{joehrens2022ehighway}, A45 \cite{sihk2022a45}, ICM \cite{witte2014corridor}).

Die Quellenkritik unterscheidet drei Belastungsstufen. **Stufe A (belegt):** Die Quelle stammt von einer benennbaren Institution und stützt eine konkrete, überprüfbare Aussage (z. B. BASt-Zählwerte, OPSD-Zeitreihen, Gerichts-/Verordnungsrecht). **Stufe B (indikativ):** Die Quelle liefert einen Orientierungswert oder eine Bandbreite, der für die Studie übertragen werden muss (z. B. urbane TSB-Kosten, Spandauer Risikoband, eHighway-Feldversuche). **Stufe C (Modellannahme):** Der Wert ist eine explizit gesetzte Planungsgröße ohne direkten empirischen Beleg (z. B. CAPEX 22,5 Mio. €/km, OPEX 2,2 %, 3-Anker-Faktoren, 4,5 Mio. €/Brücke, Reaktanzen, Lastprofil). Jede Stufe-C-Annahme ist im Code änderbar und im Unsicherheitsmodell variiert. Die Studie vermeidet es, Stufe-C-Annahmen als empirische Belege zu verkaufen.

Ein besonderer Quellenkritikpunkt betrifft die **TSB-Cargo-Kennwerte**. Die Bandbreite 20–25 Mio. €/km ist ein Hersteller-/Studienansatz, der urbane Kosten von 46–68 Mio. €/km in Berlin-Spandau \cite{src_03} als oberes Risikoband nicht ersetzt. Die technischen Werte zu Steigung, Mindestradius, Energieverbrauch und Instandhaltung stammen teilweise aus Passagier- oder Straßenbahnreferenzen und sind für TSB-Cargo auf 150-km-Korridoren nicht belegt \cite{src_01}. Die Nürnberger Absage im April 2026 \cite{src_02} zeigt zudem, dass ein urbanes Inselsystem trotz technischer Machbarkeit an geringem Nutzen scheitern kann; das Fernkonzept muss daher seine Systemvorteile (Bündelung, Automatisierung, Entkopplung vom Straßennetz) empirisch belegen, nicht nur behaupten. Die Studie markiert diese Fragen als `open_research_question` bzw. `unvalidated` und leitet daraus Prüfaufträge ab.

## B.2 3-Anker-Logistik: Rechenbeispiele und Grenzen

Zur Veranschaulichung der 3-Anker-Logistik betrachten wir einen hypothetischen Ausbauplan mit drei räumlich getrennten Komponenten. Komponente A verfügt über Werk und Schiene (Faktoren $\alpha=0{,}90$, $\beta=0{,}85$, $\gamma=0{,}78$, $\delta=+6$), Komponente B über einen Hafen (0,96 / 0,98 / 0,88 / +2) und Komponente C über keinen Anker (1,00 / 1,00 / 1,00 / 0). Bei Basiswerten von je 1.000 Mio. € CAPEX, 4,0 Jahren Bauzeit, 100.000 t CO₂ und 50 % Unterstützung ergeben sich:

- Komponente A: 900 Mio. € CAPEX, 3,4 Jahre Bauzeit, 78.000 t CO₂, 56 % Unterstützung.
- Komponente B: 960 Mio. € CAPEX, 3,92 Jahre Bauzeit, 88.000 t CO₂, 52 % Unterstützung.
- Komponente C: 1.000 Mio. € CAPEX, 4,0 Jahre Bauzeit, 100.000 t CO₂, 50 % Unterstützung.

Der Gesamt-CAPEX beträgt 2.860 Mio. €, die Bau-CO₂ 266.000 t, die maximale Bauzeit 4,0 Jahre. Da der Plan aus drei Zusammenhangskomponenten besteht, fallen Brückenkosten von $(3-1)\times 4{,}5 = 9{,}0$ Mio. € pro Quartal an, also 36 Mio. €/a bei vier Quartalen. Für Komponente C (ohne Hafen- oder Kernanbindung) wird die Güterverkehrserlösbasis mit dem Faktor 0,85 gedämpft. Diese Rechnung zeigt zwei Effekte: Die Anker senken CAPEX und Bauzeit deutlich, aber die Inselstruktur erzeugt laufende Brückenkosten und eine Ertragsdämpfung. Ein Plan mit drei unverbundenen Inseln kann daher trotz guter Einzelstandorte schlechter abschneiden als ein zusammenhängender Plan mit etwas höheren Ankerkosten. Genau diese Spannung soll der freie Explorer sichtbar machen, ohne sie in einen einzigen Score zu pressen.

Die vier Bewertungsachsen des freien Explores sind getrennt zu lesen:

$$
\text{Achse 1: Nutzen} = f(\text{CO}_2\text{-Vermeidung}, \text{Fläche}, \text{Netzrelief}, \text{Versorgungssicherheit}),
$$

$$
\text{Achse 2: Finanzen} = g(\text{NKI}, \text{BCR}, \text{FNPV}, \text{DSCR}, \text{Förderlücke}, \text{Brückenkosten}),
$$

$$
\text{Achse 3: Akzeptanz} = h(\text{Unterstützung}, \text{SCE-Beteiligung}, \text{NIMBY-Kompensation}, \text{Transparenz}),
$$

$$
\text{Achse 4: Resilienz} = k(\text{Modularität}, \text{Redundanz}, \text{Pfadflexibilität}, \text{Realoptionen}).
$$

Es gibt ausdrücklich keinen Skalar $W = w_1 A_1 + w_2 A_2 + w_3 A_3 + w_4 A_4$ mit geheimen Gewichten. Ein solcher Gewichtungsvektor würde politische Werturteile in die Technik einschmuggeln. Stattdessen zeigt die Kampagne die vier Achsen nebeneinander und zwingt Entscheidungsträgerinnen und Entscheidungsträger zur expliziten Abwägung.

## B.3 23-Zonen-PyPSA-Modell: Struktur, Solver und Prüfregeln

Das 23-Zonen-Overlay ist bewusst als schlanker, reproduzierbarer Prüfstand konstruiert. Es umfasst 23 Busse, 31 AC-Leitungen, 8 Baseline-HGÜ-Paare (16 gerichtete Links), 22 Joint-Link-Paare (44 gerichtete Links) in Stufe 5, 204 Generatoren und 27 Speicher. Die Baseline umfasst Kernkraft, Braunkohle, Steinkohle, Gas, Öl, Biomasse, Laufwasser, Wind onshore/offshore, Solar und Lastabwurf; das Joint-Szenario ergänzt Fahrweg-PV, Terminalbatterien und die TSB-Sektorlast. Die Grenzkosten werden aus PyPSA `technology-data` v0.9.2 abgeleitet; der CO₂-Schattenpreis beträgt 300 €/t, VOLL 3000 €/MWh und der Redispatch-Satz 120 €/MWh.

Der Solver ist HiGHS 1.8.1 im Dual-Simplex-Modus mit `threads=1`, `random_seed=20261227`, `presolve=on`. Der Wechsel von IPM+Crossover zu Dual-Simplex war methodisch begründet: IPM+Crossover benötigte über 11 Minuten für einen 8760-h-Solve und erzeugte Swap-Spitzen; Dual-Simplex liefert dasselbe LP-Optimum deterministisch und schneller. Die zusätzliche Begrenzung auf einen Thread und die Prozessisolation senken den Peak-RSS auf 2,4–3,1 GB; der Wrapper bricht oberhalb von 7,5 GB ab. Die gerichtete Linkzerlegung verhindert die Energieerzeugung durch asymmetrische Rückflüsse, die Konverterdurchsatzrestriktion verhindert die Überlastung von Multi-Terminal-Konvertern, und das Bound-Folding reduziert die LP-Zeilenzahl erheblich, ohne das Optimum zu verändern.

Die Prüfregeln des Modells sind fail-closed: (1) Das Manifest verifiziert zehn Eingangsdateien per SHA-256; fehlende Dateien oder Hashes brechen ab. (2) Zeitreihenlücken über 3 h werden nicht stillschweigend interpoliert, sondern über dokumentierte Open-Meteo-/ERA5-Gap-Fills ersetzt und im Summary ausgewiesen. (3) Kapazitätsjahre unter 2019 und Fossil-Aggregat-Fallbacks werden je Land und Technologie protokolliert. (4) Die N-1-Prüfung muss vollständige Felder liefern; unvollständige Ergebnisse werden nicht exportiert. (5) Der Exporter vergleicht NetCDF-Skalare mit der Summary und verweigert bei Abweichungen den Export. (6) Der Surrogat-Validator prüft Status, Provenance, Metrik-Schlüssel, Wertebereiche und die Rundung von `redispatch_relief_mio_a` aus `redispatch_relief_gwh_a · 0,12`.

Die N-1-Prüfung umfasst die Top-24-Stresstunden (8 Wind-, 8 Solar-, 8 Lastspitzenstunden) und kritische Kuppelleitungen, `hvdc_suedlink`, `hvdc_suedostlink` sowie die Konverter `cv_nue`, `cv_drs` und `cv_prg`. Sie ist ein Screening der Modellklasse und keine operative Netzsicherheitsrechnung: Sie zeigt, ob das Modell unter den getesteten Ausfällen eine zulässige Lösung innerhalb der Modellrestriktionen findet, nicht ob das reale Netz unter allen Betriebsmitteln und Schutzsystemen sicher bleibt. Der vollständige PyPSA-Eur-Stack bleibt daher als `pending_offline_run` markiert.

## B.4 SCE-Governance: Rechenbeispiel und Prüfregeln

Ein vereinfachtes SCE-Rechenbeispiel verdeutlicht die Verteilungsmechanik. Nehmen wir drei Tranchen mit einem Gesamtvolumen von 100 Mio. € an: T0 halte 10 %, T1 20 %, T2 70 % der Anteile. Der Zwei-Stufen-Pool verteilt 65 % direkt und 35 % in den Netzausgleichspool (Leitplanken 60–70 / 30–40). Im Energie-Topf gilt ein Core-Cap von 10 % für T2 je Segment; Überschüsse fließen anteilig an T0/T1. Der Stimmrechtsdeckel nach Art. 59 SCE-VO begrenzt die Stimmen je Mitglied (maximal fünf) und verhindert, dass ein T2-Investor die Satzung oder den Open Access kontrolliert. Der Transfer-Reset fällt bei Weiterverkauf an Dritte auf den Faktor 1,00 zurück; T0- und T1-Boni sind personengebunden und an Mindesthaltedauern von 10 bzw. 7 Jahren geknüpft.

Die Governance-Prüfung ist doppelt abgesichert: Einerseits durch deterministische Invarianten im Code (`js/cooperative_model.mjs`), andererseits durch die explizite Offenlegung, dass die Regeln unter Rechts- und Counsel-Vorbehalt stehen. Die wichtigsten Prüffragen sind: Ist die Nachschusspflicht ausgeschlossen? Sind Besitz-/Bürgergenossenschaft und operative Bau-/Betriebs-GmbH haftungsrechtlich getrennt? Sind Stimmrechte und Ausschüttungen so gedeckelt, dass kein Akteur die Kontrolle über Maut, Open Access oder Satzung erlangt? Sind öffentliche Zuschüsse und Bürgschaften mit einer Clawback- bzw. Public-Return-Regel verbunden? Ist die Vermögensanlagen-Vermarktung mit der Genossenschafts-Ausnahme des VermAnlG vereinbar? Ist die Beihilfeprüfung (Art. 107 AEUV, GBER, DAFI, de-minimis) vor einer staatlichen T0-Beteiligung geklärt? Keine dieser Fragen wird im Modell als „erledigt“ markiert; sie bleiben Prüfaufträge.

Die SCE ist zudem kein Instrument, um operativ defizitäre Gesamttrassen zu verschleiern. Solange der minimale DSCR unter 1,0 liegt, sind Ausschüttungen gesperrt; private Überschüsse können nicht fließen, solange öffentliche Mittel offen sind oder der DSCR unter 1,20 liegt. Diese Regeln stellen sicher, dass die Genossenschaft nicht die Verluste sozialisiert und die Gewinne privatisiert. Die Studie zeigt damit, dass Open-Share-Economy keine romantische Idee ist, sondern eine konkrete Verteilungs- und Haftungsarchitektur mit harten Randbedingungen.

## B.5 SUMO-, LCA- und DEM-Prüfprotokoll

Die **SUMO-Stufe-B-Prüfung** umfasst vier 24-h-Läufe mit Eclipse SUMO 1.25.0, Seed 20261227, verifiziertem OSM-Extrakt (SHA-256 `42fe8dc9…`) und einem Konfigurations-Hash `4f5c2c7e…`. Die Kalibrierung gegen BASt 9753 trifft 43.205 statt 43.676 Kfz/24 h (−1,1 %); die maximale Einfügewarteschlange beträgt 0, die Teleportationsrate 0,22 % (171 Teleportationen). Die drei Shift-Kurven (25 %, 55 %, 75 %) sind als Straßen-Entlastungssensitivitäten zu lesen; die beiden oberen Stufen überschreiten die Kapazitätsgrenze von 5.760 LKW-Äquivalenten pro Tag je Doppelspur. Die Zeitersparnis ist real, aber bei üblichen Zeitwerten deutlich unter 1 Mio. €/a und schließt die Reverse-CBA-Lücke nicht. Die Prüfung ist damit ein Beispiel für ergebnisoffene Kalibrierung: Das Modell bestätigt die Entlastungswirkung, widerlegt aber die Illusion, dass Zeitersparnis allein das Projekt finanziert.

Die **60-Jahres-LCA** folgt der Modulstruktur A1–A3 (Bau), B2–B4 (Erhaltung) und C1–C4 (Rückbau) der DIN EN 15978 und nutzt generische ÖKOBAUDAT-/UBA-Faktoren. Die vier Szenarien (TSB Standardbeton, TSB CEM III/B + RC + Elektrostahl, Autobahnausbau 6→8 Spuren, Schienen-NBS) zeigen Lebenszyklusemissionen von 2.984,5 / 1.301,0 / 3.195,0 / 7.110,0 t CO₂e/km und CO₂-Amortisationszeiten von 2,06 / 0,9 / – / 4,9 Jahren. Die Bodenversiegelung beträgt 4.270 / 37.000 / 19.500 m²/km Gesamtkorridor. Die Werte sind Screening-Annahmen mit Bandbreiten und kein zertifiziertes EPD; sie zeigen aber die Größenordnung der ökologischen Vorteile der elevierenden Bauweise.

Die **EU-DEM-Prüfung** nutzt 25-m-Höhendaten der OpenTopoData-EU-DEM-API und densifiziert die Polylinien im 1-km-Raster. P1-B hat eine DEM-Länge von 162,955 km gegenüber nominal 132,0 km (+30,96 km / +23,5 %), P2-B 268,446 statt 254,0 km (+14,45 km / +5,7 %) und P3-B 165,577 statt 184,0 km (−18,42 km / −10,0 %). Die maximalen Steigungen liegen bei 27,247 %, 12,691 % und 15,037 % und überschreiten damit die 10-%-Annahme; die Varianten sind als „widerlegt, Neu-Trassierung erforderlich“ markiert. Die DEM-Prüfung ist ein zentraler Baustein der Wissenschaftlichkeit: Sie widerlegt eine eigene Planungsannahme, statt sie zu bestätigen.

## B.6 Unsicherheits- und Break-even-Register

Die Monte-Carlo-Analyse (10.000 Läufe, Seed 20261225) variiert CAPEX, OPEX, Verlagerungsquote, Diskontsatz, CO₂-Preis, Multi-Utility-Faktoren und externe Kosten. Die Break-even-Tabelle zeigt, dass die erforderliche Straßenmaut für eine Amortisation innerhalb von 60 Jahren bei 100,12 ct/km (Basisszenario), 92,64 ct/km (All-on) bzw. 104,38 ct/km (All-on mit Risikopuffer) liegt. Für NKI = 0 existieren in der Stichprobe keine endlichen Schwellenwerte für CAPEX, Verlagerungsquote, CO₂-Preis oder Diskontsatz: Der negative Median bleibt robust. Die Unsicherheitsbänder sind damit nicht nur ein statistisches Anhängsel, sondern eine zentrale Aussage der Studie: Es gibt keine plausible Kombination der untersuchten Parameter, die den isolierten Güterkorridor ohne Zusatzarchitektur selbsttragend macht.

Die ehrliche All-on-Rechnung zeigt zudem, dass Multi-Utility-Erlöse und Risikopuffer gegenläufig wirken: PV- und Fiber-Erlöse senken die Betriebskosten, der 25-%-Risikopuffer und höhere Stromkosten erhöhen sie. Die Sensitivität zeigt, dass die Reihenfolge der Hebel stabil bleibt: Zuerst müssen Kapazitätsdeckel und Nachfrage ehrlich bilanziert werden; dann wirken Asset-Splitting und getrennte Finanzierung; schließlich können SCE-Beteiligung und Realoptionen die Akzeptanz und Pfadflexibilität erhöhen. Kein einzelner Hebel ersetzt die anderen.

# Anhang C: Reproduzierbarkeits-, Sync- und Build-Protokoll

## C.1 Verzeichnisstruktur und Build

Die Studie ist als Pandoc-/LaTeX-kompatibles Markdown-Manuskript in `thesis/main.md` organisiert. Die YAML-Metadaten am Anfang verweisen auf `thesis/references.bib`; die 16 deterministischen SVGs liegen in `assets/charts/` und werden im Manuskript relativ mit `../assets/charts/<name>.svg` eingebunden. Der Build erfolgt über `thesis/build.sh`:

1. Zitationsbefehle im Manuskript werden für Pandoc in die Markdown-Zitationssyntax überführt (im Quellmanuskript bleibt der LaTeX-Zitationsbefehl für die Consistency-Prüfung erhalten).
2. Die Datei wird nach `thesis/dist/systemstudie.md` kopiert.
3. Falls `pandoc` und eine LaTeX-Engine (`xelatex`/`lualatex`/`pdflatex`) installiert sind, wird zusätzlich ein PDF erzeugt; andernfalls bleibt das Markdown-Artefakt als Build-Ergebnis erhalten und der Build meldet den fehlenden PDF-Renderer transparent.

Die Bibliografie wird deterministisch mit `python3 scripts/build_thesis_references.py` aus `data/sources.json` erzeugt. Dabei werden die BibTeX-Schlüssel aus `bibtex_key` (falls vorhanden), sonst `cite_key`, sonst `id` gebildet. Die Quellen-ID steht im `note`-Feld; so kann der Consistency-Check die Rückabbildung auf `data/sources.json` prüfen.

## C.2 Ein-Befehl-Sync des PyPSA-Blocks

Der Block zwischen `<!-- BEGIN:SSOT:power_grid_pypsa -->` und `<!-- END:SSOT:power_grid_pypsa -->` wird mit einem Befehl aktualisiert:

```bash
python3 scripts/check_thesis_consistency.py --sync
python3 scripts/check_thesis_consistency.py --strict-all-charts
```

Der Sync liest `data/calibration_surrogate.json`. Steht `power_grid_pypsa.status` auf `pending_offline_run`, schreibt er einen offenen Validierungshinweis und verweigert jede Kennzahlenbehauptung. Steht der Status auf `calibrated`, schreibt er Modellklasse, Scope, alle zwölf Metrik-Schlüssel, Provenance-Felder und Hashes deterministisch in eine Tabelle. Der Standard-Check vergleicht den Block anschließend bitgenau mit dem aktuellen Surrogat; jede Abweichung ist ein Fehler. Der vollständige PyPSA-Eur-Stack (`power_8760h`) bleibt davon getrennt und wird als `pending_offline_run` ausgewiesen.

## C.3 Test- und Gate-Übersicht

Die Thesis-Konsistenzprüfung nutzt ausschließlich die Python-Standardbibliothek und ist fail-closed. Sie umfasst:

- **Altwerte-Sperre:** Regex-Muster für historische Amortisations-/Zeitwerte, die alte CAPEX-Größe, die alte Förderlückenquote und unzulässige PyPSA-Eur-Etikettierung.
- **Quellen-Dreieck:** Jede Zitationsreferenz muss in `thesis/references.bib` und in `data/sources.json` (über `bibtex_key`, `cite_key` oder `id`) existieren; verwaiste BibTeX-Einträge oder fehlende Quellen-Bib-Mappings sind Fehler.
- **SVG-Prüfung:** Jede referenzierte SVG muss physisch existieren; `--strict-all-charts` erzwingt die Einbindung aller 16 deterministischen Diagramme.
- **SSOT-Abgleich:** Jeder `ssot:<pfad>=<wert>`-Marker wird gegen `data/canonical_metrics.json` geprüft (numerische Toleranz 0,01 bzw. exakter String-Vergleich).
- **PyPSA-Guard:** Status, Modellklasse, Scope, Sync-Block und `power_8760h`-Pending-Status müssen konsistent sein.
- **Strukturprüfung:** Deutsch- und englisches Abstract, zehn Kapitel in Reihenfolge, expliziter Bezug auf alle vier Säulen in jedem Kapitel, H₂-Status `open_research_question`/`unvalidated`, qualitative Realoptions-Trennung und autonomer ÖPNV im freien Mesh.

Ergänzend bleiben die Repository-Gates grün: `npm test` (im v2.1-Stand 90 Node-Tests, nach v2.2-Integration 105 Node-Tests), `npm run check` (Kostenmodell, Game-World, Solver, UMD, Surrogat-Validator, Canonical Metrics, Chart-Export, LCA, Provenance, i18n, Semantic Consistency) sowie die Python-Tests für die 23-Zonen-Kalibrierung und die SUMO-Pipeline. Die Kalibrierungsläufe sind in fünf isolierte Szenario-Prozesse zerlegt (`baseline_mkt`, `baseline_net`, `joint_mkt`, `joint_net`, `n1_and_summary`) mit `threads=1` und Peak-RSS-Logging; der lokale Lauf blieb mit maximal 3.070.352 kB (~2,93 GiB) deutlich unter der 7,5-GB-Schwelle. Der GitHub-Actions-Workflow `.github/workflows/compute-batch.yml` stellt für jeden Matrix-Job 16 GB RAM auf `ubuntu-latest` bereit und lädt verifizierte Artefakte mit SHA-256-Listen hoch.

## C.4 Rechtliche und methodische Vorbehalte

Alle Governance-Regeln stehen unter Rechts- und Counsel-Vorbehalt; die Satzung der SCE, das Vergabe- und Beihilferecht, die Kommunalbeteiligung, die Vermögensanlagenvermarktung und die steuerliche Behandlung sind vor Gründung durch Prüfungsverband, Rechtsberater und Aufsicht zu klären. Die Wirtschaftlichkeitsrechnung ist eine Screening-Rechnung und kein testiertes Gutachten. Die Klima- und Materialbilanz ist eine Screening-LCA und kein zertifiziertes EPD. Die 23-Zonen-PyPSA-Rechnung ist ein Overlay der Modellklasse `pypsa_23zone_overlay` und kein vollständiger PyPSA-Eur-Stack; der Vollstack bleibt `pending_offline_run`. Die SUMO-Kurven sind Straßen-Entlastungssensitivitäten und keine Kapazitätszusagen einer TSB-Doppelspur. Alle Aussagen, die darüber hinausgehen, wären durch zusätzliche Feldversuche, Genehmigungsplanung und unabhängige Prüfungen zu belegen.

# Anhang D: Erweiterte Szenarien-, Governance- und Kommunikationsmatrix

## D.1 Szenario- und Robustheitsmatrix

Die folgende Matrix fasst die zentralen Szenarien und ihre belastbaren Aussagen zusammen. Sie ist als Navigationshilfe für Entscheidungsträger gedacht und ersetzt nicht die detaillierten Tabellen in `data/*.json`.

| Szenario | Kernannahme | Zentrales Ergebnis | Belastbarkeit / Grenze |
|---|---|---|---|
| P1-Referenz (Basis) | 150 km, 70 % Shift, 26 ct/km, CO₂ 300 €/t, 60 Jahre, 1,8 % | NKI −8.782,7 Mio. €, BCR 0,297 | Screening; TSB-Cargo-Parameter teils unvalidiert |
| P1 mit Risikopuffer | 25 % CAPEX-Puffer | NKI −10.439,3 Mio. €, BCR 0,262 | zeigt Optimism-Bias-Risiko |
| P1 All-on ehrlich | Multi-Utility + Rebound/Trichter + Baukurs | MC-Median −11.160,7 Mio. € | keine Rettung durch Zusatzerlöse allein |
| Baulos 0 ehrlich | 112,5 km, 8.500 LKW/Tag, 60 % Shift, Pilotlogistik | NKI −6.882,7 Mio. €, BCR 0,227, DSCR −1,469 | eigener Pilot-Business-Case, nicht P1 |
| Pfad `C,C,C,B,C` | 5 Runden, H₂-frei | NKI −4.213,9 Mio. €, BCR 0,468, Förderlücke 92,38 % | bester H₂-freier Pareto-Pfad |
| Pfad `C,C,C,C,C` | 5 Runden, Finanzoptimum | NKI −4.592,5 Mio. €, BCR 0,447, Förderlücke 84,17 % | geringste Förderlücke, dennoch Förderbedarf |
| SUMO 25 % / 55 % / 75 % | 4.421 / 9.724 / 13.259 LKW/Tag | Delay −12.885,0 / −23.017,5 / −28.262,5 h/a | 55/75 % > 5.760 Kapazitätsdeckel; Sensitivitäten |
| 23-Zonen Joint Stufe 5 | 14 TSB-Kanten, PV, Batterien, Last | Redispatch-/Curtailment-Entlastung (SSOT-Block Kap. 7) | Overlay, kein Vollstack, kein operativer Netzbetrieb |
| LCA TSB Standard / Low-Carbon | 60 Jahre, A1–A3/B2–B4/C1–C4 | 2.984,5 / 1.301,0 t CO₂e/km, 2,06 / 0,9 Jahre | Screening, keine EPD |
| Verworfene Kontur B | DEM 25 m | P1-B +30,96 km, max. 27,247 % Steigung | widerlegt, Neu-Trassierung erforderlich |

## D.2 Kommunikations- und Beteiligungsmatrix

Die Kommunikation der Ergebnisse folgt dem Grundsatz „ehrlich, verständlich, handlungsorientiert“. Unterschiedliche Zielgruppen brauchen unterschiedliche Einstiege, aber dieselben Kernzahlen:

| Zielgruppe | Leitfrage | Zentrale Botschaft | Geeignetes Werkzeug |
|---|---|---|---|
| Politik / Ministerien | Was ist der Beitrag zu Klima, Resilienz und TEN-V? | Kein Selbstläufer, aber eine prüfbare Plattform mit vier Säulen; Förderung bleibt nötig | Kurzstudie, Reverse-CBA, Szenariomatrix |
| Kommunen / Landkreise | Was bringt es uns, was kostet es uns? | SCE-Beteiligung, Gewerbesteuer, Konverter-Abwärme, aber Flächen-/Baustellenlasten ernst nehmen | Governance-Eckpunkte, lokale Steckbriefe |
| Landwirte / Grundeigentümer | Welche Rechte, Pflichten, Risiken? | Dienstbarkeit/Erbbaurecht, keine Nachschusspflicht, Rückbaubürgschaft, eigene Säule | Muster-Gestattungsvertrag, FAQ |
| Verlader / Speditionen | Wie verlässlich, wie teuer? | Kapazitätsdeckel 5.760 LKW-Äq./Tag, intermodale Terminals, offener Zugang | Tarif- und Kapazitätsrechner |
| Netzbetreiber / Energiepartner | Was bringt die Bündelung? | 525-kV-HGÜ, Fahrweg-PV, Dark Fiber, lokale Abwärme; getrennte Bilanzkreise | 23-Zonen-Ergebnisse, Asset-Splitting-Matrix |
| Bürger / Zivilgesellschaft | Warum soll ich zustimmen? | Offene Daten, offene Anteile, partizipatives Aufbauspiel, ehrliche Kosten | Kampagnen-Explorer, Bürger-Energie-Tranchen |
| Wissenschaft / Prüfer | Was ist belastbar, was offen? | Quellenbindung, deterministische Tests, fail-closed Exporte, klar markierte Grenzen | Repo, README, Thesis-Checker |

## D.3 Forschungs- und Umsetzungsfahrplan 2027–2055

Der Umsetzungsfahrplan ist kein linearer Baukalender, sondern eine Abfolge von Prüf- und Lernschritten, die an den Ausbaustufen und Gate-Kriterien ausgerichtet ist:

- **2027–2029 (Phase 0 – Prüfen und Beteiligen):** Abschluss der SCE-/Rechtsprüfung, Gründung der Projektentwicklungs-eG (Stufe 1), Vorbereitung der SCE (Stufe 2), ingenieurmäßige Neu-Trassierung der DEM-widerlegten B-Varianten, Aktualisierung der EPD-Daten, Start der partizipativen Kampagne mit Kommunen und Landwirten, Klärung der H2-/CO₂-Wegerechts-SPV und der Beihilfefragen. Kein Baubeginn ohne bestandskräftige Planfeststellung und gesicherte Finanzierung.
- **2029–2033 (Phase 1 – Baulos 0 und Pilotkorridore):** Bau und Inbetriebnahme des Nukleus Bayern (112,5 km) mit Vor-Kopf-Bau und Pilotlogistik, Aufbau der Multi-Terminal-Konverter und Dark-Fiber-Mitnutzung, Betrieb des Aufbauspiels mit realen Stakeholdern, Monitoring von Trassen-, Kosten-, Akzeptanz- und Umweltdaten. Baulos 0 bleibt ein eigener, negativ bewerteter Pilot-Business-Case, der Lernwert und nicht die Rendite steht im Vordergrund.
- **2033–2040 (Phase 2 – Ausbau Stufe 1–5):** Aufbau der ersten Makro-Rauten und Pilottrassen, Aktivierung der TSB-HGÜ-Stufe-5-Kanten mit 2 GW, Skalierung der SCE-Beteiligung, Prüfung der H2-/CO₂-Wegerechts-SPV und der lokalen Abwärmenetze, Übernahme belastbarer Ergebnisse in die Netz- und Verkehrsplanung. Jede Ausbaustufe wird gegen die vier Achsen und die Gate-Kriterien neu bewertet; es gibt keine automatische Verlängerung.
- **2040–2050 (Phase 3 – Verdichtung und ÖPNV-Option):** Verdichtung der Makro-Rauten und Querstreben, Prüfung eines späteren autonomen ÖPNV-Betriebs in einem freien Mesh außerhalb der Güterpriorität, Bewertung zusätzlicher Verdichtung oberhalb des Kapazitätsdeckels als eigene Investitionsentscheidung. Die ÖPNV-Option bleibt qualitativ und wird erst dann quantitativ, wenn Betriebsgenehmigung, Nachfrage und Finanzierung belastbar belegt sind.
- **2050–2055 (Phase 4 – Konsolidierung):** Betrieb, Erhaltung, Rückbau-/Erneuerungsplanung, Evaluierung der 60-Jahres-Bilanz und Transfer der Lehren auf weitere europäische Korridore. Die SCE-Prinzipien, Open-Access-Regeln und offenen Daten bleiben dauerhaft bestehen.

Dieser Fahrplan macht deutlich, dass die vier Säulen keine einmalige Investitionsentscheidung sind, sondern einen Lern- und Governance-Prozess strukturieren. Die Studie schließt keine Option normativ aus – weder den späteren ÖPNV noch die unterirdische H2-/CO₂-Wegerechtspacht noch eine Verdichtung –, verlangt aber für jede Option denselben Evidenz- und Bilanzstandard wie für die Gütertrasse selbst. Damit bleibt die Systemstudie anschlussfähig für eine demokratische, wissenschaftlich redliche und technisch verantwortbare Infrastrukturpolitik.

# Anhang E: Detaillierte Teilmodell- und Szenarienbeschreibungen

## E.1 Verkehrs- und Logistikmodell (`js/simulation.js`)

Das Verkehrsmodell ist eine deterministische Graphensimulation über 41 reale Güterumschlagplätze, 18 Autobahnkorridore, 10 Makro-Rauten, 11 Pilottrassen, 8 Querstreben und 10 Ausbaustufen. Es arbeitet vollständig clientseitig ohne Build-Schritt und ohne externe Laufzeitabhängigkeiten. Eingaben je Lauf sind die Ausbaustufe (0–9), die Regler für Güterwachstum (−20 % bis +60 %, Standard 0 %), TSB-Verlagerungsquote (20 % bis 85 %, Standard 60 %), Terminaldurchsatz (Standard 100 %), Rebound-Elastizität (Standard 10 %) und optionale Störungen (Kanten oder Terminals) sowie ein Live-Snapshot. Die Simulation ersetzt die statische Entlastungsregel durch eine Flussrechnung über Terminals und aktive TSB-Kanten. Der Trichter-Effekt entsteht, wenn ein Teilausbau Verkehr auf wenige leistungsfähige Terminals zieht, während umliegende Terminals unbearbeitet bleiben; Terminal-Backpressure entsteht, wenn die Umschlagskapazität eines Terminals überschritten wird. Beide Effekte sind keine Fehler, sondern bewusst modellierte Nebenwirkungen.

Die Kapazitätsdeckelung ist in das Modell eingebaut: Eine TSB-Doppelspur kann höchstens 5.760 LKW-Äquivalente pro Tag aufnehmen. Bei einer Nachfrage von 10.850 LKW/Tag im P1-Referenzszenario bleiben 5.090 LKW/Tag als Spill übrig; die Kapazitätsauslastung beträgt 100 %, die Nachfrage-/Kapazitätsquote 188,37 %. Die Simulation weist diese Differenz offen aus, statt die Nachfrage einfach zu bedienen. Die regionale Wohlstandsrechnung nutzt ein Gravitationsmodell mit 250-km-Radius auf NUTS-2-Ebene und BIP/KKS-Daten; sie ist eine Szenario-Heuristik und kein allgemeines Gleichgewichtsmodell. Die NUTS-2- und Autobahn-Geometrien sind aus offenen Quellen abgeleitet; die Ergebnisse sind entsprechend als Szenario-Envelope zu lesen.

## E.2 Freie Kampagne und `evaluateFreeBuildPlan`

Die freie Kampagne ist die spielerische Umsetzung der vierten Offenheitsebene: Sie erlaubt beliebige Startpunkte, entfernt harte `prereq`-Sperren, setzt `maxProjects = null` und verwendet den Horizont Q1 2027 bis Q4 2050 (96 Quartale). Die deterministische Funktion `evaluateFreeBuildPlan` ist DOM-frei und liefert für gleiche Eingaben bitgleiche Ausgaben. Sie bewertet vier Achsen getrennt:

1. **Gesellschaftlich-ökologischer Nutzen:** CO₂-Vermeidung, Flächenwirkung, Lärm, Ressourcen, Versorgungssicherheit, Netzrelief. Die Achse wird nicht mit den Finanzen verrechnet; sie zeigt, ob ein Plan ökologisch und versorgungssichernd wirkt, auch wenn er sich finanziell nicht trägt.
2. **Finanzielle Tragfähigkeit:** NKI, BCR, FNPV, DSCR, Förderlücke, Brückenkosten, Inseldämpfung. Die Achse zeigt, ob ein Plan ohne oder mit Förderung tragfähig ist; sie enthält keine qualitativen Realoptionen.
3. **Gesellschaftliche Akzeptanz und Governance:** Unterstützung, SCE-Beteiligung, Transparenz, NIMBY-Kompensation, kommunale Wertschöpfung. Die Achse macht sichtbar, wo ein Plan trotz guter Technik an Legitimation scheitern kann.
4. **Resilienz und Pfadflexibilität:** Modularität, Redundanz, offene Schnittstellen, Anschlussfähigkeit an spätere Nutzungen (ÖPNV, H₂-/CO₂-Wegerechte, Abwärme, Dark Fiber). Die Achse bleibt qualitativ und wird nicht in den Güter-NKI monetarisiert.

Der Brückenmechanismus bestraft unverbundene Inseln mit 4,5 Mio. €/Quartal je fehlender Verbindung; die Inseldämpfung von 0,85 auf die Güterverkehrserlöse einer Komponente ohne Hafen/Kern verhindert, dass isolierte Inseln als volle Synergie gezählt werden. Die 3-Anker-Logistik wirkt nur innerhalb der jeweiligen Komponente. Der Standardfall bleibt bit-identisch zum Basismodell: Wer keine Anker wählt, erhält exakt die Basisfaktoren 1,00/1,00/1,00 und 0 Zusatzunterstützung. Die Kampagne kann optional über „Kampagne abschließen & auswerten“ beendet werden; die Auswertung zeigt die vier Achsen nebeneinander und keinen geheimen Gesamtscore. Die Zero-Trust-GitHub-Verifikation prüft eingereichte Pläne, ohne fremden Code auszuführen; damit bleibt die Kampagne offen und sicher zugleich.

## E.3 Planungsspiel und 576 Strategiepfade (`js/game_engine.mjs`)

Das Planungsspiel führt fünf Entscheidungsrunden mit je drei bis vier Optionen durch; daraus ergeben sich 576 vollständige Pfade. Die Engine berechnet für jeden Pfad NKI, BCR, TCO-Differenz, minimalen DSCR, Förderlücke, Capex und weitere Kennzahlen deterministisch. Sechs Pfade liegen auf der Pareto-Front; kein Pfad erfüllt die 95-%-No-Regret-Schwelle. Die Hebeldominanz zeigt, dass Option C in den ersten beiden Runden den größten Anteil der Top-Dezil-Pfade stellt (79,31 % bzw. 74,14 %), aber in den späteren Runden verlieren die Unterschiede an Dominanz. Die kombinierte NKI-Verbesserung der beiden Kernhebel beträgt 4.568,79 Mio. €. Der beste H₂-freie Pfad `C,C,C,B,C` erreicht NKI −4.213,9 Mio. €, BCR 0,468, minimalen DSCR 0,243 und eine Förderlücke von 92,38 %. Der finanzierungsoptimierte Pfad `C,C,C,C,C` erreicht NKI −4.592,5 Mio. €, BCR 0,447, minimalen DSCR 0,434 und Förderlücke 84,17 %.

Die Engine unterscheidet schuldenfreie Finanzierung sauber: Wird Option R5=A gewählt (192 Pfade), ist der DSCR nicht definiert (`null`) und nicht null. Die Differenzbildung zu R5=B/C erfolgt nur über definierte Pfade; die mittleren DSCR-Deltas betragen −0,596 bzw. +0,596. Der Rollout-Bridge-Pfad `C,C,C,B,C` zeigt die kumulativen Kennzahlen nach jeder Runde: Start bei NKI −8.782,7 Mio. €, nach Runde 1 −7.565,5 Mio. €, nach Runde 2 −4.213,9 Mio. €, danach Stabilisierung auf diesem Niveau bei weiterer DSCR-Verbesserung. Diese Verläufe machen sichtbar, dass die größten Verbesserungen in den frühen Runden entstehen und spätere Runden vor allem Risiko und Finanzierung adressieren.

Die Engine ist mit Fault-Injection-Tests gehärtet: Manipulierte Gewichte, doppelte Optionen, fehlende Runden oder inkonsistente Kennzahlen führen zu Fehlern, nicht zu stillen Ergebnissen. Die deterministische Reproduktion ist über `data/game_runs.json`, `data/game_pareto.json` und den Check `node scripts/solve_game.mjs --objective pareto --check` abgesichert. Die sieben Sprachfassungen stellen sicher, dass die Ergebnisdeutung nicht nur im deutschen Original verfügbar ist; die Thesis selbst ist deutschsprachig mit englischem Abstract.

## E.4 Ökonomiemodul (`js/economics.js`) und Finanzierungswasserfall

Das Ökonomiemodul implementiert die in Kapitel 4 hergeleiteten Formeln für NKI, BCR, TCO, FNPV, DSCR, Förderlücke und Cashflow-Wasserfall. Der Wasserfall lautet vereinfacht: Betriebserlöse (Maut, PV, Fiber, Abwärme, H₂-/CO₂-Pacht, falls aktiviert) minus Betriebskosten (Traktion, Wartung, Strom, Personal, Versicherung) ergibt EBITDA; minus Steuern, Reserven und Rückbau ergibt CFADS; CFADS wird zuerst für Fremdkapitalzins und -tilgung verwendet; danach folgen Rücklagen und Ausschüttungen. Solange der DSCR unter dem Covenant (1,2) liegt, sind Ausschüttungen gesperrt; das Projekt gilt als nicht bankfähig. Die Förderlücke ist der Barwert des nicht gedeckten Kapitalbedarfs; sie wird nicht durch zukünftige hoffnungsvolle Erlöse „geschlossen“, sondern nur durch echte Förderung, Kapitalbeteiligung oder belastbare Zusatzerlöse.

Die Bankability-Sensitivität prüft Förderquoten, Zuschussvarianten, H₂-/CO₂-Pacht, Take-or-Pay-Aufschläge und Refinanzierungsszenarien. Im ehrlichen All-on-Fall bleibt der minimale DSCR tief negativ; weder 10 % noch höhere Förderquoten allein machen das Projekt bankfähig. Die Sensitivitätsrechnung ist daher kein Verkaufsargument, sondern ein Risikoinstrument: Sie zeigt, welche Bedingungen erfüllt sein müssten, damit das Projekt überhaupt in die Nähe der Bankfähigkeit kommt. Die Asset-Splitting-Idee setzt genau hier an: Stabile Teil-Assets (HGÜ, Dark Fiber, Fahrweg-PV) könnten in getrennte Finanzierungsträger ausgelagert werden, während die Gütertrasse selbst weiterhin auf öffentliche Grundfinanzierung oder eine andere Trägerstruktur angewiesen bleibt.

## E.5 Stromkern (`js/power_core.mjs`) und 23-Zonen-Overlay

Der Stromkern implementiert die DC-Lastflussrechnung mit PTDF-Matrix, N-1-LODF, EENS/VoLL und Kopplungsrente. Die Suszeptanzmatrix wird aus den Leitungsreaktanzen und Kapazitäten gebildet; für jede Zusammenhangskomponente wird ein Slack-Knoten gesetzt; die PTDF-Matrix liefert die Leitungsflüsse aus den Netto-Injektionen. Das 23-Zonen-PyPSA-Overlay ist die Offline-Kalibrierung dazu: Es prüft vier LOPF-Szenarien mit realen 2019er-Zeitreihen und dokumentierten Gap-Fills. Der Vergleich zwischen Markt- und Netz-LOPF quantifiziert den Redispatch-Bedarf; der Vergleich zwischen Baseline und Joint quantifiziert die Entlastung durch TSB-Stufe-5-Kanten. Die Modellklasse ist ausdrücklich `pypsa_23zone_overlay`, nicht der vollständige PyPSA-Eur-Stack.

Die Kopplungsrente wird im PTDF-Kern als Differenz der Systemkosten ohne und mit TSB-Kopplung berechnet; im 23-Zonen-Overlay entspricht dies der Systemkostendifferenz zwischen Baseline-Netz und Joint-Netz. Die Doppelzählungsprüfung stellt sicher, dass dieselbe Entlastung nicht gleichzeitig als Kostensynergie im TCO und als NKI-Nutzen verbucht wird. Der Power-UMD-Adapter (`js/power_simulation.js`) wird deterministisch aus dem Kern (`js/power_core.mjs`) gebaut und per Hash-Test gegen Drift gesichert (UMD-SHA `fd33d4e08b84`). Die interaktive Karte (`map.html`) und das Paper nutzen denselben Kern; die Störungsmodi erlauben das Abschalten von Kanten und Konvertern sowie die Visualisierung von Überlastungen.

## E.6 Governance-Modell (`js/cooperative_model.mjs`)

Das Governance-Modell bildet die SCE, die Sacheinlagen, das zweigeteilte Säulen-Punktesystem, die Tranchen, die Anti-Übernahme-Regeln, die Open-Access-Regeln, den Finanzierungswasserfall und die Rechtsrahmen-Prüfpunkte ab. Die zwei Säulen unterscheiden Güter- und Energie-Töpfe; die 65/35-Verteilung schützt innerhalb der Genossenschaft vor Cherry-Picking, nicht aber die öffentliche Hand vor einseitiger Verlustübernahme. Die Anti-Übernahme-Regeln begrenzen T2 auf 10 % des direkten Energie-Topfs je Segment und sichern die Stimmrechtsdeckelung. Die Governance-Note weist auf Risiken hin: vorgezogene T0-Vorteile für Träger hoheitlicher Entscheidungen vor Planfeststellung, asymmetrische Akteursgewichte (z. B. Energie-/Flächenfaktor 2,5 vs. Verladerfaktor 0,5), Regressivitätsrisiko bei 100 % öffentlicher Förderung des PV-CAPEX sowie die Notwendigkeit einer Clawback-/Public-Return-Regel. Diese Offenlegung ist Teil des wissenschaftlichen Anspruchs: Das Modell verschweigt seine Verteilungsannahmen nicht.

Die Governance-Regeln sind ausführbar und getestet; sie ersetzen aber keine Satzung und keine Rechtsberatung. Die Eckpunkte in `GOVERNANCE_SCE_ECKPOINTS.md` nennen die nächsten Schritte: Mustersatzung mit Ausschluss der Nachschusspflicht und Anti-Finanzhai-Klauseln durch GVB/Rechtsberater prüfen, 3- bis 5-Jahres-Anlaufplan erstellen, Rechtsaufsichtsbehörden frühzeitig einbinden, Muster-Gestattungsvertrag mit Rückbaubürgschaft und Bank-Cashflow-Wasserfall ausarbeiten.

## E.7 LCA-Modul (`scripts/build_sustainability_lca.mjs`)

Das LCA-Modul ist deterministisch aus Eingabefaktoren und Szenarioannahmen gebaut. Es vergleicht TSB Standardbeton/Stahl, TSB CEM III/B + RC-Gesteinskörnung + Elektrostahl, Autobahnausbau 6→8 Spuren und Schienen-NBS in den Modulen A1–A3, B2–B4, C1–C4. Die Ergebnisse (Lebenszyklusemissionen, CO₂-Amortisationszeit, Materialmengen, Versiegelung) werden in `data/sustainability_lca.json` geschrieben und per Check gegen Drift geprüft. Die vier Szenarien zeigen, dass die Wahl des Betons und des Stahls den Emissionsrucksack des TSB um mehr als die Hälfte reduzieren kann; die elevierte Bauweise reduziert die Vollversiegelung drastisch, verursacht aber Material- und Stützenaufwendungen. Die LCA ist eine Screening-Rechnung mit generischen Faktoren, keine zertifizierte Projekt-EPD; die Aussage „TSB ist nachhaltiger“ ist daher nur im Rahmen der Bandbreiten und der gewählten Annahmen zulässig.

## E.8 Reproduzierbarkeit der Quellen- und Testbasis

Die Testsuiten umfassen im v2.1-Stand 90 Node-Tests im `npm test`-Lauf und nach der v2.2-Erweiterung 105 Node-Tests (einschließlich der 15 Multi-Utility-/3-Anker-Tests) sowie die Python-Tests für SUMO und die 23-Zonen-Kalibrierung; `data/canonical_metrics.json` weist im v2.1-Stand 108 workflow-gezählte Tests aus (123 nach v2.2-Integration), 16 Charts und sieben Sprachen. Die Gates prüfen deterministische Reproduktion von Kostenmodell, Game-World, Solver, UMD-Adapter, Surrogat-Validator, Canonical Metrics, Chart-Export, LCA, Provenance, i18n und semantischer Konsistenz. Die Thesis-Prüfung ergänzt diese Gates um Altwerte-Sperre, Quellen-Dreieck, SVG-Vollständigkeit, SSOT-Abgleich, Evidenzprotokoll-Prüfung (`evidence:`-Marker gegen `thesis/evidence.json`), PyPSA-Status-Guard und Strukturprüfung. Jede Abweichung bricht mit Exit-Code 1 und Datei-/Zeilenreferenz ab; es gibt keine stillen Warnungen für harte Fehler. Die Quellen-ID- und BibTeX-Schlüssel-Zuordnung wird dabei über `bibtex_key`, `cite_key` und `id` aufgelöst, sodass bestehende Quellen und neue Vergleichsstudien konsistent zusammenwirken.

## E.9 Schnittstellenvertrag Multi-Utility für die freie Kampagne (`feat/v2.2-free-campaign`)

Für die freie Kampagne ist ein optionaler, rein datengetriebener `multiUtility`-Block vorgesehen (`evaluateFreeBuildPlan`, DOM-frei und deterministisch). Fehlt der Block, bleiben alle bestehenden Referenzzahlen und Tests bit-identisch; alle nicht-empirischen Parameter sind zentral als `[Modellannahme]`-Defaults hinterlegt, und `null` zieht den versionierten Default statt UI-Konstanten. Der Vertrag unterscheidet drei Optionen: Dark Fiber (`enabled`, `activeLengthKm`, `incrementalCapexPerKmMio`, `netLeasePerKmYearMio`, `contractedIruShare`, `baseHaircut`, `optHaircut`), Konverter-Abwärme (`enabled`, `stations` mit `hubId`, `converterGw`, `localNetworkDistanceKm`, `offtakeContracted`, `annualNetLeaseMio`, `optHaircut`) sowie H₂-/CO₂-Wegerecht (`enabled`, `reservedLengthKm`, `commodity`, `externalFidConfirmed`, `annualRowLeasePerKmMio`, `coordinationCostOnceMio`, `decoupledPermitting`, `kksAssessmentStatus`, `optHaircut`). Die Ausgabestruktur trennt die vier Achsen, einen Audit-Block (`multiUtilityInvariants`) und alltagssprachliche `cockpitSummary`-Bausteine; ein kombinierter Gesamtscore ist ausgeschlossen.

Die Bankability-Regel ist streng: `debtSizingBasis` ist `base_only`; `CFADS_base` enthält ausschließlich den IRU-gesicherten Dark-Fiber-Anteil mit Abschlag, niemals Konverter-Abwärme oder H₂-/CO₂-Wegerecht (`baseDscrExcludesWasteHeatAndRow = true`). Erst `CFADS_opt` enthält die Upside-Beiträge nach Abschlägen und periodisierten Koordinationskosten; `dscrOpt` überschreibt `dscrBase` zu keinem Zeitpunkt. Die Ausgabe dokumentiert `powerProvenanceRef` (Status von `power_grid_pypsa`) getrennt von den Multi-Utility-Erlösen, `spvIsolationStatus` prüft fail-closed, dass keine fremden Betreiber- oder Störfallkosten im TSB-SPV landen, und die Memos in `systemImpact`/`regionalPull` stellen `includedInCoreFreightAndPower = false`, `h2Co2BalanceIncluded = false` und `additionalHubPullIncluded = false` sicher. Längen werden deterministisch auf die gebaute Betriebsstrecke bzw. Korridorlänge gekappt; Abwärme liefert 0 bei `offtakeContracted = false` oder Distanz über 30 km; H₂-/CO₂ liefert auch in `CFADS_opt` 0 ohne `externalFidConfirmed = true`. Ist `decoupledPermitting = false`, kippt `decoupledFromCoreBuild` auf `false` und `permittingRiskLevel` auf `elevated`; bei externem FID und offenem KKS-Nachweis erscheint das Flag `h2_row_kks_pending_before_fid`.

Die Zero-Trust-GitHub-Verifikation überträgt im Issue-JSON ausschließlich Spieler-Entscheidungen als erlaubte Action-Typen (`toggle_dark_fiber`, `set_waste_heat_station`, `reserve_h2_row`), niemals eigene Pachtsätze, Haircuts oder freie DOM-Texte (maximal 32 KB, maximal 120 Actions). Der Verifier setzt die Defaults serverseitig aus dem Repo ein und prüft im `claimed_summary` nur den reproduzierten Upside-Wert sowie `base_dscr_unchanged: true`. Das Cockpit bleibt in Alltagssprache und darf dort keine Fachkürzel wie CAPEX, DSCR, FNPV, NKI, IRU, Haircut, KKS, ATEX, Seveso, FID oder SPV verwenden.

# Anhang F: Risikoregister, Entscheidungshilfen und FAQ

## F.1 Risikoregister

| Risiko | Beschreibung | Frühindikator / Prüfung | Gegenmaßnahme / Restrisiko |
|---|---|---|---|
| Technologievalidierung TSB-Cargo | 150-km-Fernkorridor, 40-t-Container, Steigung/Radius/Energie/Wartung nicht durchgehend belegt | Feldversuche, Testträger, unabhängige Gutachten | Pilotphase, Designanpassung; Restrisiko bleibt `open_research_question` |
| Trassierung DEM-Widerlegung | Konturvarianten P1-B/P2-B/P3-B überschreiten 10 % Steigung | DEM-Profil, Ingenieurplanung | Neu-Trassierung, Brücken/Tunnel; Mehrkosten möglich |
| Kostenüberschreitung | Optimism Bias, Baukostensteigerung, Genehmigungsdauer | Risikopuffer 25 %, Referenzklassen, Stufenfreigaben | Puffer und Gate-Kriterien; Förderbedarf steigt |
| Nachfrage-/Verlagerungsrisiko | Geringere Verlagerung, Modal-Split, Rebound | Spiel-/MC-Szenarien, Marktbeobachtung | Kapazitätsdeckel, flexible Ausbaustufen; Spill bleibt |
| Kapazitätsdeckel | 5.760 LKW-Äq./Tag je Doppelspur begrenzt Erlöse | Betriebsdaten, Auslastungsmonitoring | Mehrspur-Ausbau als eigene Investitionsentscheidung; nicht eingerechnet |
| Stromnetz-/Konverterrisiko | Konverterüberlastung, N-1-Ausfälle, Ringflüsse | 23-Zonen-N-1-Screening, operative Planung | Konverterkapazitäten, Redispatch, Netzausbau; Overlay ersetzt keine operative Planung |
| Regulatorisches Risiko | Planfeststellung, UVP, Beihilfe, Vergabe, VermAnlG, Seveso/ATEX | Counsel-Prüfung, Behördenabstimmung | Frühzeitige Prüfaufträge; Restrisiko politisch |
| Governance-/Übernahmerisiko | Einzelakteur dominiert SCE, Verteilung ungerecht | Anti-Übernahme-Guards, Stimmrechtsdeckel, Transparenz | Satzung, Aufsicht, Ombudsstelle; Counsel-Vorbehalt |
| NIMBY-/Akzeptanzrisiko | Widerstand gegen Trasse, Baustelle, Konverter | Beteiligung, frühzeitige Kommunikation, Kompensationsangebote | SCE-Beteiligung, lokale Wertschöpfung, partizipative Kampagne; Restrisiko |
| Rechtliche/steuerliche Unsicherheit | SCE-Statut, Kommunalbeteiligung, Steuer, Beihilfe | Gutachten, Prüfungsverband | Beratung, Musterdokumente; keine Rechtsberatung durch die Studie |
| Daten-/Modellrisiko | Annahmen, Gap-Fills, Reaktanzen, Wetterjahr | Manifest, Fail-closed, Tests, Sensitivitäten | Bandbreiten, offene Daten, Versionierung; Grenzen dokumentiert |
| Förder-/Finanzierungsrisiko | Förderlücke bleibt hoch, DSCR negativ | Reverse-CBA, Bankability-Sensitivität, SCE-Pool | Getrennte Assets, Förderung, Realoptionen; kein Selbstläufer |
| Realoptions-Spekulation | Unbelegte Zusatzgeschichten schönen NKI | Qualitätsgate, Evidenzgrad, SSOT-Trennung | Nicht im Güter-NKI; gesonderte Matrix; keine normative Ausgrenzung |

## F.2 Checkliste für Entscheidungsträger

1. **Ist die Kapazitätsgrenze anerkannt?** 5.760 LKW-Äquivalente pro Tag je Doppelspur; die 55-%- und 75-%-SUMO-Szenarien liegen darüber und sind Sensitivitäten, keine Zusagen.
2. **Ist der Güter-NKI ehrlich?** P1 −8.782,7 Mio. €, BCR 0,297; Baulos 0 −6.882,7 Mio. €, BCR 0,227; bester H₂-freier Pfad −4.213,9 Mio. €, BCR 0,468, Förderlücke 92,38 %.
3. **Sind externe Nutzen getrennt?** CO₂, Brückenentlastung, Netzrelief, Versorgungssicherheit werden nicht doppelt gezählt; die Reverse-CBA-Lücke wird offengelegt.
4. **Ist die Stromrechnung korrekt etikettiert?** `pypsa_23zone_overlay`, Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`; der Vollstack bleibt `pending_offline_run`.
5. **Ist die Governance rechtsfest?** SCE unter Counsel-Vorbehalt, Nachschusspflicht ausgeschlossen, Haftungstrennung, Anti-Übernahme-Guards, Clawback/Public Return.
6. **Sind Realoptionen vom Güter-NKI getrennt?** Autonomer ÖPNV im freien Mesh, H₂-/CO₂-Wegerechtspacht, Konverter-Abwärme, Dark Fiber und Verdichtung werden qualitativ geführt, nicht im Güter-NKI monetarisiert.
7. **Sind offene Forschungsfragen markiert?** TSB-Cargo-150-km-Parameter, H2 (`open_research_question`, `unvalidated`), DEM-Neu-Trassierung, zertifizierte EPD, Vollstack PyPSA-Eur.
8. **Sind keine Optionen normativ ausgeschlossen?** Die Studie hält alle Optionen offen und verlangt lediglich denselben Evidenz- und Bilanzstandard.

## F.3 Häufige Fragen (FAQ)

**Frage 1: Warum ist der Güter-NKI so negativ, wenn es doch eine Klimakrise gibt?** Der NKI enthält bereits CO₂-Kosten von 300 €/t und externe Effekte; dennoch reichen die Erlöse nicht aus, weil die CAPEX- und OPEX-Basis hoch und die Kapazität begrenzt ist. Eine höhere CO₂-Bepreisung oder ein höherer Straßenpreis kann den NKI verbessern, aber die Break-even-Analyse zeigt, dass dafür sehr hohe Werte nötig wären. Die Studie verschweigt das nicht.

**Frage 2: Heißt negatives NKI, dass das Projekt sinnlos ist?** Nein. Es heißt, dass der isolierte Güterkorridor nicht selbsttragend ist. Die vier Säulen zeigen, wie eine modulare Plattform aussehen könnte, die mehr Nutzen stiftet und Risiken teilt. Ob die Gesellschaft diese Plattform will, ist eine demokratische Entscheidung, keine Modellableitung.

**Frage 3: Warum wird H2 nicht einfach mitgerechnet?** Weil die H₂-Wegerechtspacht zwar plausibel, aber regulatorisch und technisch nicht gesichert ist (`open_research_question`, `unvalidated`). Sie als sichere Einnahme in den Güter-NKI zu buchen, wäre eine Scheingenauigkeit. Stattdessen wird sie als Realoption mit Auslöser, Evidenzgrad und Prüfauftrag geführt.

**Frage 4: Warum wird der autonome ÖPNV erwähnt, aber nicht monetarisiert?** Weil ein späterer autonomer ÖPNV-Betrieb in einem freien Mesh eine echte Option sein kann, aber keine belastbare Zahlungsstromprognose besitzt. Die Architektur hält die Option offen; der Güter-NKI bleibt sauber. Eine spätere Bewertung ist möglich, wenn Betriebsgenehmigung, Nachfrage und Finanzierung belastbar belegt sind.

**Frage 5: Ist die 23-Zonen-PyPSA-Rechnung ein vollständiger PyPSA-Eur-Lauf?** Nein. Sie ist ein Overlay der Klasse `pypsa_23zone_overlay` mit Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`; der vollständige PyPSA-Eur-Stack bleibt `pending_offline_run`. Die Ergebnisse sind entsprechend zu zitieren und nicht als PyPSA-Eur-Vollstack-Ergebnisse zu bezeichnen.

**Frage 6: Warum gibt es historische Altwerte in älteren Dokumenten?** Solche Werte stammen aus überholten Modellständen und sind durch die Altwerte-Sperre im Thesis-Checker blockiert. Aktuelle Werte stehen in `data/canonical_metrics.json` und werden über SSOT-Marker geprüft.

**Frage 7: Was passiert bei einem Daten- oder Manifestfehler?** Die Pipeline bricht fail-closed ab. Fehlende oder falsch gehashte Eingaben, Lücken über 3 h ohne dokumentierten Gap-Fill, unvollständige N-1-Werte, inkonsistente NetCDF-Skalare oder ein Peak-RSS über 7,5 GB führen zu einem Fehler statt zu geschätzten Zahlen.

**Frage 8: Wie können Kommunen und Bürger mitgestalten?** Über die SCE-Beteiligung (Tranchen T0/T1/T2), Stützpfeiler-Pachten, kommunale Gewerbesteuer, Bürger-Energie-Tranchen, die Ombudsstelle und das offene Aufbauspiel. Die konkrete Satzung und die rechtlichen Rahmenbedingungen sind vor Gründung durch Prüfungsverband und Rechtsberater zu klären.

**Frage 9: Was ist der nächste konkrete Schritt?** Die Prüf- und Beteiligungsphase 2027–2029: Rechtsprüfung, SCE-Gründungsvorbereitung, ingenieurmäßige Neu-Trassierung der DEM-widerlegten Varianten, EPD-Daten, partizipative Kampagne und Klärung der H₂-/CO₂-Wegerechts-SPV – ohne Baubeginn ohne bestandskräftige Planfeststellung und gesicherte Finanzierung.

**Frage 10: Warum vier Säulen und nicht eine einfache Lösung?** Weil das Projekt an vier verschiedenen Stellen scheitern kann: an der Logistik (Kapazität, Kosten, Bauzeit), an der Energie (Netznutzen, Konverter, Finanzierung), an der Governance (Akzeptanz, Verteilung, Recht) und an der Pfadflexibilität (Zukunftsfähigkeit, Realoptionen). Eine einfache Lösung, die nur eine Säule optimiert, verschiebt das Problem nur in eine andere Säule.

**Frage 11: Ist die Studie politisch neutral?** Die Studie liefert keine Wahlempfehlung und schließt keine Option normativ aus. Sie legt Annahmen, Quellen, Rechenwege und Grenzen offen, damit unterschiedliche politische Präferenzen auf derselben Faktenbasis diskutiert werden können. Die vier Säulen sind eine analytische Struktur, kein Parteiprogramm.

**Frage 12: Wie kann ich die Ergebnisse selbst prüfen?** Über das Repository: `npm test`, `npm run check`, `python3 scripts/check_thesis_consistency.py --strict-all-charts`, die Kalibrierungs-Skripte in `calibration/` und die offenen Daten in `data/`. Alle Skripte sind deterministisch und benötigen keine proprietären Werkzeuge; die 23-Zonen-PyPSA-Umgebung ist in `calibration/pypsa/requirements-23zone.txt` gepinnt. Der GitHub-Actions-Workflow `compute-batch.yml` erlaubt eigene Nachrechnungen mit 16 GB RAM pro Matrix-Job.

**Frage 13: Warum werden Realoptionen nicht einfach mit einem Risikoabschlag eingerechnet?** Ein pauschaler Abschlag würde die Unsicherheit nur verstecken und die Entscheidung demokratisch intransparent machen. Die qualitative Matrix zeigt stattdessen Auslöser, Evidenzgrad und Prüfbedarf; sie hält die Option offen, ohne sie in die Güterbilanz zu schmuggeln. Wenn belastbare Daten vorliegen, kann die Option später quantitativ bewertet werden.

**Frage 14: Was bedeutet die 10-%-Core-Cap und der Stimmrechtsdeckel praktisch?** Sie verhindern, dass ein großer Investor oder eine einzelne Kommune die Genossenschaft dominiert. Die SCE bleibt eine offene Mitgliederorganisation; Entscheidungen über Satzung, Maut und Open Access sind gegen Übernahme geschützt. Die Ausgestaltung ist im Detail counsel-vorbehalten und muss mit dem Genossenschaftsrecht und der SCE-Verordnung abgeglichen werden.

**Frage 15: Warum wird die A45-Rahmedetalbrücke erwähnt, obwohl sie nicht im TSB-Korridor liegt?** Sie ist ein realer empirischer Beleg dafür, wie teuer Brückensperrungen und Ausweichverkehre für die Wirtschaft werden können. Sie liefert den Kontext für die SUMO- und Baulos-0-Brückenentlastung, wird aber nicht als TSB-Erlös in den Güter-NKI eingerechnet.

**Frage 16: Was ist der Unterschied zwischen 5.760 LKW-Äquivalenten und den 13.259 LKW/Tag im SUMO-75-%-Szenario?** Die 5.760 LKW-Äquivalente pro Tag sind die kapazitätsgedeckelte Grenze einer TSB-Doppelspur. Die 13.259 LKW/Tag sind die Straßenverkehrsmenge, die in der SUMO-Sensitivität rechnerisch verlagert wird, um die Straßenentlastung zu messen; sie ist keine Aussage darüber, dass eine Doppelspur diese Menge aufnehmen kann. Deshalb werden 55 % und 75 % ausdrücklich als Sensitivitäten oberhalb des Deckels gekennzeichnet.

**Frage 17: Inwiefern ist die Studie reproduzierbar?** Alle Daten, Skripte, Hashes und Tests liegen offen. Die 23-Zonen-PyPSA-Kalibrierung ist in isolierte Szenario-Prozesse zerlegt, die Peak-RSS-Werte sind protokolliert, die Exporte sind fail-closed, und der Thesis-Checker prüft Quellen, Charts, SSOT-Werte und Altwerte. Der PyPSA-Eur-Vollstack ist als `pending_offline_run` markiert und wird nicht vorgetäuscht.

**Frage 18: Welche Aussage der Studie ist am sichersten?** Dass der isolierte Güterkorridor selbsttragend nicht funktioniert und dass die vier Säulen eine ehrliche Architektur für eine Plattform liefern. Welche konkrete Ausbaustufe und welcher Pfad gewählt werden, bleibt eine demokratische und ingenieurmäßige Entscheidung unter Unsicherheit.

**Frage 19: Welche Aussage ist am unsichersten?** Die langfristige Nachfrage-, Preis- und Technologieentwicklung sowie die Realoptionswerte (ÖPNV, H2/CO2, Abwärme). Deshalb werden sie als Szenarien, Bandbreiten oder qualitative Optionen geführt – und nicht als sichere Einnahmen.

**Frage 20: Was passiert, wenn die Förderung ausbleibt?** Dann bleibt der isolierte Güterkorridor nicht finanzierbar. Die SCE kann einzelne stabile Teil-Assets tragen, aber nicht die Gesamttrasse mit negativem DSCR. Diese Konsequenz wird in der Studie nicht beschönigt; sie ist der Grund, warum die vier Säulen und die politische Entscheidung über Förderung und Priorisierung so wichtig sind.

# Anhang G: Szenario-Steckbriefe, Technik-/Rechtsglossar und Prüfungsfragen

## G.1 Szenario-Steckbriefe

**Steckbrief 1 – P1-Referenz Dresden–Prag (Basis).** Der Korridor P1 (Dresden–Prag, Variante A, 150 km, zwei Knoten, 60 Jahre) ist die Referenz für alle Regelnetz-Kennzahlen. CAPEX 3.675 Mio. €, OPEX 241,52 Mio. €/a, Erlöse 78,6 Mio. €/a, operativer Fehlbetrag −162,89 Mio. €/a, NKI −8.782,7 Mio. €, BCR 0,297, NKI ohne externe Kosten −10.107,4 Mio. €. Die TCO-Differenz zur Schiene ist diskontiert leicht positiv (+1.041,4 Mio. €), was die Betriebskostenstärke des TSB zeigt, aber die Kapitaldienstfähigkeit nicht heilt. Der minimale DSCR ist −1,772; die Förderlücke beträgt 100 %. Das Szenario ist ehrlich negativ und dient als Ausgangspunkt für Strategie- und Reverse-CBA-Analysen.

**Steckbrief 2 – P1 mit Risikopuffer.** Aufschlag von 25 % auf den CAPEX (4.593,75 Mio. €) als Reaktion auf die Megaprojekt-Optimismus-Erfahrung. Der NKI sinkt auf −10.439,3 Mio. €, der BCR auf 0,262, der NKI ohne externe Kosten auf −11.764,1 Mio. €. Der risikogepufferte Fall zeigt, dass die negative Bewertung nicht durch optimistische Einzelannahmen entsteht, sondern auch unter konservativen Annahmen robust bleibt.

**Steckbrief 3 – P1 All-on ehrlich.** Kombination aus Multi-Utility-Optionen (PV, HGÜ-Kofinanzierung, Dark Fiber) und ehrlichen Abzügen (10 % Rebound, 3,36 % Trichter/Backpressure, 4 Baujahre S-Kurve, optionaler 3-Jahres-Ramp-up) mit Stromkosten in der OPEX. Der Monte-Carlo-Median liegt bei −11.160,7 Mio. €. Der Fall zeigt, dass Zusatzerlöse allein den Güter-NKI nicht retten; entscheidend sind Kostendisziplin, Kapazitätsdeckel und eine getrennte Finanzierungsarchitektur.

**Steckbrief 4 – Baulos 0 Nukleus Bayern.** 112,5 km (38 km Achse 0a Sengenthal–Feucht, 6,5 km Feucht-Loop, 68 km Achse 0b Feucht–Nürnberg/GVZ–Regensburg), 3 Knoten, 8.500 LKW/Tag, 60 % Verlagerung, 350 Betriebstage, Pilotlogistik mit −1,25 Mio. €/km (Bandbreite −2,0 bis −0,5). Im ehrlichen Szenario: NKI −6.882,7 Mio. €, BCR 0,227, minimaler DSCR −1,469, Förderlücke 100 %, FNPV −5.021,5 Mio. €. Der Pilot-Nukleus ist ein Lern- und Referenzprojekt, kein Selbstfinanzierer; seine Parameter dürfen nicht auf P1/P2/P3 übertragen werden.

**Steckbrief 5 – Strategiepfad `C,C,C,B,C` (bester H₂-freier Pfad).** Fünf Runden: C, C, C, B, C. NKI −4.213,9 Mio. €, BCR 0,468, minimaler DSCR 0,243, Förderlücke 92,38 %, NKI ohne externe Kosten −5.538,6 Mio. €, diskontierte TCO-Differenz 5.722,2 Mio. €. Der Pfad ist der NKI-optimale und beste H₂-freie Pareto-Pfad; er bleibt auf Förderung angewiesen und trägt Risikoflags `political_price_cap_dependency` und `high_public_funding_gap`.

**Steckbrief 6 – Strategiepfad `C,C,C,C,C` (Finanzoptimum).** NKI −4.592,5 Mio. €, BCR 0,447, minimaler DSCR 0,434, Förderlücke 84,17 %, NKI ohne externe Kosten −5.917,3 Mio. €. Er hat die geringste Förderlücke und den höchsten minimalen DSCR unter den Top-Pfaden, aber einen etwas niedrigeren NKI als `C,C,C,B,C`. Die Wahl zwischen beiden Pfaden ist eine politische Abwägung zwischen NKI und Finanzierbarkeit; die Studie schreibt keine Option normativ fest.

**Steckbrief 7 – SUMO-Stufe-B-Kalibrierung.** Vier 24-h-Läufe, SUMO 1.25.0, Seed 20261227, OSM-Extrakt `42fe8dc9…`. BASt 9753: 43.205 statt 43.676 Kfz/24 h (−1,1 %), Warteschlange 0, 171 Teleportationen (0,22 %). Shift-Kurven: 25 % → 4.421 LKW/Tag, +0,26 km/h, 12.885,0 h/a; 55 % → 9.724 LKW/Tag, +0,41 km/h, 23.017,5 h/a; 75 % → 13.259 LKW/Tag, +0,46 km/h, 28.262,5 h/a. Die oberen Stufen überschreiten 5.760 LKW-Äq./Tag und sind Sensitivitäten, keine TSB-Kapazitätszusagen.

**Steckbrief 8 – 23-Zonen-PyPSA-Joint-Stufe-5.** Modellklasse `pypsa_23zone_overlay`, Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`. 23 Zonen, 31 AC-Linien, 16 Baseline-Links (8 Paare), 44 Joint-Links (22 Paare), 204 Generatoren, 27 Speicher, 2.844,072 MW TSB-Sektorlast. Solver HiGHS 1.8.1 Dual-Simplex, `threads=1`, Seed 20261227, 8760 Snapshots. Die kalibrierten Kennzahlen stehen im synchronisierten SSOT-Block in Kapitel 7; der vollständige PyPSA-Eur-Stack bleibt `pending_offline_run`. Das Szenario zeigt eine deutliche Redispatch- und Curtailment-Entlastung, ist aber kein operativer Netzsicherheitsnachweis.

**Steckbrief 9 – EU-DEM-Trassierungsprüfung.** P1-B: DEM-Länge 162,955 km statt 132,0 km (+23,5 %), maximale Steigung 27,247 %, mittlere 2,906 %, minimaler Kurvenradius ca. 4.843,7 m. P2-B: 268,446 statt 254,0 km (+5,7 %), max. 12,691 %. P3-B: 165,577 statt 184,0 km (−10,0 %), max. 15,037 %. Alle Varianten überschreiten die 10-%-Annahme und werden als widerlegt/neu zu trassieren markiert.

**Steckbrief 10 – 60-Jahres-LCA.** TSB Standardbeton/Stahl: 2.984,5 t CO₂e/km Lebenszyklus, CO₂-Amortisation 2,06 Jahre. TSB CEM III/B + RC + Elektrostahl: 1.301,0 t CO₂e/km, 0,9 Jahre. Autobahnausbau 6→8 Spuren: 3.195,0 t CO₂e/km. Schienen-NBS: 7.110,0 t CO₂e/km, 4,9 Jahre. Vollversiegelung: TSB elevated 320 m²/km (Gesamtkorridor 4.270 m²/km), Autobahnausbau 32.000 m²/km (37.000 m²/km), Schienen-NBS 1.500 m²/km (19.500 m²/km). Screening-Annahmen, keine EPD.

## G.2 Technik- und Rechtsglossar

**Anker (3-Anker-Logistik):** Hafen-, Schienen- oder Werkstandort, der eine Baukomponente mit Schwergut, Schüttgut oder Fertigteilen versorgt. Die Faktoren wirken nur innerhalb derselben Zusammenhangskomponente; getrennte Inseln erhalten keine Quersubvention, sondern Brückenkosten und ggf. Inseldämpfung.

**Asset-Splitting:** Getrennte bilanzielle und haftungsrechtliche Führung von Assets mit unterschiedlichem Risiko, Lebensdauer und Cashflow (z. B. Gütertrasse, 525-kV-HGÜ, Dark Fiber, Terminal-Abwärme, H₂-/CO₂-Wegerecht). Verhindert Risikokontamination und Doppelzählung.

**ATEX / StörfallV / Seveso III:** Europäische und nationale Regelwerke zum Explosionsschutz und zur Beherrschung schwerer Unfälle in Betrieben mit gefährlichen Stoffen. Hochdruck-H₂- oder CO₂-Leitungen würden auf dem Fahrweg ein neues Risiko-Cluster mit Schwerlastverkehr und 525-kV-Hochspannung erzeugen; im Untergrund bleiben sie Aufgabe spezialisierter Betreiber.

**Bankability:** Fähigkeit eines Projekts, Fremdkapital zu tragen, ohne den Schuldendienst zu verfehlen. Gemessen am minimalen DSCR; im Modell gilt der Covenant 1,20. Liegt der DSCR unter 1,0, sind Ausschüttungen gesperrt (`distribution_locked`).

**BCR (Benefit-Cost Ratio):** Verhältnis der abgezinsten gesellschaftlichen Nutzen zu den abgezinsten gesellschaftlichen Kosten. BCR < 1 bedeutet Unterdeckung.

**CAPEX / OPEX:** Investitionsausgaben (einmalig, einschließlich Risikopuffer) bzw. laufende Betriebs- und Erhaltungskosten. Im TSB-Modell OPEX = 2,2 % des CAPEX p. a. für TSB, 4,5 % für Straße/Schiene-Referenz.

**CFADS:** Cash Flow Available for Debt Service – Zahlungsüberschuss nach Betrieb, Steuern, Reserven und Re-CAPEX, bevor Zins und Tilgung bedient werden.

**Curtailment:** Abregelung erneuerbarer Erzeugung wegen Netzengpässen oder mangelnder Aufnahme. Wird im 23-Zonen-Overlay aus verfügbarer minus eingespeister Energie berechnet.

**Dark Fiber:** Unbeleuchtete Glasfaserkabel bzw. Leerrohre im Fahrweg-Kabelkanal; passive, leichte Infrastruktur mit geringem Grenzkosten- und Genehmigungsaufwand. Nur mit gesicherten IRU-Verträgen und Abschlag bankability-fähig.

**DAPP / RDM:** Dynamic Adaptive Policy Pathways und Robust Decision Making; Methoden für Entscheidungen unter tiefer Unsicherheit, die robuste Pfade, Auslöser und Lernschritte statt einer Punktprognose verwenden.

**DC-Lastfluss / PTDF:** Lineare Näherung des Wirkleistungsflusses über Suszeptanzen und Injektionen; PTDF (Power Transfer Distribution Factors) beschreibt die Sensitivität der Leitungsflüsse gegenüber Knoten-Einspeisungen. Keine Blindleistung, Spannungsstabilität oder Verluste im vollen Umfang.

**DSCR (Debt Service Coverage Ratio):** Verhältnis von CFADS zu Schuldendienst (Zins + Tilgung) je Jahr. Minimum über die Laufzeit ist die zentrale Bankability-Kennzahl.

**ENPV / FNPV:** Volkswirtschaftlicher (economic) bzw. finanzieller (financial) Nettobarwert. Der ENPV/NKI darf qualitative Realoptionen nicht als sichere Erlöse enthalten.

**EU-DEM:** Europäisches Digitales Höhenmodell mit 25 m Auflösung; dient der Trassierungsprüfung (Länge, Steigung, Kurvenradius) und widerlegte die reine Konturtrassen-Annahme.

**FID:** Final Investment Decision – verbindliche Investitionsentscheidung eines externen Netzbetreibers. Die H₂-/CO₂-Wegerechtspacht wird erst nach externem FID zahlungswirksam.

**Haircut:** Sicherheitsabschlag $h_i \in [0,1]$ auf optionale Erlöse, um vertragliche und technische Unsicherheiten im Debt Sizing abzubilden. Wärmenetze und H₂-/CO₂-Wegerechte haben im Basismodell den Abschlag 1 (also 0 Beitrag).

**H₂-Kernnetz / CO₂-Infrastruktur:** Regulierte Fernleitungsnetze für Wasserstoff bzw. CO₂. Das TSB-Konsortium baut sie nicht selbst, sondern verpachtet ggf. das gebündelte Untergrund-Wegerecht an spezialisierte Netzbetreiber.

**IRU (Indefeasible Right of Use):** Langfristiges, unabdingbares Nutzungsrecht an Glasfaserkapazität; Voraussetzung dafür, Dark-Fiber-Erlöse mit einem Abschlag (z. B. 0,5–0,7) in die Basis-Bankability einzubeziehen.

**KKS (Kathodischer Korrosionsschutz):** Elektrochemischer Schutz von Stahlrohren gegen Korrosion; bei paralleler Führung zu 525-kV-HGÜ zusätzlich Streustrom-/Erdschlussprüfung nach DVGW-/AfK-Regelwerk erforderlich.

**LCA:** Lebenszyklusanalyse nach DIN EN 15978 (Module A1–A3 Bau, B2–B4 Erhaltung, C1–C4 Rückbau); Screening mit generischen ÖKOBAUDAT-/UBA-Faktoren, keine zertifizierte EPD.

**LHS / Gaussian Copula:** Latin-Hypercube-Sampling mit kopulierter Rangkorrelation; erzeugt deterministische, korrelierte Monte-Carlo-Stichproben (10.000 Läufe, Seed 20261225).

**N-1 (topologisch vs. kapazitiv):** Topologische N-1-Redundanz bedeutet, dass nach Ausfall einer Kante ein Alternativpfad existiert; kapazitive N-1-Sicherheit bedeutet, dass dieser Pfad die Last auch tragen kann. Die Makro-Rauten liefern nur Ersteres.

**NKI:** Volkswirtschaftlicher Nettokapitalwert (Netto-Kapitalwert); im Dokument synonym mit ENPV verwendet.

**Realoption:** Handlungsmöglichkeit, später unter bestimmten Bedingungen zu investieren, zu erweitern, zu wechseln oder aufzugeben. In dieser Studie qualitativ bilanziert und nicht im Güter-NKI monetarisiert; H₂ bleibt `open_research_question`/`unvalidated`.

**SCE:** Societas Cooperativa Europaea (Europäische Genossenschaft) nach der SCE-Verordnung; im Modell mit offenen Anteilen, Tranchen, Stimmrechtsdeckel, Anti-Übernahme-Guards und Zwei-Stufen-Pool.

**SUMO:** Eclipse SUMO (Simulation of Urban MObility), mikroskopische Verkehrssimulation; Stufe B kalibriert vier 24-h-Läufe gegen BASt 9753.

**TCO:** Total Cost of Ownership über 60 Jahre; diskontierte Betriebs- und Investitionskosten inkl. getrennt ausgewiesener Multi-Utility-Erlöse.

**Tranchen T0/T1/T2:** Genossenschaftliche Beteiligungsstufen mit Faktoren 1,50 / 1,25 / 1,00 und Mindesthaltedauern (10 bzw. 7 Jahre für T0/T1); bei Weiterverkauf Rückfall auf 1,00.

**TSB:** Transport System Bögl; elevierter, automatisierter Magnetbahn-Güterverkehrsträger mit Betonfertigteilen, 150 km/h Zielwert, 180 Container/h und Richtung, dokumentierte Cargo-Strecken bis ca. 50 km.

**VOLL:** Value of Lost Load; im 23-Zonen-Modell 3000 €/MWh als Lastabwurfkosten.

## G.3 Prüfungs- und Diskussionsfragen mit Antwortskizzen

**1. Warum ist der isolierte Güterkorridor nicht selbsttragend?** Weil CAPEX und OPEX hoch, die Kapazität auf 5.760 LKW-Äq./Tag begrenzt und die Erlöse aus Maut/Transport zu niedrig sind; selbst mit CO₂-Preis 300 €/t, Multi-Utility und Förderung bleibt der NKI klar negativ (P1 −8.782,7 Mio. €, Baulos 0 −6.882,7 Mio. €, bester H₂-freier Pfad −4.213,9 Mio. €). Die Ursache ist strukturell, nicht bloß eine Parameterverschiebung.

**2. Was leistet die 3-Anker-Logistik – und was nicht?** Sie senkt CAPEX, Bauzeit und Bau-CO₂ komponentenweise, wenn Hafen, Schiene und/oder Werk angebunden sind; sie erzeugt aber keine Synergie zwischen getrennten Inseln. Brückenkosten (4,5 Mio. €/Quartal je fehlender Verbindung) und Inseldämpfung (0,85) verhindern Scheinsynergien. Sie ändert nichts an der grundsätzlichen Nachfrage- und Erlösgrenze.

**3. Warum SUMO Stufe B und nicht nur eine statische Formel?** Weil die Mikrosimulation reale Straßenentlastung, Warteschlangen, Teleportationen und Geschwindigkeitsgewinne gegen BASt-Zählwerte kalibriert und dadurch prüfbar macht. Sie zeigt aber auch die Kapazitätsgrenze: 55 % und 75 % Shift liegen oberhalb von 5.760 LKW-Äq./Tag und sind Sensitivitäten, keine TSB-Kapazitätszusagen. Die Zeitersparnis allein ist ökonomisch klein.

**4. Welche Rolle spielt die EU-DEM-Prüfung?** Sie prüft die geometrische Machbarkeit der Konturtrassen an realen Höhendaten. Alle drei B-Varianten überschreiten die 10-%-Steigungsannahme (max. 12,691–27,247 %), P1-B ist 23,5 % länger als nominal. Das widerlegt eine eigene Annahme und erzwingt Neu-Trassierung; ein Beispiel für ergebnisoffene Wissenschaft.

**5. Was unterscheidet NKI von DSCR?** NKI ist eine volkswirtschaftliche Barwertgröße (Nutzen minus Kosten, inkl. externer Effekte), DSCR eine betriebswirtschaftliche Schuldendienstdeckung (CFADS / Schuldendienst). Ein Projekt kann positive externe Nutzen haben und dennoch nicht bankfähig sein; die Studie trennt beides strikt.

**6. Warum bleibt der DSCR trotz Multi-Utility negativ?** Weil nur Dark Fiber mit gesichertem IRU-Vertrag und Abschlag in die Basis-Bankability einfließt, während Konverter-Abwärme und H₂-/CO₂-Wegerecht im Basismodell mit Abschlag 1 (also 0 Beitrag) geführt werden. Selbst im Upside-Fall bleibt die Förderlücke hoch; Multi-Utility ist eine Ergänzung, keine Rettung.

**7. Wie wird Doppelzählung verhindert?** Über die Cost-Ledger-Identität, getrennte Bilanzkreise (volkswirtschaftlich, betrieblich, Finanzierungstransfer) und explizite Invarianten: Die Kopplungsrente (Redispatch/Netz) darf nicht zusätzlich im TCO oder Güter-NKI erscheinen; Multi-Utility-Memos setzen `includedInCoreFreightAndPower=false`, `h2Co2BalanceIncluded=false`, `additionalHubPullIncluded=false`.

**8. Was ist der Unterschied zwischen PyPSA-Overlay und PyPSA-Eur-Vollstack?** Das Overlay (`pypsa_23zone_overlay`, Scope `23_zone_8760h_dc_lopf_not_full_pypsa_eur`) ist ein eigenständiges 23-Zonen-DC-LOPF-Modell mit OPSD/ERA5/technology-data und 8760 h. Der PyPSA-Eur-Vollstack mit Snakemake, Wetterjahr-Cutout, vollständigem Netzmodell und allen Sektoren bleibt `pending_offline_run`. Die Begriffe dürfen nicht vermischt werden.

**9. Welche technischen Neuerungen sichern die 23-Zonen-Rechnung ab?** Gerichtete Linkpaare verhindern Rückfluss-Energieerzeugung; Konverterdurchsatzrestriktionen begrenzen Multi-Terminal-Konverter; Bound-Folding senkt Speicher; HiGHS Dual-Simplex (`threads=1`) ist deterministisch; der Wrapper `run_all_scenarios.sh` trennt Prozesse, loggt Peak-RSS (max. ~2,93 GiB) und bricht über 7,5 GB ab; Exporte sind fail-closed mit Manifest-/NetCDF-/Artefakt-Hashes.

**10. Welche Konsequenz hat die N-1-Prüfung?** Sie ist ein Screening auf den Top-24-Stresstunden über kritische Kuppelleitungen, zwei HGÜ-Kanten und drei Konverter. Sie zeigt die Modellreaktion unter Ausfall, ist aber keine operative Netzsicherheitsrechnung. Die topologische N-1-Redundanz der Makro-Rauten ist nicht mit kapazitiver N-1-Sicherheit gleichzusetzen.

**11. Wie funktioniert die SCE-Governance konkret?** Tranchen T0/T1/T2 mit Faktoren 1,50/1,25/1,00, Stimmrechtsdeckel, Core-Cap (T2 max. 10 % des Energie-Topfs je Segment), Zwei-Stufen-Pool 65/35 (Leitplanken 60–70/30–40), Transfer-Reset bei Verkauf, Haftungstrennung, Nachschussausschluss, Rückbaubürgschaft, Ombudsstelle, Clawback/Public-Return. Alles unter Rechts- und Counsel-Vorbehalt.

**12. Warum ist die SCE kein Vehikel für die Gesamttrasse?** Weil ihre Verteilungs- und Schutzregeln nur funktionieren, wenn cashflow-stabile Teil-Assets oder regulierte Töchter existieren. Solange der DSCR unter 1,0 liegt, sind Ausschüttungen gesperrt; die Allgemeinheit würde sonst Verluste tragen und private Überschüsse kassieren. Die SCE ist eine Governance- und Verteilungsarchitektur, keine kapitalmarkttechnische Rettung.

**13. Wie wird NIMBY behandelt?** Nicht als Störung, sondern als Signal für Verteilungs- und Verfahrensfragen. Antworten: frühe Beteiligung, SCE-Anteile, Stützpfeiler-Pachten, kommunale Gewerbesteuer, Konverter-Abwärme, Ombudsstelle, partizipatives Aufbauspiel, ehrliche Kompensation. Akzeptanz ist kein Freifahrtschein, sondern eine Gestaltungsaufgabe.

**14. Welche Rolle spielt das freie Aufbauspiel?** Es macht die vier Achsen (gesellschaftlich-ökologischer Nutzen, Finanzierung, Governance/Akzeptanz, Resilienz/Pfadflexibilität) erlebbar und liefert ein Human-in-the-Loop-Werkzeug für Strategieexploration über deterministische Raster-Solver hinaus. Es hat keinen kombinierten Win-Score, keine harten `prereq`-Sperren, beliebigen Start, unbegrenzte Projektzahl und den Horizont Q1 2027–Q4 2050; die Zero-Trust-GitHub-Verifikation führt keinen fremden Code aus.

**15. Wie sind die vier Achsen definiert?** Achse 1: gesellschaftlich-ökologischer Nutzen (CO₂, Fläche, Netzrelief, Versorgungssicherheit); Achse 2: finanzielle Tragfähigkeit (NKI, BCR, FNPV, DSCR, Förderlücke, Brückenkosten); Achse 3: gesellschaftliche Akzeptanz/Governance (Unterstützung, SCE-Beteiligung, NIMBY-Kompensation); Achse 4: Resilienz/Pfadflexibilität (Modularität, Redundanz, offene Schnittstellen, Realoptionen). Sie werden nie zu einem geheimen Gesamtscore verrechnet.

**16. Warum werden autonomer ÖPNV und H2 nicht im Güter-NKI monetarisiert?** Weil ihre Zahlungsströme nicht mit derselben Evidenz belegt sind wie die Güterdaten. Sie bleiben qualitative Realoptionen (Matrix mit Auslöser, Evidenzgrad, Prüfbedarf); H2 ist `open_research_question`/`unvalidated`. Eine spätere Monetarisierung ist möglich, wenn belastbare Verträge, Genehmigungen und Nachfrage vorliegen.

**17. Welche Multi-Utility-Medien gehören zum integrierten Kern?** TSB-Fahrweg, 525-kV-HGÜ und Dark Fiber. Konverter-Abwärme ist lokale Terminal-Synergie (ca. 15–30 MW je 2-GW-Station, max. 15–30 km Wärmenetz); H₂-/CO₂-Wegerechte sind unterirdische Korridor-Realoptionen unter externer Netzbetreiber-SPV, niemals auf dem Fahrweg.

**18. Was sind die drei harten technischen Grenzen der Multi-Utility-Nutzung?** (1) Hochdruck-H₂/CO₂ bei 60–100 bar braucht Stahlrohre, ATEX/StörfallV und KKS; auf dem Fahrweg entsteht ein inakzeptables Risiko-Cluster mit Schwerlastverkehr und 525-kV-Spannung. (2) Fernwärme ist nur lokal (max. 15–30 km) wirtschaftlich; Konverter-Abwärme ist punktförmig. (3) Dark Fiber ist passiv und risikoarm, aber nur mit IRU-Vertrag und Abschlag bankability-fähig.

**19. Welche Zahlen sollte man auswendig kennen, wenn man die Studie verteidigt?** P1 NKI −8.782,7 Mio. € und BCR 0,297; Baulos 0 NKI −6.882,7 Mio. € und BCR 0,227; bester H₂-freier Pfad `C,C,C,B,C` NKI −4.213,9 Mio. €, BCR 0,468, Förderlücke 92,38 %; Reverse-CBA-Lücke 240,6/198,9/115,4 Mio. €/a und erforderliche 217 Mio. €/a; SUMO 43.205 vs. 43.676 Kfz/24 h (−1,1 %), 0 Warteschlange, 171 Teleportationen (0,22 %), Kapazitätsdeckel 5.760 LKW-Äq./Tag; LCA 2.984,5 / 1.301,0 t CO₂e/km und 2,06 / 0,9 Jahre; 576 Pfade, 6 Pareto, 0 No-Regret.

**20. Was ist die wichtigste methodische Lehre der Studie?** Ehrlichkeit ist kein Nachteil, sondern eine Stärke: Die Studie widerlegt eigene Annahmen (DEM-Steigung), zeigt die Kapazitätsgrenze (5.760 LKW/Tag), trennt qualitative Realoptionen vom Güter-NKI (kein H2-/ÖPNV-Schmuggel) und legt die negative Wirtschaftlichkeit offen. Genau dadurch werden die vier Säulen und die politischen Entscheidungsoptionen diskutierbar.

**21. Welche nächsten Schritte sind am dringendsten?** (1) Vollständiger PyPSA-Eur-Stack (`power_8760h` `pending_offline_run`); (2) H₂-/CO₂-Wegerechts-SPV regulatorisch/technisch prüfen; (3) TSB-Cargo-Parameter für 150 km validieren; (4) DEM-widerlegte B-Varianten neu trassieren und EPD-Daten erheben; (5) partizipative Kampagne mit realen Stakeholdern und Zero-Trust-GitHub-Verifikation erproben.

**22. Wie lässt sich die Studie in einem Satz zusammenfassen?** Der isolierte Güterkorridor ist nicht selbsttragend; als modulare multifunktionale Plattform aus Minimalimpact-/3-Anker-Logistik, Sektorkopplung/Asset-Splitting, demokratischer SCE-Open-Share-Ökonomie und offener Realoptionsarchitektur (inkl. späterem autonomen ÖPNV im freien Mesh) wird er diskutier- und möglicherweise tragfähig – ohne dass qualitative Optionen den Güter-NKI künstlich schönen.

**23. Warum sieben Sprachen im Repository, aber Deutsch als Thesis-Sprache?** Die Thesis ist eine deutschsprachige Masterarbeit mit englischem Abstract; das Repository pflegt sieben Sprachfassungen für Portal, Paper, Karte und Spiel, um die europäische Offenheit und Zugänglichkeit zu sichern. Die Konsistenzprüfung stellt sicher, dass alle Sprachfassungen und die Thesis auf denselben SSOT-Daten basieren.

**24. Was passiert, wenn ein Wert in `data/canonical_metrics.json` geändert wird?** Der Thesis-Checker prüft alle `ssot:<pfad>=<wert>`-Marker und schlägt fehl, wenn der Text nicht nachgezogen wurde; der Surrogat-Validator prüft `data/calibration_surrogate.json`; die übrigen Gates prüfen Kostenmodell, Charts und LCA. Dadurch ist ausgeschlossen, dass veraltete Werte unbemerkt im Manuskript stehen bleiben.

**25. Wo liegt die größte Unsicherheit der Studie?** Bei der langfristigen Nachfrage, den TSB-Cargo-Fernkorridorparametern, der politischen Flächen-/Genehmigungsakzeptanz und den qualitativen Realoptionen (ÖPNV, H₂-/CO₂, Abwärme). Die Studie macht diese Unsicherheiten durch Bandbreiten, Szenarien, Sensitivitäten und die explizite Nicht-Monetarisierung sichtbar; sie beseitigt sie nicht.

**26. Was bedeutet die Aussage „keine normative Optionsexklusion“?** Die Studie schließt keine technische oder governancebezogene Option aus – weder H2, CO₂-Wegerechte, autonomen ÖPNV, Verdichtung noch bestimmte Strategiepfade. Sie verlangt lediglich, dass jede Option mit denselben Evidenz- und Bilanzregeln geprüft wird; die demokratische Entscheidung bleibt offen.

**27. Warum ist die Studie keine Rechtsberatung?** Weil SCE-Satzung, Vergabe, Beihilfe, Kommunalbeteiligung, Steuer und VermAnlG rechtliche Prüfungen erfordern, die ein Modell nicht ersetzen kann. Die Studie liefert Prüfaufträge und Eckpunkte, keine Rechtsverbindlichkeit.

**28. Wie wird die Reproduzierbarkeit über Jahre gesichert?** Durch versionierte Daten, SHA-256-Hashes für Manifeste und Artefakte, deterministische Seeds, gepinnte Python-Pakete, isolierte Szenario-Prozesse, fail-closed Exporte, standardisierte Tests und den Thesis-Checker. Der GitHub-Actions-Workflow erlaubt Nachrechnungen mit 16 GB RAM je Matrix-Job; die Peak-RSS-Werte des lokalen Laufs sind protokolliert.

# Anhang H: Methodische Selbstprüfung und offene Wissensgrenzen

## H.1 Was die Studie belegen kann – und was nicht

Die Studie kann mit hoher interner Konsistenz belegen, dass der isolierte Güterkorridor unter den dokumentierten Annahmen nicht selbsttragend ist, dass die 3-Anker-Logistik und die Brückenmechanik formal sauber definiert sind, dass die kalibrierte SUMO-Stufe-B-Rechnung eine Straßenentlastung belegt und zugleich die Kapazitätsgrenze von 5.760 LKW-Äq./Tag sichtbar macht, dass die 23-Zonen-PyPSA-Overlay-Rechnung eine Redispatch- und Curtailment-Entlastung ausweist und dass die SCE-/Asset-Splitting-/Realoptionsarchitektur eine prüfbare Governance- und Pfadstruktur liefert. Sie kann nicht belegen, dass ein realer 150-km-TSB-Cargo-Betrieb mit 40-t-Containern technisch und wirtschaftlich funktioniert, dass die 23-Zonen-Ergebnisse eins zu eins auf das reale europäische Netz übertragbar sind, dass die H₂-/CO₂-Wegerechtspacht tatsächlich zustande kommt oder dass ein späterer autonomer ÖPNV in einem freien Mesh wirtschaftlich tragfähig wäre. Diese Unterscheidung zwischen belegbarer Modellkonsequenz und offener empirischer Frage ist der Kern der wissenschaftlichen Redlichkeit.

## H.2 Grenzen der Daten und Modelle

Die EU-DEM-Profile sind eine geometrische Näherung auf 25-m-Raster, keine Design-Trassierung. Die SUMO-Kalibrierung ist auf einen Korridor und vier 24-h-Läufe begrenzt; sie belegt keine Langzeitwirkung über alle Jahreszeiten oder alle Verkehrsmodelle. Die 23-Zonen-PyPSA-Rechnung nutzt ein reduziertes Netzmodell mit gerundeten Kapazitäten, synthetischen Reaktanzen, Gangreserve- und Speicherannahmen; sie ersetzt weder ein vollständiges PyPSA-Eur-Modell noch eine operative Netzsicherheitsrechnung. Die LCA ist eine Screening-Rechnung mit generischen Faktoren und Bandbreiten, keine zertifizierte EPD. Die Monte-Carlo-Analyse bildet bedingte Szenariowahrscheinlichkeiten unter Modellannahmen ab, keine frequentistischen Prognosen. Die Governance-Regeln sind ausführbarer Code und Prüfkonzept, aber keine Satzung und keine Rechtsberatung.

## H.3 Warum Offenlegung der Grenzen die Aussage stärkt

Eine Integration von Verkehr, Strom, Finanzen, Governance und Realoptionen verleitet zu einem falschen Gesamtbild, wenn die Unsicherheiten der einzelnen Bausteine nicht getrennt ausgewiesen werden. Die Studie begegnet dieser Versuchung mit fünf Disziplinen: (1) Quellenbindung über `data/sources.json` und `thesis/references.bib`; (2) explizite `[Modellannahme]`-Kennzeichnung; (3) fail-closed Validatoren und deterministische Tests; (4) strikte Trennung quantitativer Gütermetriken von qualitativen Realoptionen; (5) ehrliche Offenlegung negativer Ergebnisse (NKI, DSCR, DEM-Widerlegung, Kapazitätsdeckel, Förderlücke). Dadurch können Entscheidungsträgerinnen und Entscheidungsträger erkennen, welche Aussagen belastbar sind und welche weiterer Forschung bedürfen. Die vier Säulen sind kein Versprechen, sondern eine Struktur, mit der die offenen Fragen sichtbar und bearbeitbar bleiben.

## H.4 Nächste Schritte der Prüfung

Vor einer politischen oder investiven Entscheidung sind mindestens folgende Schritte erforderlich: unabhängige Technikbegutachtung der TSB-Cargo-Fernkorridorparameter; ingenieurmäßige Neu-Trassierung der DEM-widerlegten Varianten; vollständiger PyPSA-Eur-Vollstack (`power_8760h`, derzeit `pending_offline_run`) und Vergleich mit dem 23-Zonen-Overlay; rechtsverbindliche Prüfung von SCE, Vergabe, Beihilfe, Kommunalbeteiligung und VermAnlG; belastbare EPD-Daten; Feldversuche zur Kundenakzeptanz und zum Betrieb; sowie eine unabhängige Prüfung der H₂-/CO₂-Wegerechts-SPV, des KKS-/ATEX-/Störfallrechts und der lokalen Wärmeauskopplung. Die vorliegende Systemstudie ist der Startpunkt für diese Prüfungen, nicht ihr Ersatz.

## H.5 Schlussbemerkung

Die Arbeit hat gezeigt, dass ein ehrlicher Blick auf Kosten, Kapazität, Technik und Governance nicht lähmt, sondern Klarheit schafft. Der isolierte Güterkorridor ist nicht selbsttragend – diese Erkenntnis ist unbequem, aber sie verhindert Fehlinvestitionen und falsche Versprechen. Zugleich zeigt die Systemstudie, dass die vier Säulen – Minimalimpact-Logistik/3-Anker-Logistik, Sektorkopplung/Asset-Splitting, demokratische SCE-Open-Share-Ökonomie/Partizipative Modellierung/NIMBY-Produktivität und offene Plattformarchitektur/Realoptionen inklusive späterer autonomer ÖPNV-Nutzung im freien Mesh – einen konstruktiven Pfad eröffnen, der ohne normative Ausgrenzung von Optionen auskommt. Ob dieser Pfad beschritten wird, entscheidet nicht das Modell, sondern die demokratische Öffentlichkeit auf Grundlage nachvollziehbarer Daten und offener Debatten. Die vorliegende Studie will dazu einen belastbaren, quellengebundenen und reproduzierbaren Beitrag leisten.

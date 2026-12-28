# Community-Läufe einreichen (Kurzanleitung)

Mit dieser Anleitung reichst du einen eigenen Netz-Entwurf aus dem freien Aufbau-Explorer
(`feat/v2.2-free-campaign`) reproduzierbar ein und lässt ihn automatisch von GitHub
nachrechnen. Alle Modellparameter und Pachtsätze stammen serverseitig aus dem
Repository – manipulierbare Zahlen werden nicht akzeptiert.

## 1. Lauf aus dem Explorer exportieren

1. Baue deinen Entwurf im freien Aufbau-Explorer inklusive Trassen, Logistik-Anker
   und optionaler Multi-Utility-Bausteine (Glasfaser im Fahrweg, lokale
   Konverter-Abwärme, unterirdisches H₂-/CO₂-Wegerecht).
2. Nutze den Export für **Schema `2.2.0`** (Schaltfläche „Export-JSON kopieren“). Das JSON enthält ausschließlich:
   * `schema_version` (`"2.2.0"`), `engine_commit` (40-Zeichen-Git-SHA des aktuellen Branch-Stands; der Explorer ermittelt ihn automatisch) und `seed`,
   * `actions` (Bau- und Konfigurationsschritte, maximal **120**; Hub-IDs werden über `build_hub` deklariert, doppelte Korridore/Selbstschleifen sind unzulässig),
   * `claimed_summary` (die im Browser mit derselben Engine berechneten Kennzahlen der vier Achsen).
3. Prüfe die Grenzen: Datei **≤ 32 KB**, keine eigenen Pachtsätze/Haircuts, keine
   freien Textfelder oder personenbezogenen Daten.

## 2. Per Issue-Vorlage einreichen

1. Öffne im Repository **Issues → New issue**.
2. Wähle die Vorlage **„Community-Run einreichen (Zero-Trust)“** (Label
   `community-run` wird automatisch gesetzt).
3. Füge dein exportiertes JSON **ohne** umschließende Backticks in das Feld
   **„Run-JSON (Schema 2.2.0)“** ein (GitHub erzeugt automatisch einen
   ```` ```json ... ``` ````-Block).
4. Setze die beiden Checkboxes und sende das Issue ab.

## 3. Was die Verify-Antwort bedeutet

Der Workflow `Verify Community Run (Zero-Trust)` prüft Größe, Schema/Allowlist,
Duplikate/Selbstschleifen und Hub-Deklarationen, prüft `engine_commit` gegen den
ausgecheckten Branch-Commit (`--verify-commit`), rechnet die `actions` mit derselben
Browser-/Node-Funktion `buildEngineInputFromActions` + `evaluateFreeBuildPlan`
deterministisch nach und vergleicht alle vier Achsen von `claimed_summary`
(inkl. Regionalzähler, Genehmigungsrisiko und Blocking-Flags), bevor er die `run_id`
in `data/community_runs_index.json` ablegt. Die Index-Schreibvorgänge sind über eine
branchweite Concurrency-Gruppe serialisiert.

| Antwort / Status | Bedeutung | Nächster Schritt |
| :--- | :--- | :--- |
| **✅ Lauf verifiziert** + Label `verified-run` | Payload ≤ 32 KB, schema-konform, kein Duplikat, `claimed_summary` stimmt mit der Nachrechnung überein. Eintrag liegt in `data/community_runs_index.json`. | Fertig – `run_id` ist dauerhaft referenzierbar. |
| **❌ Fail-Closed: Schema / Größe** | Unzulässiges Feld (z. B. eigene Pacht-/Haircut-Werte), `> 32 KB`, `> 120 Actions`, doppelte `build_hub`/`build_corridor`-Aktionen, Selbstschleife, nicht deklarierte Hub-IDs oder fehlender JSON-Block. | Neu aus dem Explorer exportieren und das Label `community-run` entfernen und erneut setzen (Bearbeiten allein triggert den Check nicht). |
| **❌ Fail-Closed: Abweichung in `claimed_summary` oder `engine_commit`** | Nachrechnung liefert andere Kennzahlen als eingereicht oder `engine_commit` entspricht nicht dem aktuell geprüften Branch-Commit (Workflow nutzt `--verify-commit`). | Auf aktuelle Explorer-Version aktualisieren, frisch exportieren und Label neu setzen. |
| **❌ Fail-Closed: Duplikat** | Genau dieser Lauf (`schema_version` + `engine_commit` + `seed` + `actions`) existiert bereits im Index. | Keine Aktion nötig; auf bestehenden Eintrag verweisen. |

## 4. Die `run_id` richtig interpretieren

Die `run_id` ist ein **SHA-256-Hash** über die kanonisch sortierte Eingabe
(`schema_version`, `engine_commit`, `seed`, `actions`):

* **Reproduzierbarkeit:** Gleicher Bauplan + gleicher Seed + gleicher Commit ergeben
  überall denselben Hash.
* **Kein Personenbezug:** In `data/community_runs_index.json` landen ausschließlich
  Hash, Commit, Seed, Action-Anzahl, Zeitstempel und die verifizierten
  4-Achsen-Ergebnisse – keine Benutzernamen oder freien Texte.
* **Vergleichbarkeit:** Die `run_id` eignet sich direkt als Referenz in Diskussionen,
  Pull Requests oder späteren Auswertungen der Systemstudie.

## 5. Lokaler Smoke-Test und GitHub-Inbetriebnahme

> **Runbook für künftige Schema-/Verifier-Updates:** Siehe [`docs/RUNBOOK.md`](RUNBOOK.md) – dort ist beschrieben, wann ein isolierter Workflow-Sync-PR gegen `main` nötig ist und wie Drift fail-closed diagnostiziert wird.

```bash
# Positiv-Test (muss Exit-Code 0 liefern)
node scripts/verify_community_run.mjs --input tests/fixtures/sample_run_valid.json

# Negativ-Test (muss Fail-Closed mit Exit-Code 1 abbrechen)
! node scripts/verify_community_run.mjs --input tests/fixtures/sample_run_invalid_haircut.json

# GitHub-Labels einmalig idempotent anlegen
gh label create "community-run" --color "00FF66" \
  --description "Trigger für Zero-Trust-Verifikation eines Community-Runs" --force
gh label create "verified-run" --color "0E8A16" \
  --description "Automatisch durch verify-community-run.yml verifiziert" --force

# Erste Test-Einreichung (Positiv-Test)
gh issue create --title "[Community-Run] Smoke-Test valid fixture" --label "community-run" \
  --body "$(printf '```json\n%s\n```' "$(cat tests/fixtures/sample_run_valid.json)")"
gh run watch --exit-status
```

`data/community_runs_index.json` enthält keine verifizierten Läufe; der frühere
Fixture-Smoke-Test (`d15b143d0d38…`, `engine_commit: "0123abc"`) ist dort ausdrücklich
nur als `fixture_smoke_runs` archiviert und zählt nicht als Community-Lauf.
Der Workflow schreibt ausschließlich auf `feat/v2.2-free-campaign` und nur in diese
Index-Datei; `main`, PR #2, `feat/v2.1-pypsa-calibration` und `docs/master-thesis`
bleiben unberührt.

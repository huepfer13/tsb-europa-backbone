# Runbook: Schema- & Verifier-Updates mit Workflow auf `main` synchron halten

Da GitHub `issues`-getriggerte Workflows ausschließlich über den Default-Branch (`main`) auswertet, müssen Änderungen an `schemas/community_run.schema.json` und `scripts/verify_community_run.mjs` bei Breaking Changes oder neuen Flags/Actions koordiniert mit `.github/workflows/verify-community-run.yml` ausgerollt werden.

## Workflow-Sync & Drift-Check (`main` vs. `feat/v2.2-free-campaign`)

GitHub wertet `issues`-getriggerte Workflows nur vom Default-Branch (`main`) aus. Nach Änderungen an `schemas/community_run.schema.json`, `scripts/verify_community_run.mjs` oder `.github/workflows/verify-community-run.yml` auf `feat/v2.2-free-campaign` prüfst du zuerst auf Drift:

```bash
git fetch origin
git diff --exit-code origin/main..origin/feat/v2.2-free-campaign -- .github/workflows/verify-community-run.yml
```

* **Exit 0:** Kein Workflow-Drift; kein `main`-Update nötig.
* **Exit 1 (oder CLI-/Schema-Breaking-Change):** Workflow isoliert auf `main` nachziehen (PR wie `#4`, ohne den Rest von `feat/v2.2-free-campaign` zu mergen):

```bash
git checkout main && git pull --ff-only origin main
git checkout -b ci/sync-verify-community-run
git checkout feat/v2.2-free-campaign -- .github/workflows/verify-community-run.yml
git commit -m "ci: sync community-run workflow with v2.2 verifier"
git push -u origin ci/sync-verify-community-run
gh pr create --base main --head ci/sync-verify-community-run \
  --title "ci: sync community-run workflow with v2.2 verifier" \
  --body "Synchronisiert ausschließlich .github/workflows/verify-community-run.yml mit feat/v2.2-free-campaign."
```

Nach dem Merge ein Test-Issue mit `community-run` nachtriggern (`gh run watch --exit-status`) und `data/community_runs_index.json` auf `feat/v2.2-free-campaign` per `git pull --ff-only` abgleichen.

## 1. Vorab-Check: Wann ist ein `main`-Update nötig?

* **Kein `main`-Update nötig:** Interne Refactors im Verifier ohne CLI-/Exit-Code-Änderung, reine Doku-Updates oder neue Test-Fixtures.
* **`main`-Update erforderlich:** Neue `actions`, geänderte Limits (`MAX_BYTES`, `MAX_ACTIONS`), neue `schema_version`, geänderte CLI-Flags (`--input`, `--write-index`) oder angepasste Bot-Kommentare/Labels im Workflow.

## 2. Release- & Sync-Ablauf

1. **Auf `feat/v2.2-free-campaign` entwickeln & prüfen:**
   * Schema, Verifier und Tests aktualisieren (`npm test`, `npm run check`, lokale Positiv-/Negativ-/Duplikat-Fixtures).
   * Falls der Workflow angepasst wurde: denselben Stand in den isolierten Workflow-Branch übernehmen.
2. **Isolierten Workflow-PR gegen `main` öffnen (wie PR #4):**

   ```bash
   git fetch origin
   git checkout main && git pull --ff-only origin main
   git checkout -b ci/sync-verify-community-run
   git checkout feat/v2.2-free-campaign -- .github/workflows/verify-community-run.yml
   git commit -m "ci: sync community-run workflow with v2.2 verifier"
   git push -u origin ci/sync-verify-community-run
   gh pr create --base main --head ci/sync-verify-community-run \
     --title "ci: sync community-run workflow with v2.2 verifier" \
     --body "Synchronisiert ausschließlich .github/workflows/verify-community-run.yml mit feat/v2.2-free-campaign."
   ```

3. **Nach dem Merge auf `main` verifizieren:**
   * Ein Test-Issue mit `community-run` labeln (oder nachtriggern) und `gh run watch --exit-status` prüfen.
   * Sicherstellen, dass `data/community_runs_index.json` auf `feat/v2.2-free-campaign` sauber per `git pull --ff-only` nachgezogen wird (kein Merge-Konflikt bei parallelen Bot-Commits).

## 3. Drift-Diagnose (Fail-Closed)

* **Workflow schlägt sofort nach Checkout/Verify fehl, obwohl lokal grün:** Prüfen, ob `main` noch auf einer älteren CLI-/Schema-Erwartung steht (`git diff main feat/v2.2-free-campaign -- .github/workflows/verify-community-run.yml`).
* **Push auf `feat/v2.2-free-campaign` durch Bot abgelehnt:** Remote-Stand nachziehen und Concurrency-Queue prüfen; `main` bleibt dabei unberührt.

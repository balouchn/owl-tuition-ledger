# Scanner Runbook — Evidence Required

The manual-review commit must exist before any scanner is run. Record its real commit ID and timestamp in `SUBMISSION_DELIVERABLES/evidence/commit-history.txt` first. The training application remains loopback-only; ShipShield's paste scanner is the only requested scan for which source code leaves this machine only if the site behavior changes from its current browser-only mode. The site currently states that paste scans run in the browser and are not uploaded.

## ShipShield Free paste scan — user action required

The current homepage at [https://shipshield.io](https://shipshield.io) exposes the free paste scanner directly.

1. Open `https://shipshield.io` in your browser.
2. Select **Paste code to scan** (the homepage also labels this action **Scan free**).
3. In the scanner's code box, paste the complete contents of this reconstruction's `src/server.js`—not the instructor's source.
4. Select **Scan code** and wait for the results.
5. Save the complete technical report, including findings and the displayed security score. If the page provides a report download, use it; otherwise use the browser's print-to-PDF or copy the complete result into a text file. Do not alter findings or scores.
6. Provide the original report/score to the assistant. The evidence will be saved as `sast/shipshield.txt` and recorded as the ShipShield result for this reconstruction.

Do not paste credentials, real student data, or any secret. The source contains only synthetic data and a dummy training key. ShipShield's current site says paste scanning runs in the browser; if the site presents an upload or sharing option, do not enable it without reviewing that behavior.

## Semgrep Community Edition — local run after commit

Check `semgrep --version`. Semgrep 1.188.0 was installed for this workspace using pipx because it was not initially present. On Windows, if it is unavailable, run:

```powershell
python -m pip install --user pipx
python -m pipx install semgrep
python -m pipx ensurepath
```

Open a new terminal, then verify with `semgrep --version`. Do not start a scan before the manual-review commit.

From the project root, run exactly:

```powershell
semgrep scan --config p/javascript --config p/secrets --json -o sast/semgrep.json .
```

Preserve `sast/semgrep.json` exactly as generated. Record the command, tool version, timestamp, and exit status separately; do not edit the raw JSON.

## npm audit — local run after commit

The lockfile is checked into the project. If it is missing or package manifests changed, regenerate it only after the manual-review commit:

```powershell
npm install --package-lock-only --no-audit
```

Then save the complete JSON output, including a nonzero audit exit status:

```powershell
cmd /d /c "npm audit --json > sast\deps.json"
```

Record the command, npm version, timestamp, and exit status separately. Do not edit `sast/deps.json`.

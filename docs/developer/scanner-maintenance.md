# Scanner Maintenance

Use this procedure when changing the shipped skill or investigating scanner findings. It is maintainer guidance, outside the installed skill. The objective is to reduce avoidable risk while preserving behavior, safety, stability and efficiency; a lower score never overrides the project rules in [AGENTS.md](../../AGENTS.md).

## Automated checks

The existing [Skill Security Audit](../../.github/workflows/security-scan.yml) retains its CI/release scanner and adds **SkillSpector risk regression** on pull requests, main pushes, weekly runs and manual dispatch. The additional job uses the exact reviewed SkillSpector commit and the original, hash-verified ClawScan patch recorded in [scanner-baseline.json](../../dev-tools/scanner-baseline.json). It installs in an isolated environment and runs static analysis without a model, credentials or paid generation. This is ClawHub-compatible static evidence, not the complete hosted audit.

[check_scanner.py](../../dev-tools/check_scanner.py) checks the JSON report against that baseline: risk must not increase, findings must not introduce new or increased rule/path/severity groups, and errors or worse analysis coverage fail the check. It checks the current skill's file inventory so a report of an empty or different directory cannot pass. Reduced findings are allowed; the full report remains visible as a CI artifact. The baseline does not suppress or modify scanner findings.

The existing QA security-trigger guard, unit tests, HOL scan, Code Scanning, release checks and Scorecard remain in place. Dependabot merges also wait for the new check. Requiring it for every human merge is a separate repository branch-rule setting; this change does not modify GitHub settings.

CI and release share the pinned setup and validator through [the static regression action](../../.github/actions/scanner-regression/action.yml). Release runs it after restoring any resumed tag's skill files and before packaging. The action also exercises the pinned TP4 executable-batch planner with inference mocked and its limits unchanged; incomplete planning fails, while the saved `planner.json` reports remaining batch capacity. This is a capacity check, not a semantic audit. ClawHub [retired its public `staticAnalysis` and `virustotal` report sections](https://github.com/openclaw/clawhub/blob/81c4dfc6d9e45aa364cee39c92113278d51f2b3c/convex/securityScan.test.ts#L2066); their absence is not a clean result. The explicit static regression gate supplies the release's static evidence, while the direct VirusTotal archive scan and hosted benign ClawScan requirement with medium or high confidence remain mandatory.

## Full model preflight, separate from release

The manually dispatched [Full model audit preflight](../../.github/workflows/audit-preflight.yml) scans the dispatch's committed `main` skill without uploading a ClawHub version, changing tags or creating a release. It builds the binary and Docker runtime from one reviewed ClawScan revision and runs the bundled `clawhub` profile outside the checkout so a project-local profile cannot shadow it. That profile includes model-enabled SkillSpector, A.I.G and the final judge. It uses paid model calls and requires repository secret `OPENAI_API_KEY`; missing credentials fail explicitly, with no static-only fallback. No registry token is provided.

The workflow retains the exact input hashes, runtime image ID and full scanner/judge evidence for 14 days. Download them to ignored `.local/` storage before expiry. Read the actual observed models, analyzer states, raw findings, coverage and judge verdict; a successful CLI exit or green workflow is not itself security acceptance. Do not retry an adverse result until it passes. Compare fixed before/after artifacts with the same runtime, and keep both results.

This is substantially closer to the hosted audit than `--no-llm`, but is not a preview from ClawHub's servers. Model variability, verified publisher/job context, deployment revisions, dependency resolution and timing can still change the result. The workflow's initial pin is ClawHub's [reviewed worker source pin](https://github.com/openclaw/clawhub/blob/547b484e29fa55eedb22449e8a47749989fda21e/scripts/security/clawscan-source-commit.txt), not proof of the live worker's installed revision. Review pin drift against ClawHub and preserve old evidence before updating it; never silently follow `latest` or replace the static baseline with model scores. At introduction this full model workflow has not been run: the required credential is absent. See the [audit improvement handoff](../../handoffs/audit-improvement.md) for the measured starting point and remaining work.

## Reviewed baseline

The baseline records the reviewed source commit and scanner provenance. It starts at **17 / LOW / CAUTION** for the pinned ClawScan-compatible static scan. Do not compare numbers across different scanner revisions, patches, modes or artifacts as if they were interchangeable.

Accepted findings are local sound-player execution (`AST4`, `assets/bark.py`) and documented PixelLab service URLs (`E1`, in the paths listed in the baseline). Sound playback is a required feature; the URLs provide working, portable setup and documented service access. Their continued presence is not proof of an exploit. See [Expected Scanner Disclosures](../security.md#expected-scanner-disclosures) for the capability boundaries and other scanners' findings, including required MIT text.

Coverage is explicitly partial: the pinned scan reports four unresolved runtime/reference notices in `SKILL.md` and unsupported WAV analysis for `assets/bark.wav`. The validator permits only the reviewed exception groups and counts; it does not call this complete coverage. A new parser failure, analyzer failure, uninspected supported file or additional exclusion requires investigation.

## Review a change

1. Preserve the before revision and scan clean exported before/after artifacts with the same exact scanner, upstream patch and static mode. Local test caches are not release payloads; export the tracked skill rather than scanning a development folder with ignored artifacts. Record provenance, input identity, score, finding changes and coverage limits in ignored `.local/` evidence. Use throwaway scanner environments outside the repo for local work. The CI workflow is the canonical setup recipe; redirect JSON stdout rather than using the pinned scanner's unreliable Windows `--output` option.
2. Challenge each finding against the actual capability and canonical rule. Apply only a concrete safety improvement or equally clear wording/formatting. Keep required notices, URLs and features. Do not split strings, mangle URLs, hide files, add suppressions, or weaken safety instructions to lower a score.
3. For helper changes, exercise old and new versions on representative valid, edge and failure inputs with mocks/dry runs. Compare outputs, accounting, cleanup and meaningful resource use. For prose, trace each old/new decision, permission and safety obligation with the canonical context loaded. Static reasoning is not native execution in every host; a planned dry run is not a model behavior test. No paid or hosted audit call is implied by these checks.
   Before publishing changed skill content, also run the shared action's offline planner against the final export. For local reproduction, use the isolated, pinned scanner Python to run `dev-tools/check_scanner.py <static-report.json> --skill-dir <clean-export> --planner-output <planner.json> --input-tokens 128000`; the calling setup must verify the source and patch just as the action does. The helper records the scanner revision, analyzer hash, actual manifest, component inventory, input-token budget assumption, planned batches, headroom and partial-coverage events. The 3.4.1 export used 64 of 64 batches. Removing four finishing examples already available in helper help reduced that to 60 of 64 with no partial planner events. Declaration text and executable content can both affect planning. Zero headroom passes only if all work fits and warrants review before additions. The static scan alone does not exercise this planner, and an offline plan does not prove hosted semantic coverage or confidence.
4. Have an independent reviewer challenge the final diff, test evidence and efficiency claims. Resolve concrete findings, then run `python dev-tools/qa.py`. Record user-facing changes under `[Unreleased]`; commit conventionally. CI must pass before treating the change as accepted.

To check an existing raw report locally, name the same clean artifact directory that the report scanned:

```powershell
python dev-tools/check_scanner.py .local/scanner-results/report.json --skill-dir .local/scanner-input/pixellab-pip
```

A failed check means investigate; it does not authorize removing functionality. If an intentional capability change legitimately increases findings, review its benefit, protections and before/after tests before updating the baseline with a written rationale. After an accepted reduction, tighten the baseline and record the new source revision so old allowances do not mask a later increase. Never regenerate the baseline automatically from a failing report. Changes to scanner pins or the upstream patch require fresh measurements and review before changing the baseline, and matching schema changes if necessary. Keep the original reports.

## Planner headroom cleanup

The release planner is a capacity gate, not a security score. It estimates how many ~128k-token semantic-audit batches the skill needs and allows at most 64. When `planned_batches` exceeds `batch_cap` (or `batch_headroom` is negative), the release stops before packaging or publishing.

1. Inspect `batch_paths` in `planner.json` for the files this analyzer selected. Use `ledger` to count batches per selected path.
2. Reduce skill content before adding more: merge closely related references, remove duplicated guidance, or move human-only research into `docs/`. Preserve required routing, safety and verification rules.
3. Re-run the planner on a clean export, then run `python dev-tools/qa.py` and the static scanner. Repeat until `batch_headroom` is positive.
4. Do not raise the batch cap, suppress the planner, or change the token assumption to pass. Those weaken audit coverage and require a reviewed scanner change, not a release workaround.

These checks detect known regressions; they cannot guarantee zero regressions, permanently LOW ratings, or a ClawHub recommendation. Local scans and GitHub pushes do not refresh the audit of a published ClawHub version. See [Security And Trust](../security.md) and [Publishing](publishing.md) for those separate release checks.

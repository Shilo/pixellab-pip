# Developer

Last reviewed: 2026-07-05.

## Table of Contents

- [Quality Assurance](#quality-assurance)
- [Security Checks](#security-checks)
  - [OpenSSF Scorecard (maintainer-only)](#openssf-scorecard-maintainer-only)
- [Dependency Updates](#dependency-updates)
- [Codex Local Plugin Testing](#codex-local-plugin-testing)
- [Claude Code Local Plugin Testing](#claude-code-local-plugin-testing)
- [Panel Testing](#panel-testing)
- [OpenCode Local Skill Testing](#opencode-local-skill-testing)
- [PixelLab Docs Drift Checks](#pixellab-docs-drift-checks)
- [PixelLab MCP Tileset Simulator](#pixellab-mcp-tileset-simulator)
- [Skill Benchmark: Routing and Cost](#skill-benchmark-routing-and-cost)
- [Reference Files](#reference-files)
- [Skill File Sizing](#skill-file-sizing)
- [TODO ↗](developer/todo.md)
- [Async Helper Plan ↗](developer/async-helper-plan.md)
- [Changelog](#changelog)
- [Publishing](#publishing)
- [Showcase Site](#showcase-site)
- [Tileset Research Notes](#tileset-research-notes)
- [Repository Layout](#repository-layout)

## Quality Assurance

Run the repository QA gate before release-oriented changes:

```powershell
python dev-tools/qa.py
```

The gate validates tracked JSON, version consistency, Python compilation, local Markdown links, skill reference pointers, media signatures, and helper smoke tests.

Standard-library helper scripts target Python 3.10 or newer. Image helpers require Python 3.11 or newer with Pillow 13 or newer. Installing the currently pinned development dependencies from `requirements-dev.txt` requires Python 3.12 or newer; CI runs Python 3.14.

Install the local QA dependencies first on a fresh checkout:

```powershell
python -m pip install -r requirements-dev.txt --require-hashes
```

## Security Checks

The user-facing security story lives in [Security And Trust](security.md): the SkillSpector skill audit (Code Scanning tab), the ClawHub independent registry audit, the VirusTotal malware scan, and the Sigstore build-provenance attestation. The README keeps a short trust summary, while `SECURITY.md` holds the vulnerability-reporting policy.

Follow [Scanner Maintenance](developer/scanner-maintenance.md) for the reviewed risk baseline, the additional ClawHub-compatible static CI check, and the before/after review procedure. These development checks add no installed-skill work.

For security work independent of a release, start with the [audit improvement handoff](../handoffs/audit-improvement.md). It records the 3.2.5 production findings, test limits and the separate full model preflight.

### OpenSSF Scorecard (maintainer-only)

[OpenSSF Scorecard](https://scorecard.dev/viewer/?uri=github.com/Shilo/pixellab-pip) runs weekly for repo-hygiene tracking, but is intentionally kept off the README and out of the Code Scanning tab. Its checks describe repository practices, not an install-safety verdict. `Maintained` reflects recent activity; `Code-Review` reflects review history and can improve through collaborator-reviewed changes. Review each check's evidence: branch protection and required CI checks, least-privilege workflow tokens, dependency pins and hashes, and release provenance are actionable safeguards. Packaging, signing, or fuzzing checks can also have detection or applicability limits; investigate those limits before adding machinery just to raise the aggregate.

## Dependency Updates

[Dependabot](../.github/dependabot.yml) checks GitHub Actions and Python dependencies weekly, grouping minor and patch updates into one PR per ecosystem. Major updates remain separate for manual review.

`requirements-dev.txt` pins the QA packages and includes SHA-256 hashes for every currently published wheel and source archive of each pinned version. Both the QA and release workflows require hash verification. For a version bump, regenerate the hashes from that release's published artifacts, preserve all platform coverage, and verify a clean install plus repository QA. Keeping only the maintainer's local wheel hash would break installs on other supported platforms.

[Dependabot Merge](../.github/workflows/dependabot-merge.yml) verifies the bot's metadata and requires exactly one signed Dependabot commit, then merges minor/patch updates only after Repository QA, SkillSpector skill audit, and HOL Plugin Scanner all succeed for that commit. Failed, skipped, missing, or ambiguous checks cannot authorize a merge. A changed commit, draft, closed PR, or different target branch aborts the attempt; a pending check has a 20-minute deadline. Failed or timed-out attempts leave the PR open for investigation or a workflow rerun.

The merge workflow runs its inline CI gate with its write token and does not check out repository code. It also waits for the SkillSpector risk regression check. Its explicit CI gate does not change branch rules or interfere with the release workflow's direct pushes to `main`.

## Codex Local Plugin Testing

Codex installs both remote and local plugins into its plugin cache. Editing files in this repository, such as `skills/pixellab-pip/SKILL.md`, does not live-update the active Codex skill. Refresh the local development install after repo edits, then open a fresh Codex thread so the new cached snapshot is loaded.

Use the Codex-only helper:

```powershell
.\dev-tools\manage-codex-plugin.ps1
```

The script resolves the repository path from its own location, so it can be launched from another working directory or by double-clicking the `.ps1` file. It pauses before exit so the result stays visible.

The menu offers:

- `Install <opposite mode>` - switch between `development local` and `production remote`.
- `Update <current mode>` - refresh the currently installed mode.
- `Uninstall <current mode>` - remove the installed plugin and marketplace entry.
- `Cancel` - exit without changes.

When no plugin is installed, the menu offers `Install development local`, `Install production remote`, `Uninstall pixellab-pip (not installed)`, and `Cancel`.

For `development local`, the script temporarily writes a Codex cachebuster version to `.codex-plugin/plugin.json`, installs from this repository, then restores the manifest. This creates a fresh cache path such as `<version>+codex.dev-YYYYMMDDHHMMSS` (the current manifest version plus a timestamp) without permanently changing the repo version.

For `production remote`, the script installs from the GitHub marketplace source in `plugin.json`. Production updates run `codex plugin marketplace upgrade` before reinstalling because Codex does not currently provide a `codex plugin update` command.

To verify which build Codex is using, check the path shown when a skill is invoked or run:

```powershell
codex plugin list --json
codex debug prompt-input '@pixellab-pip bark off'
```

`development local` should show this repository as the source and a version containing `+codex.dev-`. `production remote` should show the GitHub marketplace source and the normal release version.

## Claude Code Local Plugin Testing

There are two ways to run this repo locally, for two different jobs.

### Iterate on the skill (recommended): `--plugin-dir`

Unlike Codex, Claude Code can load a plugin **in place** from a directory — no copy, no per-version cache, no cachebuster — so edits to `skills/pixellab-pip/` go live after `/reload-plugins` (or a relaunch). Use the launcher:

```powershell
.\dev-tools\launch-claude-local-plugin.ps1
```

It resolves the repo root from its own location and runs `claude --plugin-dir <repo>`, forwarding any extra arguments (e.g. `.\dev-tools\launch-claude-local-plugin.ps1 -p "@pixellab-pip bark off"`). A `--plugin-dir` plugin wins over an installed copy of the same name for that session. For a persistent setup that needs no flag, symlink the skill instead:

```powershell
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.claude\skills\pixellab-pip" -Target "$PWD\skills\pixellab-pip"
```

### Verify the real install flow / manage production: `manage-claude-plugin.ps1`

A marketplace **install** copies the plugin into a per-version cache (`~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/`), so repo edits do not live-update an installed copy — you refresh by reinstalling. This is the route real users get, so use it to sanity-check packaging and to install, update, or uninstall the cached plugin (including fixing a stale production install).

```powershell
.\dev-tools\manage-claude-plugin.ps1
```

The script resolves the repository path from its own location, so it can be launched from another working directory or by double-clicking the `.ps1` file. It pauses before exit so the result stays visible.

The menu offers:

- `Install <opposite mode>` - switch between `development local` and `production remote`.
- `Update <current mode>` - refresh the currently installed mode.
- `Uninstall <current mode>` - remove the installed plugin and marketplace entry.
- `Cancel` - exit without changes.

When no plugin is installed, the menu offers `Install development local`, `Install production remote`, `Uninstall pixellab-pip (not installed)`, and `Cancel`.

For `development local`, the script temporarily writes a cachebuster version to `.claude-plugin/plugin.json`, adds this repository as a local marketplace, installs the plugin, then restores the manifest. Because `claude plugin install` re-copies the source into its per-version cache on every run, the uninstall-and-reinstall the menu performs is what picks up your edits; the `<version>+claude.dev-YYYYMMDDHHMMSS` suffix instead tags the install as script-managed development-local (so the tool can tell it from a plain local install and give it a cache version distinct from the production release) without permanently changing the repo version.

For `production remote`, the script installs from the GitHub marketplace source in `.claude-plugin/plugin.json`. Production updates run `claude plugin marketplace update` before `claude plugin update` so the newest release is pulled and re-cached.

To verify which build Claude Code is using:

```powershell
claude plugin list --json
```

`development local` should show a version containing `+claude.dev-` and a `directory` marketplace source. `production remote` should show the GitHub marketplace source and the normal release version.

## Panel Testing

The main skill routes `/pixellab-pip panel` to its on-demand panel reference. The raw skill includes the snapshot/HTML helper; the ordinary Claude manifest explicitly selects `hooks/claude/hooks.json` for its native view. There is no root default `hooks/hooks.json` exposing Claude modules to Codex/other hosts' hook discovery, and no separate Studio install, command namespace or PixelLab connector. A skill-only symlink does not install the Claude native adapter.

Run the normal Python QA plus the actual native validator/test runner when changing the adapter:

```text
python dev-tools/qa.py
claude plugin validate .
claude plugin test .
```

CI also runs both commands with the published `@anthropic-ai/claude-code@2.1.303` CLI on Node 24. The native tests use Claude's local engine without account sign-in or PixelLab calls. They verify integration and behavior under simulated surfaces; they do not replace live Desktop/VS Code/terminal checks. Test HTML rendering and interactions in a real browser, including narrow layouts, failed previews and localized labels. A captured snapshot is never a live-activity or billing promise. See the [design/research and acceptance record](tools/pixellab-game-art-skill/pixellab-game-art-panel-auto-reconsideration.md) and the [challenged Claude-review response](tools/pixellab-game-art-skill/pixellab-game-art-claude-review-response.md) for tested versions and remaining limits.

## OpenCode Local Skill Testing

OpenCode has **no skill marketplace or CLI** — its `opencode plugin` command installs JavaScript/TypeScript code plugins with event hooks, which is a different mechanism entirely. Skills are **directory-discovered**: OpenCode loads `SKILL.md` from folders it scans, including the global path `~/.config/opencode/skills/<name>/SKILL.md` ([OpenCode skills docs](https://opencode.ai/docs/skills)). So the local integration is a link-vs-copy of a filesystem entry, not a CLI wrapper.

Use the OpenCode-only helper:

```powershell
.\dev-tools\manage-opencode-plugin.ps1
```

The script resolves the repository path from its own location, so it can be launched from another working directory or by double-clicking the `.ps1` file. It pauses before exit so the result stays visible. It manages `%USERPROFILE%\.config\opencode\skills\pixellab-pip` (or `%XDG_CONFIG_HOME%\opencode\skills\pixellab-pip` if you set that variable, which OpenCode honors on Windows too), mapped to the repo's `skills\pixellab-pip`.

The menu offers:

- `Install <opposite mode>` - switch between `development local` and `production copy`.
- `Update <current mode>` - refresh the currently installed mode.
- `Uninstall <current mode>` - remove the installed skill entry.
- `Cancel` - exit without changes.

When no skill is installed, the menu offers `Install development local`, `Install production copy`, `Uninstall pixellab-pip (not installed)`, and `Cancel`.

For `development local`, the script creates a directory **junction** (falling back to a symbolic link) from the global skills path to this repository's `skills\pixellab-pip`, so edits go live with no copy and no cachebuster — OpenCode reads the files directly. A junction is preferred because it needs no admin rights on Windows.

For `production copy`, the script copies the **git-tracked** files under `skills\pixellab-pip` into the global skills path, simulating what a real user's manual/release install looks like (a plain directory, not a link). Tracked-only matches the released skill and keeps ignored local cruft out of the copy — e.g. `references\.impeccable\` session caches or `assets\__pycache__\` bytecode that sit in the working tree but never ship. OpenCode has no GitHub-remote skill install, so there is no remote mode.

Uninstall removes **only** the entry it manages: a junction/symlink is deleted as a reparse point (never recursing into the repo source it points at), while a plain copy is removed recursively.

To verify which build OpenCode is using, inspect the global skills path:

```powershell
Get-Item "$env:USERPROFILE\.config\opencode\skills\pixellab-pip" | Format-List Name, Attributes, Target
```

`development local` shows the `ReparsePoint` attribute and a `Target` pointing at this repository's `skills\pixellab-pip`. `production copy` shows a plain `Directory` with no target. In OpenCode, `pixellab-pip` then appears in the `skill` tool's available-skills list.

## PixelLab Docs Drift Checks

PixelLab's public REST and MCP documentation can change independently of this repository. Before updating routing, endpoint, schema, prompt-limit, or MCP-tool claims, refresh the local-only documentation cache:

```powershell
.\dev-tools\manage-pixellab-doc-cache.ps1
```

The menu offers `Initialize local docs cache` only before the cache has a manifest. Once initialized, it offers refresh and status actions. Explicit `-Action init` remains safe and syncs cache metadata/source definitions.

For noninteractive use, pass `-Action init`, `-Action refresh`, or `-Action status`.

Direct Python commands are useful for automation or non-Windows shells:

```powershell
python dev-tools/pixellab-doc-watch.py init
python dev-tools/pixellab-doc-watch.py refresh
python dev-tools/pixellab-doc-watch.py status
```

The watcher keeps downloaded upstream docs under `.local/pixellab-doc-watch/`, which is ignored by Git. It treats REST OpenAPI as the API source of truth, checks `llms.txt` for parity, tracks the `/v2/docs` and `/v2/redoc` documentation shells, and tracks MCP docs as the MCP tool inventory source.

Fresh checkout and maintenance instructions live in [PixelLab Documentation Watch Cache](pixellab/pixellab-doc-watch-cache.md).

## PixelLab MCP Tileset Simulator

Use [dev-tools/pixellab_mcp_tileset_sim.py](../dev-tools/pixellab_mcp_tileset_sim.py) when maintaining or validating the tileset workflow without spending PixelLab generations. It accepts MCP create-tool JSON for supported compact layouts, validates the request shape, renders local component previews, and repacks the compact simulated sheet into PixelLab-style export layouts.

Typical smoke tests from the repository root:

```powershell
'{"lower_description":"stone brick","transition_description":"moss","transition_size":0.25}' | python dev-tools/pixellab_mcp_tileset_sim.py create_sidescroller_tileset --draw-grid
'{"lower_description":"ocean water","upper_description":"sandy beach","transition_description":"sea foam","transition_size":0.25}' | python dev-tools/pixellab_mcp_tileset_sim.py create_topdown_tileset --draw-grid
```

By default, generated PNGs and `sim-report.json` are written under `.local/mcp-tileset-sim-output/latest/`. Each run also writes stable component previews under `components/`, such as `lower-tile.png`, `upper-tile.png`, `top-tile.png`, `transition-tile.png`, and `center-tile.png` when applicable. Use `--output NAME` to keep multiple attempts side by side, and `--layout 15-tileset`, `--layout wang`, or `--layout godot-3x3` to preview the supported PixelLab export layouts.

Renderer modes:

- `--renderer deterministic` - local keyword/semantic rendering; fastest and default.
- `--renderer codex` - asks Codex for a constrained semantic recipe, then renders locally.
- `--renderer claude` - asks Claude Code for a constrained semantic recipe, then renders locally.
- `--renderer deepseek-v4-pro` - asks OpenCode's `deepseek/deepseek-v4-pro` model for the same constrained semantic recipe, then renders locally.

The simulator is intentionally not PixelLab. It does not call PixelLab, spend credits, poll jobs, download assets, or reproduce PixelLab model taste. Use it to inspect request shape, output layout, and broad terrain/transition semantics before deciding whether a live generation is worth running.

Read the simulator PNGs as placement diagrams, not as visual previews. A simulator image answers questions like "did this prompt put white on the boundary, top surface, interior, or body?" and "did this sidescroller request preserve transparency and avoid middle-seam highlights?" It does not answer whether PixelLab will draw the same contour, bricks, dithering, gray palette drift, or appealing material style.

For prompt optimization, agents should inspect `sim-report.json` and the `components/` images first, then translate the schematic result into a human-readable conclusion. Useful conclusions look like "this wording collapses sparse white texture to black," "this wording creates explicit white boundary highlights," or "this wording puts light pixels in the platform body instead of only the exposed top." Do not present a simulator PNG as if it were a predicted live PixelLab result.

The execution-oriented runbook for agents lives in [PixelLab MCP Tileset Simulator](../dev-tools/pixellab_mcp_tileset_sim.md).

## Skill Benchmark: Routing and Cost

Use [dev-tools/skill_benchmark.py](../dev-tools/skill_benchmark.py) to measure the skill's agent-side token/context cost and routing efficiency across skill versions and agent CLIs (`claude`, `codex`, `deepseek-v4-pro` via OpenCode). It compares git variants of `skills/pixellab-pip/` — by default commit `6fdae41bf0445674a7ea8b41604df57671285d5a` against the working tree — by injecting each variant's SKILL.md into an isolated session, letting the agent progressively read `references/*.md` with a read-only tool, and capturing each CLI's native usage JSON (input/output/cache tokens, cost where exposed, turns, duration) plus deterministic route-signal regex checks. It measures the agent session only, never PixelLab credits.

The current working-tree skill is always the first column, so `--variants` only lists what to compare it against: available Git commits/tags plus two context-strategy arms that measure the skill against not using it at all — `vanilla` (no injected context — the agent's own knowledge) and `mcp-docs` (no skill, but the official `https://api.pixellab.ai/mcp/docs` text injected, matching the pixellab.ai/mcp "include this link in your prompts" tip; fetched live and saved to the results dir for audit). The default uses the immutable commit rather than an unpublished tag; a shallow clone must contain the selected history before comparing it. See [Official MCP Docs vs Pip Skill](tools/pixellab-mcp-docs-vs-pip-skill.md) for when each context strategy fits.

```powershell
python dev-tools/skill_benchmark.py --list                 # scenarios
python dev-tools/skill_benchmark.py --static               # free context-size comparison, no CLI calls
python dev-tools/skill_benchmark.py --agents claude --reps 2
python dev-tools/skill_benchmark.py --agents claude,codex,deepseek-v4-pro --reps 1
python dev-tools/skill_benchmark.py --agents claude --variants vanilla,mcp-docs --reps 2   # current skill vs no-skill vs official docs
```

Results land under `.local/bench/<stamp>/` (`SUMMARY.md`, `results.json`, `static.json`, per-cell responses); `results.json` is checkpointed after every cell, so an interrupted run is never lost. Continue one with `--resume <dir>` (reuses successful cells, re-runs errored/missing ones — e.g. after an agent runs out of tokens), or turn a partial run into a report offline with `--rescore <dir>`. The launcher takes `-Resume <dir>`. `.local/` is gitignored, so reports stay on the machine that ran them and are never committed. Workspaces are materialized outside the repo so CLAUDE.md/AGENTS.md cannot contaminate arms; reps interleave variants so provider caching hits both alike; medians are reported.

Every scenario is **dry**: the agent plans the route and makes no network or PixelLab call, so the benchmark spends **no PixelLab credits at all** — it needs no `PIXELLAB_SECRET`. Checks accept supported alternative routes and report common routing separately from Pip workflows. Regex matches are screening evidence, not correctness guarantees. Non-`--static` runs still call the agent CLIs themselves (`claude`/`codex`/`opencode`), which consume that provider's tokens — that is the only cost. `--static` calls no model or generation tool; the `mcp-docs` arm fetches documentation.

On Windows, [dev-tools/run-skill-benchmark.ps1](../dev-tools/run-skill-benchmark.ps1) wraps the common presets so you do not have to remember flags. It preflights for `python` and the required agent CLIs and prints the report path when done. Run it with no argument for a menu, or pass a preset:

```powershell
.\dev-tools\run-skill-benchmark.ps1 -Preset static        # free, no CLI calls
.\dev-tools\run-skill-benchmark.ps1 -Preset dry-claude -Reps 2
.\dev-tools\run-skill-benchmark.ps1 -Preset dry-all
.\dev-tools\run-skill-benchmark.ps1 -Preset full          # all agents + variants, dated results
.\dev-tools\run-skill-benchmark.ps1 -Preset full -Resume .local/bench/<stamp>   # continue an interrupted run
```

Keep the [historical benchmark](pixellab-pip-benchmark.md) intact; it has no generated-update markers, so even explicit `--report` refuses to replace its tables. The `full` preset writes new results to its dated `.local/bench/<stamp>/SUMMARY.md`. For an existing separately maintained report with generated markers, explicit `--report FILE` rewrites that block while preserving surrounding prose, which must be reviewed for the new dataset and date. `--rescore <dir> --report FILE` regenerates that block from an existing results dir without re-calling any CLI. Each run also prints its own approximate agent token/cost total at the end.

The `full` preset runs the current scenario list once per selected agent, variant and repetition. It spends no PixelLab generations, but agent-provider token charges apply. Historical runtimes and prices are not a current budget; start with `--static` and scope `--scenarios` before approving a model run. Both repetition defaults are 1.

The scenario list is maintained in the benchmark script (`--list` shows the current set). Regexes screen supported route and constraint signals; they do not prove valid parameters, request fidelity, cheapest plans, safety or usable outputs. Future generated summaries separate common routing from Pip-specific workflows so setup/replay conventions do not inflate MCP comparisons. Current-tree export requires Git and a working tree, includes tracked and nonignored untracked files, and rejects symbolic-link inputs and Windows directory junctions, including linked ancestors. Ordinary cloud placeholder reparse points are not rejected merely for being reparse points. Ignore rules do not exclude already tracked files; this is not a credential scrubber or filesystem sandbox. Static selected-reference estimates omit other mandatory/transitive context and actual token billing; compare those separately. The [evidence review](tools/pixellab-mcp-docs-vs-pip-skill.md) documents the historical benchmark's limitations and the four-arm protocol needed for behavioral comparisons. Agent CLI runs consume model-provider tokens even though no PixelLab generation is executed; obtain a budget before a paid comparison.

## Reference Files

How Pip's progressive-discovery reference system works, the rules every `references/*.md` must follow (one level deep, relative paths, TOC over 100 lines, one canonical home per rule), the cross-client path-resolution caveat behind those rules, and every external source. Sizing lives in its own guide below.

Full guide: [Reference Files](developer/reference-files.md).

## Skill File Sizing

Recommended lengths (lines/tokens) for `SKILL.md` and every `references/*.md`, the authorities behind them, current measurements, and what to do when a file is over. Sizing is a maintainer review signal, not a CI gate.

Full guide: [Skill File Sizing](developer/skill-file-sizing.md).

## Changelog

Record user-facing changes in [CHANGELOG.md](../CHANGELOG.md) ([Keep a Changelog](https://keepachangelog.com/en/1.1.0/) sections: Breaking changes, Added, Changed, Removed, Fixed, Security). Add them under the upcoming version while you work; when releasing, replace `Unreleased` with the release date and add its compare link at the bottom.

## Publishing

Where to list Pip for discovery as both an Agent Skill and an Agent Plugin, prioritized by traffic and effort: which registries auto-index from the repo, which are worth a one-time manual submit or PR, and which are deliberately excluded. Only ClawHub publishes per-release (already automated in [release-skill.yml](../.github/workflows/release-skill.yml)); everything else pulls from GitHub.

Full guide: [Publishing checklist](developer/publishing.md).

## Showcase Site

The website lives in `site/` and is no part of the skill. It needs Node 24: run `npm ci` in that folder, then `npm run dev` to work on it or `npm run build` for the finished site in `site/dist/` (not tracked). Plugin installs copy the whole repository, so keep the folder small: the build takes its art from `docs/showcase/`, the social image from `docs/brand/`, the bark from the skill, and the install texts from `README.md` and `docs/install.md`, and stops when one of those moves. The texts are in `site/src/locales/en.json`; after a change there, update the other languages as `site/src/locales/TRANSLATING.md` says, and run `npm run check:locales`. The day lawn, `site/src/yard/ground-day.png`, is the first set of `tileset-showcase-16px-topdown-atlas.png` with its colors mapped to the page; the doghouse, flowers, and tufts are drawn by the site and are not Pip's output. [Showcase Site](../.github/workflows/site.yml) publishes it from `main` once GitHub Pages is on with GitHub Actions as its source.

## Tileset Research Notes

Live PixelLab tileset experiments that are useful for future routing and simulator work should be saved under `pixellab-pip-generations/` with a short `REPORT.md`, exact requests, raw responses, PixelLab originals, assembled sheets, and any clearly labeled QA derivatives.

Current 1-bit tileset findings live in:

- [PixelLab 1-Bit Tileset Prompt Testing](pixellab/pixellab-1bit-tileset-prompt-testing.md)
- [PixelLab 1-Bit Tileset Optimization Workflow](pixellab/pixellab-1bit-tileset-optimization-workflow.md)
- Local (gitignored, maintainer machine only): `pixellab-pip-generations/rest-1bit-control-validation-20260703/REPORT.md` and `pixellab-pip-generations/1bit-palette-clamp-study-20260703/REPORT.md`.

The key maintainer lesson from the 2026-07-03 REST validation is that `color_image` is not a safe automatic fix for strict black/white tilesets with white transition pixels. In both top-down and sidescroller checks, black/white `color_image` could erase the requested white transition and collapse the result toward black. Preserve this as a routing caution in `skills/pixellab-pip/references/tileset.md`: optimize PixelLab-generated shape and transition placement first, then use palette controls only as a separately verified follow-up or report palette-clamped derivatives as local processing.

The palette-clamp study shows that top-down and sidescroller are at different maturity levels. Top-down REST reference-only output can clamp cleanly because the raw result already contains high-luminance contour pixels. Sidescroller still needs prompt discovery because REST reference-only outputs put the top layer in dark colors that do not survive a clean threshold without adding body noise.

## Repository Layout

```text
README.md
.agents/plugins/marketplace.json
.claude-plugin/marketplace.json
.claude-plugin/plugin.json
.cursor-plugin/marketplace.json
.cursor-plugin/plugin.json
.github/plugin/marketplace.json
gemini-extension.json
GEMINI.md
.codex-plugin/plugin.json
plugin.json
docs/
  showcase/
site/
skills/
  pixellab-pip/
    SKILL.md
    pixellab-pip.json (created on bark toggle)
    assets/
      bark.py
      bark.wav
    blueprints/
    references/
```

The root plugin files are thin wrappers for each agent app. The only runtime skill is `skills/pixellab-pip/SKILL.md`.

`gemini-extension.json` installs PixelLab Pip as a Gemini CLI extension. `GEMINI.md` gives Gemini the invocation context and points back to the same skill contract; it does not create a second Pip skill.

Runtime files:

- `skills/pixellab-pip/SKILL.md` - the canonical skill file (router and contract).
- `skills/pixellab-pip/pixellab-pip.json` - optional user-local bark preference file, created only when bark is toggled.
- `skills/pixellab-pip/assets/` - `bark.py` + `bark.wav` (completion sound), `background_removal.py` (conservative local background removal), and `inspect_images.py` (read-only decoded-frame measurements and explicit size/count checks).
- `skills/pixellab-pip/references/*.md` - progressive-discovery references; SKILL.md's "References" section is the authoritative index of what each file covers. Notable merges: `icon.md` covers both skill/ability and inventory item icons.

# dsh-skills-sh

A DeepSeek Harness (`dsh`) plugin for browsing, installing, updating, and uninstalling skills from [skills.sh](https://www.skills.sh/) directly inside the DSH WebUI Settings panel.

## Install

Run the following command to install the plugin from GitHub into your DSH profile:

```bash
dsh plugin --profile web add github:codingcode1101/dsh-skills-sh
```

> To install into a specific profile, pass `--profile <name>`:
> ```bash
> dsh plugin --profile default add github:codingcode1101/dsh-skills-sh
> ```

## Features

- **WebUI Settings Integration**: Adds an independent **Skills.sh** section to DSH WebUI Settings (`settings.section` slot) with English and Chinese localization.
- **Skills.sh Search**: Search skills by keyword via `https://www.skills.sh/api/search`, displaying skill name, description, source repository, install count, and a direct link to the Skills.sh page.
- **Auto-Discovery by DSH**: Installs skills into `<DSH Skill Root>/<skillId>/SKILL.md` (`$DSH_HOME/skills` or `~/.dsh/skills`), which DSH's `skill-filesystem` watches automatically without modifying DSH source code.
- **Managed Skills Lifecycle**: Lists only skills managed by this plugin (tracked via `.dsh-skills-sh.json`), checks for upstream updates via SHA-256 content comparison, updates in place, and uninstalls cleanly.
- **Safety & Confirmations**:
  - Strict path confinement: validates `skillId`, rejects path traversal (`..`, slashes), and blocks symlink escapes outside `<DSH Skill Root>`.
  - Explicit user confirmation modal before overwrite installation, update, and uninstall.
  - Resilient error handling for loading states, empty results, network failures, duplicate installs (HTTP 409), update failures, and unavailable upstream sources (HTTP 404).

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## Architecture

- `src/core/skills-sh-client.ts` — Queries `https://www.skills.sh/` only (`/api/search` and skill pages) and normalizes `SKILL.md` with YAML frontmatter.
- `src/core/path-safety.ts` — Enforces `<DSH Skill Root>` path confinement and symlink checks.
- `src/core/skill-manager.ts` — Implements install, overwrite, managed listing, update checks, update, and uninstall.
- `src/host/routes.ts` & `src/index.ts` — Registers `/dsh-skills-sh/*` HTTP endpoints on DSH `ctx.webServer`.
- `src/client/index.tsx` & `src/client/i18n.ts` — Renders the DSH WebUI Settings panel via `settings.section`.

## License

MIT

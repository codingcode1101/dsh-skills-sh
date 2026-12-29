# ADR-0001: Skills.sh Data Source, Storage, and Path Confinement

- **Status**: Accepted
- **Date**: 2026-12-29

## Context

The plugin must allow users to search and install skills from `https://www.skills.sh/`, list locally managed skills, check for updates, and uninstall them from DSH WebUI Settings without modifying DSH source code.

## Decisions

1. **Strict Online Source (`https://www.skills.sh/` only)**:
   - Search uses `GET https://www.skills.sh/api/search?q=<keyword>`, which returns `id`, `source`, `skillId`, `name`, and `installs`.
   - Skill metadata (`description`) and `SKILL.md` content are fetched from the skill's `https://www.skills.sh/<id>` page HTML and converted into clean Markdown with YAML frontmatter (`name`, `description`). No third-party hosts (e.g., raw GitHub) are contacted.
2. **DSH Discovery & Directory Layout**:
   - Skills are installed into `<DSH Skill Root>/<skillId>/SKILL.md` where `<DSH Skill Root>` is `path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'skills')`.
   - `@deepseek-ai/dsh-skill-filesystem` watches `~/.dsh/skills` (`user-dsh` source) and automatically discovers any valid `<skillId>/SKILL.md` directory without restarting or modifying DSH.
3. **Managed Skill Metadata & Update Detection**:
   - Each installed skill stores `.dsh-skills-sh.json` inside `<DSH Skill Root>/<skillId>/` containing `id`, `skillId`, `name`, `description`, `source`, `installs`, `pageUrl`, `contentHash` (SHA-256 of `SKILL.md`), `installedAt`, and `updatedAt`.
   - Update checks re-fetch `https://www.skills.sh/<id>`, regenerate the normalized `SKILL.md`, and compare its SHA-256 hash against `contentHash` (also detecting `404` / removed upstream source as `source-unavailable`).
4. **Path Confinement**:
   - `skillId` is validated against `/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/` (matching DSH `isSkillName`).
   - All target paths are resolved with `path.resolve` and verified via `fs.realpath` (for existing paths and parent directories) to ensure they never escape `<DSH Skill Root>`.

# Glossary

- **DSH (DeepSeek Harness)**: The host agent runtime and WebUI console that loads Cordis plugins via `dsh plugin`.
- **DSH Skill Root**: The user-level DSH skills directory (`$DSH_HOME/skills`, defaulting to `~/.dsh/skills`), watched by `@deepseek-ai/dsh-skill-filesystem` (`user-dsh` source) so installed skills are automatically discovered by DSH.
- **Skill (`SKILL.md`)**: A directory `<DSH Skill Root>/<skillId>/` containing a `SKILL.md` file with YAML frontmatter (`name`, `description`) and Markdown instructions.
- **Skills.sh Catalog**: The online skill directory at `https://www.skills.sh/`, queried via `/api/search?q=<keyword>` and `/<id>` detail pages.
- **Managed Skill**: A skill installed by `dsh-skills-sh` inside `<DSH Skill Root>/<skillId>/` with a companion `.dsh-skills-sh.json` metadata file recording `id`, `source`, `name`, `description`, `installs`, `pageUrl`, `contentHash`, and `installedAt`/`updatedAt`.
- **Path Confinement**: Enforcing that every read, write, update, and delete operation resolves strictly inside `<DSH Skill Root>` (rejecting `..`, absolute paths, invalid `skillId`, and symlinks escaping `<DSH Skill Root>`).

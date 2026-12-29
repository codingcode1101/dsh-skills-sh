// src/core/skill-manager.ts
import { access, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path2 from "node:path";

// src/core/path-safety.ts
import { lstat, mkdir, realpath } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

// src/core/types.ts
var SkillsShError = class extends Error {
  code;
  status;
  constructor(code, message, status) {
    super(message);
    this.name = "SkillsShError";
    this.code = code;
    this.status = status;
  }
};

// src/core/path-safety.ts
var SKILL_ID_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
function resolveDshSkillRoot(dshHome) {
  const home = dshHome?.trim() || process.env.DSH_HOME?.trim() || path.join(os.homedir(), ".dsh");
  return path.resolve(home, "skills");
}
function validateSkillId(skillId) {
  const trimmed = skillId.trim();
  if (!SKILL_ID_PATTERN.test(trimmed)) {
    throw new SkillsShError(
      "INVALID_SKILL_ID",
      `Invalid skillId "${skillId}". Must match ${SKILL_ID_PATTERN.source}.`
    );
  }
  return trimmed;
}
function isInsideRoot(rootPath, candidatePath) {
  const rel = path.relative(rootPath, candidatePath);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}
async function resolveConfinementTarget(skillRoot, skillId, options = {}) {
  const safeId = validateSkillId(skillId);
  const resolvedRoot = path.resolve(skillRoot);
  if (options.ensureRoot) {
    await mkdir(resolvedRoot, { recursive: true });
  }
  let rootRealPath = resolvedRoot;
  try {
    const rootStat = await lstat(resolvedRoot);
    if (rootStat.isSymbolicLink()) {
      rootRealPath = await realpath(resolvedRoot);
    } else {
      rootRealPath = await realpath(resolvedRoot);
    }
  } catch (error) {
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
  const targetPath = path.resolve(rootRealPath, safeId);
  if (!isInsideRoot(rootRealPath, targetPath)) {
    throw new SkillsShError(
      "PATH_OUTSIDE_ROOT",
      `Target path "${targetPath}" escapes DSH skill root "${rootRealPath}".`
    );
  }
  try {
    const targetStat = await lstat(targetPath);
    if (targetStat.isSymbolicLink()) {
      const targetReal = await realpath(targetPath);
      if (!isInsideRoot(rootRealPath, targetReal)) {
        throw new SkillsShError(
          "PATH_OUTSIDE_ROOT",
          `Symlink target "${targetReal}" escapes DSH skill root "${rootRealPath}".`
        );
      }
    }
  } catch (error) {
    if (error instanceof SkillsShError) throw error;
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
  return { rootRealPath, targetPath };
}
async function assertFileInsideTarget(targetDir, fileName) {
  const filePath = path.resolve(targetDir, fileName);
  if (!isInsideRoot(targetDir, filePath)) {
    throw new SkillsShError(
      "PATH_OUTSIDE_ROOT",
      `File path "${filePath}" escapes skill directory "${targetDir}".`
    );
  }
  try {
    const st = await lstat(filePath);
    if (st.isSymbolicLink()) {
      const real = await realpath(filePath);
      if (!isInsideRoot(targetDir, real)) {
        throw new SkillsShError(
          "PATH_OUTSIDE_ROOT",
          `Symlink file "${real}" escapes skill directory "${targetDir}".`
        );
      }
    }
  } catch (error) {
    if (error instanceof SkillsShError) throw error;
    if (error?.code !== "ENOENT") {
      throw error;
    }
  }
  return filePath;
}

// src/core/skills-sh-client.ts
import { createHash } from "node:crypto";
var SKILLS_SH_ORIGIN = "https://www.skills.sh";
var DEFAULT_TIMEOUT_MS = 12e3;
function decodeHtmlEntities(input) {
  return input.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&nbsp;/g, " ");
}
function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ""));
}
function htmlProseToMarkdown(proseHtml) {
  let text = proseHtml;
  text = text.replace(/<pre[^>]*><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_m, code) => {
    return `
\`\`\`
${decodeHtmlEntities(code).trim()}
\`\`\`

`;
  });
  text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m, level, inner) => {
    const hashes = "#".repeat(Number(level));
    return `
${hashes} ${stripTags(inner).trim()}

`;
  });
  text = text.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_m, inner) => {
    const lines = stripTags(inner).trim().split(/\r?\n/);
    return `
${lines.map((l) => `> ${l.trim()}`).join("\n")}

`;
  });
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, inner) => {
    return `- ${stripTags(inner).trim()}
`;
  });
  text = text.replace(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_m, href, label) => {
    return `[${stripTags(label).trim()}](${decodeHtmlEntities(href)})`;
  });
  text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_m, inner) => {
    return `\`${decodeHtmlEntities(inner)}\``;
  });
  text = text.replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, (_m, inner) => {
    return `**${stripTags(inner).trim()}**`;
  });
  text = text.replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, (_m, inner) => {
    return `*${stripTags(inner).trim()}*`;
  });
  text = text.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_m, inner) => {
    return `${stripTags(inner).trim()}

`;
  });
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = stripTags(text);
  return text.replace(/\n{3,}/g, "\n\n").trim();
}
function extractProseHtml(html) {
  const marker = "prose-code:px-1";
  const markerIdx = html.indexOf(marker);
  if (markerIdx < 0) return "";
  const tagStart = html.indexOf(">", markerIdx);
  if (tagStart < 0) return "";
  const bodyStart = tagStart + 1;
  const endMarkers = ['</div></div></div><div class="lg:col-span-4', "</div></div><aside", "<!--/$-->"];
  let endIdx = -1;
  for (const endMarker of endMarkers) {
    const idx = html.indexOf(endMarker, bodyStart);
    if (idx > bodyStart && (endIdx < 0 || idx < endIdx)) {
      endIdx = idx;
    }
  }
  if (endIdx < 0) {
    endIdx = Math.min(html.length, bodyStart + 4e4);
  }
  return html.slice(bodyStart, endIdx);
}
function yamlQuote(value) {
  const singleLine = value.replace(/\r?\n/g, " ").trim();
  return JSON.stringify(singleLine);
}
function normalizeSkillIdPath(id) {
  const trimmed = id.trim().replace(/^\/+|\/+$/g, "");
  const segments = trimmed.split("/");
  if (segments.length < 2 || segments.some((s) => !s || s === "." || s === ".." || s.includes("\\"))) {
    throw new SkillsShError("INVALID_INPUT", `Invalid skills.sh identifier: "${id}"`);
  }
  const skillId = segments[segments.length - 1];
  const source = segments.slice(0, -1).join("/");
  return { id: trimmed, source, skillId };
}
function computeSkillHash(markdown) {
  return createHash("sha256").update(markdown, "utf8").digest("hex");
}
var SkillsShClient = class {
  fetchImpl;
  origin;
  timeoutMs;
  constructor(options = {}) {
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.origin = (options.origin ?? SKILLS_SH_ORIGIN).replace(/\/+$/, "");
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }
  async fetchWithTimeout(url, init) {
    try {
      return await this.fetchImpl(url, {
        ...init,
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      throw new SkillsShError(
        "NETWORK_ERROR",
        `Failed to reach skills.sh: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
  async searchSkills(query) {
    const trimmed = query.trim();
    if (!trimmed) {
      return [];
    }
    const url = `${this.origin}/api/search?q=${encodeURIComponent(trimmed)}`;
    const res = await this.fetchWithTimeout(url, {
      headers: { accept: "application/json" }
    });
    if (!res.ok) {
      throw new SkillsShError("UPSTREAM_ERROR", `skills.sh search returned HTTP ${res.status}`, res.status);
    }
    const data = await res.json();
    const rawList = Array.isArray(data?.skills) ? data.skills : [];
    return rawList.filter(
      (item) => Boolean(item && typeof item.id === "string" && typeof item.skillId === "string")
    ).map((item) => ({
      id: item.id,
      source: typeof item.source === "string" ? item.source : "",
      skillId: item.skillId,
      name: typeof item.name === "string" ? item.name : item.skillId,
      installs: typeof item.installs === "number" ? item.installs : 0,
      pageUrl: `${this.origin}/${item.id}`
    }));
  }
  async fetchSkillDetail(id, fallbackInstalls) {
    const parsed = normalizeSkillIdPath(id);
    const pageUrl = `${this.origin}/${parsed.id}`;
    const res = await this.fetchWithTimeout(pageUrl, {
      headers: { accept: "text/html,application/xhtml+xml" }
    });
    if (res.status === 404 || res.status === 410) {
      throw new SkillsShError("SOURCE_UNAVAILABLE", `Skill "${parsed.id}" is no longer available on skills.sh`, res.status);
    }
    if (!res.ok) {
      throw new SkillsShError("UPSTREAM_ERROR", `skills.sh page returned HTTP ${res.status}`, res.status);
    }
    const html = await res.text();
    const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ?? html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
    const description = descMatch?.[1] ? decodeHtmlEntities(descMatch[1]).trim() : `Skill ${parsed.skillId} from ${parsed.source}`;
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const titleRaw = titleMatch?.[1] ? decodeHtmlEntities(titleMatch[1]) : "";
    const name2 = titleRaw.includes("\u2014") ? titleRaw.split("\u2014")[0].trim() : parsed.skillId;
    const proseHtml = extractProseHtml(html);
    const bodyMarkdown = proseHtml ? htmlProseToMarkdown(proseHtml) : `# ${name2}

${description}`;
    if (!proseHtml && !descMatch) {
      throw new SkillsShError("SOURCE_UNAVAILABLE", `Skill "${parsed.id}" page did not contain skill content`);
    }
    const skillMarkdown = `---
name: ${parsed.skillId}
description: ${yamlQuote(description)}
---

${bodyMarkdown}
`;
    const contentHash = computeSkillHash(skillMarkdown);
    return {
      id: parsed.id,
      source: parsed.source,
      skillId: parsed.skillId,
      name: name2,
      description,
      installs: fallbackInstalls,
      pageUrl,
      skillMarkdown,
      contentHash
    };
  }
};

// src/core/skill-manager.ts
var METADATA_FILE = ".dsh-skills-sh.json";
var SKILL_FILE = "SKILL.md";
var SkillManager = class {
  skillRoot;
  client;
  constructor(options = {}) {
    this.skillRoot = options.skillRoot ? path2.resolve(options.skillRoot) : resolveDshSkillRoot(options.dshHome);
    this.client = options.client ?? new SkillsShClient();
  }
  async searchSkills(query) {
    const [results, installed] = await Promise.all([
      this.client.searchSkills(query),
      this.listInstalled()
    ]);
    const installedIds = new Set(installed.map((item) => item.id));
    return results.map((item) => ({
      ...item,
      installed: installedIds.has(item.id)
    }));
  }
  async getSkillDetail(id, installs) {
    return this.client.fetchSkillDetail(id, installs);
  }
  async listInstalled() {
    let entries;
    try {
      entries = await readdir(this.skillRoot, { withFileTypes: true });
    } catch (error) {
      if (error?.code === "ENOENT") {
        return [];
      }
      throw error;
    }
    const records = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      try {
        const { targetPath } = await resolveConfinementTarget(this.skillRoot, entry.name);
        const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE);
        const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE);
        await access(skillPath);
        const raw = await readFile(metaPath, "utf8");
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.id === "string" && typeof parsed.skillId === "string") {
          records.push(parsed);
        }
      } catch {
      }
    }
    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  async installSkill(input) {
    const detail = await this.client.fetchSkillDetail(input.id, input.installs);
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, detail.skillId, {
      ensureRoot: true
    });
    const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE);
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE);
    let exists = false;
    try {
      await access(targetPath);
      exists = true;
    } catch {
      exists = false;
    }
    if (exists && !input.overwrite) {
      throw new SkillsShError(
        "ALREADY_INSTALLED",
        `Skill "${detail.skillId}" is already installed. Confirm overwrite to replace it.`
      );
    }
    const { mkdir: mkdir2 } = await import("node:fs/promises");
    await mkdir2(targetPath, { recursive: true });
    let previousInstalledAt;
    if (exists) {
      try {
        const prev = JSON.parse(await readFile(metaPath, "utf8"));
        previousInstalledAt = typeof prev.installedAt === "string" ? prev.installedAt : void 0;
      } catch {
      }
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const record = {
      id: detail.id,
      skillId: detail.skillId,
      name: detail.name,
      description: detail.description,
      source: detail.source,
      installs: input.installs ?? detail.installs ?? 0,
      pageUrl: detail.pageUrl,
      contentHash: detail.contentHash,
      installedAt: previousInstalledAt ?? now,
      updatedAt: now
    };
    await writeFile(skillPath, detail.skillMarkdown, "utf8");
    await writeFile(metaPath, JSON.stringify(record, null, 2) + "\n", "utf8");
    return record;
  }
  async checkUpdates(skillIds) {
    const installed = await this.listInstalled();
    const targetSet = skillIds?.length ? new Set(skillIds) : void 0;
    const targets = targetSet ? installed.filter((item) => targetSet.has(item.skillId)) : installed;
    const results = [];
    for (const record of targets) {
      try {
        const detail = await this.client.fetchSkillDetail(record.id, record.installs);
        const changed = detail.contentHash !== record.contentHash || detail.description !== record.description;
        results.push({
          skillId: record.skillId,
          id: record.id,
          name: record.name,
          status: changed ? "update-available" : "up-to-date",
          currentHash: record.contentHash,
          remoteHash: detail.contentHash,
          remoteDescription: detail.description
        });
      } catch (error) {
        if (error instanceof SkillsShError && error.code === "SOURCE_UNAVAILABLE") {
          results.push({
            skillId: record.skillId,
            id: record.id,
            name: record.name,
            status: "source-unavailable",
            currentHash: record.contentHash,
            errorCode: error.code,
            message: error.message
          });
        } else {
          const code = error instanceof SkillsShError ? error.code : "NETWORK_ERROR";
          results.push({
            skillId: record.skillId,
            id: record.id,
            name: record.name,
            status: "error",
            currentHash: record.contentHash,
            errorCode: code,
            message: error instanceof Error ? error.message : String(error)
          });
        }
      }
    }
    return results;
  }
  async updateSkill(skillId) {
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, skillId);
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE);
    const skillPath = await assertFileInsideTarget(targetPath, SKILL_FILE);
    let current;
    try {
      current = JSON.parse(await readFile(metaPath, "utf8"));
    } catch {
      throw new SkillsShError("NOT_INSTALLED", `Managed skill "${skillId}" is not installed.`);
    }
    let detail;
    try {
      detail = await this.client.fetchSkillDetail(current.id, current.installs);
    } catch (error) {
      if (error instanceof SkillsShError) throw error;
      throw new SkillsShError(
        "UPDATE_FAILED",
        `Failed to update "${skillId}": ${error instanceof Error ? error.message : String(error)}`
      );
    }
    const updated = {
      ...current,
      name: detail.name,
      description: detail.description,
      pageUrl: detail.pageUrl,
      contentHash: detail.contentHash,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    await writeFile(skillPath, detail.skillMarkdown, "utf8");
    await writeFile(metaPath, JSON.stringify(updated, null, 2) + "\n", "utf8");
    return updated;
  }
  async uninstallSkill(skillId) {
    const { targetPath } = await resolveConfinementTarget(this.skillRoot, skillId);
    const metaPath = await assertFileInsideTarget(targetPath, METADATA_FILE);
    try {
      await access(metaPath);
    } catch {
      throw new SkillsShError("NOT_INSTALLED", `Managed skill "${skillId}" is not installed.`);
    }
    await rm(targetPath, { recursive: true, force: false });
    return { skillId, removed: true };
  }
};

// src/host/routes.ts
var MAX_BODY_BYTES = 1024 * 1024;
function statusForErrorCode(code) {
  switch (code) {
    case "INVALID_INPUT":
    case "INVALID_SKILL_ID":
    case "PATH_OUTSIDE_ROOT":
      return 400;
    case "NOT_INSTALLED":
    case "SOURCE_UNAVAILABLE":
      return 404;
    case "ALREADY_INSTALLED":
      return 409;
    case "NETWORK_ERROR":
    case "UPSTREAM_ERROR":
    case "UPDATE_FAILED":
      return 502;
  }
}
function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(body);
}
async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new SkillsShError("INVALID_INPUT", "Request body too large");
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new SkillsShError("INVALID_INPUT", "Invalid JSON request body");
  }
}
function handleError(res, error) {
  if (error instanceof SkillsShError) {
    sendJson(res, statusForErrorCode(error.code), {
      ok: false,
      errorCode: error.code,
      message: error.message
    });
    return;
  }
  sendJson(res, 500, {
    ok: false,
    errorCode: "INTERNAL_ERROR",
    message: error instanceof Error ? error.message : String(error)
  });
}
function requireMethod(req, method) {
  if ((req.method ?? "GET").toUpperCase() !== method) {
    throw new SkillsShError("INVALID_INPUT", `Method ${req.method} not allowed, expected ${method}`);
  }
}
function createHostRoutes(manager) {
  return [
    {
      kind: "exact",
      path: "/dsh-skills-sh/search",
      handler: async (req, res) => {
        try {
          requireMethod(req, "GET");
          const url = new URL(req.url ?? "/", "http://localhost");
          const q = url.searchParams.get("q") ?? "";
          const items = await manager.searchSkills(q);
          sendJson(res, 200, { ok: true, items, skillRoot: manager.skillRoot });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/detail",
      handler: async (req, res) => {
        try {
          requireMethod(req, "GET");
          const url = new URL(req.url ?? "/", "http://localhost");
          const id = url.searchParams.get("id") ?? "";
          if (!id.trim()) {
            throw new SkillsShError("INVALID_INPUT", "Missing required query parameter: id");
          }
          const detail = await manager.getSkillDetail(id);
          sendJson(res, 200, { ok: true, detail });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/installed",
      handler: async (req, res) => {
        try {
          requireMethod(req, "GET");
          const items = await manager.listInstalled();
          sendJson(res, 200, { ok: true, items, skillRoot: manager.skillRoot });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/install",
      handler: async (req, res) => {
        try {
          requireMethod(req, "POST");
          const body = await readJsonBody(req);
          if (!body.id || typeof body.id !== "string") {
            throw new SkillsShError("INVALID_INPUT", "Missing required field: id");
          }
          const record = await manager.installSkill({
            id: body.id,
            overwrite: Boolean(body.overwrite),
            installs: typeof body.installs === "number" ? body.installs : void 0
          });
          sendJson(res, 200, { ok: true, record });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/check-updates",
      handler: async (req, res) => {
        try {
          requireMethod(req, "POST");
          const body = await readJsonBody(req);
          const results = await manager.checkUpdates(
            Array.isArray(body.skillIds) ? body.skillIds : void 0
          );
          sendJson(res, 200, { ok: true, results });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/update",
      handler: async (req, res) => {
        try {
          requireMethod(req, "POST");
          const body = await readJsonBody(req);
          if (!body.skillId || typeof body.skillId !== "string") {
            throw new SkillsShError("INVALID_INPUT", "Missing required field: skillId");
          }
          const record = await manager.updateSkill(body.skillId);
          sendJson(res, 200, { ok: true, record });
        } catch (error) {
          handleError(res, error);
        }
      }
    },
    {
      kind: "exact",
      path: "/dsh-skills-sh/uninstall",
      handler: async (req, res) => {
        try {
          requireMethod(req, "POST");
          const body = await readJsonBody(req);
          if (!body.skillId || typeof body.skillId !== "string") {
            throw new SkillsShError("INVALID_INPUT", "Missing required field: skillId");
          }
          const result = await manager.uninstallSkill(body.skillId);
          sendJson(res, 200, { ok: true, result });
        } catch (error) {
          handleError(res, error);
        }
      }
    }
  ];
}

// src/index.ts
var name = "dsh-skills-sh";
function apply(ctx) {
  const manager = new SkillManager();
  ctx.inject(["webServer"], (webCtx) => {
    for (const route of createHostRoutes(manager)) {
      webCtx.webServer.register(route);
    }
  });
}
export {
  SkillManager,
  SkillsShClient,
  SkillsShError,
  apply,
  name
};

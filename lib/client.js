window.__ModuleLoader__.load({
  id: "dsh-skills-sh",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  SkillsShSettingsSection: () => SkillsShSettingsSection,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = __toESM(require("react"), 1);

// src/client/i18n.ts
var NS = "dshSkillsSh";
var DICT = {
  zh: {
    "nav.label": "Skills.sh \u6280\u80FD",
    "header.title": "Skills.sh \u6280\u80FD\u7BA1\u7406",
    "header.subtitle": "\u4ECE skills.sh \u6D4F\u89C8\u3001\u5B89\u88C5\u3001\u66F4\u65B0\u4E0E\u5378\u8F7D\u672C\u673A DSH \u6280\u80FD",
    "header.rootLabel": "DSH \u6280\u80FD\u76EE\u5F55\uFF1A",
    "tab.browse": "\u6D4F\u89C8 Skills.sh",
    "tab.installed": "\u5DF2\u5B89\u88C5\u6280\u80FD",
    "search.placeholder": "\u8F93\u5165\u5173\u952E\u8BCD\u641C\u7D22 skills.sh\uFF08\u4F8B\u5982 react, find-skills, python\uFF09",
    "search.button": "\u641C\u7D22",
    "search.searching": "\u641C\u7D22\u4E2D\u2026",
    "search.emptyPrompt": "\u8F93\u5165\u5173\u952E\u8BCD\u641C\u7D22 skills.sh \u4E0A\u7684\u516C\u5F00\u6280\u80FD\u3002",
    "search.emptyResult": "\u672A\u627E\u5230\u5339\u914D\u7684\u6280\u80FD\uFF0C\u8BF7\u5C1D\u8BD5\u5176\u4ED6\u5173\u952E\u8BCD\u3002",
    "skill.source": "\u6765\u6E90",
    "skill.installs": "\u5B89\u88C5\u91CF",
    "skill.openPage": "Skills.sh \u9875\u9762",
    "skill.loadingDesc": "\u6B63\u5728\u52A0\u8F7D\u7B80\u4ECB\u2026",
    "skill.installedBadge": "\u5DF2\u5B89\u88C5",
    "skill.install": "\u5B89\u88C5",
    "skill.reinstall": "\u8986\u76D6\u5B89\u88C5",
    "skill.installing": "\u5B89\u88C5\u4E2D\u2026",
    "installed.loading": "\u6B63\u5728\u52A0\u8F7D\u672C\u673A\u6280\u80FD\u2026",
    "installed.empty": "\u6682\u65E0\u7531\u672C\u63D2\u4EF6\u7BA1\u7406\u7684\u672C\u673A\u6280\u80FD\u3002",
    "installed.checkUpdates": "\u68C0\u67E5\u66F4\u65B0",
    "installed.checking": "\u68C0\u67E5\u4E2D\u2026",
    "installed.update": "\u66F4\u65B0",
    "installed.updating": "\u66F4\u65B0\u4E2D\u2026",
    "installed.uninstall": "\u5378\u8F7D",
    "installed.uninstalling": "\u5378\u8F7D\u4E2D\u2026",
    "status.upToDate": "\u5DF2\u662F\u6700\u65B0",
    "status.updateAvailable": "\u6709\u53EF\u7528\u66F4\u65B0",
    "status.sourceUnavailable": "\u6765\u6E90\u5931\u6548",
    "status.checkError": "\u68C0\u67E5\u5931\u8D25",
    "confirm.overwriteTitle": "\u786E\u8BA4\u8986\u76D6\u5B89\u88C5",
    "confirm.overwriteDesc": '\u6280\u80FD "{name}" \u5DF2\u5B58\u5728\u4E8E\u672C\u673A DSH \u6280\u80FD\u76EE\u5F55\u4E2D\u3002\u7EE7\u7EED\u64CD\u4F5C\u5C06\u8986\u76D6\u73B0\u6709\u7684 SKILL.md \u4E0E\u5143\u6570\u636E\uFF0C\u662F\u5426\u786E\u8BA4\uFF1F',
    "confirm.updateTitle": "\u786E\u8BA4\u66F4\u65B0\u6280\u80FD",
    "confirm.updateDesc": '\u5C06\u4ECE skills.sh \u62C9\u53D6 "{name}" \u7684\u6700\u65B0\u7248\u672C\u5E76\u66FF\u6362\u672C\u673A\u6587\u4EF6\uFF0C\u662F\u5426\u786E\u8BA4\uFF1F',
    "confirm.uninstallTitle": "\u786E\u8BA4\u5378\u8F7D\u6280\u80FD",
    "confirm.uninstallDesc": '\u5C06\u4ECE DSH \u6280\u80FD\u76EE\u5F55\u4E2D\u6C38\u4E45\u5220\u9664 "{name}"\uFF0C\u662F\u5426\u786E\u8BA4\uFF1F',
    "confirm.cancel": "\u53D6\u6D88",
    "confirm.confirm": "\u786E\u8BA4\u6267\u884C",
    "error.NETWORK_ERROR": "\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF0C\u65E0\u6CD5\u8FDE\u63A5 skills.sh\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002",
    "error.UPSTREAM_ERROR": "skills.sh \u670D\u52A1\u8FD4\u56DE\u5F02\u5E38\u72B6\u6001\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
    "error.SOURCE_UNAVAILABLE": "\u8BE5\u6280\u80FD\u5728 skills.sh \u4E0A\u7684\u6765\u6E90\u5DF2\u5931\u6548\u6216\u88AB\u79FB\u9664\uFF08404\uFF09\u3002",
    "error.ALREADY_INSTALLED": "\u8BE5\u6280\u80FD\u5DF2\u5B89\u88C5\uFF0C\u8BF7\u786E\u8BA4\u662F\u5426\u8986\u76D6\u5B89\u88C5\u3002",
    "error.NOT_INSTALLED": "\u672C\u673A\u672A\u627E\u5230\u8BE5\u63D2\u4EF6\u7BA1\u7406\u7684\u6280\u80FD\u3002",
    "error.UPDATE_FAILED": "\u6280\u80FD\u66F4\u65B0\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u672C\u5730\u539F\u6709\u6587\u4EF6\u3002",
    "error.INVALID_SKILL_ID": "\u6280\u80FD ID \u4E0D\u5408\u6CD5\uFF0C\u5DF2\u963B\u6B62\u5199\u5165\u64CD\u4F5C\u3002",
    "error.PATH_OUTSIDE_ROOT": "\u68C0\u6D4B\u5230\u8D8A\u754C\u8DEF\u5F84\u64CD\u4F5C\uFF0C\u5DF2\u88AB\u5B89\u5168\u7B56\u7565\u62E6\u622A\u3002",
    "error.unknown": "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
    "toast.installed": '\u5DF2\u5B89\u88C5\u6280\u80FD "{name}"\uFF0CDSH \u5C06\u81EA\u52A8\u53D1\u73B0\u8BE5\u6280\u80FD\u3002',
    "toast.updated": '\u5DF2\u66F4\u65B0\u6280\u80FD "{name}"\u3002',
    "toast.uninstalled": '\u5DF2\u5378\u8F7D\u6280\u80FD "{name}"\u3002',
    "toast.updatesChecked": "\u5DF2\u5B8C\u6210 {count} \u4E2A\u6280\u80FD\u7684\u66F4\u65B0\u68C0\u67E5\u3002"
  },
  en: {
    "nav.label": "Skills.sh",
    "header.title": "Skills.sh Manager",
    "header.subtitle": "Browse, install, update, and uninstall Skills.sh skills in DSH",
    "header.rootLabel": "DSH Skill Root: ",
    "tab.browse": "Browse Skills.sh",
    "tab.installed": "Installed Skills",
    "search.placeholder": "Search skills.sh by keyword (e.g. react, find-skills, python)",
    "search.button": "Search",
    "search.searching": "Searching\u2026",
    "search.emptyPrompt": "Enter a keyword to search public skills on skills.sh.",
    "search.emptyResult": "No matching skills found. Try another keyword.",
    "skill.source": "Source",
    "skill.installs": "Installs",
    "skill.openPage": "Skills.sh Page",
    "skill.loadingDesc": "Loading description\u2026",
    "skill.installedBadge": "Installed",
    "skill.install": "Install",
    "skill.reinstall": "Overwrite",
    "skill.installing": "Installing\u2026",
    "installed.loading": "Loading managed skills\u2026",
    "installed.empty": "No local skills managed by this plugin yet.",
    "installed.checkUpdates": "Check Updates",
    "installed.checking": "Checking\u2026",
    "installed.update": "Update",
    "installed.updating": "Updating\u2026",
    "installed.uninstall": "Uninstall",
    "installed.uninstalling": "Uninstalling\u2026",
    "status.upToDate": "Up to date",
    "status.updateAvailable": "Update available",
    "status.sourceUnavailable": "Source unavailable",
    "status.checkError": "Check failed",
    "confirm.overwriteTitle": "Confirm Overwrite Install",
    "confirm.overwriteDesc": 'Skill "{name}" is already installed in your DSH skill directory. Overwriting will replace its SKILL.md and metadata. Continue?',
    "confirm.updateTitle": "Confirm Skill Update",
    "confirm.updateDesc": 'Fetch the latest version of "{name}" from skills.sh and replace the local copy?',
    "confirm.uninstallTitle": "Confirm Uninstall",
    "confirm.uninstallDesc": 'Permanently remove "{name}" from your DSH skill directory?',
    "confirm.cancel": "Cancel",
    "confirm.confirm": "Confirm",
    "error.NETWORK_ERROR": "Network error while reaching skills.sh. Please check your connection and retry.",
    "error.UPSTREAM_ERROR": "skills.sh returned an unexpected error. Please try again later.",
    "error.SOURCE_UNAVAILABLE": "This skill source is no longer available on skills.sh (404).",
    "error.ALREADY_INSTALLED": "This skill is already installed. Confirm overwrite to replace it.",
    "error.NOT_INSTALLED": "Managed skill not found on disk.",
    "error.UPDATE_FAILED": "Skill update failed. Your existing local skill files were preserved.",
    "error.INVALID_SKILL_ID": "Invalid skill ID. Operation blocked.",
    "error.PATH_OUTSIDE_ROOT": "Path escapes DSH skill directory. Operation blocked.",
    "error.unknown": "Operation failed. Please try again.",
    "toast.installed": 'Installed "{name}". DSH will discover it automatically.',
    "toast.updated": 'Updated "{name}".',
    "toast.uninstalled": 'Uninstalled "{name}".',
    "toast.updatesChecked": "Checked updates for {count} skill(s)."
  }
};
function detectFallbackLocale() {
  if (typeof document !== "undefined") {
    const lang = document.documentElement?.lang?.toLowerCase() ?? "";
    if (lang.startsWith("zh")) return "zh";
    if (lang.startsWith("en")) return "en";
  }
  if (typeof navigator !== "undefined" && navigator.language) {
    return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  }
  return "zh";
}
function formatMessage(template, vars) {
  if (!vars) return template;
  return template.replace(
    /\{(\w+)\}/g,
    (_m, key) => vars[key] !== void 0 ? String(vars[key]) : `{${key}}`
  );
}

// src/client/index.tsx
async function apiRequest(url, init) {
  let res;
  try {
    res = await fetch(url, init);
  } catch {
    throw { errorCode: "NETWORK_ERROR", message: "Network request failed" };
  }
  const data = await res.json();
  if (!res.ok || data.ok === false) {
    throw {
      errorCode: data.errorCode ?? "UPSTREAM_ERROR",
      message: data.message ?? `HTTP ${res.status}`
    };
  }
  return data;
}
var S = {
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%",
    padding: "8px 0 24px",
    boxSizing: "border-box"
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    paddingBottom: "12px",
    borderBottom: "1px solid var(--dsw-alias-border-l2, #e1e5ee)"
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: "var(--dsw-alias-label-primary, inherit)",
    margin: 0
  },
  subtitle: {
    fontSize: "13px",
    color: "var(--dsw-alias-label-secondary, #6b7280)",
    margin: 0
  },
  rootPath: {
    fontSize: "12px",
    color: "var(--dsw-alias-label-secondary, #6b7280)",
    fontFamily: "monospace",
    marginTop: "4px"
  },
  tabs: {
    display: "flex",
    gap: "8px",
    borderBottom: "1px solid var(--dsw-alias-border-l2, #e1e5ee)",
    paddingBottom: "8px"
  },
  tabBtn: {
    padding: "6px 14px",
    borderRadius: "8px",
    border: "1px solid transparent",
    background: "transparent",
    color: "var(--dsw-alias-label-secondary, #6b7280)",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500
  },
  tabBtnActive: {
    background: "var(--dsw-alias-brand-primary, #4176e6)",
    color: "#ffffff"
  },
  searchRow: {
    display: "flex",
    gap: "8px",
    alignItems: "center"
  },
  input: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid var(--dsw-alias-border-l2, #d1d5db)",
    background: "var(--dsw-alias-bg-primary, transparent)",
    color: "var(--dsw-alias-label-primary, inherit)",
    fontSize: "13px",
    outline: "none"
  },
  primaryBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    border: "none",
    background: "var(--dsw-alias-brand-primary, #4176e6)",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500,
    whiteSpace: "nowrap"
  },
  secondaryBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid var(--dsw-alias-border-l2, #d1d5db)",
    background: "transparent",
    color: "var(--dsw-alias-label-primary, inherit)",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 500,
    whiteSpace: "nowrap"
  },
  dangerBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(220, 38, 38, 0.35)",
    background: "rgba(220, 38, 38, 0.08)",
    color: "#dc2626",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 500,
    whiteSpace: "nowrap"
  },
  bannerError: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(220, 38, 38, 0.35)",
    background: "rgba(220, 38, 38, 0.08)",
    color: "#dc2626",
    fontSize: "13px"
  },
  bannerSuccess: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid rgba(22, 163, 74, 0.35)",
    background: "rgba(22, 163, 74, 0.08)",
    color: "#15803d",
    fontSize: "13px"
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid var(--dsw-alias-border-l2, #e1e5ee)"
  },
  cardMain: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    minWidth: 0,
    flex: 1
  },
  cardTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap"
  },
  cardTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--dsw-alias-label-primary, inherit)"
  },
  badge: {
    fontSize: "11px",
    padding: "2px 7px",
    borderRadius: "999px",
    background: "rgba(65, 118, 230, 0.12)",
    color: "var(--dsw-alias-brand-primary, #4176e6)",
    fontWeight: 500
  },
  badgeWarn: {
    fontSize: "11px",
    padding: "2px 7px",
    borderRadius: "999px",
    background: "rgba(217, 119, 6, 0.14)",
    color: "#b45309",
    fontWeight: 500
  },
  badgeDanger: {
    fontSize: "11px",
    padding: "2px 7px",
    borderRadius: "999px",
    background: "rgba(220, 38, 38, 0.12)",
    color: "#dc2626",
    fontWeight: 500
  },
  cardDesc: {
    fontSize: "12px",
    lineHeight: "18px",
    color: "var(--dsw-alias-label-secondary, #6b7280)"
  },
  cardMeta: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    fontSize: "12px",
    color: "var(--dsw-alias-label-secondary, #6b7280)",
    marginTop: "2px"
  },
  link: {
    color: "var(--dsw-alias-brand-primary, #4176e6)",
    textDecoration: "none"
  },
  cardActions: {
    display: "flex",
    gap: "8px",
    alignItems: "center",
    flexShrink: 0
  },
  emptyState: {
    padding: "24px 12px",
    textAlign: "center",
    fontSize: "13px",
    color: "var(--dsw-alias-label-secondary, #6b7280)"
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999
  },
  modalBox: {
    width: "min(440px, 92vw)",
    padding: "18px 20px",
    borderRadius: "12px",
    background: "var(--dsw-alias-bg-primary, #ffffff)",
    color: "var(--dsw-alias-label-primary, #111827)",
    border: "1px solid var(--dsw-alias-border-l2, #e1e5ee)",
    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.2)",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  modalTitle: {
    fontSize: "15px",
    fontWeight: 600,
    margin: 0
  },
  modalDesc: {
    fontSize: "13px",
    lineHeight: "20px",
    color: "var(--dsw-alias-label-secondary, #4b5563)",
    margin: 0
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
    marginTop: "4px"
  }
};
var translateFn = (key) => {
  const dict = DICT[detectFallbackLocale()];
  return dict[key] ?? key;
};
function formatInstalls(n) {
  return Number.isFinite(n) ? n.toLocaleString() : "0";
}
function SkillsShSettingsSection() {
  const t = translateFn;
  const [activeTab, setActiveTab] = (0, import_react.useState)("browse");
  const [skillRoot, setSkillRoot] = (0, import_react.useState)("");
  const [query, setQuery] = (0, import_react.useState)("find-skills");
  const [hasSearched, setHasSearched] = (0, import_react.useState)(false);
  const [searching, setSearching] = (0, import_react.useState)(false);
  const [searchResults, setSearchResults] = (0, import_react.useState)([]);
  const [descriptions, setDescriptions] = (0, import_react.useState)({});
  const [installedLoading, setInstalledLoading] = (0, import_react.useState)(true);
  const [installedList, setInstalledList] = (0, import_react.useState)([]);
  const [checkingUpdates, setCheckingUpdates] = (0, import_react.useState)(false);
  const [updateMap, setUpdateMap] = (0, import_react.useState)({});
  const [busySkillKey, setBusySkillKey] = (0, import_react.useState)(null);
  const [confirmAction, setConfirmAction] = (0, import_react.useState)(null);
  const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
  const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
  const translateError = (0, import_react.useCallback)((err) => {
    const code = err?.errorCode;
    if (code && t(`error.${code}`) !== `error.${code}`) {
      return t(`error.${code}`);
    }
    return err?.message || t("error.unknown");
  }, [t]);
  const loadInstalled = (0, import_react.useCallback)(async () => {
    setInstalledLoading(true);
    try {
      const data = await apiRequest(
        "/dsh-skills-sh/installed"
      );
      setInstalledList(data.items);
      if (data.skillRoot) setSkillRoot(data.skillRoot);
    } catch (err) {
      setErrorMsg(translateError(err));
    } finally {
      setInstalledLoading(false);
    }
  }, [translateError]);
  const hydrateDescriptions = (0, import_react.useCallback)((items) => {
    const topItems = items.slice(0, 12);
    for (const item of topItems) {
      if (descriptions[item.id]) continue;
      apiRequest(
        `/dsh-skills-sh/detail?id=${encodeURIComponent(item.id)}`
      ).then((res) => {
        setDescriptions((prev) => ({ ...prev, [item.id]: res.detail.description }));
      }).catch(() => {
      });
    }
  }, [descriptions]);
  const runSearch = (0, import_react.useCallback)(async (keyword) => {
    const trimmed = keyword.trim();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!trimmed) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }
    setSearching(true);
    setHasSearched(true);
    try {
      const data = await apiRequest(
        `/dsh-skills-sh/search?q=${encodeURIComponent(trimmed)}`
      );
      setSearchResults(data.items);
      if (data.skillRoot) setSkillRoot(data.skillRoot);
      hydrateDescriptions(data.items);
    } catch (err) {
      setErrorMsg(translateError(err));
    } finally {
      setSearching(false);
    }
  }, [hydrateDescriptions, translateError]);
  (0, import_react.useEffect)(() => {
    void loadInstalled();
    void runSearch("find-skills");
  }, []);
  const performInstall = async (item, overwrite) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusySkillKey(item.id);
    try {
      const data = await apiRequest("/dsh-skills-sh/install", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: item.id, overwrite, installs: item.installs })
      });
      setSuccessMsg(formatMessage(t("toast.installed"), { name: data.record.name }));
      setSearchResults(
        (prev) => prev.map((s) => s.id === item.id ? { ...s, installed: true } : s)
      );
      await loadInstalled();
    } catch (err) {
      const code = err?.errorCode;
      if (code === "ALREADY_INSTALLED" && !overwrite) {
        setConfirmAction({ kind: "overwrite", item });
      } else {
        setErrorMsg(translateError(err));
      }
    } finally {
      setBusySkillKey(null);
    }
  };
  const handleCheckUpdates = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setCheckingUpdates(true);
    try {
      const data = await apiRequest(
        "/dsh-skills-sh/check-updates",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({})
        }
      );
      const nextMap = {};
      for (const item of data.results) {
        nextMap[item.skillId] = item;
      }
      setUpdateMap(nextMap);
      setSuccessMsg(formatMessage(t("toast.updatesChecked"), { count: data.results.length }));
    } catch (err) {
      setErrorMsg(translateError(err));
    } finally {
      setCheckingUpdates(false);
    }
  };
  const performUpdate = async (item) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusySkillKey(item.skillId);
    try {
      const data = await apiRequest("/dsh-skills-sh/update", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skillId: item.skillId })
      });
      setSuccessMsg(formatMessage(t("toast.updated"), { name: data.record.name }));
      setUpdateMap((prev) => ({
        ...prev,
        [item.skillId]: {
          skillId: item.skillId,
          id: item.id,
          name: data.record.name,
          status: "up-to-date",
          currentHash: data.record.contentHash,
          remoteHash: data.record.contentHash
        }
      }));
      await loadInstalled();
    } catch (err) {
      setErrorMsg(translateError(err));
    } finally {
      setBusySkillKey(null);
    }
  };
  const performUninstall = async (item) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusySkillKey(item.skillId);
    try {
      await apiRequest("/dsh-skills-sh/uninstall", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skillId: item.skillId })
      });
      setSuccessMsg(formatMessage(t("toast.uninstalled"), { name: item.name }));
      setSearchResults(
        (prev) => prev.map((s) => s.id === item.id ? { ...s, installed: false } : s)
      );
      setUpdateMap((prev) => {
        const copy = { ...prev };
        delete copy[item.skillId];
        return copy;
      });
      await loadInstalled();
    } catch (err) {
      setErrorMsg(translateError(err));
    } finally {
      setBusySkillKey(null);
    }
  };
  const handleConfirm = () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    if (action.kind === "overwrite") {
      void performInstall(action.item, true);
    } else if (action.kind === "update") {
      void performUpdate(action.item);
    } else if (action.kind === "uninstall") {
      void performUninstall(action.item);
    }
  };
  const confirmDialogProps = (() => {
    if (!confirmAction) return null;
    if (confirmAction.kind === "overwrite") {
      return {
        title: t("confirm.overwriteTitle"),
        desc: formatMessage(t("confirm.overwriteDesc"), { name: confirmAction.item.name })
      };
    }
    if (confirmAction.kind === "update") {
      return {
        title: t("confirm.updateTitle"),
        desc: formatMessage(t("confirm.updateDesc"), { name: confirmAction.item.name })
      };
    }
    return {
      title: t("confirm.uninstallTitle"),
      desc: formatMessage(t("confirm.uninstallDesc"), { name: confirmAction.item.name })
    };
  })();
  return /* @__PURE__ */ import_react.default.createElement("div", { style: S.root, "data-testid": "dsh-skills-sh-root" }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.header }, /* @__PURE__ */ import_react.default.createElement("h2", { style: S.title }, t("header.title")), /* @__PURE__ */ import_react.default.createElement("p", { style: S.subtitle }, t("header.subtitle")), skillRoot ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.rootPath }, t("header.rootLabel"), skillRoot) : null), /* @__PURE__ */ import_react.default.createElement("div", { style: S.tabs }, /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      style: { ...S.tabBtn, ...activeTab === "browse" ? S.tabBtnActive : {} },
      onClick: () => setActiveTab("browse")
    },
    t("tab.browse")
  ), /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      style: { ...S.tabBtn, ...activeTab === "installed" ? S.tabBtnActive : {} },
      onClick: () => setActiveTab("installed")
    },
    `${t("tab.installed")} (${installedList.length})`
  )), errorMsg ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.bannerError }, errorMsg) : null, successMsg ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.bannerSuccess }, successMsg) : null, activeTab === "browse" ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(
    "form",
    {
      style: S.searchRow,
      onSubmit: (e) => {
        e.preventDefault();
        void runSearch(query);
      }
    },
    /* @__PURE__ */ import_react.default.createElement(
      "input",
      {
        type: "text",
        style: S.input,
        value: query,
        placeholder: t("search.placeholder"),
        onChange: (e) => setQuery(e.target.value)
      }
    ),
    /* @__PURE__ */ import_react.default.createElement("button", { type: "submit", style: S.primaryBtn, disabled: searching }, searching ? t("search.searching") : t("search.button"))
  ), searching ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.emptyState }, t("search.searching")) : !hasSearched ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.emptyState }, t("search.emptyPrompt")) : searchResults.length === 0 ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.emptyState }, t("search.emptyResult")) : /* @__PURE__ */ import_react.default.createElement("div", { style: S.list }, searchResults.map((item) => {
    const desc = descriptions[item.id] ?? item.description;
    const isBusy = busySkillKey === item.id;
    return /* @__PURE__ */ import_react.default.createElement("div", { key: item.id, style: S.card }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardMain }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardTitleRow }, /* @__PURE__ */ import_react.default.createElement("span", { style: S.cardTitle }, item.name), item.installed ? /* @__PURE__ */ import_react.default.createElement("span", { style: S.badge }, t("skill.installedBadge")) : null), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardDesc }, desc ?? t("skill.loadingDesc")), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardMeta }, /* @__PURE__ */ import_react.default.createElement("span", null, `${t("skill.source")}: ${item.source}`), /* @__PURE__ */ import_react.default.createElement("span", null, `${t("skill.installs")}: ${formatInstalls(item.installs)}`), /* @__PURE__ */ import_react.default.createElement(
      "a",
      {
        href: item.pageUrl,
        target: "_blank",
        rel: "noreferrer",
        style: S.link
      },
      t("skill.openPage")
    ))), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardActions }, item.installed ? /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        style: S.secondaryBtn,
        disabled: isBusy,
        onClick: () => setConfirmAction({ kind: "overwrite", item })
      },
      isBusy ? t("skill.installing") : t("skill.reinstall")
    ) : /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        style: S.primaryBtn,
        disabled: isBusy,
        onClick: () => void performInstall(item, false)
      },
      isBusy ? t("skill.installing") : t("skill.install")
    )));
  }))) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", justifyContent: "flex-end" } }, /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      style: S.secondaryBtn,
      disabled: checkingUpdates || installedList.length === 0,
      onClick: () => void handleCheckUpdates()
    },
    checkingUpdates ? t("installed.checking") : t("installed.checkUpdates")
  )), installedLoading ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.emptyState }, t("installed.loading")) : installedList.length === 0 ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.emptyState }, t("installed.empty")) : /* @__PURE__ */ import_react.default.createElement("div", { style: S.list }, installedList.map((item) => {
    const check = updateMap[item.skillId];
    const isBusy = busySkillKey === item.skillId;
    return /* @__PURE__ */ import_react.default.createElement("div", { key: item.skillId, style: S.card }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardMain }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardTitleRow }, /* @__PURE__ */ import_react.default.createElement("span", { style: S.cardTitle }, item.name), check?.status === "up-to-date" ? /* @__PURE__ */ import_react.default.createElement("span", { style: S.badge }, t("status.upToDate")) : null, check?.status === "update-available" ? /* @__PURE__ */ import_react.default.createElement("span", { style: S.badgeWarn }, t("status.updateAvailable")) : null, check?.status === "source-unavailable" ? /* @__PURE__ */ import_react.default.createElement("span", { style: S.badgeDanger }, t("status.sourceUnavailable")) : null, check?.status === "error" ? /* @__PURE__ */ import_react.default.createElement("span", { style: S.badgeDanger }, t("status.checkError")) : null), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardDesc }, item.description), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardMeta }, /* @__PURE__ */ import_react.default.createElement("span", null, `${t("skill.source")}: ${item.source}`), /* @__PURE__ */ import_react.default.createElement("span", null, `${t("skill.installs")}: ${formatInstalls(item.installs)}`), /* @__PURE__ */ import_react.default.createElement(
      "a",
      {
        href: item.pageUrl,
        target: "_blank",
        rel: "noreferrer",
        style: S.link
      },
      t("skill.openPage")
    ))), /* @__PURE__ */ import_react.default.createElement("div", { style: S.cardActions }, check?.status === "update-available" ? /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        style: S.primaryBtn,
        disabled: isBusy,
        onClick: () => setConfirmAction({ kind: "update", item })
      },
      isBusy ? t("installed.updating") : t("installed.update")
    ) : null, /* @__PURE__ */ import_react.default.createElement(
      "button",
      {
        type: "button",
        style: S.dangerBtn,
        disabled: isBusy,
        onClick: () => setConfirmAction({ kind: "uninstall", item })
      },
      isBusy ? t("installed.uninstalling") : t("installed.uninstall")
    )));
  }))), confirmDialogProps ? /* @__PURE__ */ import_react.default.createElement("div", { style: S.modalOverlay, role: "dialog", "aria-modal": "true" }, /* @__PURE__ */ import_react.default.createElement("div", { style: S.modalBox }, /* @__PURE__ */ import_react.default.createElement("h3", { style: S.modalTitle }, confirmDialogProps.title), /* @__PURE__ */ import_react.default.createElement("p", { style: S.modalDesc }, confirmDialogProps.desc), /* @__PURE__ */ import_react.default.createElement("div", { style: S.modalActions }, /* @__PURE__ */ import_react.default.createElement(
    "button",
    {
      type: "button",
      style: S.secondaryBtn,
      onClick: () => setConfirmAction(null)
    },
    t("confirm.cancel")
  ), /* @__PURE__ */ import_react.default.createElement("button", { type: "button", style: S.primaryBtn, onClick: handleConfirm }, t("confirm.confirm"))))) : null);
}
var inject = ["slots"];
function apply(ctx) {
  const localeService = ctx.get("locale");
  if (localeService !== void 0) {
    translateFn = localeService.bind(NS);
    ctx.effect(() => localeService.register(NS, DICT), "dsh-skills-sh: dictionaries");
  }
  ctx.slots.inject("settings.section", () => {
    const spec = {
      name: "settings.section",
      id: "codingcode1101:dsh-skills-sh",
      order: 9e3,
      label: () => translateFn("nav.label")
    };
    if (localeService !== void 0) {
      spec.locale = NS;
    }
    return ctx.slots.register(spec, () => import_react.default.createElement(SkillsShSettingsSection));
  });
}

    return module.exports;
  },
});

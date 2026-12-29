export type LocaleCode = 'zh' | 'en'

export const NS = 'dshSkillsSh'

export const DICT: Record<LocaleCode, Record<string, string>> = {
  zh: {
    'nav.label': 'Skills.sh 技能',
    'header.title': 'Skills.sh 技能管理',
    'header.subtitle': '从 skills.sh 浏览、安装、更新与卸载本机 DSH 技能',
    'header.rootLabel': 'DSH 技能目录：',
    'tab.browse': '浏览 Skills.sh',
    'tab.installed': '已安装技能',
    'search.placeholder': '输入关键词搜索 skills.sh（例如 react, find-skills, python）',
    'search.button': '搜索',
    'search.searching': '搜索中…',
    'search.emptyPrompt': '输入关键词搜索 skills.sh 上的公开技能。',
    'search.emptyResult': '未找到匹配的技能，请尝试其他关键词。',
    'skill.source': '来源',
    'skill.installs': '安装量',
    'skill.openPage': 'Skills.sh 页面',
    'skill.loadingDesc': '正在加载简介…',
    'skill.installedBadge': '已安装',
    'skill.install': '安装',
    'skill.reinstall': '覆盖安装',
    'skill.installing': '安装中…',
    'installed.loading': '正在加载本机技能…',
    'installed.empty': '暂无由本插件管理的本机技能。',
    'installed.checkUpdates': '检查更新',
    'installed.checking': '检查中…',
    'installed.update': '更新',
    'installed.updating': '更新中…',
    'installed.uninstall': '卸载',
    'installed.uninstalling': '卸载中…',
    'status.upToDate': '已是最新',
    'status.updateAvailable': '有可用更新',
    'status.sourceUnavailable': '来源失效',
    'status.checkError': '检查失败',
    'confirm.overwriteTitle': '确认覆盖安装',
    'confirm.overwriteDesc': '技能 "{name}" 已存在于本机 DSH 技能目录中。继续操作将覆盖现有的 SKILL.md 与元数据，是否确认？',
    'confirm.updateTitle': '确认更新技能',
    'confirm.updateDesc': '将从 skills.sh 拉取 "{name}" 的最新版本并替换本机文件，是否确认？',
    'confirm.uninstallTitle': '确认卸载技能',
    'confirm.uninstallDesc': '将从 DSH 技能目录中永久删除 "{name}"，是否确认？',
    'confirm.cancel': '取消',
    'confirm.confirm': '确认执行',
    'error.NETWORK_ERROR': '网络请求失败，无法连接 skills.sh，请检查网络后重试。',
    'error.UPSTREAM_ERROR': 'skills.sh 服务返回异常状态，请稍后重试。',
    'error.SOURCE_UNAVAILABLE': '该技能在 skills.sh 上的来源已失效或被移除（404）。',
    'error.ALREADY_INSTALLED': '该技能已安装，请确认是否覆盖安装。',
    'error.NOT_INSTALLED': '本机未找到该插件管理的技能。',
    'error.UPDATE_FAILED': '技能更新失败，已保留本地原有文件。',
    'error.INVALID_SKILL_ID': '技能 ID 不合法，已阻止写入操作。',
    'error.PATH_OUTSIDE_ROOT': '检测到越界路径操作，已被安全策略拦截。',
    'error.unknown': '操作失败，请稍后重试。',
    'toast.installed': '已安装技能 "{name}"，DSH 将自动发现该技能。',
    'toast.updated': '已更新技能 "{name}"。',
    'toast.uninstalled': '已卸载技能 "{name}"。',
    'toast.updatesChecked': '已完成 {count} 个技能的更新检查。',
  },
  en: {
    'nav.label': 'Skills.sh',
    'header.title': 'Skills.sh Manager',
    'header.subtitle': 'Browse, install, update, and uninstall Skills.sh skills in DSH',
    'header.rootLabel': 'DSH Skill Root: ',
    'tab.browse': 'Browse Skills.sh',
    'tab.installed': 'Installed Skills',
    'search.placeholder': 'Search skills.sh by keyword (e.g. react, find-skills, python)',
    'search.button': 'Search',
    'search.searching': 'Searching…',
    'search.emptyPrompt': 'Enter a keyword to search public skills on skills.sh.',
    'search.emptyResult': 'No matching skills found. Try another keyword.',
    'skill.source': 'Source',
    'skill.installs': 'Installs',
    'skill.openPage': 'Skills.sh Page',
    'skill.loadingDesc': 'Loading description…',
    'skill.installedBadge': 'Installed',
    'skill.install': 'Install',
    'skill.reinstall': 'Overwrite',
    'skill.installing': 'Installing…',
    'installed.loading': 'Loading managed skills…',
    'installed.empty': 'No local skills managed by this plugin yet.',
    'installed.checkUpdates': 'Check Updates',
    'installed.checking': 'Checking…',
    'installed.update': 'Update',
    'installed.updating': 'Updating…',
    'installed.uninstall': 'Uninstall',
    'installed.uninstalling': 'Uninstalling…',
    'status.upToDate': 'Up to date',
    'status.updateAvailable': 'Update available',
    'status.sourceUnavailable': 'Source unavailable',
    'status.checkError': 'Check failed',
    'confirm.overwriteTitle': 'Confirm Overwrite Install',
    'confirm.overwriteDesc': 'Skill "{name}" is already installed in your DSH skill directory. Overwriting will replace its SKILL.md and metadata. Continue?',
    'confirm.updateTitle': 'Confirm Skill Update',
    'confirm.updateDesc': 'Fetch the latest version of "{name}" from skills.sh and replace the local copy?',
    'confirm.uninstallTitle': 'Confirm Uninstall',
    'confirm.uninstallDesc': 'Permanently remove "{name}" from your DSH skill directory?',
    'confirm.cancel': 'Cancel',
    'confirm.confirm': 'Confirm',
    'error.NETWORK_ERROR': 'Network error while reaching skills.sh. Please check your connection and retry.',
    'error.UPSTREAM_ERROR': 'skills.sh returned an unexpected error. Please try again later.',
    'error.SOURCE_UNAVAILABLE': 'This skill source is no longer available on skills.sh (404).',
    'error.ALREADY_INSTALLED': 'This skill is already installed. Confirm overwrite to replace it.',
    'error.NOT_INSTALLED': 'Managed skill not found on disk.',
    'error.UPDATE_FAILED': 'Skill update failed. Your existing local skill files were preserved.',
    'error.INVALID_SKILL_ID': 'Invalid skill ID. Operation blocked.',
    'error.PATH_OUTSIDE_ROOT': 'Path escapes DSH skill directory. Operation blocked.',
    'error.unknown': 'Operation failed. Please try again.',
    'toast.installed': 'Installed "{name}". DSH will discover it automatically.',
    'toast.updated': 'Updated "{name}".',
    'toast.uninstalled': 'Uninstalled "{name}".',
    'toast.updatesChecked': 'Checked updates for {count} skill(s).',
  },
}

export function detectFallbackLocale(): LocaleCode {
  if (typeof document !== 'undefined') {
    const lang = document.documentElement?.lang?.toLowerCase() ?? ''
    if (lang.startsWith('zh')) return 'zh'
    if (lang.startsWith('en')) return 'en'
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
  }
  return 'zh'
}

export function formatMessage(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_m, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`,
  )
}

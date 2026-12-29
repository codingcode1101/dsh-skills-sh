import React, { useCallback, useEffect, useState } from 'react'
import type {
  ManagedSkillRecord,
  SkillSearchItem,
  SkillUpdateCheckItem,
} from '../core/types.js'
import { detectFallbackLocale, DICT, formatMessage, NS } from './i18n.js'

interface LocaleService {
  bind(ns: string): (key: string) => string
  register(ns: string, dict: Record<string, Record<string, string>>): () => void
  getLocale(): { active?: string }
}

interface SlotsService {
  inject(slot: string, fn: () => unknown): void
  register(spec: Record<string, unknown>, render: () => React.ReactNode): unknown
}

interface ClientContext {
  slots: SlotsService
  get<T = unknown>(key: string): T | undefined
  effect(fn: () => () => void, label?: string): void
}

type ConfirmAction =
  | { kind: 'overwrite'; item: SkillSearchItem }
  | { kind: 'update'; item: ManagedSkillRecord }
  | { kind: 'uninstall'; item: ManagedSkillRecord }

interface ApiErrorPayload {
  ok?: false
  errorCode?: string
  message?: string
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, init)
  } catch {
    throw { errorCode: 'NETWORK_ERROR', message: 'Network request failed' }
  }
  const data = (await res.json()) as T & ApiErrorPayload
  if (!res.ok || data.ok === false) {
    throw {
      errorCode: data.errorCode ?? 'UPSTREAM_ERROR',
      message: data.message ?? `HTTP ${res.status}`,
    }
  }
  return data
}

const S: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%',
    padding: '8px 0 24px',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    paddingBottom: '12px',
    borderBottom: '1px solid var(--dsw-alias-border-l2, #e1e5ee)',
  },
  title: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--dsw-alias-label-primary, inherit)',
    margin: 0,
  },
  subtitle: {
    fontSize: '13px',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
    margin: 0,
  },
  rootPath: {
    fontSize: '12px',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
    fontFamily: 'monospace',
    marginTop: '4px',
  },
  tabs: {
    display: 'flex',
    gap: '8px',
    borderBottom: '1px solid var(--dsw-alias-border-l2, #e1e5ee)',
    paddingBottom: '8px',
  },
  tabBtn: {
    padding: '6px 14px',
    borderRadius: '8px',
    border: '1px solid transparent',
    background: 'transparent',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
  },
  tabBtnActive: {
    background: 'var(--dsw-alias-brand-primary, #4176e6)',
    color: '#ffffff',
  },
  searchRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid var(--dsw-alias-border-l2, #d1d5db)',
    background: 'var(--dsw-alias-bg-primary, transparent)',
    color: 'var(--dsw-alias-label-primary, inherit)',
    fontSize: '13px',
    outline: 'none',
  },
  primaryBtn: {
    padding: '8px 14px',
    borderRadius: '8px',
    border: 'none',
    background: 'var(--dsw-alias-brand-primary, #4176e6)',
    color: '#ffffff',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  secondaryBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid var(--dsw-alias-border-l2, #d1d5db)',
    background: 'transparent',
    color: 'var(--dsw-alias-label-primary, inherit)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  dangerBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(220, 38, 38, 0.35)',
    background: 'rgba(220, 38, 38, 0.08)',
    color: '#dc2626',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  bannerError: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(220, 38, 38, 0.35)',
    background: 'rgba(220, 38, 38, 0.08)',
    color: '#dc2626',
    fontSize: '13px',
  },
  bannerSuccess: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid rgba(22, 163, 74, 0.35)',
    background: 'rgba(22, 163, 74, 0.08)',
    color: '#15803d',
    fontSize: '13px',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  card: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid var(--dsw-alias-border-l2, #e1e5ee)',
  },
  cardMain: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minWidth: 0,
    flex: 1,
  },
  cardTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  cardTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--dsw-alias-label-primary, inherit)',
  },
  badge: {
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '999px',
    background: 'rgba(65, 118, 230, 0.12)',
    color: 'var(--dsw-alias-brand-primary, #4176e6)',
    fontWeight: 500,
  },
  badgeWarn: {
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '999px',
    background: 'rgba(217, 119, 6, 0.14)',
    color: '#b45309',
    fontWeight: 500,
  },
  badgeDanger: {
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '999px',
    background: 'rgba(220, 38, 38, 0.12)',
    color: '#dc2626',
    fontWeight: 500,
  },
  cardDesc: {
    fontSize: '12px',
    lineHeight: '18px',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
  },
  cardMeta: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    fontSize: '12px',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
    marginTop: '2px',
  },
  link: {
    color: 'var(--dsw-alias-brand-primary, #4176e6)',
    textDecoration: 'none',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexShrink: 0,
  },
  emptyState: {
    padding: '24px 12px',
    textAlign: 'center',
    fontSize: '13px',
    color: 'var(--dsw-alias-label-secondary, #6b7280)',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  modalBox: {
    width: 'min(440px, 92vw)',
    padding: '18px 20px',
    borderRadius: '12px',
    background: 'var(--dsw-alias-bg-primary, #ffffff)',
    color: 'var(--dsw-alias-label-primary, #111827)',
    border: '1px solid var(--dsw-alias-border-l2, #e1e5ee)',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.2)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  modalTitle: {
    fontSize: '15px',
    fontWeight: 600,
    margin: 0,
  },
  modalDesc: {
    fontSize: '13px',
    lineHeight: '20px',
    color: 'var(--dsw-alias-label-secondary, #4b5563)',
    margin: 0,
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    marginTop: '4px',
  },
}

let translateFn: (key: string) => string = (key) => {
  const dict = DICT[detectFallbackLocale()]
  return dict[key] ?? key
}

function formatInstalls(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString() : '0'
}

export function SkillsShSettingsSection() {
  const t = translateFn
  const [activeTab, setActiveTab] = useState<'browse' | 'installed'>('browse')
  const [skillRoot, setSkillRoot] = useState<string>('')

  const [query, setQuery] = useState<string>('find-skills')
  const [hasSearched, setHasSearched] = useState<boolean>(false)
  const [searching, setSearching] = useState<boolean>(false)
  const [searchResults, setSearchResults] = useState<SkillSearchItem[]>([])
  const [descriptions, setDescriptions] = useState<Record<string, string>>({})

  const [installedLoading, setInstalledLoading] = useState<boolean>(true)
  const [installedList, setInstalledList] = useState<ManagedSkillRecord[]>([])
  const [checkingUpdates, setCheckingUpdates] = useState<boolean>(false)
  const [updateMap, setUpdateMap] = useState<Record<string, SkillUpdateCheckItem>>({})

  const [busySkillKey, setBusySkillKey] = useState<string | null>(null)
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const translateError = useCallback((err: unknown): string => {
    const code = (err as { errorCode?: string })?.errorCode
    if (code && t(`error.${code}`) !== `error.${code}`) {
      return t(`error.${code}`)
    }
    return (err as { message?: string })?.message || t('error.unknown')
  }, [t])

  const loadInstalled = useCallback(async () => {
    setInstalledLoading(true)
    try {
      const data = await apiRequest<{ items: ManagedSkillRecord[]; skillRoot: string }>(
        '/dsh-skills-sh/installed',
      )
      setInstalledList(data.items)
      if (data.skillRoot) setSkillRoot(data.skillRoot)
    } catch (err) {
      setErrorMsg(translateError(err))
    } finally {
      setInstalledLoading(false)
    }
  }, [translateError])

  const hydrateDescriptions = useCallback((items: SkillSearchItem[]) => {
    const topItems = items.slice(0, 12)
    for (const item of topItems) {
      if (descriptions[item.id]) continue
      apiRequest<{ detail: { description: string } }>(
        `/dsh-skills-sh/detail?id=${encodeURIComponent(item.id)}`,
      )
        .then((res) => {
          setDescriptions((prev) => ({ ...prev, [item.id]: res.detail.description }))
        })
        .catch(() => {
          // Keep UI resilient if individual detail fetch fails
        })
    }
  }, [descriptions])

  const runSearch = useCallback(async (keyword: string) => {
    const trimmed = keyword.trim()
    setErrorMsg(null)
    setSuccessMsg(null)
    if (!trimmed) {
      setSearchResults([])
      setHasSearched(false)
      return
    }
    setSearching(true)
    setHasSearched(true)
    try {
      const data = await apiRequest<{ items: SkillSearchItem[]; skillRoot: string }>(
        `/dsh-skills-sh/search?q=${encodeURIComponent(trimmed)}`,
      )
      setSearchResults(data.items)
      if (data.skillRoot) setSkillRoot(data.skillRoot)
      hydrateDescriptions(data.items)
    } catch (err) {
      setErrorMsg(translateError(err))
    } finally {
      setSearching(false)
    }
  }, [hydrateDescriptions, translateError])

  useEffect(() => {
    void loadInstalled()
    void runSearch('find-skills')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const performInstall = async (item: SkillSearchItem, overwrite: boolean) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setBusySkillKey(item.id)
    try {
      const data = await apiRequest<{ record: ManagedSkillRecord }>('/dsh-skills-sh/install', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: item.id, overwrite, installs: item.installs }),
      })
      setSuccessMsg(formatMessage(t('toast.installed'), { name: data.record.name }))
      setSearchResults((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, installed: true } : s)),
      )
      await loadInstalled()
    } catch (err) {
      const code = (err as { errorCode?: string })?.errorCode
      if (code === 'ALREADY_INSTALLED' && !overwrite) {
        setConfirmAction({ kind: 'overwrite', item })
      } else {
        setErrorMsg(translateError(err))
      }
    } finally {
      setBusySkillKey(null)
    }
  }

  const handleCheckUpdates = async () => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setCheckingUpdates(true)
    try {
      const data = await apiRequest<{ results: SkillUpdateCheckItem[] }>(
        '/dsh-skills-sh/check-updates',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({}),
        },
      )
      const nextMap: Record<string, SkillUpdateCheckItem> = {}
      for (const item of data.results) {
        nextMap[item.skillId] = item
      }
      setUpdateMap(nextMap)
      setSuccessMsg(formatMessage(t('toast.updatesChecked'), { count: data.results.length }))
    } catch (err) {
      setErrorMsg(translateError(err))
    } finally {
      setCheckingUpdates(false)
    }
  }

  const performUpdate = async (item: ManagedSkillRecord) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setBusySkillKey(item.skillId)
    try {
      const data = await apiRequest<{ record: ManagedSkillRecord }>('/dsh-skills-sh/update', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ skillId: item.skillId }),
      })
      setSuccessMsg(formatMessage(t('toast.updated'), { name: data.record.name }))
      setUpdateMap((prev) => ({
        ...prev,
        [item.skillId]: {
          skillId: item.skillId,
          id: item.id,
          name: data.record.name,
          status: 'up-to-date',
          currentHash: data.record.contentHash,
          remoteHash: data.record.contentHash,
        },
      }))
      await loadInstalled()
    } catch (err) {
      setErrorMsg(translateError(err))
    } finally {
      setBusySkillKey(null)
    }
  }

  const performUninstall = async (item: ManagedSkillRecord) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    setBusySkillKey(item.skillId)
    try {
      await apiRequest('/dsh-skills-sh/uninstall', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ skillId: item.skillId }),
      })
      setSuccessMsg(formatMessage(t('toast.uninstalled'), { name: item.name }))
      setSearchResults((prev) =>
        prev.map((s) => (s.id === item.id ? { ...s, installed: false } : s)),
      )
      setUpdateMap((prev) => {
        const copy = { ...prev }
        delete copy[item.skillId]
        return copy
      })
      await loadInstalled()
    } catch (err) {
      setErrorMsg(translateError(err))
    } finally {
      setBusySkillKey(null)
    }
  }

  const handleConfirm = () => {
    if (!confirmAction) return
    const action = confirmAction
    setConfirmAction(null)
    if (action.kind === 'overwrite') {
      void performInstall(action.item, true)
    } else if (action.kind === 'update') {
      void performUpdate(action.item)
    } else if (action.kind === 'uninstall') {
      void performUninstall(action.item)
    }
  }

  const confirmDialogProps = (() => {
    if (!confirmAction) return null
    if (confirmAction.kind === 'overwrite') {
      return {
        title: t('confirm.overwriteTitle'),
        desc: formatMessage(t('confirm.overwriteDesc'), { name: confirmAction.item.name }),
      }
    }
    if (confirmAction.kind === 'update') {
      return {
        title: t('confirm.updateTitle'),
        desc: formatMessage(t('confirm.updateDesc'), { name: confirmAction.item.name }),
      }
    }
    return {
      title: t('confirm.uninstallTitle'),
      desc: formatMessage(t('confirm.uninstallDesc'), { name: confirmAction.item.name }),
    }
  })()

  return (
    <div style={S.root} data-testid="dsh-skills-sh-root">
      <div style={S.header}>
        <h2 style={S.title}>{t('header.title')}</h2>
        <p style={S.subtitle}>{t('header.subtitle')}</p>
        {skillRoot ? (
          <div style={S.rootPath}>
            {t('header.rootLabel')}
            {skillRoot}
          </div>
        ) : null}
      </div>

      <div style={S.tabs}>
        <button
          type="button"
          style={{ ...S.tabBtn, ...(activeTab === 'browse' ? S.tabBtnActive : {}) }}
          onClick={() => setActiveTab('browse')}
        >
          {t('tab.browse')}
        </button>
        <button
          type="button"
          style={{ ...S.tabBtn, ...(activeTab === 'installed' ? S.tabBtnActive : {}) }}
          onClick={() => setActiveTab('installed')}
        >
          {`${t('tab.installed')} (${installedList.length})`}
        </button>
      </div>

      {errorMsg ? <div style={S.bannerError}>{errorMsg}</div> : null}
      {successMsg ? <div style={S.bannerSuccess}>{successMsg}</div> : null}

      {activeTab === 'browse' ? (
        <>
          <form
            style={S.searchRow}
            onSubmit={(e) => {
              e.preventDefault()
              void runSearch(query)
            }}
          >
            <input
              type="text"
              style={S.input}
              value={query}
              placeholder={t('search.placeholder')}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" style={S.primaryBtn} disabled={searching}>
              {searching ? t('search.searching') : t('search.button')}
            </button>
          </form>

          {searching ? (
            <div style={S.emptyState}>{t('search.searching')}</div>
          ) : !hasSearched ? (
            <div style={S.emptyState}>{t('search.emptyPrompt')}</div>
          ) : searchResults.length === 0 ? (
            <div style={S.emptyState}>{t('search.emptyResult')}</div>
          ) : (
            <div style={S.list}>
              {searchResults.map((item) => {
                const desc = descriptions[item.id] ?? item.description
                const isBusy = busySkillKey === item.id
                return (
                  <div key={item.id} style={S.card}>
                    <div style={S.cardMain}>
                      <div style={S.cardTitleRow}>
                        <span style={S.cardTitle}>{item.name}</span>
                        {item.installed ? (
                          <span style={S.badge}>{t('skill.installedBadge')}</span>
                        ) : null}
                      </div>
                      <div style={S.cardDesc}>
                        {desc ?? t('skill.loadingDesc')}
                      </div>
                      <div style={S.cardMeta}>
                        <span>{`${t('skill.source')}: ${item.source}`}</span>
                        <span>{`${t('skill.installs')}: ${formatInstalls(item.installs)}`}</span>
                        <a
                          href={item.pageUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={S.link}
                        >
                          {t('skill.openPage')}
                        </a>
                      </div>
                    </div>
                    <div style={S.cardActions}>
                      {item.installed ? (
                        <button
                          type="button"
                          style={S.secondaryBtn}
                          disabled={isBusy}
                          onClick={() => setConfirmAction({ kind: 'overwrite', item })}
                        >
                          {isBusy ? t('skill.installing') : t('skill.reinstall')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          style={S.primaryBtn}
                          disabled={isBusy}
                          onClick={() => void performInstall(item, false)}
                        >
                          {isBusy ? t('skill.installing') : t('skill.install')}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              style={S.secondaryBtn}
              disabled={checkingUpdates || installedList.length === 0}
              onClick={() => void handleCheckUpdates()}
            >
              {checkingUpdates ? t('installed.checking') : t('installed.checkUpdates')}
            </button>
          </div>

          {installedLoading ? (
            <div style={S.emptyState}>{t('installed.loading')}</div>
          ) : installedList.length === 0 ? (
            <div style={S.emptyState}>{t('installed.empty')}</div>
          ) : (
            <div style={S.list}>
              {installedList.map((item) => {
                const check = updateMap[item.skillId]
                const isBusy = busySkillKey === item.skillId
                return (
                  <div key={item.skillId} style={S.card}>
                    <div style={S.cardMain}>
                      <div style={S.cardTitleRow}>
                        <span style={S.cardTitle}>{item.name}</span>
                        {check?.status === 'up-to-date' ? (
                          <span style={S.badge}>{t('status.upToDate')}</span>
                        ) : null}
                        {check?.status === 'update-available' ? (
                          <span style={S.badgeWarn}>{t('status.updateAvailable')}</span>
                        ) : null}
                        {check?.status === 'source-unavailable' ? (
                          <span style={S.badgeDanger}>{t('status.sourceUnavailable')}</span>
                        ) : null}
                        {check?.status === 'error' ? (
                          <span style={S.badgeDanger}>{t('status.checkError')}</span>
                        ) : null}
                      </div>
                      <div style={S.cardDesc}>{item.description}</div>
                      <div style={S.cardMeta}>
                        <span>{`${t('skill.source')}: ${item.source}`}</span>
                        <span>{`${t('skill.installs')}: ${formatInstalls(item.installs)}`}</span>
                        <a
                          href={item.pageUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={S.link}
                        >
                          {t('skill.openPage')}
                        </a>
                      </div>
                    </div>
                    <div style={S.cardActions}>
                      {check?.status === 'update-available' ? (
                        <button
                          type="button"
                          style={S.primaryBtn}
                          disabled={isBusy}
                          onClick={() => setConfirmAction({ kind: 'update', item })}
                        >
                          {isBusy ? t('installed.updating') : t('installed.update')}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        style={S.dangerBtn}
                        disabled={isBusy}
                        onClick={() => setConfirmAction({ kind: 'uninstall', item })}
                      >
                        {isBusy ? t('installed.uninstalling') : t('installed.uninstall')}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {confirmDialogProps ? (
        <div style={S.modalOverlay} role="dialog" aria-modal="true">
          <div style={S.modalBox}>
            <h3 style={S.modalTitle}>{confirmDialogProps.title}</h3>
            <p style={S.modalDesc}>{confirmDialogProps.desc}</p>
            <div style={S.modalActions}>
              <button
                type="button"
                style={S.secondaryBtn}
                onClick={() => setConfirmAction(null)}
              >
                {t('confirm.cancel')}
              </button>
              <button type="button" style={S.primaryBtn} onClick={handleConfirm}>
                {t('confirm.confirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export const inject = ['slots']

export function apply(ctx: ClientContext): void {
  const localeService = ctx.get<LocaleService>('locale')
  if (localeService !== undefined) {
    translateFn = localeService.bind(NS)
    ctx.effect(() => localeService.register(NS, DICT), 'dsh-skills-sh: dictionaries')
  }

  ctx.slots.inject('settings.section', () => {
    const spec: Record<string, unknown> = {
      name: 'settings.section',
      id: 'codingcode1101:dsh-skills-sh',
      order: 9000,
      label: () => translateFn('nav.label'),
    }
    if (localeService !== undefined) {
      spec.locale = NS
    }
    return ctx.slots.register(spec, () => React.createElement(SkillsShSettingsSection))
  })
}

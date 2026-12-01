import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from '../api/endpoints'
import type { ErrorView } from '../api/errorMessages'
import { describeError } from '../api/errorMessages'
import type { Design, DesignSummary } from '../types/account'
import type { GuestDraft } from '../utils/guestStorage'
import { clearGuestDraft, hasDraftContent, loadGuestDraft } from '../utils/guestStorage'
import { loadOpenDesignId, saveOpenDesignId } from '../utils/sessionStorage'
import { useAccount } from './useAccount'
import { useCloudAutosave } from './useCloudAutosave'

/** local = draft tamu di localStorage (juga dipakai user yang sudah masuk tapi belum menyimpan). */
export type Workspace = { kind: 'local' } | { kind: 'cloud'; design: DesignSummary }

export type AuthIntent = 'save' | 'designs'

export type WorkspaceDialog =
  | { kind: 'auth'; intent: AuthIntent }
  | { kind: 'save'; mode: 'save' | 'migrate'; next: 'designs' | null }
  | { kind: 'designs' }
  | null

interface PlannerBridge {
  draft: GuestDraft
  replaceDraft: (draft: GuestDraft) => void
  setPersistLocally: (value: boolean) => void
}

function toSummary(design: Design): DesignSummary {
  const { layout: _layout, ...summary } = design
  void _layout
  return summary
}

export function useCloudWorkspace(planner: PlannerBridge, onEditorReplaced: () => void) {
  const { draft, replaceDraft, setPersistLocally } = planner
  const [workspace, setWorkspace] = useState<Workspace>({ kind: 'local' })
  const [dialog, setDialog] = useState<WorkspaceDialog>(null)
  const [isOpening, setIsOpening] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const designId = workspace.kind === 'cloud' ? workspace.design.id : null
  const autosave = useCloudAutosave(designId, draft)
  const { saveNow, reset } = autosave

  const draftRef = useRef(draft)
  const onReplacedRef = useRef(onEditorReplaced)
  useEffect(() => {
    draftRef.current = draft
    onReplacedRef.current = onEditorReplaced
  }, [draft, onEditorReplaced])

  /** next = null mempertahankan isi editor (dan menyimpannya sebagai draft tamu). */
  const enterLocal = useCallback(
    (next: GuestDraft | null) => {
      reset(null, null)
      saveOpenDesignId(null)
      if (next) {
        replaceDraft(next)
        onReplacedRef.current()
      }
      setPersistLocally(true)
      setWorkspace({ kind: 'local' })
    },
    [replaceDraft, reset, setPersistLocally],
  )

  const enterCloud = useCallback(
    (design: Design, replaceEditor: boolean) => {
      const baseline = replaceEditor
        ? { dimensions: design.dimensions, layout: design.layout }
        : draftRef.current
      reset(design.id, baseline, design.updatedAt)
      setPersistLocally(false)
      if (replaceEditor) {
        replaceDraft(baseline)
        onReplacedRef.current()
      }
      saveOpenDesignId(design.id)
      setWorkspace({ kind: 'cloud', design: toSummary(design) })
    },
    [replaceDraft, reset, setPersistLocally],
  )

  const handleSessionExpired = useCallback(() => {
    // Isi editor dipertahankan dan disimpan ke browser supaya perubahan terakhir tidak hilang.
    enterLocal(null)
    setDialog(null)
  }, [enterLocal])

  const restoreRef = useRef<() => void>(() => undefined)
  const handleSessionRestored = useCallback(() => restoreRef.current(), [])
  const account = useAccount({
    onSessionExpired: handleSessionExpired,
    onSessionRestored: handleSessionRestored,
  })

  const openDesign = useCallback(
    async (id: string): Promise<ErrorView | null> => {
      if (designId && !(await saveNow())) {
        return {
          message: 'Perubahan desain yang sedang dibuka belum tersimpan. Simpan dulu sebelum membuka desain lain.',
          details: [],
          retryable: true,
        }
      }
      setIsOpening(true)
      try {
        const design = await api.getDesign(id)
        enterCloud(design, true)
        setNotice(null)
        return null
      } catch (error) {
        return describeError(error, 'design')
      } finally {
        setIsOpening(false)
      }
    },
    [designId, enterCloud, saveNow],
  )

  const saveAsNew = useCallback(
    async (title: string): Promise<ErrorView | null> => {
      const snapshot = draftRef.current
      try {
        const design = await api.createDesign({
          title,
          dimensions: snapshot.dimensions,
          layout: snapshot.layout,
        })
        enterCloud({ ...design, dimensions: snapshot.dimensions, layout: snapshot.layout }, false)
        // Draft tamu sudah pindah ke akun; dikosongkan supaya tidak ditawarkan lagi saat masuk berikutnya.
        clearGuestDraft()
        return null
      } catch (error) {
        return describeError(error, 'design')
      }
    },
    [enterCloud],
  )

  const closeDesign = useCallback(async () => {
    if (!(await saveNow())) return false
    enterLocal(loadGuestDraft().draft)
    return true
  }, [enterLocal, saveNow])

  const removeDesign = useCallback(
    async (id: string) => {
      await api.deleteDesign(id)
      if (id === designId) enterLocal(loadGuestDraft().draft)
    },
    [designId, enterLocal],
  )

  /** Mengubah is_public saja; autosave layout berjalan terpisah dan tidak ikut terkirim. */
  const setPublic = useCallback(
    async (isPublic: boolean): Promise<ErrorView | null> => {
      if (!designId) return null
      try {
        const design = await api.setDesignPublic(designId, isPublic)
        setWorkspace((current) =>
          current.kind === 'cloud' && current.design.id === design.id
            ? {
                kind: 'cloud',
                design: { ...current.design, isPublic: design.isPublic, shareSlug: design.shareSlug },
              }
            : current,
        )
        return null
      } catch (error) {
        return describeError(error, 'design')
      }
    },
    [designId],
  )

  const { logout: accountLogout } = account
  const logout = useCallback(async () => {
    if (designId) {
      const saved = await saveNow()
      // Gagal tersimpan: isi editor dijadikan draft tamu daripada dibuang.
      enterLocal(saved ? loadGuestDraft().draft : null)
    }
    accountLogout()
    setDialog(null)
  }, [accountLogout, designId, enterLocal, saveNow])

  const isSignedIn = account.status !== 'guest'

  const requestSave = useCallback(() => {
    setDialog(isSignedIn ? { kind: 'save', mode: 'save', next: null } : { kind: 'auth', intent: 'save' })
  }, [isSignedIn])

  const requestDesigns = useCallback(() => {
    setDialog(isSignedIn ? { kind: 'designs' } : { kind: 'auth', intent: 'designs' })
  }, [isSignedIn])

  const handleAuthenticated = useCallback(
    (intent: AuthIntent) => {
      if (intent === 'save') {
        setDialog({ kind: 'save', mode: 'save', next: null })
      } else if (workspace.kind === 'local' && hasDraftContent(draftRef.current)) {
        setDialog({ kind: 'save', mode: 'migrate', next: 'designs' })
      } else {
        setDialog({ kind: 'designs' })
      }
    },
    [workspace.kind],
  )

  const closeSaveDialog = useCallback((next: 'designs' | null) => {
    setDialog(next === 'designs' ? { kind: 'designs' } : null)
  }, [])

  // Setelah refresh, buka lagi desain akun yang terakhir dibuka di browser ini.
  useEffect(() => {
    restoreRef.current = () => {
      const lastId = loadOpenDesignId()
      if (!lastId) return
      void openDesign(lastId).then((error) => {
        if (!error) return
        if (!error.retryable) saveOpenDesignId(null)
        setNotice(`Desain terakhir tidak bisa dibuka. ${error.message}`)
      })
    }
  }, [openDesign])

  return {
    account,
    workspace,
    dialog,
    setDialog,
    isOpening,
    notice,
    dismissNotice: () => setNotice(null),
    saveState: autosave.state,
    retrySave: saveNow,
    openDesign,
    saveAsNew,
    closeDesign,
    removeDesign,
    setPublic,
    logout,
    requestSave,
    requestDesigns,
    handleAuthenticated,
    closeSaveDialog,
  }
}

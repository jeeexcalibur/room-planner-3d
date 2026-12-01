import type { ReactNode } from 'react'
import type { ErrorView } from '../../api/errorMessages'
import type { AccountStatus } from '../../state/useAccount'
import type { CloudSaveState } from '../../state/useCloudAutosave'
import type { Workspace } from '../../state/useCloudWorkspace'
import { primaryButton, secondaryButton, textButton } from '../ui/buttonStyles'
import { ErrorNotice } from '../ui/ErrorNotice'
import { ShareSection } from './ShareSection'

interface WorkspacePanelProps {
  workspace: Workspace
  accountStatus: AccountStatus
  userEmail: string | null
  saveState: CloudSaveState
  isOpening: boolean
  notice: string | null
  sessionExpired: boolean
  /** Status draft tamu (DraftNotice) untuk mode local. */
  localStatus: ReactNode
  onSave: () => void
  onOpenDesigns: () => void
  onCloseDesign: () => void
  onRetrySave: () => void
  onLogout: () => void
  onSetPublic: (isPublic: boolean) => Promise<ErrorView | null>
  onDismissNotice: () => void
  onDismissExpired: () => void
}

const timeFormatter = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })

function CloudStatus({ state, onRetry }: { state: CloudSaveState; onRetry: () => void }) {
  if (state.kind === 'error') return <ErrorNotice error={state} onRetry={onRetry} className='mt-2' />

  let text = 'Tersimpan di akun.'
  if (state.kind === 'pending') text = 'Ada perubahan, menyimpan otomatis sebentar lagi…'
  else if (state.kind === 'saving') text = 'Menyimpan ke akun…'
  else if (state.savedAt) {
    const date = new Date(state.savedAt)
    if (!Number.isNaN(date.getTime())) text = `Tersimpan di akun pukul ${timeFormatter.format(date)}.`
  }

  return (
    <p className={`mt-1 text-[11px] leading-snug ${state.kind === 'saved' ? 'text-muted' : 'text-ink'}`}>
      {text}
    </p>
  )
}

export function WorkspacePanel({
  workspace,
  accountStatus,
  userEmail,
  saveState,
  isOpening,
  notice,
  sessionExpired,
  localStatus,
  onSave,
  onOpenDesigns,
  onCloseDesign,
  onRetrySave,
  onLogout,
  onSetPublic,
  onDismissNotice,
  onDismissExpired,
}: WorkspacePanelProps) {
  const isCloud = workspace.kind === 'cloud'

  return (
    <section
      aria-labelledby='workspace-heading'
      className='mt-4 rounded-lg border border-line bg-paper/60 p-3'
    >
      <div className='flex items-baseline justify-between gap-2'>
        <h2 id='workspace-heading' className='min-w-0 truncate text-[13px] font-semibold text-ink'>
          {isCloud ? workspace.design.title : 'Draft di browser ini'}
        </h2>
        <span className='shrink-0 text-[10px] font-medium text-muted'>
          {isCloud ? 'Desain akun' : 'Belum di akun'}
        </span>
      </div>

      <div role='status' aria-live='polite'>
        {isOpening ? (
          <p className='mt-1 text-[11px] leading-snug text-ink'>Membuka desain dari akun…</p>
        ) : isCloud ? (
          <CloudStatus state={saveState} onRetry={onRetrySave} />
        ) : (
          localStatus
        )}
      </div>

      {sessionExpired && !isCloud && (
        <div className='mt-2 rounded-md border border-line-strong bg-surface px-2.5 py-2 text-[11px] leading-snug text-ink'>
          Sesi akun berakhir. Isi editor tetap tersimpan di browser ini; masuk lagi untuk menyimpannya ke akun.
          <button type='button' onClick={onDismissExpired} className={`${textButton} ml-1`}>
            Mengerti
          </button>
        </div>
      )}

      {notice && (
        <div className='mt-2 rounded-md border border-danger/40 bg-danger-soft px-2.5 py-2 text-[11px] font-medium leading-snug text-danger'>
          {notice}
          <button type='button' onClick={onDismissNotice} className={`${textButton} ml-1`}>
            Tutup
          </button>
        </div>
      )}

      <div className='mt-2.5 grid grid-cols-2 gap-2'>
        {isCloud ? (
          <>
            <button type='button' onClick={onOpenDesigns} className={secondaryButton}>
              Desain saya
            </button>
            <button
              type='button'
              onClick={onCloseDesign}
              disabled={saveState.kind === 'saving'}
              className={secondaryButton}
            >
              Tutup desain
            </button>
          </>
        ) : (
          <>
            <button type='button' onClick={onSave} disabled={isOpening} className={primaryButton}>
              Simpan ke akun
            </button>
            <button type='button' onClick={onOpenDesigns} disabled={isOpening} className={secondaryButton}>
              Desain saya
            </button>
          </>
        )}
      </div>

      {isCloud && (
        <ShareSection key={workspace.design.id} design={workspace.design} onSetPublic={onSetPublic} />
      )}

      {accountStatus !== 'guest' && userEmail && (
        <div className='mt-2 flex items-center justify-between gap-2 border-t border-line pt-1.5'>
          <p className='min-w-0 truncate text-[11px] text-muted'>
            Masuk sebagai <span className='font-medium text-ink'>{userEmail}</span>
          </p>
          <button type='button' onClick={onLogout} className={`${textButton} shrink-0`}>
            Keluar
          </button>
        </div>
      )}
    </section>
  )
}

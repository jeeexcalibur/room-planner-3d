import { useCallback, useEffect, useId, useState } from 'react'
import { listDesigns } from '../../api/endpoints'
import type { ErrorView } from '../../api/errorMessages'
import { describeError } from '../../api/errorMessages'
import { useSlowFlag } from '../../state/useSlowFlag'
import type { DesignSummary } from '../../types/account'
import { dangerButton, primaryButton, secondaryButton } from '../ui/buttonStyles'
import { Dialog } from '../ui/Dialog'
import { ErrorNotice } from '../ui/ErrorNotice'

interface DesignsDialogProps {
  currentId: string | null
  canSaveCurrent: boolean
  onOpen: (id: string) => Promise<ErrorView | null>
  onDelete: (id: string) => Promise<void>
  onSaveCurrent: () => void
  onClose: () => void
}

type ListState =
  | { kind: 'loading' }
  | { kind: 'error'; error: ErrorView }
  | { kind: 'ready'; designs: DesignSummary[] }

const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' })

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

export function DesignsDialog({
  currentId,
  canSaveCurrent,
  onOpen,
  onDelete,
  onSaveCurrent,
  onClose,
}: DesignsDialogProps) {
  const ids = useId()
  const [list, setList] = useState<ListState>({ kind: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<ErrorView | null>(null)
  const slow = useSlowFlag(list.kind === 'loading')

  useEffect(() => {
    const controller = new AbortController()
    listDesigns(controller.signal)
      .then((designs) => setList({ kind: 'ready', designs }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setList({ kind: 'error', error: describeError(error, 'list') })
      })
    return () => controller.abort()
  }, [reloadKey])

  const reload = useCallback(() => {
    setList({ kind: 'loading' })
    setReloadKey((current) => current + 1)
  }, [])

  const open = async (id: string) => {
    setBusyId(id)
    setActionError(null)
    const error = await onOpen(id)
    if (error) {
      setActionError(error)
      setBusyId(null)
    } else {
      onClose()
    }
  }

  const remove = async (id: string) => {
    setBusyId(id)
    setActionError(null)
    try {
      await onDelete(id)
      setList((current) =>
        current.kind === 'ready'
          ? { kind: 'ready', designs: current.designs.filter((design) => design.id !== id) }
          : current,
      )
      setConfirmId(null)
    } catch (error) {
      setActionError(describeError(error, 'design'))
    } finally {
      setBusyId(null)
    }
  }

  const headingId = `${ids}-heading`

  return (
    <Dialog labelledBy={headingId} onClose={onClose}>
      <div className='flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h2 id={headingId} className='font-serif text-[24px] leading-none tracking-[-0.02em] text-ink'>
            Desain saya
          </h2>
          <p className='mt-2 text-[12px] leading-snug text-muted'>
            Desain di akun, yang terakhir diubah paling atas.
          </p>
        </div>
        <button type='button' onClick={onClose} className={`${secondaryButton} shrink-0`}>
          Tutup
        </button>
      </div>

      {actionError && <ErrorNotice error={actionError} className='mt-4' />}

      <div className='mt-4' aria-busy={list.kind === 'loading'}>
        {list.kind === 'loading' && (
          <p role='status' className='rounded-lg border border-dashed border-line-strong/70 bg-paper/40 px-3 py-4 text-[12px] leading-snug text-muted'>
            {slow
              ? 'Server sedang dinyalakan setelah lama tidak dipakai. Tunggu sebentar, permintaan masih berjalan.'
              : 'Memuat daftar desain…'}
          </p>
        )}

        {list.kind === 'error' && <ErrorNotice error={list.error} onRetry={reload} />}

        {list.kind === 'ready' && list.designs.length === 0 && (
          <div className='rounded-lg border border-dashed border-line-strong/70 bg-paper/40 px-3 py-4'>
            <p className='text-[12px] leading-snug text-ink'>Belum ada desain di akun ini.</p>
            {canSaveCurrent && (
              <>
                <p className='mt-1 text-[11px] leading-snug text-muted'>
                  Simpan isi editor sekarang untuk membuat desain pertama.
                </p>
                <button type='button' onClick={onSaveCurrent} className={`${primaryButton} mt-3`}>
                  Simpan isi editor
                </button>
              </>
            )}
          </div>
        )}

        {list.kind === 'ready' && list.designs.length > 0 && (
          <ul className='divide-y divide-line rounded-lg border border-line'>
            {list.designs.map((design) => {
              const isCurrent = design.id === currentId
              const isBusy = busyId === design.id
              const { roomWidth, roomLength, roomHeight } = design.dimensions
              return (
                <li key={design.id} className='px-3 py-3'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <p className='min-w-0 truncate text-[13px] font-semibold text-ink'>{design.title}</p>
                    {isCurrent && (
                      <span className='shrink-0 text-[10px] font-semibold text-accent'>Sedang dibuka</span>
                    )}
                  </div>
                  <p className='mt-0.5 text-[11px] tabular-nums text-muted'>
                    {roomWidth} × {roomLength} × {roomHeight} cm · diubah {formatDate(design.updatedAt)}
                  </p>

                  {confirmId === design.id ? (
                    <div className='mt-2 rounded-md border border-danger/40 bg-danger-soft px-2.5 py-2'>
                      <p className='text-[12px] font-semibold text-danger'>
                        Hapus “{design.title}” dari akun? Tindakan ini tidak bisa dibatalkan.
                      </p>
                      <div className='mt-2 flex flex-wrap gap-2'>
                        <button
                          type='button'
                          disabled={isBusy}
                          onClick={() => void remove(design.id)}
                          className={dangerButton}
                        >
                          {isBusy ? 'Menghapus…' : 'Ya, hapus'}
                        </button>
                        <button
                          type='button'
                          disabled={isBusy}
                          onClick={() => setConfirmId(null)}
                          className={secondaryButton}
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className='mt-2 flex flex-wrap gap-2'>
                      <button
                        type='button'
                        disabled={isCurrent || busyId !== null}
                        onClick={() => void open(design.id)}
                        aria-label={`Buka ${design.title}`}
                        className={secondaryButton}
                      >
                        {isBusy ? 'Membuka…' : isCurrent ? 'Terbuka' : 'Buka'}
                      </button>
                      <button
                        type='button'
                        disabled={busyId !== null}
                        onClick={() => {
                          setActionError(null)
                          setConfirmId(design.id)
                        }}
                        aria-label={`Hapus ${design.title}`}
                        className={`${secondaryButton} text-danger`}
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </Dialog>
  )
}

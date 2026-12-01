import type { FormEvent } from 'react'
import { useId, useState } from 'react'
import type { ErrorView } from '../../api/errorMessages'
import { useSlowFlag } from '../../state/useSlowFlag'
import { DESIGN_TITLE_MAX } from '../../types/account'
import type { GuestDraft } from '../../utils/guestStorage'
import { fieldInput, primaryButton, secondaryButton } from '../ui/buttonStyles'
import { Dialog } from '../ui/Dialog'
import { ErrorNotice } from '../ui/ErrorNotice'

interface SaveDesignDialogProps {
  /** migrate = ditawarkan otomatis setelah masuk karena browser masih punya draft tamu. */
  mode: 'save' | 'migrate'
  draft: GuestDraft
  onSave: (title: string) => Promise<ErrorView | null>
  onClose: () => void
}

export function SaveDesignDialog({ mode, draft, onSave, onClose }: SaveDesignDialogProps) {
  const ids = useId()
  const { roomWidth, roomLength } = draft.dimensions
  const [title, setTitle] = useState(`Kamar ${roomWidth} × ${roomLength} cm`)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorView | null>(null)
  const slow = useSlowFlag(busy)
  const trimmed = title.trim()

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy || trimmed.length === 0) return
    setBusy(true)
    setError(null)
    const result = await onSave(trimmed)
    if (result) {
      setError(result)
      setBusy(false)
    } else {
      onClose()
    }
  }

  const headingId = `${ids}-heading`
  const itemCount = draft.layout.items.length

  return (
    <Dialog labelledBy={headingId} onClose={onClose}>
      <h2 id={headingId} className='font-serif text-[24px] leading-none tracking-[-0.02em] text-ink'>
        {mode === 'migrate' ? 'Simpan draft ke akun?' : 'Simpan ke akun'}
      </h2>
      <p className='mt-2 text-[12px] leading-snug text-muted'>
        {mode === 'migrate'
          ? `Browser ini masih menyimpan draft kamar ${roomWidth} × ${roomLength} cm dengan ${itemCount} furnitur. Simpan ke akun supaya bisa dibuka dari perangkat lain.`
          : 'Isi editor saat ini menjadi desain baru di akun. Perubahan berikutnya tersimpan otomatis.'}
      </p>

      <form className='mt-4 space-y-3' onSubmit={submit}>
        <label className='block' htmlFor={`${ids}-title`}>
          <span className='flex items-baseline justify-between gap-2'>
            <span className='text-[12px] font-semibold text-ink'>Judul desain</span>
            <span className='text-[11px] tabular-nums text-muted'>
              {trimmed.length}/{DESIGN_TITLE_MAX}
            </span>
          </span>
          <input
            id={`${ids}-title`}
            data-autofocus
            type='text'
            required
            maxLength={DESIGN_TITLE_MAX}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onFocus={(event) => event.currentTarget.select()}
            className={fieldInput}
          />
        </label>

        {error && <ErrorNotice error={error} />}

        <p role='status' className='text-[11px] leading-snug text-muted empty:hidden'>
          {slow ? 'Server sedang dinyalakan setelah lama tidak dipakai. Tunggu sebentar, permintaan masih berjalan.' : ''}
        </p>

        {mode === 'migrate' && (
          <p className='text-[11px] leading-snug text-muted'>
            Kalau dilewati, draft tetap ada di browser ini dan bisa disimpan nanti.
          </p>
        )}

        <div className='flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end'>
          <button type='button' onClick={onClose} className={secondaryButton}>
            {mode === 'migrate' ? 'Lewati' : 'Batal'}
          </button>
          <button type='submit' disabled={busy || trimmed.length === 0} className={primaryButton}>
            {busy ? 'Menyimpan…' : 'Simpan ke akun'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

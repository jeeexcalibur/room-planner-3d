import { useEffect, useRef, useState } from 'react'
import type { ErrorView } from '../../api/errorMessages'
import type { DesignSummary } from '../../types/account'
import { buildShareUrl } from '../../utils/shareRoute'
import { ErrorNotice } from '../ui/ErrorNotice'
import { fieldInput, secondaryButton, textButton } from '../ui/buttonStyles'

interface ShareSectionProps {
  design: DesignSummary
  onSetPublic: (isPublic: boolean) => Promise<ErrorView | null>
}

type CopyState = 'idle' | 'copied' | 'manual'

const COPY_FEEDBACK_MS = 2500

export function ShareSection({ design, onSetPublic }: ShareSectionProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<ErrorView | null>(null)
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const shareUrl = buildShareUrl(design.shareSlug)
  const { isPublic } = design

  useEffect(() => {
    if (copyState !== 'copied') return
    const timer = window.setTimeout(() => setCopyState('idle'), COPY_FEEDBACK_MS)
    return () => window.clearTimeout(timer)
  }, [copyState])

  const toggle = async () => {
    setIsSaving(true)
    setError(null)
    setCopyState('idle')
    const result = await onSetPublic(!isPublic)
    setError(result)
    setIsSaving(false)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopyState('copied')
    } catch {
      inputRef.current?.focus()
      inputRef.current?.select()
      setCopyState('manual')
    }
  }

  return (
    <div className='mt-3 border-t border-line pt-2.5'>
      <div className='flex items-center justify-between gap-3'>
        <div className='min-w-0'>
          <p id='share-label' className='text-[12px] font-semibold text-ink'>
            Link publik
          </p>
          <p id='share-description' className='mt-0.5 text-[11px] leading-snug text-muted'>
            {isPublic
              ? 'Siapa pun yang punya link bisa melihat desain ini tanpa masuk, tapi tidak bisa mengubahnya.'
              : 'Mati. Hanya kamu yang bisa membuka desain ini.'}
          </p>
        </div>
        <button
          type='button'
          role='switch'
          aria-checked={isPublic}
          aria-labelledby='share-label'
          aria-describedby='share-description'
          disabled={isSaving}
          onClick={() => void toggle()}
          className='group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-1.5 text-[11px] font-semibold text-ink transition-colors hover:bg-accent-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:opacity-55 disabled:hover:bg-transparent'
        >
          <span className='w-9 text-right tabular-nums'>{isPublic ? 'Aktif' : 'Mati'}</span>
          <span
            aria-hidden='true'
            className={`relative h-5 w-9 rounded-full border transition-colors ${
              isPublic ? 'border-accent bg-accent' : 'border-line-strong bg-paper'
            }`}
          >
            <span
              className={`absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-surface shadow-[0_1px_2px_rgba(38,34,29,0.35)] transition-[left] motion-reduce:transition-none ${
                isPublic ? 'left-[18px]' : 'left-0.5'
              }`}
            />
          </span>
        </button>
      </div>

      <p role='status' aria-live='polite' className='text-[11px] leading-snug text-ink'>
        {isSaving ? (isPublic ? 'Mematikan link…' : 'Mengaktifkan link…') : ''}
      </p>
      {error && <ErrorNotice error={error} onRetry={() => void toggle()} className='mt-2' />}

      {isPublic && (
        <div className='mt-2'>
          <label htmlFor='share-url' className='text-[11px] font-medium text-muted'>
            Alamat link
          </label>
          <div className='flex gap-2'>
            <input
              ref={inputRef}
              id='share-url'
              type='text'
              readOnly
              value={shareUrl}
              onFocus={(event) => event.currentTarget.select()}
              className={`${fieldInput} min-w-0 tabular-nums`}
            />
            <button
              type='button'
              onClick={() => void copy()}
              className={`${secondaryButton} mt-1 min-w-[96px] shrink-0 whitespace-nowrap`}
            >
              {copyState === 'copied' ? 'Tersalin' : 'Salin link'}
            </button>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p role='status' aria-live='polite' className='min-w-0 text-[11px] leading-snug text-muted'>
              {copyState === 'copied' && 'Link tersalin ke clipboard.'}
              {copyState === 'manual' &&
                'Browser menolak akses clipboard. Link sudah dipilih, salin dengan Ctrl+C atau menu Salin.'}
            </p>
            <a
              href={shareUrl}
              target='_blank'
              rel='noopener noreferrer'
              className={`${textButton} shrink-0`}
            >
              Buka di tab baru
            </a>
          </div>
        </div>
      )}
    </div>
  )
}

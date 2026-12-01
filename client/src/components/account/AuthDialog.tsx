import type { FormEvent } from 'react'
import { useId, useState } from 'react'
import type { ErrorView } from '../../api/errorMessages'
import { describeError } from '../../api/errorMessages'
import { useSlowFlag } from '../../state/useSlowFlag'
import type { AuthIntent } from '../../state/useCloudWorkspace'
import { fieldInput, primaryButton, secondaryButton } from '../ui/buttonStyles'
import { Dialog } from '../ui/Dialog'
import { ErrorNotice } from '../ui/ErrorNotice'

type AuthMode = 'login' | 'register'

interface AuthDialogProps {
  intent: AuthIntent
  onLogin: (email: string, password: string) => Promise<unknown>
  onRegister: (email: string, password: string, name?: string) => Promise<unknown>
  onAuthenticated: (intent: AuthIntent) => void
  onClose: () => void
}

const INTENT_COPY: Record<AuthIntent, string> = {
  save: 'Desain yang disimpan di akun bisa dibuka lagi dari perangkat lain.',
  designs: 'Masuk untuk membuka desain yang tersimpan di akun.',
}

const MODES: { id: AuthMode; label: string }[] = [
  { id: 'login', label: 'Masuk' },
  { id: 'register', label: 'Daftar' },
]

export function AuthDialog({ intent, onLogin, onRegister, onAuthenticated, onClose }: AuthDialogProps) {
  const ids = useId()
  const [mode, setMode] = useState<AuthMode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorView | null>(null)
  const slow = useSlowFlag(busy)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      if (mode === 'login') await onLogin(email, password)
      else await onRegister(email, password, name.trim() || undefined)
      onAuthenticated(intent)
    } catch (caught) {
      setError(describeError(caught, mode))
      setBusy(false)
    }
  }

  const headingId = `${ids}-heading`

  return (
    <Dialog labelledBy={headingId} onClose={onClose}>
      <h2 id={headingId} className='font-serif text-[24px] leading-none tracking-[-0.02em] text-ink'>
        {mode === 'login' ? 'Masuk ke akun' : 'Buat akun'}
      </h2>
      <p className='mt-2 text-[12px] leading-snug text-muted'>{INTENT_COPY[intent]}</p>

      <div
        role='group'
        aria-label='Pilih masuk atau daftar'
        className='mt-4 grid grid-cols-2 gap-1 rounded-lg border border-line bg-paper/60 p-1'
      >
        {MODES.map((entry) => {
          const selected = mode === entry.id
          return (
            <button
              key={entry.id}
              type='button'
              aria-pressed={selected}
              disabled={busy}
              onClick={() => {
                setMode(entry.id)
                setError(null)
              }}
              className={`min-h-11 rounded-md px-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                selected
                  ? 'bg-surface text-ink shadow-[0_1px_0_rgba(38,34,29,0.12)] ring-1 ring-line-strong'
                  : 'text-muted hover:bg-accent-soft hover:text-ink'
              }`}
            >
              {entry.label}
            </button>
          )
        })}
      </div>

      <form className='mt-4 space-y-3' onSubmit={submit}>
        <label className='block' htmlFor={`${ids}-email`}>
          <span className='text-[12px] font-semibold text-ink'>Email</span>
          <input
            id={`${ids}-email`}
            data-autofocus
            type='email'
            autoComplete='email'
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={fieldInput}
          />
        </label>

        {mode === 'register' && (
          <label className='block' htmlFor={`${ids}-name`}>
            <span className='text-[12px] font-semibold text-ink'>
              Nama <span className='font-medium text-muted'>(opsional)</span>
            </span>
            <input
              id={`${ids}-name`}
              type='text'
              autoComplete='name'
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldInput}
            />
          </label>
        )}

        <label className='block' htmlFor={`${ids}-password`}>
          <span className='text-[12px] font-semibold text-ink'>Kata sandi</span>
          <input
            id={`${ids}-password`}
            type='password'
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
            minLength={mode === 'register' ? 8 : undefined}
            maxLength={72}
            aria-describedby={mode === 'register' ? `${ids}-password-hint` : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={fieldInput}
          />
        </label>
        {mode === 'register' && (
          <p id={`${ids}-password-hint`} className='-mt-2 text-[11px] text-muted'>
            Minimal 8 karakter.
          </p>
        )}

        {error && <ErrorNotice error={error} />}

        <p role='status' className='min-h-0 text-[11px] leading-snug text-muted empty:hidden'>
          {slow ? 'Server sedang dinyalakan setelah lama tidak dipakai. Tunggu sebentar, permintaan masih berjalan.' : ''}
        </p>

        <div className='flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end'>
          <button type='button' onClick={onClose} className={secondaryButton}>
            Batal
          </button>
          <button type='submit' disabled={busy} className={primaryButton}>
            {busy ? 'Menghubungi server…' : mode === 'login' ? 'Masuk' : 'Buat akun'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

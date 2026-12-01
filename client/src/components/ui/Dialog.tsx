import type { ReactNode } from 'react'
import { useEffect, useRef } from 'react'

interface DialogProps {
  labelledBy: string
  onClose: () => void
  children: ReactNode
}

/**
 * Modal native <dialog>: Escape, focus trap, dan latar inert dari browser.
 * Dipasang hanya saat terbuka, jadi isi form selalu mulai dari keadaan bersih.
 */
export function Dialog({ labelledBy, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    // React melepas <dialog> dari DOM sebelum browser sempat memulihkan fokus, jadi dikembalikan manual.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className='m-auto max-h-[calc(100dvh-1.5rem)] w-[min(440px,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-surface p-0 text-ink shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)] backdrop:bg-ink/40'
    >
      <div className='max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain p-4 sm:p-5'>
        {children}
      </div>
    </dialog>
  )
}

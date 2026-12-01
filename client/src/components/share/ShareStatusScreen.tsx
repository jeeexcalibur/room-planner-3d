import type { ReactNode } from 'react'
import { RulerDivider } from '../ui/RulerDivider'

interface ShareStatusScreenProps {
  title: string
  children: ReactNode
  actions?: ReactNode
  busy?: boolean
}

/** Layar penuh untuk viewer sebelum desain tampil: memuat, tidak ditemukan, atau gagal. */
export function ShareStatusScreen({ title, children, actions, busy = false }: ShareStatusScreenProps) {
  return (
    <main className='flex min-h-dvh w-full items-center justify-center overflow-y-auto bg-paper px-4 py-8'>
      <section
        aria-busy={busy}
        className='w-full max-w-[420px] rounded-xl border border-line bg-surface p-5 shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)] sm:p-6'
      >
        <p className='text-[11px] font-medium text-muted'>Room Planner &middot; link desain</p>
        <h1 className='mt-1.5 font-serif text-[24px] leading-tight tracking-[-0.02em] text-ink sm:text-[26px]'>
          {title}
        </h1>
        <RulerDivider className={`mt-4 ${busy ? 'animate-pulse motion-reduce:animate-none' : ''}`} />
        <div role='status' aria-live='polite' className='mt-4 text-[13px] leading-relaxed text-ink'>
          {children}
        </div>
        {actions && <div className='mt-5 flex flex-wrap items-center gap-2'>{actions}</div>}
      </section>
    </main>
  )
}

const base =
  'inline-flex min-h-11 items-center justify-center rounded-lg border px-3 text-[12px] font-semibold transition-colors active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:translate-y-0 disabled:opacity-55'

export const primaryButton = `${base} border-accent bg-accent text-white hover:brightness-95 active:brightness-90 disabled:hover:brightness-100`

export const secondaryButton = `${base} border-line-strong bg-surface text-ink hover:bg-accent-soft active:bg-line/50 disabled:hover:bg-surface`

export const dangerButton = `${base} border-danger bg-danger text-white hover:brightness-95 active:brightness-90 disabled:hover:brightness-100`

export const textButton =
  'inline-flex min-h-11 items-center rounded-md px-1.5 text-[12px] font-semibold text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

export const fieldInput =
  'mt-1 block h-11 w-full rounded-lg border border-line-strong bg-surface px-3 text-[16px] text-ink outline-none transition-colors hover:border-ink/50 focus:border-accent focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface aria-[invalid=true]:border-danger'

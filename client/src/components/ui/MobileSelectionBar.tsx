import type { FurnitureItem } from '../../types/furniture'

interface MobileSelectionBarProps {
  item: FurnitureItem | null
  onRotate: () => void
  onDelete: () => void
}

export function MobileSelectionBar({ item, onRotate, onDelete }: MobileSelectionBarProps) {
  if (!item) return null

  return (
    <div
      role='group'
      aria-label='Aksi item terpilih'
      className='fixed left-3 top-3 z-20 flex max-w-[calc(100%-8.5rem)] items-center gap-1.5 rounded-lg border border-line bg-surface p-1.5 shadow-[0_12px_32px_-24px_rgba(38,34,29,0.7)] md:left-auto md:right-3 md:top-16 md:max-w-none lg:hidden'
    >
      <span className='min-w-0 truncate px-1.5 text-[11px] font-semibold text-ink'>{item.name}</span>
      <button
        type='button'
        onClick={onRotate}
        aria-label='Putar 90 derajat'
        aria-keyshortcuts='R'
        className='inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-line-strong bg-surface px-2 text-[11px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'
      >
        Putar
      </button>
      <button
        type='button'
        onClick={onDelete}
        aria-keyshortcuts='Delete Backspace'
        className='inline-flex min-h-11 shrink-0 items-center justify-center rounded-md border border-line-strong bg-surface px-2 text-[11px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'
      >
        Hapus
      </button>
    </div>
  )
}

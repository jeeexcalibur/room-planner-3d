import { useState } from 'react'
import type { CollisionWarning } from '../../utils/collision'

interface CollisionBannerProps {
  warnings: CollisionWarning[]
  onSelectItem: (instanceId: string) => void
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-danger-soft'

export function CollisionBanner({ warnings, onSelectItem }: CollisionBannerProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const count = warnings.length

  return (
    <>
      <p className='sr-only' aria-live='polite'>
        {count === 0
          ? 'Tidak ada tabrakan.'
          : `${count} peringatan tata letak. ${warnings.map((warning) => warning.message).join('. ')}.`}
      </p>

      {count > 0 && (
        <section
          aria-labelledby='collision-heading'
          className='fixed inset-x-3 top-[4.25rem] z-20 rounded-xl border border-danger/50 bg-danger-soft px-3 py-2.5 shadow-[0_16px_40px_-28px_rgba(38,34,29,0.7)] md:inset-x-auto md:bottom-6 md:left-[396px] md:right-3 md:top-auto lg:bottom-auto lg:left-[376px] lg:top-6 lg:right-[340px] xl:left-[396px] xl:right-[380px] lg:mx-auto lg:max-w-[520px]'
        >
          <div className='flex items-start justify-between gap-3'>
            <div className='min-w-0'>
              <h2 id='collision-heading' className='text-[12px] font-semibold text-danger'>
                Peringatan tata letak{' '}
                <span className='font-medium tabular-nums'>({count})</span>
              </h2>
              <p className='mt-0.5 hidden text-[11px] leading-snug text-ink/80 sm:block'>
                Item tetap boleh di posisi ini. Pilih pesan untuk menyorot itemnya.
              </p>
            </div>
            {count > 1 && (
              <button
                type='button'
                onClick={() => setIsExpanded((current) => !current)}
                aria-expanded={isExpanded}
                aria-controls='collision-list'
                className={`inline-flex min-h-11 shrink-0 items-center rounded-lg border border-danger/40 bg-surface px-2.5 text-[11px] font-semibold text-danger transition-colors hover:bg-white active:translate-y-px motion-reduce:active:translate-y-0 md:hidden ${FOCUS_RING}`}
              >
                {isExpanded ? 'Ringkas' : `Semua (${count})`}
              </button>
            )}
          </div>

          <ul
            id='collision-list'
            className='mt-2 max-h-[30dvh] space-y-1 overflow-y-auto overscroll-contain md:max-h-40'
          >
            {warnings.map((warning, index) => (
              <li key={warning.key} className={index > 0 && !isExpanded ? 'hidden md:block' : undefined}>
                <button
                  type='button'
                  onClick={() => onSelectItem(warning.itemId)}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] font-medium leading-snug text-ink transition-colors hover:bg-surface active:bg-line/40 ${FOCUS_RING}`}
                >
                  <span aria-hidden='true' className='shrink-0 font-bold text-danger'>
                    !
                  </span>
                  <span className='min-w-0'>{warning.message}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

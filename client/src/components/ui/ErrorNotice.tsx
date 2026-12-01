import type { ErrorView } from '../../api/errorMessages'

interface ErrorNoticeProps {
  error: ErrorView
  onRetry?: () => void
  className?: string
}

export function ErrorNotice({ error, onRetry, className = '' }: ErrorNoticeProps) {
  return (
    <div
      role='alert'
      className={`rounded-lg border border-danger/40 bg-danger-soft px-3 py-2.5 text-[12px] leading-snug text-danger ${className}`}
    >
      <p className='font-semibold'>{error.message}</p>
      {error.details.length > 0 && (
        <ul className='mt-1.5 space-y-1'>
          {error.details.map((detail) => (
            <li key={`${detail.path}:${detail.message}`} className='break-words'>
              {detail.path && (
                <code className='mr-1 rounded bg-surface/80 px-1 py-px text-[11px] text-ink'>
                  {detail.path}
                </code>
              )}
              {detail.message}
            </li>
          ))}
        </ul>
      )}
      {onRetry && error.retryable && (
        <button
          type='button'
          onClick={onRetry}
          className='mt-2 inline-flex min-h-11 items-center rounded-lg border border-danger/40 bg-surface px-3 text-[12px] font-semibold text-danger transition-colors hover:bg-white active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-danger-soft'
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}

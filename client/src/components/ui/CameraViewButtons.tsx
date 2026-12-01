import type { CameraView } from '../../types/room'

interface CameraButtonProps {
  active: boolean
  title: string
  detail: string
  ariaLabel: string
  onClick: () => void
}

function CameraButton({ active, title, detail, ariaLabel, onClick }: CameraButtonProps) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={active}
      aria-label={ariaLabel}
      className={`min-h-12 rounded-lg border px-3 py-2 text-left transition-colors active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
        active
          ? 'border-accent bg-accent text-white hover:brightness-95 active:brightness-90'
          : 'border-line-strong bg-surface text-ink hover:bg-accent-soft active:bg-line/50'
      }`}
    >
      <span className='block text-[13px] font-semibold leading-tight'>{title}</span>
      <span
        className={`mt-0.5 block text-[10px] leading-tight ${
          active ? 'text-white/90' : 'text-muted'
        }`}
      >
        {detail}
      </span>
    </button>
  )
}

interface CameraViewButtonsProps {
  view: CameraView
  onViewChange: (view: CameraView) => void
}

export function CameraViewButtons({ view, onViewChange }: CameraViewButtonsProps) {
  return (
    <div className='mt-2 grid grid-cols-2 gap-2'>
      <CameraButton
        active={view === 'perspective'}
        title='3D Perspektif'
        detail='Kamera miring'
        ariaLabel='3D Perspektif'
        onClick={() => onViewChange('perspective')}
      />
      <CameraButton
        active={view === 'top'}
        title='Tampak Atas'
        detail='Top-down'
        ariaLabel='Tampak Atas (Top-Down)'
        onClick={() => onViewChange('top')}
      />
    </div>
  )
}

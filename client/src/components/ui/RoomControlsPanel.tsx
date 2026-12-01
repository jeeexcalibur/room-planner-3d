import type { KeyboardEvent, ReactNode } from 'react'
import { useRef, useState } from 'react'
import type { CameraView, RoomDimensionKey, RoomDimensions } from '../../types/room'
import { ROOM_LIMITS } from '../../types/room'
import { DimensionField } from './DimensionField'
import { RulerDivider } from './RulerDivider'

type PanelTab = 'room' | 'openings'

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'room', label: 'Ruangan' },
  { id: 'openings', label: 'Pintu & jendela' },
]

interface RoomControlsPanelProps {
  dimensions: RoomDimensions
  view: CameraView
  openingCount: number
  openingsEditor: ReactNode
  workspacePanel: ReactNode
  onDimensionChange: (key: RoomDimensionKey, value: number) => void
  onViewChange: (view: CameraView) => void
}

interface CameraButtonProps {
  active: boolean
  title: string
  detail: string
  ariaLabel: string
  onClick: () => void
}

const areaFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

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

export function RoomControlsPanel({
  dimensions,
  view,
  openingCount,
  openingsEditor,
  workspacePanel,
  onDimensionChange,
  onViewChange,
}: RoomControlsPanelProps) {
  const [isMobileCollapsed, setIsMobileCollapsed] = useState(false)
  const [tab, setTab] = useState<PanelTab>('room')
  const tabRefs = useRef<Record<PanelTab, HTMLButtonElement | null>>({ room: null, openings: null })

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next: PanelTab = tab === 'room' ? 'openings' : 'room'
    setTab(next)
    tabRefs.current[next]?.focus()
  }
  const area = (dimensions.roomWidth / 100) * (dimensions.roomLength / 100)

  return (
    <aside
      aria-label='Pengaturan ruangan'
      className='fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 max-h-[min(62dvh,calc(100dvh-1.5rem))] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-4 shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)] sm:inset-x-auto sm:left-4 sm:w-[380px] sm:p-5 md:bottom-auto md:left-6 md:top-6 md:w-[360px] md:max-h-[calc(100dvh-3rem)]'
    >
      <header className='flex items-start justify-between gap-3'>
        <div>
          <p className='text-[11px] font-medium text-muted'>Editor ruangan</p>
          <h1 className='mt-1 font-serif text-[26px] leading-none tracking-[-0.03em] text-ink sm:text-[28px]'>
            Room Planner
          </h1>
          {isMobileCollapsed && (
            <p className='mt-1.5 text-[11px] font-medium tabular-nums text-muted md:hidden'>
              {dimensions.roomWidth} {'\u00D7'} {dimensions.roomLength} {'\u00D7'} {dimensions.roomHeight} cm
            </p>
          )}
        </div>
        <div className='flex shrink-0 items-start gap-2.5'>
          <div className='text-right'>
            <p className='text-[10px] font-medium text-muted'>Luas lantai</p>
            <p className='mt-1 text-[18px] font-semibold leading-none tabular-nums text-ink'>
              {areaFormatter.format(area)}
              <span className='ml-1 text-[10px] font-medium text-muted'>m&sup2;</span>
            </p>
          </div>
          <button
            type='button'
            onClick={() => setIsMobileCollapsed((current) => !current)}
            aria-expanded={!isMobileCollapsed}
            aria-controls='room-controls-body'
            aria-label={isMobileCollapsed ? 'Buka panel pengaturan ruangan' : 'Tutup panel pengaturan ruangan'}
            className='inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-2.5 text-[12px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px active:bg-line/50 motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface md:hidden'
          >
            {isMobileCollapsed ? 'Atur' : 'Lipat'}
          </button>
        </div>
      </header>

      <div id='room-controls-body' className={isMobileCollapsed ? 'hidden md:block' : 'block'}>
        {workspacePanel}
        <p className='mt-2 hidden text-[12px] leading-snug text-muted sm:block'>
          Atur ukuran kamar dalam sentimeter, lalu periksa proporsinya dari dua sudut kamera.
        </p>

        <RulerDivider className='mt-4' />

        <div
          role='tablist'
          aria-label='Bagian pengaturan'
          className='mt-4 grid grid-cols-2 gap-1 rounded-lg border border-line bg-paper/60 p-1'
        >
          {TABS.map((entry) => {
            const selected = tab === entry.id
            return (
              <button
                key={entry.id}
                ref={(node) => {
                  tabRefs.current[entry.id] = node
                }}
                id={`room-tab-${entry.id}`}
                type='button'
                role='tab'
                aria-selected={selected}
                aria-controls={`room-tabpanel-${entry.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(entry.id)}
                onKeyDown={handleTabKeyDown}
                className={`min-h-11 whitespace-nowrap rounded-md px-1.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
                  selected
                    ? 'bg-surface text-ink shadow-[0_1px_0_rgba(38,34,29,0.12)] ring-1 ring-line-strong'
                    : 'text-muted hover:bg-accent-soft hover:text-ink'
                }`}
              >
                {entry.label}
                {entry.id === 'openings' && (
                  <span className='ml-1 font-medium tabular-nums text-muted'>({openingCount})</span>
                )}
              </button>
            )
          })}
        </div>

        <div
          id='room-tabpanel-room'
          role='tabpanel'
          aria-labelledby='room-tab-room'
          hidden={tab !== 'room'}
        >
          <section className='mt-5' aria-labelledby='dimension-heading'>
            <div className='flex items-baseline justify-between gap-2'>
              <h2 id='dimension-heading' className='text-[13px] font-semibold text-ink'>
                Dimensi ruangan
              </h2>
              <span className='text-[10px] font-medium text-muted'>cm</span>
            </div>
            <p id='room-dimension-hint' className='mt-1 text-[11px] leading-snug text-muted'>
              Lebar dan panjang 150-1500 &middot; tinggi 200-500
            </p>
            <div className='mt-3 grid grid-cols-2 gap-2 min-[380px]:grid-cols-3'>
              <DimensionField
                id='room-width'
                label='Lebar'
                value={dimensions.roomWidth}
                min={ROOM_LIMITS.roomWidth.min}
                max={ROOM_LIMITS.roomWidth.max}
                hintId='room-dimension-hint'
                onChange={(value) => onDimensionChange('roomWidth', value)}
              />
              <DimensionField
                id='room-length'
                label='Panjang'
                value={dimensions.roomLength}
                min={ROOM_LIMITS.roomLength.min}
                max={ROOM_LIMITS.roomLength.max}
                hintId='room-dimension-hint'
                onChange={(value) => onDimensionChange('roomLength', value)}
              />
              <DimensionField
                id='room-height'
                label='Tinggi'
                value={dimensions.roomHeight}
                min={ROOM_LIMITS.roomHeight.min}
                max={ROOM_LIMITS.roomHeight.max}
                hintId='room-dimension-hint'
                onChange={(value) => onDimensionChange('roomHeight', value)}
              />
            </div>
          </section>
        </div>

        <div
          id='room-tabpanel-openings'
          role='tabpanel'
          aria-labelledby='room-tab-openings'
          hidden={tab !== 'openings'}
          className='mt-4'
        >
          {openingsEditor}
        </div>

        <section className='mt-5' aria-labelledby='camera-heading'>
          <h2 id='camera-heading' className='text-[13px] font-semibold text-ink'>
            Kamera
          </h2>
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
        </section>

        <p className='mt-4 border-t border-line pt-3 text-[11px] leading-snug text-muted'>
          <span className='sm:hidden'>
            Seret latar untuk memutar &middot; cubit untuk zoom &middot; seret furnitur untuk memindah
          </span>
          <span className='hidden sm:inline'>
            Seret latar untuk memutar &middot; gulir untuk zoom &middot; seret furnitur untuk memindah
          </span>
        </p>
      </div>
    </aside>
  )
}

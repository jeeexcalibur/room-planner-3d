import { useCallback, useMemo, useState } from 'react'
import { useSceneScreenshot } from '../../state/useSceneScreenshot'
import type { SharedDesign } from '../../types/account'
import type { CameraView } from '../../types/room'
import { detectCollisions } from '../../utils/collision'
import { RoomScene } from '../scene/RoomScene'
import { secondaryButton, textButton } from '../ui/buttonStyles'
import { CameraViewButtons } from '../ui/CameraViewButtons'
import { RulerDivider } from '../ui/RulerDivider'

const areaFormatter = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

const TIMES = '×'

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date)
}

/** Viewer read-only: kamera bisa diputar dan di-zoom, furnitur bisa dipilih untuk melihat ukurannya, tanpa edit. */
export function SharedDesignViewer({ design }: { design: SharedDesign }) {
  const { dimensions, layout, title } = design
  const { doors, windows, items } = layout

  const [view, setView] = useState<CameraView>('perspective')
  const [cameraRequest, setCameraRequest] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const screenshot = useSceneScreenshot(title)

  const collisions = useMemo(
    () =>
      detectCollisions({
        roomWidth: dimensions.roomWidth,
        roomLength: dimensions.roomLength,
        doors,
        items,
      }),
    [dimensions.roomLength, dimensions.roomWidth, doors, items],
  )
  const blockedDoorIds = useMemo(
    () => new Set(collisions.warnings.flatMap((warning) => (warning.doorId ? [warning.doorId] : []))),
    [collisions],
  )

  const changeView = useCallback((nextView: CameraView) => {
    setView(nextView)
    setCameraRequest((current) => current + 1)
  }, [])
  const hoverItem = useCallback((instanceId: string) => setHoveredId(instanceId), [])
  const endHover = useCallback((instanceId: string) => {
    setHoveredId((current) => (current === instanceId ? null : current))
  }, [])

  const selectedItem = items.find((item) => item.instanceId === selectedId) ?? null
  const area = (dimensions.roomWidth / 100) * (dimensions.roomLength / 100)
  const updatedAt = formatUpdatedAt(design.updatedAt)
  const openingSummary = [
    `${doors.length} pintu`,
    `${windows.length} jendela`,
  ].join(' · ')

  return (
    <main className='relative h-dvh w-full overflow-hidden bg-paper'>
      <RoomScene
        dimensions={dimensions}
        view={view}
        requestKey={cameraRequest}
        items={items}
        doors={doors}
        windows={windows}
        warningsByItem={collisions.byItem}
        blockedDoorIds={blockedDoorIds}
        activeOpeningId={null}
        selectedId={selectedId}
        hoveredId={hoveredId}
        isDragging={false}
        onSelectItem={setSelectedId}
        onHoverStart={hoverItem}
        onHoverEnd={endHover}
        onCaptureReady={screenshot.registerCapture}
      />

      <aside
        data-scene-occluder=''
        aria-label='Detail desain'
        className='fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 max-h-[min(58dvh,calc(100dvh-1.5rem))] overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-4 shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)] sm:inset-x-auto sm:left-4 sm:w-[360px] sm:p-5 md:bottom-auto md:left-6 md:top-6 md:max-h-[calc(100dvh-3rem)]'
      >
        <header className='flex items-start justify-between gap-3'>
          <div className='min-w-0'>
            <p className='text-[11px] font-medium text-muted'>Desain dibagikan &middot; hanya lihat</p>
            <h1 className='mt-1 break-words font-serif text-[24px] leading-tight tracking-[-0.02em] text-ink sm:text-[26px]'>
              {title}
            </h1>
            <p className='mt-1.5 text-[12px] font-medium tabular-nums text-ink'>
              {dimensions.roomWidth} {TIMES} {dimensions.roomLength} {TIMES} {dimensions.roomHeight} cm
              <span className='ml-2 font-normal text-muted'>
                {areaFormatter.format(area)} m&sup2;
              </span>
            </p>
          </div>
          <button
            type='button'
            onClick={() => setIsCollapsed((current) => !current)}
            aria-expanded={!isCollapsed}
            aria-controls='shared-design-body'
            aria-label={isCollapsed ? 'Buka detail desain' : 'Lipat detail desain'}
            className={`${secondaryButton} min-w-11 shrink-0 px-2.5 md:hidden`}
          >
            {isCollapsed ? 'Detail' : 'Lipat'}
          </button>
        </header>

        <div id='shared-design-body' className={isCollapsed ? 'hidden md:block' : 'block'}>
          <RulerDivider className='mt-4' />

          <section className='mt-4' aria-labelledby='shared-camera-heading'>
            <h2 id='shared-camera-heading' className='text-[13px] font-semibold text-ink'>
              Kamera
            </h2>
            <CameraViewButtons view={view} onViewChange={changeView} />
            <button
              type='button'
              onClick={screenshot.download}
              className={`${secondaryButton} mt-2 w-full`}
            >
              Unduh gambar PNG
            </button>
            {screenshot.error && (
              <p role='alert' className='mt-1.5 text-[11px] font-medium leading-snug text-danger'>
                {screenshot.error}
              </p>
            )}
          </section>

          <section className='mt-5' aria-labelledby='shared-items-heading'>
            <div className='flex items-baseline justify-between gap-2'>
              <h2 id='shared-items-heading' className='text-[13px] font-semibold text-ink'>
                Furnitur <span className='font-medium tabular-nums text-muted'>({items.length})</span>
              </h2>
              <span className='text-[10px] font-medium text-muted'>{openingSummary}</span>
            </div>
            {items.length === 0 ? (
              <p className='mt-2 text-[12px] leading-snug text-muted'>
                Belum ada furnitur di ruangan ini, baru ukuran kamar dan bukaannya.
              </p>
            ) : (
              <ul className='mt-2 divide-y divide-line border-y border-line'>
                {items.map((item) => {
                  const isSelected = item.instanceId === selectedId
                  const hasWarning = collisions.byItem.has(item.instanceId)
                  return (
                    <li key={item.instanceId}>
                      <button
                        type='button'
                        aria-pressed={isSelected}
                        onClick={() => setSelectedId(isSelected ? null : item.instanceId)}
                        className={`flex min-h-11 w-full items-center justify-between gap-3 px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink ${
                          isSelected ? 'bg-accent-soft' : 'hover:bg-paper'
                        }`}
                      >
                        <span className='min-w-0'>
                          <span
                            className={`block truncate text-[12px] text-ink ${isSelected ? 'font-semibold' : 'font-medium'}`}
                          >
                            {item.name}
                          </span>
                          {hasWarning && (
                            <span className='block text-[10px] font-semibold text-danger'>Bertabrakan</span>
                          )}
                        </span>
                        <span className='shrink-0 text-[11px] tabular-nums text-muted'>
                          {item.width} {TIMES} {item.depth} {TIMES} {item.height} cm
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <div className='mt-4 border-t border-line pt-3 text-[11px] leading-snug text-muted'>
            <p>
              <span className='sm:hidden'>Seret untuk memutar &middot; cubit untuk zoom</span>
              <span className='hidden sm:inline'>Seret untuk memutar &middot; gulir untuk zoom</span>
              {' · '}pilih furnitur untuk melihat ukurannya.
              {updatedAt && ` Terakhir diubah ${updatedAt}.`}
            </p>
            <a href='/' className={`${textButton} -ml-1.5`}>
              Rancang kamarmu sendiri di editor
            </a>
          </div>
        </div>
      </aside>

      <p className='sr-only' aria-live='polite'>
        {selectedItem
          ? `Item terpilih: ${selectedItem.name}, ${selectedItem.width} × ${selectedItem.depth} × ${selectedItem.height} sentimeter.`
          : ''}
      </p>
    </main>
  )
}

import type { ReactNode } from 'react'
import type { Door, HingeSide, RoomWindow, SwingDirection, WallSide } from '../../types/layout'
import { DOOR_LIMITS, WALL_LABELS, WALL_SIDES, WINDOW_LIMITS } from '../../types/layout'
import type { RoomDimensions } from '../../types/room'
import { getWallLength } from '../../utils/walls'
import { DimensionField } from './DimensionField'

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'

const SECONDARY_BUTTON = `inline-flex min-h-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px active:bg-line/50 motion-reduce:active:translate-y-0 ${FOCUS_RING}`

interface OpeningsEditorProps {
  dimensions: RoomDimensions
  doors: Door[]
  windows: RoomWindow[]
  blockedDoorIds: Set<string>
  activeId: string | null
  onActiveChange: (id: string | null) => void
  onAddDoor: () => string
  onUpdateDoor: (id: string, patch: Partial<Omit<Door, 'id'>>) => void
  onDeleteDoor: (id: string) => void
  onAddWindow: () => string
  onUpdateWindow: (id: string, patch: Partial<Omit<RoomWindow, 'id'>>) => void
  onDeleteWindow: (id: string) => void
}

interface SegmentOption<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  labelId: string
  label: string
  value: T
  options: SegmentOption<T>[]
  onChange: (value: T) => void
}

function SegmentedControl<T extends string>({
  labelId,
  label,
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className='min-w-0'>
      <span id={labelId} className='mb-1 block text-[11px] font-medium text-muted'>
        {label}
      </span>
      <div role='group' aria-labelledby={labelId} className='grid grid-cols-2 gap-1.5'>
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type='button'
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-h-11 rounded-lg border px-2 text-[12px] font-semibold transition-colors active:translate-y-px motion-reduce:active:translate-y-0 ${FOCUS_RING} ${
                active
                  ? 'border-accent bg-accent text-white hover:brightness-95'
                  : 'border-line-strong bg-surface text-ink hover:bg-accent-soft'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

interface WallSelectProps {
  id: string
  value: WallSide
  onChange: (wall: WallSide) => void
}

function WallSelect({ id, value, onChange }: WallSelectProps) {
  return (
    <label htmlFor={id} className='block min-w-0'>
      <span className='mb-1 block text-[11px] font-medium text-muted'>Dinding</span>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          const wall = WALL_SIDES.find((side) => side === event.target.value)
          if (wall) onChange(wall)
        }}
        className={`h-11 w-full rounded-lg border border-line-strong bg-surface px-2.5 text-[16px] font-medium text-ink transition-colors hover:border-ink/50 focus:border-accent ${FOCUS_RING}`}
      >
        {WALL_SIDES.map((wall) => (
          <option key={wall} value={wall}>
            {WALL_LABELS[wall]}
          </option>
        ))}
      </select>
    </label>
  )
}

interface OpeningRowProps {
  id: string
  title: string
  summary: string
  isOpen: boolean
  isBlocked?: boolean
  onToggle: () => void
  children: ReactNode
}

function OpeningRow({ id, title, summary, isOpen, isBlocked, onToggle, children }: OpeningRowProps) {
  const bodyId = `${id}-editor`
  return (
    <li className={`rounded-lg border ${isOpen ? 'border-line-strong bg-paper/50' : 'border-line'}`}>
      <button
        type='button'
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={bodyId}
        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent-soft active:bg-line/40 ${FOCUS_RING}`}
      >
        <span className='min-w-0'>
          <span className='block text-[12px] font-semibold leading-tight text-ink'>{title}</span>
          <span className='mt-0.5 block truncate text-[11px] leading-tight tabular-nums text-muted'>
            {summary}
          </span>
          {isBlocked && (
            <span className='mt-1 block text-[11px] font-semibold leading-tight text-danger'>
              Area buka terhalang furnitur
            </span>
          )}
        </span>
        <span className='shrink-0 text-[11px] font-semibold text-accent'>
          {isOpen ? 'Tutup' : 'Ubah'}
        </span>
      </button>
      {isOpen && (
        <div id={bodyId} className='border-t border-line px-3 pb-3 pt-3'>
          {children}
        </div>
      )}
    </li>
  )
}

const SWING_OPTIONS: SegmentOption<SwingDirection>[] = [
  { value: 'inward', label: 'Ke dalam' },
  { value: 'outward', label: 'Ke luar' },
]

const HINGE_OPTIONS: SegmentOption<HingeSide>[] = [
  { value: 'left', label: 'Kiri' },
  { value: 'right', label: 'Kanan' },
]

export function OpeningsEditor({
  dimensions,
  doors,
  windows,
  blockedDoorIds,
  activeId,
  onActiveChange,
  onAddDoor,
  onUpdateDoor,
  onDeleteDoor,
  onAddWindow,
  onUpdateWindow,
  onDeleteWindow,
}: OpeningsEditorProps) {
  const toggle = (id: string) => onActiveChange(activeId === id ? null : id)
  const wallLength = (wall: WallSide) =>
    getWallLength(wall, dimensions.roomWidth, dimensions.roomLength)

  return (
    <div>
      <p id='opening-offset-hint' className='text-[11px] leading-snug text-muted'>
        Jarak diukur dari ujung kiri dinding, dilihat dari dalam ruangan sambil menghadap dinding itu.
        Nama dinding tertulis di tepi lantai.
      </p>

      <section className='mt-4' aria-labelledby='doors-heading'>
        <div className='flex items-center justify-between gap-2'>
          <h2 id='doors-heading' className='text-[13px] font-semibold text-ink'>
            Pintu <span className='font-medium tabular-nums text-muted'>({doors.length})</span>
          </h2>
          <button type='button' onClick={() => onActiveChange(onAddDoor())} className={SECONDARY_BUTTON}>
            Tambah pintu
          </button>
        </div>

        {doors.length === 0 ? (
          <p className='mt-2 rounded-lg border border-dashed border-line-strong/70 bg-paper/40 px-3 py-3 text-[11px] leading-snug text-muted'>
            Belum ada pintu. Pintu yang membuka ke dalam ikut dicek terhadap posisi furnitur.
          </p>
        ) : (
          <ul className='mt-2 space-y-2'>
            {doors.map((door, index) => {
              const maxOffset = wallLength(door.wall) - door.width
              return (
                <OpeningRow
                  key={door.id}
                  id={door.id}
                  title={`Pintu ${index + 1}`}
                  summary={`${WALL_LABELS[door.wall]} · ${door.width} cm · ${
                    door.swingDirection === 'inward' ? 'buka ke dalam' : 'buka ke luar'
                  }`}
                  isOpen={activeId === door.id}
                  isBlocked={blockedDoorIds.has(door.id)}
                  onToggle={() => toggle(door.id)}
                >
                  <div className='grid grid-cols-2 gap-2 min-[380px]:grid-cols-3'>
                    <div className='col-span-2 min-[380px]:col-span-1'>
                      <WallSelect
                        id={`${door.id}-wall`}
                        value={door.wall}
                        onChange={(wall) => onUpdateDoor(door.id, { wall })}
                      />
                    </div>
                    <DimensionField
                      id={`${door.id}-offset`}
                      label='Jarak dari kiri'
                      value={door.offset}
                      min={0}
                      max={Math.max(0, maxOffset)}
                      step={5}
                      hintId='opening-offset-hint'
                      onChange={(offset) => onUpdateDoor(door.id, { offset })}
                    />
                    <DimensionField
                      id={`${door.id}-width`}
                      label='Lebar'
                      value={door.width}
                      min={DOOR_LIMITS.width.min}
                      max={DOOR_LIMITS.width.max}
                      step={5}
                      hintId={`${door.id}-width-hint`}
                      onChange={(width) => onUpdateDoor(door.id, { width })}
                    />
                  </div>
                  <p id={`${door.id}-width-hint`} className='mt-1 text-[11px] text-muted'>
                    Lebar pintu {DOOR_LIMITS.width.min}-{DOOR_LIMITS.width.max} cm
                  </p>
                  <div className='mt-3 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2'>
                    <SegmentedControl
                      labelId={`${door.id}-swing-label`}
                      label='Arah buka'
                      value={door.swingDirection}
                      options={SWING_OPTIONS}
                      onChange={(swingDirection) => onUpdateDoor(door.id, { swingDirection })}
                    />
                    <SegmentedControl
                      labelId={`${door.id}-hinge-label`}
                      label='Sisi engsel'
                      value={door.hingeSide}
                      options={HINGE_OPTIONS}
                      onChange={(hingeSide) => onUpdateDoor(door.id, { hingeSide })}
                    />
                  </div>
                  <button
                    type='button'
                    onClick={() => {
                      onDeleteDoor(door.id)
                      onActiveChange(null)
                    }}
                    className={`${SECONDARY_BUTTON} mt-3 w-full`}
                  >
                    Hapus pintu {index + 1}
                  </button>
                </OpeningRow>
              )
            })}
          </ul>
        )}
      </section>

      <section className='mt-5' aria-labelledby='windows-heading'>
        <div className='flex items-center justify-between gap-2'>
          <h2 id='windows-heading' className='text-[13px] font-semibold text-ink'>
            Jendela <span className='font-medium tabular-nums text-muted'>({windows.length})</span>
          </h2>
          <button
            type='button'
            onClick={() => onActiveChange(onAddWindow())}
            className={SECONDARY_BUTTON}
          >
            Tambah jendela
          </button>
        </div>
        <p className='mt-1 text-[11px] leading-snug text-muted'>
          Jendela hanya penanda visual dan belum memicu peringatan tabrakan.
        </p>

        {windows.length === 0 ? (
          <p className='mt-2 rounded-lg border border-dashed border-line-strong/70 bg-paper/40 px-3 py-3 text-[11px] leading-snug text-muted'>
            Belum ada jendela di ruangan ini.
          </p>
        ) : (
          <ul className='mt-2 space-y-2'>
            {windows.map((opening, index) => {
              const maxOffset = wallLength(opening.wall) - opening.width
              const maxHeight = Math.min(WINDOW_LIMITS.height.max, dimensions.roomHeight)
              return (
                <OpeningRow
                  key={opening.id}
                  id={opening.id}
                  title={`Jendela ${index + 1}`}
                  summary={`${WALL_LABELS[opening.wall]} · ${opening.width} × ${opening.height} cm · ambang ${opening.sillHeight} cm`}
                  isOpen={activeId === opening.id}
                  onToggle={() => toggle(opening.id)}
                >
                  <div className='grid grid-cols-2 gap-2 min-[380px]:grid-cols-3'>
                    <div className='col-span-2 min-[380px]:col-span-1'>
                      <WallSelect
                        id={`${opening.id}-wall`}
                        value={opening.wall}
                        onChange={(wall) => onUpdateWindow(opening.id, { wall })}
                      />
                    </div>
                    <DimensionField
                      id={`${opening.id}-offset`}
                      label='Jarak dari kiri'
                      value={opening.offset}
                      min={0}
                      max={Math.max(0, maxOffset)}
                      step={5}
                      hintId='opening-offset-hint'
                      onChange={(offset) => onUpdateWindow(opening.id, { offset })}
                    />
                    <DimensionField
                      id={`${opening.id}-width`}
                      label='Lebar'
                      value={opening.width}
                      min={WINDOW_LIMITS.width.min}
                      max={Math.min(WINDOW_LIMITS.width.max, wallLength(opening.wall))}
                      step={5}
                      hintId={`${opening.id}-size-hint`}
                      onChange={(width) => onUpdateWindow(opening.id, { width })}
                    />
                    <DimensionField
                      id={`${opening.id}-sill`}
                      label='Tinggi ambang'
                      value={opening.sillHeight}
                      min={0}
                      max={Math.max(0, dimensions.roomHeight - opening.height)}
                      step={5}
                      hintId={`${opening.id}-size-hint`}
                      onChange={(sillHeight) => onUpdateWindow(opening.id, { sillHeight })}
                    />
                    <DimensionField
                      id={`${opening.id}-height`}
                      label='Tinggi jendela'
                      value={opening.height}
                      min={WINDOW_LIMITS.height.min}
                      max={maxHeight}
                      step={5}
                      hintId={`${opening.id}-size-hint`}
                      onChange={(height) => onUpdateWindow(opening.id, { height })}
                    />
                  </div>
                  <p id={`${opening.id}-size-hint`} className='mt-1 text-[11px] leading-snug text-muted'>
                    Ambang diukur dari lantai. Ambang + tinggi jendela maksimal {dimensions.roomHeight} cm.
                  </p>
                  <button
                    type='button'
                    onClick={() => {
                      onDeleteWindow(opening.id)
                      onActiveChange(null)
                    }}
                    className={`${SECONDARY_BUTTON} mt-3 w-full`}
                  >
                    Hapus jendela {index + 1}
                  </button>
                </OpeningRow>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

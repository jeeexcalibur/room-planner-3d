import { useEffect, useMemo, useRef, useState } from 'react'
import { FURNITURE_CATEGORY_ORDER } from '../../data/furnitureCatalog'
import type { CatalogStatus } from '../../state/useFurnitureCatalog'
import type { FurnitureItem, FurniturePreset } from '../../types/furniture'
import { RulerDivider } from './RulerDivider'

interface FurnitureCatalogPanelProps {
  presets: FurniturePreset[]
  catalogStatus: CatalogStatus
  items: FurnitureItem[]
  selectedItem: FurnitureItem | null
  selectedWarnings: string[] | undefined
  gridSnap: boolean
  wallSnap: boolean
  onAdd: (preset: FurniturePreset) => void
  onToggleGridSnap: () => void
  onToggleWallSnap: () => void
  onRotate: () => void
  onDelete: () => void
}

function groupPresets(presets: FurniturePreset[]) {
  const extra = presets
    .map((preset) => preset.category)
    .filter((category, index, all) => !FURNITURE_CATEGORY_ORDER.some((known) => known === category) && all.indexOf(category) === index)
  return [...FURNITURE_CATEGORY_ORDER, ...extra]
    .map((category) => ({ category, presets: presets.filter((preset) => preset.category === category) }))
    .filter((group) => group.presets.length > 0)
}

const CATALOG_STATUS_TEXT: Record<CatalogStatus, string | null> = {
  loading: 'Mengambil katalog dari server. Katalog bawaan bisa dipakai sambil menunggu.',
  waking:
    'Server sedang bangun dari mode tidur (bisa sekitar satu menit). Katalog bawaan bisa dipakai sambil menunggu.',
  ready: null,
  fallback: 'Katalog server tidak terjangkau, jadi yang tampil katalog bawaan.',
}

interface SnapToggleProps {
  id: string
  label: string
  detail: string
  checked: boolean
  onToggle: () => void
}

function SnapToggle({ id, label, detail, checked, onToggle }: SnapToggleProps) {
  return (
    <div className='flex items-center justify-between gap-3 px-3 py-2.5'>
      <div className='min-w-0'>
        <p id={id} className='text-[12px] font-semibold text-ink'>
          {label}
        </p>
        <p className='mt-0.5 text-[10px] leading-snug text-muted'>{detail}</p>
      </div>
      <button
        type='button'
        role='switch'
        aria-checked={checked}
        aria-labelledby={id}
        onClick={onToggle}
        className={`inline-flex min-h-11 min-w-[64px] shrink-0 items-center justify-center rounded-lg border px-2 text-[11px] font-semibold transition-colors active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
          checked
            ? 'border-accent bg-accent text-white hover:brightness-95'
            : 'border-line-strong bg-surface text-muted hover:bg-accent-soft'
        }`}
      >
        {checked ? 'Aktif' : 'Mati'}
      </button>
    </div>
  )
}

interface PresetButtonProps {
  preset: FurniturePreset
  onAdd: (preset: FurniturePreset) => void
}

function PresetButton({ preset, onAdd }: PresetButtonProps) {
  return (
    <button
      type='button'
      onClick={() => onAdd(preset)}
      aria-label={`Tambah ${preset.name}, ${preset.width} kali ${preset.depth} kali ${preset.height} sentimeter, ke ruangan`}
      className='flex min-h-14 w-full items-center gap-3 rounded-lg border border-line-strong bg-surface px-3 py-2 text-left transition-colors hover:border-ink/50 hover:bg-accent-soft active:translate-y-px active:bg-line/40 motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'
    >
      <span
        aria-hidden='true'
        className='h-8 w-8 shrink-0 rounded-sm border border-ink/15'
        style={{ backgroundColor: preset.color }}
      />
      <span className='min-w-0 flex-1'>
        <span className='block text-[12px] font-semibold leading-tight text-ink'>{preset.name}</span>
        <span className='mt-0.5 block text-[10px] leading-tight tabular-nums text-muted'>
          {preset.width} {'\u00D7'} {preset.depth} {'\u00D7'} {preset.height} cm
        </span>
      </span>
      <span aria-hidden='true' className='shrink-0 text-[16px] font-semibold leading-none text-accent'>
        +
      </span>
    </button>
  )
}

export function FurnitureCatalogPanel({
  presets,
  catalogStatus,
  items,
  selectedItem,
  selectedWarnings,
  gridSnap,
  wallSnap,
  onAdd,
  onToggleGridSnap,
  onToggleWallSnap,
  onRotate,
  onDelete,
}: FurnitureCatalogPanelProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const groups = useMemo(() => groupPresets(presets), [presets])
  const statusText = CATALOG_STATUS_TEXT[catalogStatus]
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const wasMobileOpenRef = useRef(false)

  useEffect(() => {
    if (!isMobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setIsMobileOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isMobileOpen])

  useEffect(() => {
    if (isMobileOpen) {
      wasMobileOpenRef.current = true
      closeButtonRef.current?.focus()
    } else if (wasMobileOpenRef.current) {
      wasMobileOpenRef.current = false
      openButtonRef.current?.focus()
    }
  }, [isMobileOpen])

  const addPreset = (preset: FurniturePreset) => {
    onAdd(preset)
    setIsMobileOpen(false)
  }

  return (
    <>
      <button
        ref={openButtonRef}
        data-scene-occluder='top'
        type='button'
        onClick={() => setIsMobileOpen(true)}
        aria-expanded={isMobileOpen}
        aria-controls='furniture-catalog-panel'
        tabIndex={isMobileOpen ? -1 : undefined}
        className='fixed right-3 top-3 z-20 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink shadow-[0_12px_32px_-24px_rgba(38,34,29,0.7)] transition-colors hover:bg-accent-soft active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper lg:hidden'
      >
        <span>Katalog</span>
        <span
          aria-hidden='true'
          className='rounded bg-paper px-1.5 py-0.5 text-[10px] tabular-nums text-muted'
        >
          {presets.length}
        </span>
      </button>

      {isMobileOpen && (
        <button
          type='button'
          tabIndex={-1}
          aria-label='Tutup katalog'
          onClick={() => setIsMobileOpen(false)}
          className='fixed inset-0 z-30 bg-ink/35 lg:hidden'
        />
      )}

      <aside
        id='furniture-catalog-panel'
        // Di HP katalog tampil sebagai lapisan modal; kamera tidak perlu menghindarinya.
        data-scene-occluder={isMobileOpen ? undefined : ''}
        aria-labelledby='catalog-heading'
        className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 max-h-[calc(100dvh-1.5rem)] w-auto flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)] lg:inset-x-auto lg:bottom-auto lg:right-6 lg:top-6 lg:z-20 lg:flex lg:max-h-[calc(100dvh-3rem)] lg:w-[300px] xl:w-[340px] ${
          isMobileOpen ? 'flex' : 'hidden'
        }`}
      >
        <header className='flex shrink-0 items-start justify-between gap-3 border-b border-line px-4 pb-4 pt-4 sm:px-5'>
          <div className='min-w-0'>
            <p className='text-[11px] font-medium text-muted'>Preset kamar dan kos</p>
            <h2
              id='catalog-heading'
              className='mt-1 font-serif text-[22px] leading-none tracking-[-0.02em] text-ink'
            >
              Katalog furnitur
            </h2>
            <p className='mt-1.5 text-[11px] leading-snug text-muted'>
              {items.length} item di ruangan
            </p>
          </div>
          <div className='flex shrink-0 items-center gap-2'>
            <span className='rounded-md border border-line bg-paper px-2 py-1 text-[10px] font-medium tabular-nums text-muted'>
              {presets.length} preset
            </span>
            <button
              ref={closeButtonRef}
              type='button'
              onClick={() => setIsMobileOpen(false)}
              aria-label='Tutup katalog furnitur'
              className='inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-2.5 text-[11px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface lg:hidden'
            >
              Tutup
            </button>
          </div>
        </header>

        <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-5'>
          <RulerDivider className='mt-4' />

          {selectedItem ? (
            <section className='mt-4' aria-labelledby='selected-item-heading'>
              <div className='flex items-baseline justify-between gap-2'>
                <h3 id='selected-item-heading' className='text-[13px] font-semibold text-ink'>
                  Item terpilih
                </h3>
                <span className='text-[10px] font-medium tabular-nums text-muted'>
                  {selectedItem.rotationY}
                  {'\u00B0'}
                </span>
              </div>
              <div className='mt-2 rounded-lg border border-line bg-paper/60 p-3'>
                <p className='text-[13px] font-semibold text-ink'>{selectedItem.name}</p>
                <p className='mt-0.5 text-[11px] tabular-nums text-muted'>
                  {selectedItem.width} {'\u00D7'} {selectedItem.depth} {'\u00D7'} {selectedItem.height} cm
                </p>
                {selectedWarnings && selectedWarnings.length > 0 && (
                  <ul className='mt-2 space-y-1 rounded-md border border-danger/40 bg-danger-soft px-2.5 py-2'>
                    {selectedWarnings.map((warning) => (
                      <li key={warning} className='text-[11px] font-semibold leading-snug text-danger'>
                        {warning}
                      </li>
                    ))}
                  </ul>
                )}
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  <button
                    type='button'
                    onClick={onRotate}
                    aria-keyshortcuts='R'
                    className='inline-flex min-h-11 items-center justify-center rounded-lg border border-accent bg-accent px-3 text-[12px] font-semibold text-white transition-colors hover:brightness-95 active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'
                  >
                    Putar 90{'\u00B0'}
                  </button>
                  <button
                    type='button'
                    onClick={onDelete}
                    aria-keyshortcuts='Delete Backspace'
                    className='inline-flex min-h-11 items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-[12px] font-semibold text-ink transition-colors hover:bg-accent-soft active:translate-y-px motion-reduce:active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper'
                  >
                    Hapus
                  </button>
                </div>
                <p className='mt-2 hidden items-center gap-1.5 text-[10px] text-muted sm:flex'>
                  <kbd className='rounded border border-line bg-surface px-1 py-0.5 text-[10px] font-medium text-ink'>
                    R
                  </kbd>
                  putar
                  <span aria-hidden='true'>/</span>
                  <kbd className='rounded border border-line bg-surface px-1 py-0.5 text-[10px] font-medium text-ink'>
                    Delete
                  </kbd>
                  hapus
                </p>
              </div>
            </section>
          ) : (
            <p className='mt-4 rounded-lg border border-dashed border-line-strong/70 bg-paper/40 px-3 py-3 text-[11px] leading-snug text-muted'>
              Pilih furnitur di kanvas, lalu putar atau hapus dari panel ini.
            </p>
          )}

          <section className='mt-5' aria-labelledby='snap-heading'>
            <div className='flex items-baseline justify-between gap-2'>
              <h3 id='snap-heading' className='text-[13px] font-semibold text-ink'>
                Bantuan penempatan
              </h3>
              <span className='text-[10px] font-medium text-muted'>cm</span>
            </div>
            <div className='mt-2 divide-y divide-line rounded-lg border border-line'>
              <SnapToggle
                id='grid-snap-toggle'
                label='Grid snap 5 cm'
                detail='Membulatkan posisi ke kelipatan 5 cm.'
                checked={gridSnap}
                onToggle={onToggleGridSnap}
              />
              <SnapToggle
                id='wall-snap-toggle'
                label='Wall snap 10 cm'
                detail='Menempelkan tepi furnitur ke dinding terdekat.'
                checked={wallSnap}
                onToggle={onToggleWallSnap}
              />
            </div>
          </section>

          <section className='mt-5' aria-labelledby='preset-heading'>
            <div className='flex items-baseline justify-between gap-2'>
              <h3 id='preset-heading' className='text-[13px] font-semibold text-ink'>
                Tambah furnitur
              </h3>
              <span className='text-[10px] font-medium text-muted'>pilih untuk tambah</span>
            </div>
            <p role='status' className='mt-1 text-[11px] leading-snug text-muted empty:hidden'>
              {statusText ?? ''}
            </p>
            <div className='mt-3 space-y-4'>
              {groups.map((group) => (
                <div key={group.category}>
                  <h4 className='text-[11px] font-semibold text-muted'>{group.category}</h4>
                  <div className='mt-2 space-y-2'>
                    {group.presets.map((preset) => (
                      <PresetButton key={preset.id} preset={preset} onAdd={addPreset} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <p className='mt-4 border-t border-line pt-3 text-[10px] leading-snug text-muted'>
            Semua ukuran dalam sentimeter. Furnitur menempel di lantai dan bisa digeser langsung di kanvas.
          </p>
        </div>
      </aside>
    </>
  )
}

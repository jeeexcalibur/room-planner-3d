import { useState } from 'react'

interface DimensionFieldProps {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  hintId: string
  onChange: (value: number) => void
}

export function DimensionField({
  id,
  label,
  value,
  min,
  max,
  step = 10,
  hintId,
  onChange,
}: DimensionFieldProps) {
  const [isFocused, setIsFocused] = useState(false)
  const [draft, setDraft] = useState(String(value))

  const commit = (raw: string) => {
    const parsed = Number(raw)
    if (raw.trim() === '' || !Number.isFinite(parsed)) {
      setDraft(String(value))
      return
    }

    const clamped = Math.min(max, Math.max(min, Math.round(parsed)))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  return (
    <label htmlFor={id} className='block min-w-0'>
      <span className='mb-1 block text-[11px] font-medium text-muted'>{label}</span>
      <span className='relative block'>
        <input
          id={id}
          type='number'
          inputMode='numeric'
          min={min}
          max={max}
          step={step}
          value={isFocused ? draft : String(value)}
          aria-describedby={hintId}
          onFocus={() => {
            setDraft(String(value))
            setIsFocused(true)
          }}
          onChange={(event) => {
            const next = event.target.value
            setDraft(next)
            const parsed = Number(next)
            if (next !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
              onChange(Math.round(parsed))
            }
          }}
          onBlur={(event) => {
            commit(event.target.value)
            setIsFocused(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
          className='h-11 w-full rounded-lg border border-line-strong bg-surface px-2.5 pr-7 text-[16px] font-medium tabular-nums text-ink outline-none transition-colors hover:border-ink/50 focus:border-accent focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface'
        />
        <span className='pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-medium text-muted'>
          cm
        </span>
      </span>
    </label>
  )
}

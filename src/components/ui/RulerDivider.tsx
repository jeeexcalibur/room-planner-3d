interface RulerDividerProps {
  className?: string
}

export function RulerDivider({ className = '' }: RulerDividerProps) {
  return (
    <svg
      viewBox='0 0 240 8'
      preserveAspectRatio='none'
      className={`h-2 w-full text-accent ${className}`}
      aria-hidden='true'
    >
      <path d='M1 4H239' stroke='currentColor' strokeWidth='1' vectorEffect='non-scaling-stroke' />
      <path
        d='M1 1V7M60 2V6M120 1V7M180 2V6M239 1V7'
        stroke='currentColor'
        strokeWidth='1'
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  )
}

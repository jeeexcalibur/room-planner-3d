import type { FurnitureModelProps } from './modelTypes'
import { shadeColor } from './modelTypes'

const BOOK_COLORS = ['#8b5f4b', '#647368', '#b18458', '#52636e', '#7b5c6d']

interface BookRowProps {
  width: number
  height: number
  depth: number
  baseY: number
}

function BookRow({ width, height, depth, baseY }: BookRowProps) {
  const books = [
    { x: -0.23, width: 0.05, height: 0.15 },
    { x: -0.16, width: 0.042, height: 0.19 },
    { x: -0.095, width: 0.056, height: 0.13 },
    { x: -0.021, width: 0.046, height: 0.18 },
  ]

  return (
    <group>
      {books.map((book, index) => (
        <mesh
          key={`book-${baseY}-${index}`}
          position={[book.x * width, baseY + (book.height * height) / 2, depth * 0.08]}
        >
          <boxGeometry args={[book.width * width, book.height * height, depth * 0.11]} />
          <meshStandardMaterial color={BOOK_COLORS[index]} roughness={0.88} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

export function BookshelfModel({ width, height, depth, color }: FurnitureModelProps) {
  const sideThickness = width * 0.055
  const boardThickness = height * 0.035
  const backThickness = depth * 0.035
  const shelfDepth = depth * 0.84
  const shelfZ = depth / 2 - shelfDepth / 2 - depth * 0.01
  const shelfLevels = [0.29, 0.53, 0.77]

  return (
    <group>
      {[-1, 1].map((side) => (
        <mesh
          key={`bookshelf-side-${side}`}
          position={[side * (width / 2 - sideThickness / 2), height / 2, 0]}
        >
          <boxGeometry args={[sideThickness, height, depth]} />
          <meshStandardMaterial color={color} roughness={0.8} metalness={0} />
        </mesh>
      ))}

      <mesh position={[0, height / 2, -depth / 2 + backThickness / 2]}>
        <boxGeometry args={[width - sideThickness * 2, height - boardThickness * 2, backThickness]} />
        <meshStandardMaterial color={shadeColor(color, 0.78)} roughness={0.86} metalness={0} />
      </mesh>

      {[boardThickness / 2, height - boardThickness / 2].map((y) => (
        <mesh key={`bookshelf-board-${y}`} position={[0, y, 0]}>
          <boxGeometry args={[width - sideThickness * 2, boardThickness, depth]} />
          <meshStandardMaterial color={shadeColor(color, 0.9)} roughness={0.8} metalness={0} />
        </mesh>
      ))}

      {shelfLevels.map((level) => (
        <mesh key={`bookshelf-shelf-${level}`} position={[0, height * level, shelfZ]}>
          <boxGeometry args={[width - sideThickness * 2, boardThickness, shelfDepth]} />
          <meshStandardMaterial color={shadeColor(color, 0.88)} roughness={0.82} metalness={0} />
        </mesh>
      ))}

      <BookRow width={width} height={height} depth={depth} baseY={boardThickness} />
      {shelfLevels.map((level) => (
        <BookRow
          key={`bookshelf-books-${level}`}
          width={width}
          height={height}
          depth={depth}
          baseY={height * level + boardThickness / 2}
        />
      ))}
    </group>
  )
}

// Mirrors client/src/data/furnitureCatalog.ts; keep ids and sizes in sync when the catalog changes.
export interface CatalogSeed {
  id: string
  name: string
  category: string
  width: number
  depth: number
  height: number
  color: string
  isFloorRug: boolean
}

export const FURNITURE_CATALOG_SEED: CatalogSeed[] = [
  { id: 'bed-single', name: 'Kasur Single', category: 'Tidur', width: 90, depth: 200, height: 45, color: '#8a7a63', isFloorRug: false },
  { id: 'bed-super-single', name: 'Kasur Super Single', category: 'Tidur', width: 120, depth: 200, height: 45, color: '#7b6a53', isFloorRug: false },
  { id: 'bed-queen', name: 'Kasur Queen', category: 'Tidur', width: 160, depth: 200, height: 45, color: '#6f5f4c', isFloorRug: false },
  { id: 'wardrobe-2-door', name: 'Lemari 2 Pintu', category: 'Penyimpanan', width: 80, depth: 55, height: 190, color: '#5d5143', isFloorRug: false },
  { id: 'nightstand', name: 'Nakas', category: 'Penyimpanan', width: 45, depth: 40, height: 50, color: '#a0835c', isFloorRug: false },
  { id: 'bookshelf', name: 'Rak Buku', category: 'Penyimpanan', width: 80, depth: 35, height: 150, color: '#776450', isFloorRug: false },
  { id: 'mini-fridge', name: 'Kulkas Mini', category: 'Penyimpanan', width: 50, depth: 55, height: 85, color: '#cfc9bd', isFloorRug: false },
  { id: 'desk', name: 'Meja Belajar / Kerja', category: 'Kerja & Santai', width: 120, depth: 60, height: 75, color: '#9b7b52', isFloorRug: false },
  { id: 'office-chair', name: 'Kursi Kerja', category: 'Kerja & Santai', width: 55, depth: 55, height: 85, color: '#69766b', isFloorRug: false },
  { id: 'bean-bag', name: 'Bean Bag', category: 'Kerja & Santai', width: 70, depth: 70, height: 75, color: '#a45f3f', isFloorRug: false },
  { id: 'rug', name: 'Karpet', category: 'Lantai', width: 160, depth: 230, height: 2, color: '#b8a78d', isFloorRug: true },
]

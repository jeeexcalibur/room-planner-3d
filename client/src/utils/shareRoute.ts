// Routing cukup lewat location.pathname: aplikasi hanya punya dua halaman (editor di "/" dan viewer).
// Hosting statis perlu rewrite SPA untuk /share/* (lihat client/vercel.json dan client/public/_redirects).
const SHARE_PATH = /^\/share\/([^/]+)\/?$/

/** Slug dari /share/:slug, atau null untuk halaman editor. Slug yang tidak valid tetap diteruskan agar viewer menampilkan 404. */
export function readShareSlug(pathname: string): string | null {
  const match = SHARE_PATH.exec(pathname)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

export function buildShareUrl(slug: string): string {
  return `${window.location.origin}/share/${encodeURIComponent(slug)}`
}

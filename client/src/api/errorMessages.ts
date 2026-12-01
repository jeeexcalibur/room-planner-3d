import { ApiError } from './http'
import type { ApiErrorDetail } from './http'

export interface ErrorView {
  message: string
  details: ApiErrorDetail[]
  /** True jika mengulang permintaan yang sama masuk akal (jaringan, server sibuk). */
  retryable: boolean
}

type ErrorContext = 'login' | 'register' | 'design' | 'list'

const NETWORK_MESSAGE =
  'Server tidak bisa dihubungi. Periksa koneksi, lalu coba lagi. Jika server baru bangun, tunggu sebentar.'

export function describeError(error: unknown, context: ErrorContext): ErrorView {
  if (!(error instanceof ApiError)) {
    return { message: 'Terjadi kesalahan tak terduga. Coba lagi.', details: [], retryable: true }
  }

  if (error.status === 0) return { message: NETWORK_MESSAGE, details: [], retryable: true }

  if (error.status === 400) {
    return {
      message:
        context === 'design'
          ? 'Server menolak data desain ini. Perbaiki bagian berikut:'
          : 'Server menolak isian berikut:',
      details: error.details,
      retryable: false,
    }
  }

  if (error.status === 401) {
    return {
      message:
        context === 'login' ? 'Email atau kata sandi salah.' : 'Sesi berakhir. Masuk lagi untuk melanjutkan.',
      details: [],
      retryable: false,
    }
  }

  if (error.status === 404) {
    return {
      message: 'Desain ini tidak ada di akunmu. Mungkin sudah dihapus dari perangkat lain.',
      details: [],
      retryable: false,
    }
  }

  if (error.status === 409 && context === 'register') {
    return { message: 'Email ini sudah terdaftar. Masuk dengan email tersebut.', details: [], retryable: false }
  }

  if (error.status === 413) {
    return { message: 'Desain terlalu besar untuk disimpan.', details: [], retryable: false }
  }

  return {
    message: `Server sedang bermasalah (HTTP ${error.status}). Coba lagi sebentar lagi.`,
    details: [],
    retryable: true,
  }
}

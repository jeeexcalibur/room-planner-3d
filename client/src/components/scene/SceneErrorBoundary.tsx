import { Component, type ReactNode } from 'react'
import { secondaryButton } from '../ui/buttonStyles'

interface SceneErrorBoundaryProps {
  children: ReactNode
}

interface SceneErrorBoundaryState {
  hasError: boolean
}

/**
 * Menangkap kegagalan kanvas 3D (biasanya WebGL tidak tersedia atau diblokir browser) supaya
 * panel tetap bisa dipakai, alih-alih seluruh halaman menjadi kosong.
 */
export class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    console.error('Kanvas 3D gagal dimuat:', error)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className='flex h-full items-start justify-center px-4 pt-24 md:items-center md:pt-0'>
        <div
          role='alert'
          className='max-w-[340px] rounded-xl border border-line bg-surface p-4 text-left shadow-[0_24px_64px_-32px_rgba(38,34,29,0.55)]'
        >
          <p className='text-[14px] font-semibold text-ink'>Tampilan 3D tidak bisa dimuat</p>
          <p className='mt-1.5 text-[12px] leading-snug text-muted'>
            Browser ini tidak mengizinkan WebGL, yang dipakai untuk menggambar ruangan. Muat ulang
            halaman, atau aktifkan akselerasi grafis di pengaturan browser.
          </p>
          <button
            type='button'
            onClick={() => window.location.reload()}
            className={`${secondaryButton} mt-3`}
          >
            Muat ulang halaman
          </button>
        </div>
      </div>
    )
  }
}

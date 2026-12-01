import { useEffect } from 'react'
import { useSharedDesign } from '../../state/useSharedDesign'
import { useSlowFlag } from '../../state/useSlowFlag'
import { primaryButton, secondaryButton } from '../ui/buttonStyles'
import { ShareStatusScreen } from './ShareStatusScreen'
import { SharedDesignViewer } from './SharedDesignViewer'

const EDITOR_LINK_LABEL = 'Buka editor Room Planner'

export function SharedDesignPage({ slug }: { slug: string }) {
  const { state, retry } = useSharedDesign(slug)
  const isSlow = useSlowFlag(state.kind === 'loading')

  useEffect(() => {
    if (state.kind === 'ready') document.title = `${state.design.title} · Room Planner 3D`
    else if (state.kind === 'not-found') document.title = 'Link tidak aktif · Room Planner 3D'
    else document.title = 'Desain dibagikan · Room Planner 3D'
  }, [state])

  if (state.kind === 'ready') return <SharedDesignViewer design={state.design} />

  if (state.kind === 'loading') {
    return (
      <ShareStatusScreen title='Membuka desain…' busy>
        {isSlow ? (
          <p>
            Server sedang bangun setelah lama tidak dipakai. Ini bisa makan waktu sampai sekitar satu menit,
            jangan tutup halaman ini.
          </p>
        ) : (
          <p>Mengambil ukuran ruangan dan susunan furnitur.</p>
        )}
      </ShareStatusScreen>
    )
  }

  if (state.kind === 'not-found') {
    return (
      <ShareStatusScreen
        title='Link ini tidak aktif'
        actions={
          <a href='/' className={secondaryButton}>
            {EDITOR_LINK_LABEL}
          </a>
        }
      >
        <p>
          Pemiliknya mungkin sudah mematikan link publik atau menghapus desainnya, atau alamatnya terpotong saat
          disalin. Minta link baru ke orang yang membagikannya.
        </p>
      </ShareStatusScreen>
    )
  }

  return (
    <ShareStatusScreen
      title='Desain belum bisa dimuat'
      actions={
        <>
          {state.error.retryable && (
            <button type='button' onClick={retry} className={primaryButton}>
              Coba lagi
            </button>
          )}
          <a href='/' className={secondaryButton}>
            {EDITOR_LINK_LABEL}
          </a>
        </>
      }
    >
      <p>{state.error.message}</p>
    </ShareStatusScreen>
  )
}

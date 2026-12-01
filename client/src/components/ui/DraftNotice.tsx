import type { DraftSaveStatus } from '../../state/useRoomPlanner'
import type { DraftLoadStatus } from '../../utils/guestStorage'

interface DraftNoticeProps {
  loadStatus: DraftLoadStatus
  saveStatus: DraftSaveStatus
  signedIn: boolean
}

// Dibungkus region status milik WorkspacePanel, jadi paragraf ini tidak memakai role sendiri.
export function DraftNotice({ loadStatus, saveStatus, signedIn }: DraftNoticeProps) {
  if (loadStatus === 'unavailable' || saveStatus === 'error') {
    return (
      <p className='mt-1 text-[11px] font-medium leading-snug text-danger'>
        Penyimpanan browser tidak bisa dipakai, jadi perubahan hilang saat halaman ditutup.
      </p>
    )
  }

  if (loadStatus === 'invalid' && saveStatus === 'idle') {
    return (
      <p className='mt-1 text-[11px] font-medium leading-snug text-danger'>
        Draft lama di browser ini tidak terbaca, jadi editor dimulai dari ruangan bawaan.
      </p>
    )
  }

  let text = signedIn
    ? 'Tersimpan otomatis di browser ini, belum di akun.'
    : 'Mode tamu: perubahan tersimpan otomatis di browser ini.'
  if (loadStatus === 'restored' && saveStatus === 'idle') text = 'Draft terakhir dimuat dari browser ini.'

  return <p className='mt-1 text-[11px] leading-snug text-muted'>{text}</p>
}

import type { DraftSaveStatus } from '../../state/useRoomPlanner'
import type { DraftLoadStatus } from '../../utils/guestStorage'

interface DraftNoticeProps {
  loadStatus: DraftLoadStatus
  saveStatus: DraftSaveStatus
}

export function DraftNotice({ loadStatus, saveStatus }: DraftNoticeProps) {
  if (loadStatus === 'unavailable' || saveStatus === 'error') {
    return (
      <p role='status' className='mt-2 text-[11px] font-medium leading-snug text-danger'>
        Penyimpanan browser tidak bisa dipakai, jadi perubahan hilang saat halaman ditutup.
      </p>
    )
  }

  if (loadStatus === 'invalid' && saveStatus === 'idle') {
    return (
      <p role='status' className='mt-2 text-[11px] font-medium leading-snug text-danger'>
        Draft lama di browser ini tidak terbaca, jadi editor dimulai dari ruangan bawaan.
      </p>
    )
  }

  return (
    <p role='status' className='mt-2 text-[11px] leading-snug text-muted'>
      {loadStatus === 'restored' && saveStatus === 'idle'
        ? 'Draft terakhir dimuat dari browser ini.'
        : 'Mode tamu: perubahan tersimpan otomatis di browser ini.'}
    </p>
  )
}

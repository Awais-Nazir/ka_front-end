import { ImageResponse } from 'next/og'
import { FolioMark } from '@/components/brand'
import { folioSrgb } from '@/lib/folio-brand'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    <div style={{
      display: 'flex', width: '100%', height: '100%', alignItems: 'center',
      justifyContent: 'center', borderRadius: 8, background: folioSrgb.action, color: folioSrgb.white,
    }}>
      <FolioMark size={26} />
    </div>,
    size,
  )
}

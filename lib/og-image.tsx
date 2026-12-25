import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { ogImageSize } from '@/lib/og-image-meta'

export { ogImageAlt, ogImageSize } from '@/lib/og-image-meta'

/** Branded 1200×630 social card, rendered once at build time. */
export async function renderOgImage({
  headline = 'See how every service works.',
  subline = 'Launch a clickable workflow for video and clinic visits, home visits, ambulances, blood and medicines.',
  eyebrow,
}: { headline?: string; subline?: string; eyebrow?: string } = {}) {
  const logo = await readFile(join(process.cwd(), 'public/icon.svg'), 'utf8')
  const logoSrc = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: 'linear-gradient(135deg, #ffffff 0%, #eef8f6 55%, #d4ebe4 100%)',
          color: '#1d1d1f',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={72} height={72} alt="" />
          <div style={{ display: 'flex', fontSize: 46, color: '#0b7a75', letterSpacing: -1 }}>Carezens</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {eyebrow ? (
            <div style={{ display: 'flex', fontSize: 26, color: '#0b7a75', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 2 }}>
              {eyebrow}
            </div>
          ) : null}
          <div style={{ display: 'flex', fontSize: headline.length > 60 ? 56 : 80, fontWeight: 700, letterSpacing: headline.length > 60 ? -1.5 : -3, lineHeight: 1.08 }}>
            {headline}
          </div>
          <div style={{ display: 'flex', fontSize: 34, color: '#4a4a4f', lineHeight: 1.3, maxWidth: 960 }}>
            {subline}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 28, color: '#0b7a75', fontWeight: 600 }}>services.carezens.com</div>
      </div>
    ),
    ogImageSize,
  )
}

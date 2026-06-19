// Génère les icônes PWA + favicon à partir d'un seul SVG minimaliste (haltère).
// Usage : npm run icons
import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const iconsDir = join(pub, 'icons')
mkdirSync(iconsDir, { recursive: true })

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0A84FF"/>
      <stop offset="1" stop-color="#0B5FE0"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#g)"/>
  <g stroke="#ffffff" stroke-width="28" stroke-linecap="round" fill="none">
    <line x1="184" y1="256" x2="328" y2="256"/>
    <line x1="184" y1="208" x2="184" y2="304"/>
    <line x1="146" y1="224" x2="146" y2="288"/>
    <line x1="328" y1="208" x2="328" y2="304"/>
    <line x1="366" y1="224" x2="366" y2="288"/>
  </g>
</svg>`

writeFileSync(join(pub, 'favicon.svg'), svg)

const targets = [
  ['icons/icon-192.png', 192],
  ['icons/icon-512.png', 512],
  ['icons/maskable-512.png', 512],
  ['icons/apple-touch-icon.png', 180],
]

for (const [file, size] of targets) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(pub, file))
  console.log('✓', file, `${size}×${size}`)
}

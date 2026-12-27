// Renders the card art to src/art. The leather and pressed effects are SVG filters,
// which take phones seconds to draw, so the app only ever shows finished images.
// Run `npm run art` after changing anything in this folder or a card's drawing.
import { mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { cards, selectCard } from '../src/cards.js'
import { drawings } from './drawings.js'
import { frame } from './frame.js'
import { icons } from './icons.js'

const out = fileURLToPath(new URL('../src/art/', import.meta.url))
const scale = 10 // pixels per unit; a card is 100 by 160 units

const colours = {
  red: { leather: '#7a3032', pressed: '#54191d', light: '#c98a7c', edge: '#4a1519' },
  blue: { leather: '#356785', pressed: '#1b4460', light: '#93bccf', edge: '#173a54' },
  purple: { leather: '#694c73', pressed: '#422b54', light: '#b99cc4', edge: '#38234a' },
  orange: { leather: '#965c2e', pressed: '#64361a', light: '#dcae7c', edge: '#572e12' },
}

const svg = (w, h, defs, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">` +
  `<defs>${defs}</defs>${body}</svg>`

// Leather grain lit from the top left. Mid grey is flat, for blending with soft light.
// `surfaceScale` is how deep the grain is. It looks shallower at a larger `scale`.
const grain = `
  <feTurbulence type="fractalNoise" baseFrequency=".34" numOctaves="3" seed="12"/>
  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/>
  <feDiffuseLighting surfaceScale="2.05" diffuseConstant=".707" lighting-color="#fff" result="grain">
    <feDistantLight azimuth="235" elevation="45"/>
  </feDiffuseLighting>`
const wholeCard = 'filterUnits="userSpaceOnUse" x="0" y="0" width="100" height="160" color-interpolation-filters="sRGB"'

const card = (drawing, { leather, pressed, light, edge }) =>
  svg(100, 160, `
    <filter id="leather" ${wholeCard}>${grain}<feBlend in="grain" in2="SourceGraphic" mode="soft-light"/></filter>
    <filter id="soft" filterUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="200"><feGaussianBlur stdDeviation="7"/></filter>
    <!-- Slightly uneven, hand-cut edges -->
    <filter id="rough" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".16" numOctaves="2" seed="4" result="bumps"/>
      <feDisplacementMap in="SourceGraphic" in2="bumps" scale="1.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="melt" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.3"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 14 -6.5"/>
    </filter>
    <!-- Shadow on the upper edge and light on the lower one, as if stamped in -->
    <filter id="press" ${wholeCard}>
      <feGaussianBlur in="SourceAlpha" stdDeviation=".35" result="soft"/>
      <feOffset in="soft" dx=".35" dy=".5" result="lower"/>
      <feFlood flood-color="${light}" flood-opacity=".6"/><feComposite in2="lower" operator="in" result="lit"/>
      <feOffset in="soft" dx="-.3" dy="-.4" result="upper"/>
      <feFlood flood-color="#000" flood-opacity=".45"/><feComposite in2="upper" operator="in" result="shaded"/>
      <feMerge><feMergeNode in="lit"/><feMergeNode in="shaded"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <mask id="drawing" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="160">
      <g filter="url(#rough)" transform="translate(11 11) scale(.78)">${icons[drawing] ?? drawings[drawing]}</g>
    </mask>`, `
    <g filter="url(#leather)">
      <rect width="100" height="160" fill="${leather}"/>
      <path d="M-20-20H120V180H-20ZM6 6V154H94V6Z" fill="${edge}" fill-rule="evenodd" opacity=".5" filter="url(#soft)"/>
      <g opacity=".8"><g filter="url(#press)"><rect width="100" height="160" fill="${pressed}" mask="url(#drawing)"/></g></g>
      <g opacity=".5">${frame(100, 160, light)}</g>
    </g>`)

// For the character screens, which can be any height and team colour: the grain
// alone, and a see-through frame that CSS stretches as a border image. Its last
// corner has no scrolls, to make room for the team's name.
const leather = svg(100, 160, `<filter id="leather" ${wholeCard}>${grain}</filter>`, '<rect width="100" height="160" filter="url(#leather)"/>')
const characterFrame = svg(100, 100, '', `<g opacity=".4">${frame(100, 100, '#fff', 3)}</g>`)

await rm(out, { recursive: true, force: true })
await mkdir(out)
const save = async (name, source) => {
  // Lower quality smooths the grain away
  const { size } = await sharp(Buffer.from(source)).webp({ quality: 90, effort: 4 }).toFile(`${out}${name}.webp`)
  console.log(`${name}.webp ${Math.round(size / 1024)} KB`)
}

const used = new Map([...cards, selectCard(1, 'player')].map((c) => [`${c.drawing}-${c.colour}`, c]))
await Promise.all([
  ...[...used].map(([name, c]) => save(name, card(c.drawing, colours[c.colour]))),
  save('leather', leather),
  save('frame', characterFrame),
])

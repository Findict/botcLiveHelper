// The card frame. Corners are drawn once, for the top left, and mirrored.
const round = (n) => Math.round(n * 100) / 100
const circle = (x, y, r) => `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const diamond = (x, y, w, h = w) => `M${x} ${y - h}L${x + w} ${y}L${x} ${y + h}L${x - w} ${y}Z`

// A tapering scroll that starts at x, y heading `angle` degrees. The bend goes
// from `from` to `to` degrees per unit, so it winds up into a spiral.
function scroll({ x, y, angle, length, from, to, width, ball = 0 }) {
  const steps = 60
  const left = []
  const right = []
  let heading = (angle * Math.PI) / 180
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const half = (width / 2) * (0.25 + 0.75 * Math.sin(Math.PI * (0.12 + 0.88 * t) ** 0.8))
    left.push([x + Math.sin(heading) * half, y - Math.cos(heading) * half])
    right.unshift([x - Math.sin(heading) * half, y + Math.cos(heading) * half])
    if (i === steps) break
    const step = length / steps
    heading += ((from + (to - from) * t ** 2) * step * Math.PI) / 180
    x += Math.cos(heading) * step
    y += Math.sin(heading) * step
  }
  const outline = [...left, ...right].map(([px, py]) => `${round(px)} ${round(py)}`).join('L')
  return `M${outline}Z${ball ? circle(x, y, ball) : ''}`
}

// A pointed leaf from x, y
function leaf(x, y, angle, length, bulge = 0.24) {
  const a = (angle * Math.PI) / 180
  const at = (along, across) =>
    `${round(x + Math.cos(a) * along * length - Math.sin(a) * across * length)} ` +
    `${round(y + Math.sin(a) * along * length + Math.cos(a) * across * length)}`
  return `M${at(0, 0)}C${at(0.25, -bulge)} ${at(0.6, -bulge)} ${at(1, 0)}C${at(0.65, bulge * 0.5)} ${at(0.3, bulge)} ${at(0, 0)}Z`
}

const path = (d, transform = '') => `<path d="${d}" transform="${transform}"/>`
// Separate paths, because overlaps within one path can cut holes
const paths = (shapes, transform) => shapes.map((d) => path(d, transform)).join('')

// Half of a corner, along the top edge. The other half is its reflection.
const cornerHalf = [
  scroll({ x: 9, y: 9, angle: 2, length: 31, from: -2.5, to: 36, width: 1.15, ball: 0.8 }),
  scroll({ x: 13, y: 9.4, angle: 34, length: 9.5, from: 4, to: -80, width: 0.85, ball: 0.6 }),
  leaf(28, 8, -2, 8, 0.14),
]
const corner =
  paths(cornerHalf) +
  paths(cornerHalf, 'matrix(0 1 1 0 0 0)') +
  path(leaf(9, 9, 45, 8, 0.2) + circle(17, 17, 0.7))

// Rectangle with corners cut in quarter circles
const notched = (w, h, inset, r) =>
  `M${inset + r} ${inset}H${w - inset - r}A${r} ${r} 0 0 0 ${w - inset} ${inset + r}V${h - inset - r}` +
  `A${r} ${r} 0 0 0 ${w - inset - r} ${h - inset}H${inset + r}A${r} ${r} 0 0 0 ${inset} ${h - inset - r}V${inset + r}` +
  `A${r} ${r} 0 0 0 ${inset + r} ${inset}Z`

// The whole frame for a card of w by h units, in one colour. `scrolls` is how
// many corners get them; the bottom right one is last.
export function frame(w, h, colour, scrolls = 4) {
  const line = (d, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`
  const corners = ['', `translate(${w} 0) scale(-1 1)`, `translate(0 ${h}) scale(1 -1)`, `translate(${w} ${h}) scale(-1)`]

  return `
    <rect x="1.2" y="1.2" width="${w - 2.4}" height="${h - 2.4}" rx="3.8" fill="none" stroke="${colour}" stroke-width=".9"/>
    ${line(notched(w, h, 4, 5.5), 1.5)}
    ${line(notched(w, h, 6.4, 4.6), 0.45)}
    <g fill="${colour}">${corners.map((t, i) => `<g transform="${t}">${i < scrolls ? corner : ''}${path(diamond(4.9, 4.9, 1.9))}</g>`).join('')}</g>`
}

// Drawings made of tapering strokes. Each is SVG for a mask on a canvas of 100
// by 90: white is pressed into the leather, black is cut back out of it.
const round = (n) => Math.round(n * 100) / 100
const ink = (d) => `<path d="${d}" fill="#fff"/>`
const cut = (d) => `<path d="${d}" fill="#000"/>`
const group = (transform, ...shapes) => `<g transform="${transform}">${shapes.join('')}</g>`
const both = (...shapes) => shapes.join('') + group('translate(100 0) scale(-1 1)', ...shapes)
// Shapes that melt together where they touch. render.js has the filter.
const melt = (...shapes) => `<g filter="url(#melt)">${shapes.join('')}</g>`

const circle = (x, y, r) => {
  const k = r * 0.5523
  return (
    `M${x - r} ${y}C${x - r} ${y - k} ${x - k} ${y - r} ${x} ${y - r}C${x + k} ${y - r} ${x + r} ${y - k} ${x + r} ${y}` +
    `C${x + r} ${y + k} ${x + k} ${y + r} ${x} ${y + r}C${x - k} ${y + r} ${x - r} ${y + k} ${x - r} ${y}Z`
  )
}
const dot = (x, y, r) => ink(circle(x, y, r))

// Outline of a stroke along a cubic curve, passing through the given widths
function taper([a, b, c, d], ...widths) {
  const steps = 28
  const left = []
  const right = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    const [x, y] = [0, 1].map((n) => u ** 3 * a[n] + 3 * u * u * t * b[n] + 3 * u * t * t * c[n] + t ** 3 * d[n])
    const [dx, dy] = [0, 1].map((n) => 3 * u * u * (b[n] - a[n]) + 6 * u * t * (c[n] - b[n]) + 3 * t * t * (d[n] - c[n]))
    const length = Math.hypot(dx, dy) || 1
    const at = t * (widths.length - 1)
    const from = Math.min(Math.floor(at), widths.length - 2)
    const half = (widths[from] + (widths[from + 1] - widths[from]) * (at - from)) / 2
    left.push(`${round(x - (dy / length) * half)} ${round(y + (dx / length) * half)}`)
    right.unshift(`${round(x + (dy / length) * half)} ${round(y - (dx / length) * half)}`)
  }
  return `M${[...left, ...right].join('L')}Z`
}
const straight = (x0, y0, x1, y1, bend = 0) => [
  [x0, y0],
  [x0 + (x1 - x0) / 3 + bend, y0 + (y1 - y0) / 3],
  [x0 + ((x1 - x0) * 2) / 3 + bend, y0 + ((y1 - y0) * 2) / 3],
  [x1, y1],
]

// --- Horned blood splat ---
const drip = (x, y, end, width) =>
  ink(taper([[x, y], [x, y + 6], [x + 0.6, end - 8], [x + 0.4, end]], width * 1.9, width, width * 0.8, width)) +
  dot(x + 0.4, end, width * 0.68)
const drop = (x, y, r) =>
  ink(
    `M${x} ${y - r * 2.4}C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.2}` +
      `A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2}C${x - r} ${y - r * 0.4} ${x - r * 0.5} ${y - r} ${x} ${y - r * 2.4}Z`,
  )
const blood = group(
  'translate(50 0) scale(1.16 1) translate(-50 0)',
  melt(
    ink('M50 17C60 16.500 67 24 66 36C65 46 59 52 50 52C41 52 35 46 34 36C33 24 40 16.500 50 17Z'),
    drip(37.5, 42, 61, 3.4), drip(44, 48, 73, 3.8), drip(51.5, 50, 64, 3), drip(57.5, 48, 84, 4), drip(63.5, 41, 58, 3),
  ),
  both(ink(taper([[39, 25], [32, 21], [27, 14], [28, 3]], 11, 7, 3.6, 0.4)), cut('M38 31.500C42 32 45 37 48 40C42 41.500 39 38 38 31.500Z')),
  drop(37.8, 72, 1.8), dot(23, 27, 1.5), dot(76, 23, 1.7),
)

// --- Wide open eye ---
const lash = (x, y, dx, dy, width) =>
  ink(taper([[x, y], [x + dx * 0.1, y + dy * 0.45], [x + dx * 0.45, y + dy * 0.85], [x + dx, y + dy]], width, width * 0.8, 0.3))
const eye = [
  ink('M8 47C24 19 76 19 92 47C76 74 24 74 8 47Z'), cut('M16 47C31 27 69 27 84 47C69 66 31 66 16 47Z'),
  dot(50, 46.5, 16), cut(circle(45.2, 41.38, 3.52)),
  `<path d="${circle(50, 46.5, 12.16)}" fill="none" stroke="#000" stroke-width="1.1"/>`,
  both(lash(42, 28, -3, -14, 4.8), lash(24, 34.5, -8, -11.5, 4.6), ink(taper([[27, 68], [34, 73], [42, 75], [50, 75]], 0.3, 2, 2.4, 2.4))),
].join('')

// --- Claw reaching up; the light on it is left out of the dark shape ---
const toe = (curve, ...widths) => ink(taper(curve, ...widths)) + dot(...curve[3], widths.at(-1) / 2)
const talon = (curve, width) => ink(taper(curve, width, width * 1.05, width * 0.8, width * 0.45, 0.2))
const cuticle = (x, y, angle, length = 13) => {
  const [from, to] = [x - length / 2, x + length / 2]
  return group(`rotate(${angle} ${x} ${y})`, cut(`M${from} ${y - 0.8}Q${x} ${y + 1.6} ${to} ${y - 0.8}L${to} ${y + 0.8}Q${x} ${y + 3.2} ${from} ${y + 0.8}Z`))
}
const light = (curve, width) => cut(taper(curve, 0.2, width, width, width * 0.8, 0.2))
const claw = group(
  'translate(50 45) rotate(14) scale(.86) translate(-50 -45)',
  melt(
    toe(straight(50, 88, 50, 60, -1), 13, 11, 15),
    toe([[48, 62], [38, 60], [27, 54], [22, 42]], 15, 13, 12, 10),
    toe([[50, 60], [50, 52], [50, 44], [51, 34]], 15, 13, 12, 10),
    toe([[52, 62], [62, 60], [71, 55], [76, 45]], 14, 12, 11, 9),
  ),
  talon([[22, 42], [14, 29], [18, 14], [32, 8]], 10), talon([[51, 34], [46, 21], [51, 7], [64, 3]], 10), talon([[76, 45], [85, 34], [84, 21], [74, 13]], 9),
  cuticle(21.5, 41, -22), cuticle(51, 33.5, 0), cuticle(76.5, 44, 28, 12),
  light([[43, 60.5], [32, 57], [24.5, 51], [20.5, 43.5]], 4.2), light([[19.5, 36.5], [17, 27], [20.5, 18], [28.5, 12]], 4),
  light([[47.5, 55], [47, 48], [47.2, 42], [48.5, 37]], 3.8), light([[49, 28.5], [48.5, 20.5], [52, 12.5], [60, 7.5]], 3.8),
  light([[59, 59], [65.5, 56.5], [70.5, 52], [73.5, 47]], 3.2), light([[78.5, 39], [81.5, 32], [81.5, 25], [77.5, 18]], 3.2),
  light(straight(47.5, 87, 47, 69), 3.6),
)

// --- Handbell, after the Town Crier: drawn upright, then swung ---
const bell = group(
  'translate(51 45) rotate(30) scale(.9) translate(-50 -46)',
  ink(taper(straight(50, 28, 50, 7), 5, 6, 8.5)), dot(50, 7, 4.25),
  ink('M40.5 29C41 22.500 59 22.500 59.500 29C61 43 66 55 78 65C80 77 65 79.500 50 79.500C35 79.500 20 77 22 65C34 55 39 43 40.500 29Z'),
  cut(taper([[40, 31.5], [46, 34.5], [54, 34.5], [60, 31.5]], 0.8, 1.6, 0.8)),
  `<ellipse cx="50" cy="69" rx="25.5" ry="7.6" fill="none" stroke="#000" stroke-width="1.9"/>`,
  light([[44.5, 38], [43, 47], [38, 55], [31.5, 60.5]], 5), light([[51, 39], [50.5, 46], [48.5, 52], [45.5, 57]], 2.6),
  cut(taper(straight(50, 69, 50, 84), 6, 7.5, 9)), cut(circle(50, 86, 7)),
  ink(taper(straight(50, 69, 50, 86), 3.4, 4.4, 6)), dot(50, 86, 5.4),
)

// --- Cut flower, after the Flowergirl ---
const petal = (angle, length) =>
  group(
    `rotate(${angle})`,
    `<path d="M-2.500 -5C-12 -12 -12 -${length} -3 -${length}Q0 -${length - 2} 3 -${length}C12 -${length} 12 -12 2.500 -5Z" fill="#fff" stroke="#000" stroke-width="1.5"/>`,
    light(straight(-3.4, -10.5, -4.6, 4 - length, -1.2), 2.4), light(straight(0.2, -10.5, 0.2, 7 - length), 1.7), light(straight(3.8, -10.5, 4.8, 5 - length, 1.2), 1.9),
  )
const seeds = [[0, 0], [3.1, 0.6], [-3.1, -0.6], [1.2, -3], [-1.2, 3], [-2.2, -3.4], [2.4, 3.4]]
const flower = group(
  'translate(50 45) scale(.9) translate(-49 -46)',
  ink(taper([[42, 36], [50, 54], [60, 68], [71, 84]], 4, 3.6, 4, 5.4)),
  group('translate(62 65) rotate(28)', ink('M0 6C-1 1 -1 -1 0 -3C-9 -9 -8 -20 1 -28C9 -20 10 -9 0 -3Z'), light([[0.4, -5], [-0.6, -11], [0, -17], [0.9, -23]], 1.8)),
  group(
    'translate(38 33) rotate(-14) scale(1.1 .95)',
    ...[0, 60, 120, 180, 240, 300].map((angle, i) => petal(angle + 12, [25, 27, 25, 24, 26, 25][i])),
    cut(circle(0, 0, 8.2)), dot(0, 0, 6.8), ...seeds.map(([x, y]) => cut(circle(x, y, 0.85))),
  ),
)

// --- Narrowed eyes: drawn flat, then wrapped around a head that is turned away and seen from above ---
const lowerLash = (x, y, dx, dy) =>
  taper([[x, y], [x + dx * 0.1, y + dy * 0.4], [x + dx * 0.5, y + dy * 0.8], [x + dx, y + dy]], 2.2, 1.54, 0.3)
const opening = 'M12 46.500C22 42 34 42.500 44 49C34 52.800 21 53 12 46.500Z'
const lids = [
  'M0 40C16 37 36 37 50 49C38 56 20 56.500 10 49C7 46.500 4 43 0 40Z',
  'M2 32C16 24 38 27 50 42C37 35 20 32 2 32Z',
  lowerLash(19, 53.5, -2, 5), lowerLash(26, 54.8, -1, 5.5), lowerLash(33, 54.5, 0, 4.5),
]
const move = (d, to) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => to(+x, +y).map(round).join(' '))
const turn = (degrees, x, y, cx = 0, cy = 0) => {
  const [sin, cos] = [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)]
  return [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos]
}
function onHead(side, x, y) {
  const [radius, distance, tilt] = [92, 330, (14 * Math.PI) / 180]
  const [flatX, flatY] = turn(11, x, y, 28, 46)
  const angle = ((side ? 100 - flatX : flatX) - 50) / radius + (24 * Math.PI) / 180
  const depth = radius * Math.cos(angle)
  const scale = distance / (distance - (depth * Math.cos(tilt) - (flatY - 45) * Math.sin(tilt)))
  return turn(3, radius * Math.sin(angle) * scale, ((flatY - 45) * Math.cos(tilt) + depth * Math.sin(tilt)) * scale)
}
function narrowedEyes() {
  const sides = [0, 1]
  const points = sides.flatMap((side) =>
    [...lids, opening].flatMap((d) => [...move(d, (x, y) => onHead(side, x, y)).matchAll(/(-?[\d.]+) (-?[\d.]+)/g)]),
  )
  const range = (n) => [Math.min(...points.map((p) => +p[n])), Math.max(...points.map((p) => +p[n]))]
  const [[left, right], [top, bottom]] = [range(1), range(2)]
  const scale = 88 / (right - left)
  const place = (side) => (x, y) => {
    const [px, py] = onHead(side, x, y)
    return [50 + (px - (left + right) / 2) * scale, 46 + (py - (top + bottom) / 2) * scale]
  }

  // Irises are placed last and stay round, so they look straight at the player. The opening clips them.
  const irises = [
    { x: 24.43, y: 47.79, r: 6.4 },
    { x: 36.8, y: 45.39, r: 5.4 },
  ].map(({ x, y, r }, side) => {
    const [cx, cy] = place(side)(x, y).map(round)
    const slit = `M${cx} ${cy - r * 0.86}C${cx + r * 0.3} ${cy - r * 0.3} ${cx + r * 0.3} ${cy + r * 0.3} ${cx} ${cy + r * 0.86}C${cx - r * 0.3} ${cy + r * 0.3} ${cx - r * 0.3} ${cy - r * 0.3} ${cx} ${cy - r * 0.86}Z`
    return `<clipPath id="eye${side}"><path d="${move(opening, place(side))}"/></clipPath><g clip-path="url(#eye${side})">${dot(cx, cy, r)}${cut(slit)}</g>`
  })
  const eyes = sides.map((side) => {
    const [lid, ...rest] = lids.map((d) => ink(move(d, place(side))))
    return lid + cut(move(opening, place(side))) + rest.join('')
  })
  return [...eyes, ...irises].join('')
}

export const icons = { blood, eye, claw, bell, flower, narrowed: narrowedEyes() }

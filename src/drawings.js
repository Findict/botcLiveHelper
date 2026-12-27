// Original card art in the inked, two-tone style of the character tokens.
// Shapes are layered in order: `ink` is the coloured mass, `paper` is cut out
// of it, and `edge` is ink with a paper outline, for overlapping parts.
// InkDefs.vue adds the rough edges, mottling, border and shadow.
const ink = (d, transform) => ({ kind: 'ink', d, transform })
const paper = (d, transform) => ({ kind: 'paper', d, transform })
const edge = (d, transform) => ({ kind: 'edge', d, transform })

const mirror = 'translate(100 0) scale(-1 1)'
const place = (transform, shapes) =>
  shapes.map((s) => ({ ...s, transform: `${transform} ${s.transform ?? ''}` }))
const both = (...shapes) => [...shapes, ...place(mirror, shapes)]

const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
const ring = (x, y, outer, inner) => circle(x, y, outer) + circle(x, y, inner)
const star = (x, y, r, k = r * 0.14) =>
  `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}` +
  `Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`
const turns = (count, x, y, shapes) =>
  Array.from({ length: count }, (_, i) => place(`rotate(${(360 / count) * i} ${x} ${y})`, shapes)).flat()

const flip = 'scale(-1 1)'
const face = [
  edge('M-12-9C-17-13-18-19-15-25C-13-20-8-17-3-16ZM12-9C17-13 18-19 15-25C13-20 8-17 3-16Z'),
  edge('M0-18C10-18 17-10 16 0C15 11 7 19 0 19C-7 19-15 11-16 0C-17-10-10-18 0-18Z'),
  ...['', flip].flatMap((t) => [
    paper('M-12-2C-11-10-4-11-2-3C-5-6-9-6-12-2Z', t),
    paper('M-11-9C-8-13-4-13-1.5-9C-5-11-8-11-11-9Z', t),
    paper('M-14 3C-13 9-10 14-5 16.500C-8 13-11 9-14 3Z', t),
  ]),
  paper('M-10.5 2C-4 6 4 6 10.5 2C10 11 5 14.5 0 14.500C-5 14.5-10 11-10.5 2Z'),
  ink('M-10 6C-4 10 4 10 10 6C4 8.5-4 8.5-10 6ZM-5.5 4L-4 13.500L-6 12.500ZM0 5L.8 14.500H-.8ZM5.5 4L6 12.500L4 13.500Z'),
]

const leaf = 'M0 0C-7-3-10-10-8-18C0-15 4-8 0 0Z'
const vein = 'M-1-3C-3-7-5-11-7-15.500C-6-10-4-6-1-3Z'
const leafAt = (x, y, angle, size = 1) =>
  place(`translate(${x} ${y}) rotate(${angle}) scale(${size})`, [ink(leaf), paper(vein)])

export const drawings = {
  horns: [
    ...both(
      ink('M37 38C22 38 11 28 14 10C19 19 28 23 40 24Z'),
      paper('M16.5 19C20 28 28 33 36 33.500C28 29.5 21 27 16.5 19Z'),
      ink('M33 44C27 42 24 38 23 34C28 36 32 36 35 37Z'),
    ),
    ink('M50 23C63 20 71 29 71 40C71 55 62 67 50 79C38 67 29 55 29 40C29 29 37 20 50 23Z'),
    ...both(
      paper('M46 26.500C40 26 35 29 33 34C38 30.5 42 30.5 46 26.500Z'),
      paper('M32.5 38C38 34 45 38 48.5 45C44 41.5 38 39.5 32.5 38Z'),
      paper('M34 43C39 42 45 45 47.5 51C41 53 35 50 34 43Z'),
      ink(circle(41, 47.5, 1.8)),
      paper('M33 53C36 60 41 66 47 71C40 68 33 61 33 53Z'),
    ),
    paper('M50 27C52.5 31 53 35 50 40C47 35 47.5 31 50 27ZM50 49L52.5 55.500Q50 57.5 47.5 55.500Z'),
    paper('M38 57C45 61.5 55 61.5 62 57C60 66 55 69 50 69C45 69 40 66 38 57Z'),
    ink('M41 63L44 60.700L46.5 65L50 61.300L53.5 65L56 60.700L59 63C55 67.5 45 67.5 41 63Z'),
  ],
  masks: [
    ink('M20 58C24 72 36 72 45 67C54 62 62 66 68 78C58 72 52 72 45 75C32 80 19 74 20 58Z'),
    paper('M23 65C28 73.5 38 72.5 46 69C38 76 27 76 23 65Z'),
    ink('M80 48C88 54 88 64 80 70C82 62 80 56 74 52Z'),
    ...place('translate(66 38) rotate(13)', face),
    ...place('translate(35 49) rotate(-13)', face),
  ],
  eyes: both(
    ink('M9 34C15 17 38 13 48 29C37 24 23 25 9 34Z'),
    paper('M16 27C23 20 35 18.5 43 24C34 21.5 24 22.5 16 27Z'),
    ink('M15 55C16 62 14 67 10 73C19 70 23 64 23 57ZM28 58C30 65 29 70 32 78C36 70 37 64 36 57Z'),
    paper('M18 60C18 64 17 67 15 69.500C19 67 20.5 63 20.5 60ZM31 62C32 66 31.5 69 32.5 73C34 69 34 65 33.5 62Z'),
    ink('M5 49C15 33 37 31 49 49C40 64 17 66 5 49Z'),
    paper('M12 49C20 39.5 34 39 43 49.500C35 59 20 59.5 12 49Z'),
    ink(circle(28, 49, 8.5)),
    paper('M22.5 48C23 44 27 42 31 43C28 44.5 25 46 22.5 48Z'),
    paper(circle(29, 50, 2)),
  ),
  token: [
    ...both(...leafAt(25, 66, -50, 0.95), ...leafAt(35, 74, -75, 0.95), ...leafAt(20, 55, -22, 0.8)),
    edge(circle(50, 43, 29)),
    paper(ring(50, 43, 26, 24.5)),
    paper('M37 35C35 24 45 18 55 20.500C66 23 68 35 60 42C55 46 54 48 54 53L48 52C46 45 50 41 54 37C59 31 55 25.5 49.5 26.500C45 27.5 45 31 47.5 34C46 39 38 40 37 35Z'),
    ink('M41 31C42 26 47 23 53 23.500C47 24.5 43 27 41 31ZM58 28C62 32 60 38 55 42C58 37 59 33 58 28Z'),
    paper('M51 55L55 59.500L51 64L47 59.500Z'),
  ],
  sun: [
    ...turns(6, 50, 45, [
      ink('M44 31C40 23 50 19 47 9C57 16 60 24 56 31Z'),
      paper('M49 29C47 23 53 21 51 15C56 20 55.5 25 52.5 29Z'),
    ]),
    ...place('rotate(30 50 45)', turns(6, 50, 45, [ink('M45.5 30L50 17L54.5 30Z'), paper('M49 28L50 21.500L51 28Z')])),
    edge(circle(50, 45, 18)),
    ...both(
      paper('M37 43C39 37.5 46 37.5 48 43C45 40.5 40 40.5 37 43Z'),
      paper('M38 37C41 33.5 45 33.5 48 36C44 35.5 41 35.5 38 37Z'),
      paper('M34.5 47C35.5 54 40 59 46 60.500C41 57 37 53 34.5 47Z'),
    ),
    paper('M50 40C52.5 44 53 47 50 48.500C48.5 47.5 49.5 44 50 40ZM40 50C46 53.5 54 53.5 60 50C57 59 43 59 40 50Z'),
    ink('M43 52.500C47 55 53 55 57 52.500C53 56.5 47 56.5 43 52.500Z'),
  ],
  moon: [
    ink('M62 12C39 9 20 25 20 45C20 66 39 80 60 76C69 74 76 68 79 60C63 66 47 58 47 42C47 29 53 19 62 12Z'),
    paper('M56 14.500C44 15 33 22 28 32C36 22 45 17 56 14.500ZM23 49C25 63 38 73 54 74C39 70 28 62 23 49Z'),
    paper('M27 34C33 31 40 34 44 41C39 37 33 35.5 27 34Z'),
    paper('M27 41C33 37.5 40 40 43.5 47C37 49 30 47.5 27 41Z'),
    ink(circle(36, 43.5, 2)),
    paper('M33 54C40 58 48 58.5 56 62C54 69 49 71 44 69C38 67 34 62 33 54Z'),
    ink('M36 59L40 58.800L42 64L45.5 60L48 66L51 61.700L54 64.500C50 69.5 40 68 36 59Z'),
    ink(star(72, 28, 12)), paper(star(72, 28, 5)),
    ink(star(63, 45, 7)), paper(star(63, 45, 2.5)),
    ink(star(84, 46, 7)), paper(star(84, 46, 2.5)),
  ],
  spark: [
    ink(ring(50, 45, 24, 18)),
    paper(ring(50, 45, 21.5, 20.5)),
    ...turns(4, 50, 45, [ink('M50 45L57 38L69 26L62 40Z'), ink('M50 45L43 38L31 26L38 40Z')]),
    edge(star(50, 45, 35, 7)),
    ...turns(4, 50, 45, [paper('M50 15C50.5 25 51 34 50 42L55 38.500C52 32 51 24 50 15Z')]),
    paper(circle(50, 45, 4.5)), ink(circle(50, 45, 2)),
    ink(star(20, 20, 7)), ink(star(80, 20, 7)), ink(star(20, 70, 7)), ink(star(80, 70, 7)),
    paper(star(20, 20, 2.5)), paper(star(80, 20, 2.5)), paper(star(20, 70, 2.5)), paper(star(80, 70, 2.5)),
  ],
  hand: [
    ...both(
      ink('M31 80C20 68 15 54 19 38C20 54 25 67 34 77Z'),
      ...leafAt(19, 41, 14, 1),
      ...leafAt(18, 53, -38, 0.9),
      ...leafAt(21, 64, -52, 0.9),
      ...leafAt(26, 73, -66, 0.8),
    ),
    ink('M39 76C41 68 35 63 30.5 56C27 49 34 46 38.5 51.500L41 55V32a3.2 3.2 0 0 1 6.4 0V24a3.2 3.2 0 0 1 6.4 0V28a3.2 3.2 0 0 1 6.4 0V37a3 3 0 0 1 6 0V57C66 66 61 69 61 76Z'),
    paper('M46.7 53L47.4 30L48.2 53ZM53.1 53L53.8 27L54.6 53ZM59.5 54L60.2 36L61 54Z'),
    paper('M42.8 33C43 30.5 45 31 45 33L44 47ZM49.2 25C49.4 22.5 51.4 23 51.4 25L50.4 46ZM55.6 29C55.8 26.5 57.8 27 57.8 29L56.8 47ZM62 38C62.2 35.5 64 36 64 38L63.2 49Z'),
    paper('M40 63C46 55.5 55 56 63 60C55 58.5 47 59.5 40 63ZM45 73C43 66 48 60.5 57 63C50 63.5 47 67 45 73ZM32 53C34.5 52 37 55 39 59C36 57.5 33.5 56 32 53Z'),
    edge('M36 74C45 77.5 55 77.5 64 74L67 82C56 86 44 86 33 82Z'),
    paper('M38 80C46 82.5 54 82.5 62 80C54 81 46 81 38 80Z'),
    ink(star(50, 12, 6)),
  ],
}

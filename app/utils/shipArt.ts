// The fleets, seen from above. Every ship is drawn lying across the board, bow to the
// right, 90 units to a square, and turned by whoever places it.
import type { Ctx } from './draw'
import { brushes } from './draw'
import type { Room } from './rooms'

export const CELL = 90
const COLORS = {
  lagoon: [['#8a3a1c', '#e0b050', '#d8303a'], ['#1c6a4a', '#ffd24a', '#2a1a14'], ['#6a2a7a', '#ff9ad0', '#7a1ca0'], ['#2a4a8a', '#a8e0ff', '#ff8a2a']],
  neon: [['#ff4fb8', '#7af0ff'], ['#29e0ff', '#ffe27a'], ['#ffe27a', '#ff4fb8'], ['#7affb0', '#ff8ad0']],
  suite: [['#1a1420', '#ffd24a'], ['#7ad8ff', '#fff'], ['#e0305a', '#fff'], ['#fff', '#ff9ac8']],
  canal: [['#c81c3a', '#ffd24a'], ['#1f5ac8', '#fff'], ['#1a8a4a', '#ff5a4a'], ['#8a2ab0', '#ffc0e0']]
} as const

function pirate(g: Ctx, len: number, c: readonly string[]): void {
  const b = brushes(g)
  const L = len * CELL
  const hull = `M12 26 C6 34 6 56 12 64 C40 76 ${L - 70} 76 ${L - 8} 45 C${L - 70} 14 40 14 12 26Z`
  // cannons out both sides
  for (let i = 0; i < len * 2; i++) for (const s of [-1, 1]) b.box(30 + i * (L - 90) / (len * 2 - 1), 45 + s * 32 - 6, 9, 12, 3, '#2a2a30')
  b.path(hull, b.down(14, 76, '#5a2a10', c[0]!, '#4a200c'), c[1], 5)
  g.save()
  g.clip(new Path2D(hull))
  b.path(`M22 45 C40 24 ${L - 90} 24 ${L - 36} 45 C${L - 90} 66 40 66 22 45Z`, '#d89a52')
  for (let y = 30; y < 64; y += 7) b.line('#8a5426', 1.5, 18, y, L - 40, y)
  b.box(12, 28, 25, 34, 4, c[0]!)
  b.box(17, 33, 15, 24, 3, '#ffcf6a')
  g.restore()
  b.line('#4a200c', 6, L - 26, 45, L + 0, 45)
  // sails, full of somebody else's wind
  const masts = len === 2 ? [96] : len === 3 ? [94, 178] : [96, 184, 268]
  masts.forEach((x, i) => {
    const h = i === masts.length - 1 && len > 2 ? 30 : 39
    // a full sail, bellying toward the bow
    const sail = `M${x - 10} ${45 - h} C${x + 38} ${45 - h + 14} ${x + 38} ${45 + h - 14} ${x - 10} ${45 + h} Q${x - 2} 45 ${x - 10} ${45 - h}Z`
    b.path(sail, i === 0 ? c[2]! : '#fff3dc', '#4a200c', 2)
    g.save()
    g.clip(new Path2D(sail))
    for (const y of [-0.62, -0.08, 0.46]) b.box(x - 14, 45 + y * h, 50, h * 0.24, 0, i === 0 ? '#ffffff55' : `${c[2]!}c0`)
    g.restore()
    b.oval(x - 5, 45, 6, 6, '#3a1c0a')
  })
  // the flag
  b.path('M2 30 q-8 15 2 30 l28 -4 q-6 -12 0 -22Z', '#14060c')
  b.oval(15, 43, 6.5, 6, '#fff')
  b.box(11, 46, 8, 5, 1, '#fff')
  for (const y of [41, 45.5]) b.oval(16, y, 1.6, 1.6, '#14060c')
}

function cruiser(g: Ctx, len: number, c: readonly string[]): void {
  const b = brushes(g)
  const L = len * CELL
  const hull = `M10 28 L22 20 H${L - 64} L${L - 6} 45 L${L - 64} 70 H22 L10 62Z`
  g.shadowColor = c[0]!
  g.shadowBlur = 20
  b.path(hull, b.fade(0, 0, L, 0, '#2a0a5a', '#14043a'), c[0], 5)
  g.shadowBlur = 0
  b.path(hull, undefined, '#ffffffb0', 1.5)
  g.globalAlpha = 0.6
  for (let x = 40; x < L - 50; x += 22) b.line(c[0]!, 1.5, x, 24, x, 66)
  b.line(c[0]!, 1.5, 14, 45, L - 12, 45)
  g.globalAlpha = 1
  // turrets and a bridge
  for (let i = 0; i < len; i++) {
    const x = 38 + i * (L - 88) / Math.max(1, len - 1)
    g.shadowColor = c[1]!
    g.shadowBlur = 14
    if (i === Math.floor((len - 1) / 2) && len > 2) {
      b.box(x - 27, 30, 54, 30, 6, '#1a0648')
      g.strokeStyle = c[1]!
      g.lineWidth = 4
      g.stroke()
      for (let k = 0; k < 4; k++) b.box(x - 20 + k * 11, 38, 7, 14, 2, k % 2 ? '#fff' : c[1]!)
    } else {
      b.line(c[1]!, 5, x, 41, x + 28, 41)
      b.line(c[1]!, 5, x, 49, x + 28, 49)
      b.oval(x, 45, 13, 13, '#1a0648')
      g.strokeStyle = c[1]!
      g.lineWidth = 4
      g.stroke()
    }
    g.shadowBlur = 0
  }
  for (let i = 0; i < len * 4; i++) for (const y of [20, 70]) b.bulb(26 + i * (L - 94) / (len * 4 - 1), y, 2.2, true, c[1])
}

/** One rubber duck, facing you. They stay upright whichever way the ship lies. */
function duck(g: Ctx, hat: number, c: readonly string[]): void {
  const b = brushes(g)
  b.oval(45, 72, 34, 9, '#0a2a4a44')
  b.path('M10 50 C14 82 72 84 80 50 C82 40 74 38 68 46 C60 40 30 38 10 50Z', b.down(38, 80, '#ffe95a', '#ffb81f', '#e08a0a'))
  b.path('M26 56 C30 70 50 70 56 56 C46 62 36 62 26 56Z', '#e8960f')
  b.oval(38, 32, 21, 20, b.fade(20, 14, 58, 50, '#fff27a', '#ffc42a'))
  b.path('M18 34 C8 32 4 39 9 43 C16 47 27 46 30 40 C28 35 24 34 18 34Z', '#ff6a1f')
  b.path('M8 40 C14 42 22 42 29 40', undefined, '#a83a0a', 1.8)
  for (const x of [28, 44]) {
    b.oval(x, 27, 5, 6, '#fff')
    b.oval(x - 1, 28, 2.8, 3.8, '#14060c')
    b.oval(x - 2, 26.5, 1.1, 1.1, '#fff')
  }
  b.oval(52, 37, 5, 3.4, '#ff7a5a90')
  if (hat === 0) { // a top hat and a monocle
    b.box(18, 11, 42, 6, 3, c[0]!)
    b.box(25, -9, 28, 22, 2, c[0]!)
    b.box(25, 5, 28, 5, 0, c[1]!)
    g.strokeStyle = c[1]!
    g.lineWidth = 2.4
    g.beginPath()
    g.arc(44, 27, 8, 0, 7)
    g.stroke()
    b.path('M52 28 q6 12 2 22', undefined, c[1], 1.6)
  } else if (hat === 1) { // a shower cap
    b.path('M15 24 C12 -4 64 -4 61 24 C54 17 22 17 15 24Z', c[0], '#2a90c0', 2)
    for (const [x, y] of [[26, 11], [38, 6], [50, 11], [34, 15], [45, 15]] as const) b.oval(x, y, 3, 3, '#fff')
  } else if (hat === 2) { // a bandanna
    b.path('M16 23 C16 2 60 2 60 23 C50 16 26 16 16 23Z M58 18 L76 10 L68 22 L78 30 L58 25Z', c[0])
    for (const [x, y] of [[27, 13], [38, 9], [49, 13]] as const) b.oval(x, y, 2.6, 2.6, '#fff')
  } else { // a veil
    b.path('M20 16 C30 0 50 0 58 16 C74 30 76 56 82 66 C66 62 58 40 56 22Z', '#ffffffc8')
    for (let i = 0; i < 5; i++) b.oval(21 + i * 9, 15 - Math.sin(i / 4 * Math.PI) * 6, 5, 5, i % 2 ? '#fff' : c[1]!)
  }
}
function ducks(g: Ctx, len: number, ship: number, c: readonly string[], down: boolean): void {
  const b = brushes(g)
  // a string of pearls holds the party together
  for (let i = 0; i < (len - 1) * 9; i++) {
    const at = CELL / 2 + 6 + i * CELL / 9
    const sag = 62 + Math.sin(i / 9 * Math.PI * 2) * 6
    b.oval(down ? sag - 18 : at, down ? at + 8 : sag + 8, 3.8, 3.8, '#fff6fa')
  }
  for (let i = 0; i < len; i++) {
    g.save()
    g.translate(down ? 0 : i * CELL, down ? i * CELL : 0)
    g.translate(4, 11)
    g.scale(0.92, 0.92)
    duck(g, ship, c)
    g.restore()
  }
}

function gondola(g: Ctx, len: number, c: readonly string[]): void {
  const b = brushes(g)
  const L = len * CELL
  const hull = `M4 45 C30 22 60 18 ${L / 2} 18 S${L - 34} 22 ${L - 3} 45 C${L - 34} 68 ${L / 2 + 40} 72 ${L / 2} 72 S30 68 4 45Z`
  b.path(hull, b.down(18, 72, '#3a3440', '#14101a', '#2a2430'), c[1], 4)
  b.path(`M24 45 C50 29 ${L - 60} 29 ${L - 30} 45 C${L - 60} 61 50 61 24 45Z`, c[0], '#ffd24a', 2)
  // the comb on the bow
  b.path(`M${L - 28} 36 L${L - 2} 45 L${L - 28} 54Z`, '#e8edf2')
  for (let i = 0; i < 4; i++) b.box(L - 27 + i * 5, 28 + i * 3, 3, 34 - i * 6, 1, '#e8edf2')
  // cushions, couples, dinner
  for (let i = 0; i < len - 1; i++) {
    const x = 100 + i * CELL
    b.box(x - 25, 28, 46, 34, 9, b.down(28, 62, '#fff3dc', '#e0b87a'))
    if (i % 2 === 0) {
      for (const [y, hair, coat] of [[37, '#3a1c0a', '#fff'], [54, '#e8b03a', c[1]!]] as const) {
        b.oval(x - 5, y, 11, 8, coat)
        b.oval(x - 2, y, 7, 7, hair)
      }
    } else {
      b.oval(x - 2, 45, 16, 16, '#d8803a')
      b.oval(x - 2, 45, 12.5, 12.5, '#ffd24a')
      for (const [dx, dy] of [[-5, -4], [4, -5], [0, 5], [6, 4], [-6, 5]] as const) b.oval(x - 2 + dx, 45 + dy, 2.7, 2.7, '#d8203a')
    }
  }
  // the gondolier, who does sing
  b.line('#8a5426', 5, 30, 60, 84, 84)
  b.oval(40, 45, 14, 19, '#fff')
  for (let i = 0; i < 4; i++) b.line('#c81c3a', 3.4, 30, 33 + i * 8, 50, 33 + i * 8)
  b.oval(42, 45, 14, 14, '#ffe08a')
  g.strokeStyle = '#c81c3a'
  g.lineWidth = 3.4
  g.beginPath()
  g.arc(42, 45, 8, 0, 7)
  g.stroke()
}

/** A ship with its first square at 0,0. */
export function drawShip(g: Ctx, room: Room, ship: number, len: number, down: boolean): void {
  const c = COLORS[room.id][ship]!
  g.save()
  if (room.id === 'suite') ducks(g, len, ship, c, down)
  else {
    if (down) {
      g.translate(CELL, 0)
      g.rotate(Math.PI / 2)
    }
    if (room.id === 'lagoon') pirate(g, len, c)
    else if (room.id === 'neon') cruiser(g, len, c)
    else gondola(g, len, c)
  }
  g.restore()
}

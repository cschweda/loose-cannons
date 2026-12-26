// The table: the room, the sea, the fleet, the dice and everything that goes bang.
import type { Layout } from '../engine/battle'
import { shipSquares } from '../engine/battle'
import { SHIPS, SIZE, SQUARES } from '../engine/fleet'
import { isDouble, total } from '../engine/house'
import type { Ctx } from './draw'
import { brushes } from './draw'
import { drawRoom, H, W } from './roomArt'
import type { Room } from './rooms'
import { CELL, drawShip } from './shipArt'

export { CELL, H, W }
/** Top left corner of square A1. */
export const SEA_X = 230
export const SEA_Y = 156
const SPAN = SIZE * CELL
/** What a phone sees: the sea and the dice, without the sides. */
export const CLOSE = { x: 186, w: 628 }

/** One missile's flight, 0 to 1: the dice tumble, stop, and then it flies. */
export const DICE_STOP = 0.42
export const LANDS = 0.8

export interface Scene {
  room: Room
  layout: Layout
  /** every shot that has landed, in order */
  shots: readonly number[]
  clock: number
  calm: boolean
  /** the missile in the air */
  flight: { square: number, t: number } | null
  /** what just landed: seconds ago */
  blast: { square: number, kind: 'hit' | 'water' | 'again', sank: boolean, age: number } | null
  /** the ship being moved */
  held?: number | null
  /** House Rules: the point, and whether it has been hit */
  point?: { n: number, made: boolean } | null
  /** ships only, no dice: for small pictures */
  bare?: boolean
}
export const center = (sq: number): [number, number] => [SEA_X + (sq % SIZE + 0.5) * CELL, SEA_Y + (Math.floor(sq / SIZE) + 0.5) * CELL]

const WATER = {
  lagoon: ['#1fd0c8', '#0f8ab0', '#0a4a8a'], neon: ['#3a0f8a', '#24086a', '#12033c'],
  suite: ['#bff0ff', '#7ad0f0', '#4a9ae0'], canal: ['#3ad0b0', '#1a9a9a', '#0f6a8a']
} as const
const FRAME = {
  lagoon: ['#a86a2c', '#5a3010', '#ffd24a'], neon: ['#2a0a6a', '#14043a', '#29e0ff'],
  suite: ['#fff', '#f0a8c8', '#f0c050'], canal: ['#fff6e4', '#d0b48a', '#c81c3a']
} as const

// Paintings that don't move are made once and kept.
const kept = new Map<string, HTMLCanvasElement>()
function still(id: string, w: number, h: number, scale: number, paint: (g: Ctx) => void): HTMLCanvasElement | null {
  const key = `${id}@${scale.toFixed(3)}`
  let c = kept.get(key)
  if (c === undefined) {
    c = document.createElement('canvas')
    c.width = Math.ceil(w * scale)
    c.height = Math.ceil(h * scale)
    const g = c.getContext('2d')
    if (g === null) return null
    g.scale(scale, scale)
    paint(g)
    if (kept.size > 48) kept.delete(kept.keys().next().value!)
    kept.set(key, c)
  }
  return c
}
/** The signs use the page's own lettering: repaint once it has arrived. */
export const forgetPaintings = (): void => kept.clear()

function frame(g: Ctx, room: Room): void {
  const b = brushes(g)
  const [hi, lo, trim] = FRAME[room.id]
  g.shadowColor = '#000c'
  g.shadowBlur = 40
  b.box(SEA_X - 40, SEA_Y - 32, SPAN + 80, SPAN + 48, 22, b.down(SEA_Y - 32, SEA_Y + SPAN, hi, lo))
  g.shadowBlur = 0
  g.strokeStyle = trim
  g.lineWidth = 4
  g.stroke()
  for (let i = 0; i < 27; i++) b.bulb(SEA_X - 34 + 6 + i * (SPAN + 56) / 26, SEA_Y + SPAN + 9, 2.8, true, trim)
  const ink = room.id === 'lagoon' || room.id === 'neon' ? '#fff3c8' : '#5a0f2a'
  for (let i = 0; i < SIZE; i++) {
    b.text('ABCDEF'[i]!, SEA_X - 21, SEA_Y + (i + 0.5) * CELL, '27px Bungee', ink)
    b.text('ABCDEF'[i]!, SEA_X + SPAN + 21, SEA_Y + (i + 0.5) * CELL, '27px Bungee', ink)
    b.text(String(i + 1), SEA_X + (i + 0.5) * CELL, SEA_Y - 15, '25px Bungee', ink)
  }
}

function water(g: Ctx, room: Room, clock: number): void {
  const b = brushes(g)
  b.box(SEA_X, SEA_Y, SPAN, SPAN, 6, b.fade(SEA_X, SEA_Y, SEA_X + SPAN, SEA_Y + SPAN, ...WATER[room.id]))
  g.save()
  g.beginPath()
  g.rect(SEA_X, SEA_Y, SPAN, SPAN)
  g.clip()
  g.lineWidth = 3
  for (let r = 0; r < 18; r++) {
    g.strokeStyle = room.id === 'neon' ? (r % 2 ? '#ff4fb840' : '#29e0ff40') : r % 3 ? '#ffffff2e' : '#ffffff58'
    g.beginPath()
    for (let x = 0; x <= SPAN; x += 20) {
      const y = SEA_Y + r * 31 + 10 + Math.sin(x / 41 + clock * 0.9 + r * 1.7) * 6 + Math.sin(x / 17 - clock * 0.6 + r) * 2.4
      if (x === 0) g.moveTo(SEA_X, y)
      else g.lineTo(SEA_X + x, y)
    }
    g.stroke()
  }
  if (room.id === 'suite') { // suds
    for (let i = 0; i < 46; i++) {
      const [x, y] = [SEA_X + (i * 97 + clock * 5) % SPAN, SEA_Y + (i * 61 + Math.sin(clock * 0.5 + i) * 8 + SPAN) % SPAN]
      b.oval(x, y, 5 + i % 5 * 3, 5 + i % 5 * 3, '#ffffff66')
    }
  }
  g.restore()
  g.strokeStyle = room.id === 'neon' ? '#7af0ff90' : '#ffffff70'
  g.lineWidth = 1.5
  g.beginPath()
  for (let i = 1; i < SIZE; i++) {
    g.moveTo(SEA_X + i * CELL, SEA_Y)
    g.lineTo(SEA_X + i * CELL, SEA_Y + SPAN)
    g.moveTo(SEA_X, SEA_Y + i * CELL)
    g.lineTo(SEA_X + SPAN, SEA_Y + i * CELL)
  }
  g.stroke()
}

/** House Rules: which squares do something. Under the ships, a color; over them, the number. */
function marks(g: Ctx, n: number, over: boolean): void {
  const b = brushes(g)
  for (let sq = 0; sq < SQUARES; sq++) {
    const t = total(sq)
    const [x, y] = [SEA_X + sq % SIZE * CELL, SEA_Y + Math.floor(sq / SIZE) * CELL]
    const [point, dbl] = [t === n, isDouble(sq)]
    if (!over) {
      if (point || dbl || t === 7) b.box(x + 3, y + 3, CELL - 6, CELL - 6, 9, point ? '#ffcf2ea8' : t === 7 ? '#c8102eb0' : '#12a05aa0')
      continue
    }
    if (!point && !dbl && t !== 7) continue
    if (point) {
      g.strokeStyle = '#ffe27a'
      g.lineWidth = 5
      g.beginPath()
      g.roundRect(x + 4, y + 4, CELL - 8, CELL - 8, 9)
      g.stroke()
    }
    const label = dbl ? (sq === SQUARES - 1 ? '+2' : '+1') : String(t)
    b.box(x + 5, y + 5, label.length > 1 ? 32 : 24, 24, 7, dbl ? '#0a5a30' : point ? '#ffe27a' : '#8a0a1e')
    b.text(label, x + (label.length > 1 ? 21 : 17), y + 18, '17px Bungee', !dbl && point ? '#2a1408' : '#fff')
  }
}
/** The puck that says which number is the point. */
function puck(g: Ctx, n: number, made: boolean): void {
  const b = brushes(g)
  const [x, y] = [712, 66]
  b.oval(x + 3, y + 6, 50, 50, '#0008')
  b.oval(x, y, 50, 50, made ? '#ffe27a' : '#fff')
  g.strokeStyle = made ? '#a01228' : '#14060c'
  g.lineWidth = 5
  g.beginPath()
  g.arc(x, y, 42, 0, 7)
  g.stroke()
  b.text(made ? 'MADE' : 'POINT', x, y - 20, '15px Bungee', '#a01228')
  b.text(String(n), x, y + 11, '42px Bungee', '#14060c')
}

function flame(g: Ctx, x: number, y: number, s: number, clock: number): void {
  const b = brushes(g)
  b.glow(x, y, 44 * s, '#ff8a1fb0')
  g.save()
  g.translate(x, y + 14 * s)
  g.scale(s * (1 + Math.sin(clock * 9 + x) * 0.05), s * (1 + Math.sin(clock * 11 + y) * 0.09))
  b.path('M0 8 C-26 8 -24 -14 -12 -24 C-12 -14 -6 -14 -6 -20 C-8 -36 4 -42 6 -50 C10 -38 24 -26 22 -8 C20 6 10 8 0 8Z', '#e0301f', '#3a0a05', 2)
  b.path('M0 6 C-16 6 -15 -8 -7 -15 C-5 -8 0 -10 0 -16 C2 -26 6 -28 7 -31 C10 -22 15 -14 14 -4 C12 4 6 6 0 6Z', '#ffb02a')
  b.path('M1 4 C-7 4 -7 -5 -2 -9 C1 -5 4 -10 5 -15 C9 -8 9 3 1 4Z', '#fff6c0')
  g.restore()
}
function ring(g: Ctx, x: number, y: number): void {
  g.lineWidth = 9
  g.strokeStyle = '#0a2a4a99'
  g.beginPath()
  g.arc(x, y, 18, 0, 7)
  g.stroke()
  g.lineWidth = 5
  g.strokeStyle = '#fff'
  g.stroke()
}

function die(g: Ctx, x: number, y: number, s: number, face: string, turn: number, color: string): void {
  const b = brushes(g)
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  b.box(-s / 2 + 3, -s / 2 + 5, s, s, s * 0.2, '#0007')
  b.box(-s / 2, -s / 2, s, s, s * 0.2, b.fade(-s / 2, -s / 2, s / 2, s / 2, '#fff', color, color))
  g.strokeStyle = '#ffffffb0'
  g.lineWidth = 2
  g.stroke()
  b.text(face, 0, s * 0.04, `${s * 0.66}px Bungee`, '#fff')
  g.restore()
}
/** The dice, popping about under their dome. */
function dome(g: Ctx, room: Room, s: Scene): void {
  const b = brushes(g)
  const [x, y] = [500, 118]
  b.path(`M${x - 118} ${y} L${x - 100} ${y - 18} H${x + 100} L${x + 118} ${y}Z`, b.down(y - 18, y, '#ffe9a8', '#a8741e'), '#5a360a', 2)
  b.path(`M${x - 98} ${y - 16} C${x - 98} ${y - 138} ${x + 98} ${y - 138} ${x + 98} ${y - 16}Z`, '#14060ca8', room.trim, 4)
  const last = s.flight?.square ?? s.shots.at(-1)
  const t = s.flight === null ? 1 : Math.min(1, s.flight.t / DICE_STOP)
  const rolling = t < 1
  const step = Math.floor(s.clock * 16)
  const faces: [string, string] = rolling
    ? ['ABCDEF'[step * 5 % 6]!, String(step * 7 % 6 + 1)]
    : last === undefined ? ['A', '1'] : ['ABCDEF'[Math.floor(last / SIZE)]!, String(last % SIZE + 1)]
  faces.forEach((f, i) => {
    const hop = rolling ? Math.abs(Math.sin(t * 11 + i * 1.3)) * 44 * (1 - t * t) : 0
    const sway = rolling ? Math.sin(t * 9 + i * 2) * 14 * (1 - t) : 0
    die(g, x + (i ? 40 : -40) + sway, y - 48 - hop, 58, f, rolling && !s.calm ? t * 13 * (i ? 1 : -1) : i ? 0.05 : -0.06, i ? '#1f4ad0' : '#d8203a')
  })
  b.path(`M${x - 74} ${y - 58} C${x - 66} ${y - 90} ${x - 42} ${y - 102} ${x - 20} ${y - 106}`, undefined, '#ffffffa0', 5)
}

function missile(g: Ctx, room: Room, sq: number, t: number): void {
  const b = brushes(g)
  const [tx, ty] = center(sq)
  const from: [number, number] = [tx < 500 ? 930 : 70, 60]
  const at = (k: number): [number, number, number] => [from[0] + (tx - from[0]) * k, from[1] + (ty - from[1]) * k - Math.sin(k * Math.PI) * 130, 1 + Math.sin(k * Math.PI) * 0.7]
  if (room.id === 'neon') { // a beam from above
    const k = Math.min(1, t * 2.4)
    g.globalAlpha = 0.5 + t * 0.5
    b.line('#ff4fb8', 14, tx, -10, tx, ty * k)
    b.line('#fff', 5, tx, -10, tx, ty * k)
    b.glow(tx, ty * k, 40, '#ff8ad0ff')
    g.globalAlpha = 1
    return
  }
  const [x, y, s] = at(t)
  for (let i = 1; i < 9; i++) {
    const [px, py, ps] = at(Math.max(0, t - i * 0.035))
    b.oval(px, py, 9 * ps * (1 - i / 10), 9 * ps * (1 - i / 10), room.id === 'canal' ? '#d8303a70' : '#ffffff60')
  }
  b.oval(tx, ty, 18 * t, 9 * t, '#0006')
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  g.rotate(t * 9)
  if (room.id === 'lagoon') {
    b.oval(0, 0, 15, 15, '#1a1a22')
    b.oval(-5, -5, 4, 4, '#ffffffa0')
  } else if (room.id === 'suite') {
    b.box(-8, -4, 16, 20, 3, '#d8a060')
    b.box(-13, -14, 26, 13, 6, '#f0c050')
  } else {
    b.oval(0, 0, 16, 16, '#7a3418')
    for (const [dx, dy] of [[-6, -5], [5, -7], [2, 6], [-8, 5], [8, 3]] as const) b.oval(dx, dy, 3.4, 3.4, '#d8303a')
  }
  g.restore()
}

function boom(g: Ctx, room: Room, s: NonNullable<Scene['blast']>, calm: boolean): void {
  const b = brushes(g)
  const [x, y] = center(s.square)
  const long = s.sank ? 2 : 1
  const t = s.age / long
  if (t >= 1) return
  const out = 1 - (1 - t) ** 3
  g.globalAlpha = 1 - t
  if (s.kind === 'hit') {
    if (!calm) {
      b.glow(x, y, (s.sank ? 260 : 130) * out + 20, '#fff0a0ff', '#ff5a1f00')
      const n = s.sank ? 60 : 26
      for (let i = 0; i < n; i++) {
        const [a, d] = [i * 2.39996, (s.sank ? 240 : 110) * out * Math.sqrt((i * 17 % n + 1) / n)]
        const c = room.id === 'suite' ? ['#ff7ab0', '#fff', '#ffe27a'] : room.id === 'neon' ? ['#ff4fb8', '#29e0ff', '#ffe27a'] : room.id === 'canal' ? ['#d8303a', '#ffd24a', '#2a8a3a'] : ['#ffe27a', '#ff8a1f', '#e0301f']
        b.oval(x + Math.cos(a) * d, y + Math.sin(a) * d + t * t * 70, 7 * (1 - t) + 2, 7 * (1 - t) + 2, c[i % 3]!)
      }
    }
    g.globalAlpha = Math.min(1, (1 - t) * 3)
    const word = s.sank ? 'SUNK!' : 'HIT!'
    const wx = Math.min(700, Math.max(300, x))
    const wy = Math.max(210, y - 44 - (calm ? 0 : out * 24))
    g.lineJoin = 'round'
    g.font = `${s.sank ? 74 : 46}px Bungee`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.strokeStyle = '#3a0510'
    g.lineWidth = 12
    g.strokeText(word, wx, wy)
    g.fillStyle = '#ffe27a'
    g.fillText(word, wx, wy)
  } else {
    g.strokeStyle = '#fff'
    for (const k of [1, 0.62]) {
      g.lineWidth = 6 * (1 - t)
      g.beginPath()
      g.ellipse(x, y, 62 * out * k, 46 * out * k, 0, 0, 7)
      g.stroke()
    }
    if (!calm) for (let i = 0; i < 16; i++) b.oval(x + Math.cos(i * 0.4) * 40 * out * (0.5 + i % 3 * 0.3), y - Math.sin(t * Math.PI) * (36 + i % 5 * 14) + 10, 4.5, 6, '#e8fbff')
  }
  g.globalAlpha = 1
}

export function drawSea(g: Ctx, scale: number, s: Scene, from = 0): void {
  const b = brushes(g)
  const { room } = s
  g.setTransform(scale, 0, 0, scale, -from * scale, 0)
  const back = still(room.id, W, H, scale, (c) => {
    drawRoom(c, room)
    frame(c, room)
  })
  if (back) g.drawImage(back, 0, 0, W, H)
  const shake = s.blast?.sank === true && s.blast.age < 0.5 && !s.calm ? (0.5 - s.blast.age) * 16 : 0
  if (shake > 0) g.translate(Math.sin(s.clock * 70) * shake, Math.cos(s.clock * 83) * shake)
  water(g, room, s.calm ? 0 : s.clock)
  if (s.point) marks(g, s.point.n, false)
  const shots = new Set(s.shots)
  const under = s.flight !== null && s.flight.t >= DICE_STOP ? s.flight.square : null

  s.layout.forEach((p, i) => {
    const { length } = SHIPS[i]!
    const squares = shipSquares(p, length)
    const down = squares.every(q => shots.has(q))
    const [x, y] = [SEA_X + p.col * CELL, SEA_Y + p.row * CELL]
    const [w, h] = p.down ? [CELL, length * CELL] : [length * CELL, CELL]
    const pad = 16
    const sprite = still(`${room.id}${i}${p.down}`, w + pad * 2, h + pad * 2, scale, (c) => {
      c.translate(pad, pad)
      drawShip(c, room, i, length, p.down)
    })
    if (sprite === null) return
    const bob = s.calm || down ? 0 : Math.sin(s.clock * 1.6 + i * 2) * 2.2
    if (!down && room.id !== 'suite') b.box(x + 9, y + 15 + bob, w - 14, h - 18, 36, '#04122a44')
    if (s.held === i) {
      b.box(x + 2, y + 2, w - 4, h - 4, 14, '#ffe27a55')
      g.strokeStyle = '#ffe27a'
      g.lineWidth = 5
      g.stroke()
    }
    g.globalAlpha = down ? 0.42 : 1
    g.drawImage(sprite, x - pad, y - pad + bob, w + pad * 2, h + pad * 2)
    g.globalAlpha = 1
  })
  if (s.point) marks(g, s.point.n, true)
  const ships = new Set(s.layout.flatMap((p, i) => shipSquares(p, SHIPS[i]!.length)))
  for (const q of shots) {
    const [x, y] = center(q)
    if (ships.has(q)) flame(g, x, y, 0.95, s.calm ? 0 : s.clock)
    else ring(g, x, y)
  }
  if (under !== null) {
    const [x, y] = center(under)
    const [r, c] = [Math.floor(under / SIZE), under % SIZE]
    b.box(SEA_X, SEA_Y + r * CELL, SPAN, CELL, 0, '#ff3a4a3c')
    b.box(SEA_X + c * CELL, SEA_Y, CELL, SPAN, 0, '#3a6aff3c')
    g.strokeStyle = '#fff'
    g.lineWidth = 5
    g.beginPath()
    g.arc(x, y, 34, 0, 7)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      g.moveTo(x + dx * 22, y + dy * 22)
      g.lineTo(x + dx * 46, y + dy * 46)
    }
    g.stroke()
  }
  if (s.bare !== true) dome(g, room, s)
  if (s.point) puck(g, s.point.n, s.point.made)
  if (s.flight !== null && s.flight.t >= DICE_STOP + 0.08 && !s.calm) missile(g, room, s.flight.square, Math.min(1, (s.flight.t - DICE_STOP - 0.08) / (LANDS - DICE_STOP - 0.08)))
  if (s.blast !== null) boom(g, room, s.blast, s.calm)
}

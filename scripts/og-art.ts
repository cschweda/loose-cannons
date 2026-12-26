// The share picture, drawn by the game's own art. Bundled and run by og-image.mjs.
import type { Ctx } from '../app/utils/draw'
import { brushes } from '../app/utils/draw'
import { drawRoom } from '../app/utils/roomArt'
import { roomById, ROOMS } from '../app/utils/rooms'
import { drawSea } from '../app/utils/seaArt'

const p = (row: number, col: number, down = false) => ({ row, col, down })
export function drawCard(g: Ctx): void {
  const b = brushes(g)
  g.save()
  g.scale(1.2, 1.2)
  drawRoom(g, roomById('lagoon'))
  g.restore()
  g.fillStyle = b.down(0, 630, '#0a062ab0', '#0a062a30', '#04142ee0')
  g.fillRect(0, 0, 1200, 630)

  // five framed scenes: a room, the part of it to show, and where it hangs
  const card = (cx: number, top: number, w: number, h: number, name: string, edge: string, paint: (c: Ctx, k: number) => HTMLCanvasElement, from: [number, number, number]): void => {
    const x = cx - w / 2
    g.shadowColor = edge
    g.shadowBlur = 34
    b.box(x, top, w, h, 18, '#14060c')
    g.shadowBlur = 0
    const art = paint(g, 2)
    const [sx, sy, sw] = from
    g.save()
    g.beginPath()
    g.roundRect(x + 7, top + 7, w - 14, h - 14, 12)
    g.clip()
    g.drawImage(art, sx * 2, sy * 2, sw * 2, sw * 2 * (h - 14) / (w - 14), x + 7, top + 7, w - 14, h - 14)
    b.box(x, top + h - 44, w, 44, 0, '#14060ce0')
    g.restore()
    g.strokeStyle = edge
    g.lineWidth = 6
    g.beginPath()
    g.roundRect(x + 4, top + 4, w - 8, h - 8, 15)
    g.stroke()
    for (let i = 0; i <= 14; i++) for (const y of [top + 4, top + h - 4]) b.bulb(x + 18 + i * (w - 36) / 14, y, 2.6)
    b.text(name, cx, top + h - 24, `${Math.min(23, (w - 30) / name.length * 1.45)}px Bungee`, '#ffe9b8')
  }
  const sea = (room: string, layout: ReturnType<typeof p>[], shots: number[], sank: number | null) => (): HTMLCanvasElement => {
    const c = document.createElement('canvas')
    c.width = 2000
    c.height = 1440
    drawSea(c.getContext('2d')!, 2, { room: ROOMS.find(r => r.id === room)!, layout, shots, clock: 2.3, calm: false, flight: null, bare: true, blast: sank === null ? null : { square: sank, kind: 'hit', sank: true, age: 0.5 } })
    return c
  }
  card(118, 322, 212, 240, 'NEON HARBOR', '#ff4fb8', sea('neon', [p(1, 1), p(2, 2), p(0, 5, true), p(3, 1)], [14, 15], null), [310, 230, 270])
  card(1082, 322, 212, 240, 'GRAND CANAL', '#f2c14e', sea('canal', [p(1, 1), p(2, 1), p(3, 1), p(0, 0)], [8, 19], null), [310, 230, 270])
  card(342, 298, 240, 280, 'RUBBER DUCKS', '#ff9fc6', sea('suite', [p(1, 1), p(2, 1), p(3, 0), p(3, 3)], [9], null), [315, 235, 270])
  card(858, 298, 240, 280, 'ONE MORE SHOT?', '#29e0ff', () => {
    const c = document.createElement('canvas')
    c.width = c.height = 1000
    const d = c.getContext('2d')!
    d.scale(2, 2)
    const q = brushes(d)
    q.box(0, 0, 500, 500, 0, q.down(0, 500, '#1a0648', '#3a0a5a'))
    for (const [x, f, col, turn] of [[78, 'C', '#d8203a', -0.12], [176, '4', '#1f4ad0', 0.1]] as const) {
      d.save()
      d.translate(x, 92)
      d.rotate(turn)
      q.box(-41, -36, 88, 88, 18, '#0008')
      q.box(-44, -44, 88, 88, 18, q.fade(-44, -44, 44, 44, '#fff', col, col))
      q.text(f, 0, 3, '58px Bungee', '#fff')
      d.restore()
    }
    q.text('PRICE', 66, 178, '19px Bungee', '#fff')
    q.text('$7.60', 186, 178, '700 27px Orbitron', '#ffb84a')
    q.text('WORTH', 66, 214, '19px Bungee', '#9af0c0')
    q.text('$6.68', 186, 214, '700 27px Orbitron', '#9af0c0')
    return c
  }, [0, 0, 252])
  card(600, 250, 304, 346, 'PIRATE LAGOON', '#ffc94a', sea('lagoon', [p(1, 1), p(3, 1), p(4, 3), p(2, 1)], [13, 14], 14), [308, 205, 330])

  // the sign
  g.shadowColor = '#29c0ff'
  g.shadowBlur = 44
  b.box(150, 22, 900, 204, 34, '#ffc94a')
  g.shadowBlur = 0
  b.box(160, 32, 880, 184, 26, b.down(32, 216, '#0f7a9a', '#0a2a5a'))
  for (let r = 0; r < 5; r++) {
    g.strokeStyle = '#ffffff26'
    g.lineWidth = 4
    g.beginPath()
    for (let x = 164; x <= 1036; x += 12) g.lineTo(x, 66 + r * 34 + Math.sin(x / 26 + r * 2) * 7)
    g.stroke()
  }
  for (let i = 0; i < 42; i++) for (const y of [27, 221]) b.bulb(176 + i * 848 / 41, y, 4)
  for (let i = 0; i < 8; i++) for (const x of [155, 1045]) b.bulb(x, 48 + i * 22, 4)
  b.text('Loose Cannons', 604, 110, '100px Shrikhand', '#05142e')
  b.text('Loose Cannons', 600, 102, '100px Shrikhand', b.down(50, 150, '#fff6c8', '#ffc83a', '#ff8a2a'))
  b.text('CASINO SEA BATTLE. ALL THE MATH THE CASINO HIDES.', 600, 188, '23px Bungee', '#fff')
  b.text('METAINCOGNITA  ·  PLAY MONEY ONLY', 600, 613, '17px Bungee', '#ffe08a')
}

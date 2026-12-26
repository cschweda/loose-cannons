// The four rooms, 1000 × 720. The sea covers the middle, so the sights are up top and
// down the sides.
import type { Ctx } from './draw'
import { brushes, steady } from './draw'
import type { Room } from './rooms'

export const W = 1000
export const H = 720

function palm(g: Ctx, x: number, y: number, h: number, lean: number, leaf = '#1f8f4a'): void {
  const b = brushes(g)
  g.lineCap = 'round'
  g.strokeStyle = '#5a3216'
  g.lineWidth = 13
  g.beginPath()
  g.moveTo(x, y)
  g.quadraticCurveTo(x, y - h * 0.6, x + lean, y - h)
  g.stroke()
  g.strokeStyle = '#8a5426'
  g.lineWidth = 5
  g.stroke()
  // a string of lights up the trunk, naturally
  for (let i = 0; i < 9; i++) {
    const t = i / 9
    b.bulb(x + lean * t * t + (i % 2 ? 5 : -5), y - h * t, 2.4, true, ['#ff5ab0', '#5ae0ff', '#ffe27a'][i % 3])
  }
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI * (i / 7) + (i % 2) * 0.12
    const [dx, dy] = [Math.cos(a) * 72, Math.sin(a) * 40]
    g.strokeStyle = i % 2 ? leaf : '#0f5f34'
    g.lineWidth = 11
    g.beginPath()
    g.moveTo(x + lean, y - h)
    g.quadraticCurveTo(x + lean + dx * 0.7, y - h + dy - 22, x + lean + dx, y - h + dy + 26)
    g.stroke()
  }
  for (const d of [-8, 2, 11]) b.oval(x + lean + d, y - h + 9, 7, 7, '#6b3a14')
}

function lagoon(g: Ctx): void {
  const b = brushes(g)
  b.box(0, 0, W, H, 0, b.down(0, 430, '#140a3c', '#5a1a6a', '#d8456a', '#ff9a4a', '#ffd97a'))
  const r = steady(5)
  for (let i = 0; i < 90; i++) b.oval(r() * W, r() * 130, 1.3, 1.3, '#ffffffb0')
  b.oval(300, 62, 30, 30, '#fff3c8')
  b.oval(290, 56, 7, 6, '#e8d49a')
  b.oval(308, 72, 5, 4, '#e8d49a')
  // the volcano
  b.glow(845, 95, 250, '#ff6a1fcc')
  b.path('M600 420 C700 330 760 190 796 108 L894 108 C930 200 960 300 1100 420Z', b.fade(640, 0, 1000, 0, '#3a1420', '#7a2c2c', '#3a1420'))
  b.path('M796 108 C810 128 830 100 846 122 C862 102 880 128 894 108 L886 98 H804Z', '#ffd24a')
  b.path('M812 112 C806 170 780 220 772 300 L800 300 C800 230 826 190 832 116Z M858 116 C866 180 900 230 916 330 L938 330 C920 240 886 190 878 112Z M842 118 C840 160 852 190 846 240 L858 240 C862 190 852 160 854 118Z', b.down(108, 330, '#fff0a0', '#ff8a1f', '#e0301f'))
  for (let i = 0; i < 26; i++) {
    const [a, d] = [-Math.PI * (0.15 + r() * 0.7), 20 + r() * 86]
    b.oval(845 + Math.cos(a) * d, 104 + Math.sin(a) * d, 2 + r() * 5, 2 + r() * 5, ['#ffe27a', '#ff8a1f', '#ff4a2a'][i % 3]!)
  }
  for (const [x, y, s] of [[905, 26, 34], [945, 44, 26], [868, 18, 26], [984, 30, 34]] as const) b.oval(x, y, s * 1.4, s * 0.7, '#4a2438d0')
  // tiki village
  const hut = (x: number, y: number, s: number, sign: string, color: string): void => {
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    b.box(-46, -52, 92, 56, 0, '#5a3216')
    for (let i = 0; i < 9; i++) b.box(-46 + i * 10.4, -52, 2, 56, 0, '#3a1c0a')
    b.box(-15, -36, 30, 40, 3, '#ffcf6a')
    b.path('M-66 -46 L0 -118 L66 -46 L54 -40 L44 -47 L33 -39 L22 -47 L11 -39 L0 -47 L-11 -39 L-22 -47 L-33 -39 L-44 -47 L-54 -40Z', b.down(-118, -40, '#e0a84a', '#8a5a1c'))
    b.box(-44, -84, 88, 25, 6, '#14060c')
    g.shadowColor = color
    g.shadowBlur = 12
    b.text(sign, 0, -71, '17px Bungee', color)
    g.shadowBlur = 0
    g.restore()
  }
  hut(80, 268, 1.15, 'BUFFET', '#ff7ac0')
  hut(912, 306, 1.1, 'VALET', '#8ae0ff')
  b.box(0, 262, W, H, 0, b.down(262, 720, '#f0c070', '#b8763a', '#5a2c1c'))
  b.path('M0 300 C80 270 160 330 230 300 V720 H0Z M770 310 C840 280 930 330 1000 300 V720 H770Z', b.down(290, 720, '#18a0b0', '#0a5a7a', '#062a4a'))
  // Tiki torches and idols
  const idol = (x: number, y: number, s: number, c: string): void => {
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    b.box(-34, -124, 68, 128, 12, b.fade(-34, 0, 34, 0, '#3a1c0c', c, '#3a1c0c'))
    b.path('M-34 -124 L-44 -148 L-20 -132 L0 -158 L20 -132 L44 -148 L34 -124Z', '#ff5a3a')
    for (const e of [-15, 15]) {
      b.oval(e, -92, 12, 10, '#fff3c0')
      b.oval(e, -90, 5, 6, '#14060c')
    }
    b.path('M-28 -110 L-4 -102 M28 -110 L4 -102', undefined, '#1a0a04', 6)
    b.path('M-7 -88 L-11 -66 H11 L7 -88Z', '#2a1206')
    b.box(-24, -56, 48, 28, 6, '#14060c')
    for (let i = 0; i < 5; i++) b.box(-22 + i * 9.2, -54 + (i % 2) * 11, 7, 12, 2, '#fff3c0')
    b.path('M-34 -16 L-17 -26 L0 -16 L17 -26 L34 -16', undefined, '#ffd24a', 4)
    g.restore()
  }
  idol(56, 510, 1.2, '#9a5a26')
  idol(946, 540, 1.2, '#8a4a30')
  palm(g, 164, 470, 200, -34)
  palm(g, 838, 480, 190, 40)
  palm(g, 12, 690, 170, 50, '#27a55a')
  palm(g, 990, 704, 160, -56, '#27a55a')
  // a sign for the show
  b.box(18, 40, 178, 86, 12, '#3a1206')
  g.strokeStyle = '#ffd24a'
  g.lineWidth = 4
  g.stroke()
  for (let i = 0; i < 14; i++) for (const y of [48, 118]) b.bulb(28 + i * 12.2, y, 2.3, (i * 5) % 11 !== 0)
  b.text('CANNONS', 107, 72, '26px Bungee', '#ffd24a')
  b.text('NIGHTLY 8 · 9:30', 107, 98, '14px Bungee', '#ff8ab8')
}

function neon(g: Ctx): void {
  const b = brushes(g)
  b.box(0, 0, W, H, 0, b.down(0, 330, '#08021f', '#2a0a6a', '#a01c9a', '#ff5a9a'))
  const r = steady(11)
  for (let i = 0; i < 120; i++) b.oval(r() * W, r() * 170, 1.2, 1.2, '#ffffffb0')
  b.glow(500, 210, 330, '#ff7ab0b0')
  g.save()
  g.beginPath()
  g.rect(0, 0, W, 300)
  g.clip()
  b.oval(500, 190, 190, 190, b.down(0, 300, '#fff07a', '#ffb03a', '#ff3a8a'))
  for (let i = 0; i < 8; i++) b.box(300, 150 + i * 20, 400, 3 + i * 1.7, 0, '#7a1a90')
  g.restore()
  // the skyline
  const tower = (x: number, w: number, h: number, c: string, top: string): void => {
    b.box(x, 300 - h, w, h, 3, b.down(300 - h, 300, '#1a0846', '#3a0f6a'))
    g.strokeStyle = c
    g.lineWidth = 3
    g.shadowColor = c
    g.shadowBlur = 14
    g.stroke()
    g.shadowBlur = 0
    for (let y = 300 - h + 12; y < 292; y += 11) for (let i = x + 8; i < x + w - 8; i += 11) if (r() < 0.55) b.box(i, y, 5, 5, 0, ['#ffe27a', '#7af0ff', '#ff8ad0'][Math.floor(r() * 3)]!)
    if (top !== '') b.text(top, x + w / 2, 300 - h - 14, '17px Bungee', c)
  }
  tower(8, 66, 150, '#29e0ff', '')
  tower(84, 84, 208, '#ff4fb8', 'JACKPOT')
  tower(178, 56, 120, '#ffe27a', '')
  tower(764, 62, 134, '#7affb0', '')
  tower(836, 88, 214, '#29e0ff', 'ALL NITE')
  tower(934, 60, 160, '#ff4fb8', '')
  // a wheel, a pyramid with a beam
  g.strokeStyle = '#ff8ad0'
  g.lineWidth = 4
  g.beginPath()
  g.arc(272, 214, 62, 0, 7)
  g.stroke()
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2
    b.line('#ff8ad070', 1.5, 272, 214, 272 + Math.cos(a) * 62, 214 + Math.sin(a) * 62)
    b.bulb(272 + Math.cos(a) * 62, 214 + Math.sin(a) * 62, 5, true, ['#29e0ff', '#ffe27a', '#ff4fb8'][i % 3])
  }
  b.poly(b.down(0, 190, '#ffffff00', '#fffbe0a0'), 700, 0, 740, 0, 723, 200, 717, 200)
  b.poly(b.fade(650, 0, 790, 0, '#120430', '#4a1a8a'), 720, 196, 790, 300, 650, 300)
  b.path('M720 196L790 300H650Z', undefined, '#7af0ff', 3)
  // the floor: a grid going away
  b.box(0, 300, W, 420, 0, b.down(300, 720, '#5a0f8a', '#1a0450', '#08021f'))
  for (let i = -26; i <= 26; i++) b.line('#ff4fb866', 2, 500 + i * 26, 300, 500 + i * 120, 720)
  for (let i = 0; i < 13; i++) b.line('#29e0ff66', 2, 0, 300 + (i / 12) ** 1.9 * 420, W, 300 + (i / 12) ** 1.9 * 420)
  // flamingo and martini, in tubing
  const tube = (d: string, c: string, x: number, y: number, s: number): void => {
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    g.lineCap = g.lineJoin = 'round'
    g.shadowColor = c
    g.shadowBlur = 22
    b.path(d, undefined, c, 7)
    g.shadowBlur = 0
    b.path(d, undefined, '#ffffffc0', 2)
    g.restore()
  }
  tube('M20 0 C-6 -4 -6 30 16 44 C40 58 34 84 4 86 C-40 88 -50 60 -28 48 C-10 40 10 52 22 66 M20 0 C30 0 34 8 32 18 M2 88 V160 H-14 M-14 86 L-22 116 L-4 130', '#ff5ab8', 98, 390, 1.25)
  tube('M-46 0 H46 L0 56Z M0 56 V120 M-28 120 H28 M-16 -20 L10 34', '#7af0ff', 895, 380, 1.15)
  tube('M-10 0 A6 6 0 1 0 -9 1', '#7affb0', 900, 405, 1.3)
  tube('M0 -50 L12 -16 L48 -16 L19 5 L30 40 L0 19 L-30 40 L-19 5 L-48 -16 L-12 -16Z', '#ffe27a', 900, 632, 0.9)
  tube('M0 40 C-60 -4 -30 -46 0 -18 C30 -46 60 -4 0 40Z', '#ff4fb8', 98, 660, 0.9)
}

const HEART = 'M0 46 C-74 -6 -40 -62 0 -24 C40 -62 74 -6 0 46Z'
function suite(g: Ctx): void {
  const b = brushes(g)
  b.box(0, 0, W, H, 0, b.down(0, 720, '#ff9ac8', '#e0488a', '#7a1a50'))
  // padded satin, buttoned
  for (let y = -1; y < 12; y++) {
    for (let x = 0; x < 15; x++) {
      const [cx, cy] = [x * 74 + (y % 2 ? 37 : 0), y * 62]
      const f = g.createRadialGradient(cx - 9, cy - 11, 3, cx, cy, 58)
      f.addColorStop(0, '#ffd0e6')
      f.addColorStop(0.55, '#f07ab0')
      f.addColorStop(1, '#a82a68')
      b.poly(f, cx, cy - 62, cx + 37, cy, cx, cy + 62, cx - 37, cy)
      b.bulb(cx, cy + 62, 3, false)
      b.oval(cx, cy + 62, 4, 4, '#ffe08a')
    }
  }
  b.box(0, 0, W, 34, 0, b.down(0, 34, '#fff0b8', '#c8922a'))
  for (let i = 0; i < 34; i++) b.bulb(15 + i * 30, 17, 4.5)
  // the mirror, with a view of the ceiling mirror
  const heart = (x: number, y: number, s: number, fill: string | CanvasGradient, edge: string, w: number): void => {
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    b.path(HEART, fill, edge, w)
    g.restore()
  }
  b.glow(124, 170, 130, '#fff0f8c0')
  heart(124, 170, 1.2, b.fade(-40, -40, 40, 40, '#ffffff', '#b8d8f0', '#ffd8ec'), '#f0c050', 9)
  b.path('M88 162 L118 134 M98 182 L148 134', undefined, '#ffffffa0', 7)
  b.glow(876, 170, 130, '#ffd0e8c0')
  heart(876, 170, 1.2, b.down(-50, 46, '#ff4a7a', '#a00a3a'), '#f0c050', 9)
  b.text('JUST', 876, 160, '17px Shrikhand', '#fff')
  b.text('MARRIED', 876, 179, '16px Shrikhand', '#fff')
  // curtains
  for (const m of [1, -1]) {
    g.save()
    g.translate(m === 1 ? 0 : W, 0)
    g.scale(m, 1)
    b.path('M0 34 H60 C70 180 58 300 14 372 C40 480 50 610 40 720 H0Z', b.fade(0, 0, 66, 0, '#7a0a30', '#e0305a', '#8a0f38'))
    for (const x of [14, 30, 46]) b.path(`M${x} 34 C${x + 6} 180 ${x} 300 10 366`, undefined, '#5a062466', 5)
    b.box(0, 358, 34, 24, 8, '#f0c050')
    g.restore()
  }
  // champagne, cake, candles
  g.save()
  g.translate(150, 610)
  b.oval(0, 74, 62, 14, '#0004')
  b.poly(b.fade(-44, 0, 44, 0, '#8a8f9a', '#f4f6fa', '#7a7f8c'), -48, -6, 48, -6, 36, 74, -36, 74)
  b.oval(0, -6, 48, 11, '#c8e8f4')
  g.rotate(-0.18)
  b.path('M-15 -4 V-66 C-15 -86 -8 -88 -8 -106 V-130 H8 V-106 C8 -88 15 -86 15 -66 V-4Z', '#0f4a2a')
  b.box(-9, -138, 18, 34, 4, '#f0c050')
  b.box(-15, -58, 30, 32, 2, '#fff3d0')
  b.text('XX', 0, -41, '14px Shrikhand', '#a01238')
  g.restore()
  for (const [w, y] of [[120, 690], [88, 648], [56, 612]] as const) {
    b.box(866 - w / 2, y - 40, w, 44, 8, b.fade(866 - w / 2, 0, 866 + w / 2, 0, '#fff', '#ffe4f0', '#e8a8c8'))
    for (let i = 0; i <= w / 13; i++) b.oval(866 - w / 2 + 5 + i * 12.6, y - 38, 7, 6, '#ff7ab0')
  }
  for (const [x, c] of [[856, '#1a1420'], [876, '#fff']] as const) {
    b.path(`M${x - 9} 574 C${x - 9} 546 ${x + 9} 546 ${x + 9} 574Z`, c)
    b.oval(x, 545, 6, 7, '#f0b88a')
  }
  // bubbles
  const r = steady(8)
  for (let i = 0; i < 34; i++) {
    const [x, y, s] = [i % 2 ? r() * 200 : 800 + r() * 200, 250 + r() * 460, 5 + r() * 17]
    b.oval(x, y, s, s, '#ffffff38')
    g.strokeStyle = '#ffffffb0'
    g.lineWidth = 1.5
    g.stroke()
    b.oval(x - s * 0.35, y - s * 0.4, s * 0.2, s * 0.2, '#fff')
  }
}

function canal(g: Ctx): void {
  const b = brushes(g)
  b.box(0, 0, W, H, 0, b.down(0, 260, '#3a8ae0', '#8ac8f8', '#ffe8c8'))
  const r = steady(3)
  for (let i = 0; i < 9; i++) {
    const [x, y] = [r() * W, 20 + r() * 90]
    for (let j = 0; j < 7; j++) b.oval(x + (j - 3) * 21, y + Math.abs(j - 3) * 4 - r() * 12, 26, 15, '#ffffffc8')
  }
  // the ceiling isn't quite real
  for (const [x, y] of [[332, 24], [668, 34], [500, 14]] as const) {
    b.box(x - 13, y - 5, 26, 10, 2, '#e8eef4')
    for (let i = 0; i < 4; i++) b.box(x - 10, y - 3 + i * 2, 20, 1, 0, '#7a8a9a')
  }
  b.path('M250 60 l10 -5 8 7 m-22 14 l6 -8', undefined, '#7a9ab8', 1.5)
  // palaces, with shops
  const house = (x: number, w: number, top: number, c: [string, string], sign: string, sc: string): void => {
    b.box(x, top, w, 720 - top, 0, b.fade(x, 0, x + w, 0, c[0], c[1], c[0]))
    b.box(x - 5, top - 9, w + 10, 13, 3, '#fff3dc')
    const n = Math.max(2, Math.floor(w / 46))
    for (let y = top + 26; y < 400; y += 94) {
      for (let i = 0; i < n; i++) {
        const cx = x + w * (i + 0.5) / n
        b.path(`M${cx - 14} ${y + 58} V${y + 18} C${cx - 14} ${y + 4} ${cx - 3} ${y + 6} ${cx} ${y - 9} C${cx + 3} ${y + 6} ${cx + 14} ${y + 4} ${cx + 14} ${y + 18} V${y + 58}Z`, '#fff6e0')
        b.path(`M${cx - 9} ${y + 55} V${y + 20} C${cx - 9} ${y + 8} ${cx + 9} ${y + 8} ${cx + 9} ${y + 20} V${y + 55}Z`, b.down(y, y + 58, '#ffcf6a', '#d8703a'))
        b.box(cx - 19, y + 57, 38, 9, 2, '#fff')
        for (let k = 0; k < 5; k++) b.oval(cx - 15 + k * 7.5, y + 54, 5, 5, ['#ff4a6a', '#ff9ac0', '#2a8a3a'][k % 3]!)
      }
    }
    b.box(x + 5, 424, w - 10, 40, 8, sc)
    g.strokeStyle = '#ffe9a8'
    g.lineWidth = 3
    g.stroke()
    b.text(sign, x + w / 2, 445, `${Math.min(21, (w - 22) / sign.length * 1.5)}px Bungee`, '#fff')
    for (let i = 0; i < w / 18; i++) b.poly(i % 2 ? '#fff' : sc, x + i * 18, 470, x + i * 18 + 18, 470, x + i * 18 + 15, 494, x + i * 18 + 3, 494)
    b.box(x + 12, 496, w - 24, 90, 0, b.down(496, 586, '#fff0b8', '#ff9a5a'))
  }
  house(-6, 98, 130, ['#c8583a', '#f08a5a'], 'SHOES', '#7a1c6a')
  house(94, 94, 86, ['#d8a040', '#ffd98a'], 'GELATO', '#0f7a5a')
  house(812, 92, 96, ['#c87a9a', '#ffc0d0'], 'PIZZA', '#b3122a')
  house(906, 100, 140, ['#4a8a7a', '#8ad0b8'], 'HATS', '#1f4a9a')
  // campanile
  b.box(268, 78, 52, 260, 0, b.fade(268, 0, 320, 0, '#a83a2a', '#e0705a', '#a83a2a'))
  b.box(262, 72, 64, 12, 2, '#fff3dc')
  b.box(272, 44, 44, 30, 0, '#fff3dc')
  b.poly('#2a8a7a', 268, 46, 320, 46, 294, -4)
  b.bulb(294, 58, 6)
  // bridge
  b.path('M640 330 C660 200 760 200 790 330Z', '#fff3dc')
  b.path('M668 330 C682 244 744 244 762 330Z', '#5a9ac0')
  for (let i = 0; i < 6; i++) b.box(654 + i * 20, 226 - Math.sin(i / 5 * Math.PI) * 18, 8, 32, 2, '#e0c89a')
  // the canal along the sides
  b.box(0, 586, W, 134, 0, b.down(586, 720, '#2ac0b0', '#0a6a7a'))
  for (let i = 0; i < 40; i++) b.box(r() * W, 596 + r() * 120, 20 + r() * 46, 2.5, 1, '#ffffff60')
  for (const x of [24, 74, 936, 982]) {
    b.box(x, 520, 12, 170, 4, '#fff')
    for (let i = 0; i < 7; i++) b.poly('#d8203a', x, 528 + i * 24, x + 12, 520 + i * 24, x + 12, 532 + i * 24, x, 540 + i * 24)
    b.oval(x + 6, 516, 9, 9, '#ffd24a')
  }
}

export function drawRoom(g: Ctx, room: Room): void {
  g.save()
  ;({ lagoon, neon, suite, canal })[room.id](g)
  g.restore()
}

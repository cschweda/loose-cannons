// A few brushes the paintings share.
export type Ctx = CanvasRenderingContext2D
export type Paint = string | CanvasGradient

export function brushes(g: Ctx) {
  const fade = (x0: number, y0: number, x1: number, y1: number, ...c: string[]): CanvasGradient => {
    const f = g.createLinearGradient(x0, y0, x1, y1)
    c.forEach((s, i) => f.addColorStop(c.length === 1 ? 0 : i / (c.length - 1), s))
    return f
  }
  const glow = (x: number, y: number, r: number, color: string, clear = `${color.slice(0, 7)}00`): void => {
    const f = g.createRadialGradient(x, y, 0, x, y, r)
    f.addColorStop(0, color)
    f.addColorStop(1, clear)
    g.fillStyle = f
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  return {
    fade,
    down: (y0: number, y1: number, ...c: string[]) => fade(0, y0, 0, y1, ...c),
    glow,
    box: (x: number, y: number, w: number, h: number, r: number, fill: Paint): void => {
      g.fillStyle = fill
      g.beginPath()
      g.roundRect(x, y, w, h, r)
      g.fill()
    },
    oval: (x: number, y: number, rx: number, ry: number, fill: Paint, turn = 0): void => {
      g.fillStyle = fill
      g.beginPath()
      g.ellipse(x, y, rx, ry, turn, 0, 7)
      g.fill()
    },
    /** a closed shape through these points */
    poly: (fill: Paint, ...p: number[]): void => {
      g.fillStyle = fill
      g.beginPath()
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!)
      g.closePath()
      g.fill()
    },
    /** an SVG path */
    path: (d: string, fill?: Paint, stroke?: Paint, width = 2): void => {
      const p = new Path2D(d)
      if (fill !== undefined) {
        g.fillStyle = fill
        g.fill(p)
      }
      if (stroke !== undefined) {
        g.strokeStyle = stroke
        g.lineWidth = width
        g.stroke(p)
      }
    },
    line: (color: Paint, width: number, ...p: number[]): void => {
      g.strokeStyle = color
      g.lineWidth = width
      g.beginPath()
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i]!, p[i + 1]!)
      g.stroke()
    },
    text: (s: string, x: number, y: number, font: string, fill: Paint, align: CanvasTextAlign = 'center'): void => {
      g.font = font
      g.fillStyle = fill
      g.textAlign = align
      g.textBaseline = 'middle'
      g.fillText(s, x, y)
    },
    bulb: (x: number, y: number, r: number, lit = true, color = '#ffe9a8'): void => {
      if (lit) glow(x, y, r * 3.6, `${color}aa`)
      g.fillStyle = lit ? '#fffbe6' : '#6b5638'
      g.beginPath()
      g.arc(x, y, r, 0, 7)
      g.fill()
    }
  }
}
/** The same "random" numbers every time, so a painting doesn't change between looks. */
export function steady(seed: number): () => number {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

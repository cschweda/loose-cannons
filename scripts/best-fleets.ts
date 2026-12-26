// Tries every way to place the fleet, for every point under House Rules, and prints the best
// one, the average and the worst. Run it with a point, or with none for all six:
//   pnpm exec tsx scripts/best-fleets.ts 6
// What it prints is kept in app/engine/fleets.ts.
import type { Place } from '../app/engine/battle'
import { shipSquares } from '../app/engine/battle'
import { SHIPS } from '../app/engine/fleet'
import type { Point } from '../app/engine/house'
import { HOUSE_ROLLS, POINTS, solve, swing, total } from '../app/engine/house'

const points = process.argv[2] ? [Number(process.argv[2]) as Point] : POINTS
const spots = SHIPS.map(({ length }) => [false, true].flatMap(down => Array.from({ length: 6 * (7 - length) }, (_, i): Place => {
  const [across, along] = [Math.floor(i / (7 - length)), i % (7 - length)]
  return down ? { row: along, col: across, down } : { row: across, col: along, down }
})))
for (const point of points) {
  // fleets whose squares do the same things are worth the same: solve one of each kind
  const kinds = spots.map((list, s) => list.map((p) => {
    const sq = shipSquares(p, SHIPS[s]!.length)
    return { p, bits: sq.reduce((b, q) => b + 2 ** q, 0), lo: sq.reduce((b, q) => q < 18 ? b | 1 << q : b, 0), hi: sq.reduce((b, q) => q >= 18 ? b | 1 << (q - 18) : b, 0), kind: sq.map(q => `${swing(q, false)}${swing(q, true)}${total(q) === point ? 'p' : ''}`).sort().join() }
  }))
  const seen = new Map<string, { n: number, layout: Place[] }>()
  const [A, B, C, D] = kinds as [typeof kinds[0], typeof kinds[0], typeof kinds[0], typeof kinds[0]]
  for (const a of A) for (let i = 0; i < B.length; i++) {
    const b = B[i]!
    if (a.lo & b.lo || a.hi & b.hi) continue
    for (let j = i + 1; j < C.length; j++) {
      const c = C[j]!
      if ((a.lo | b.lo) & c.lo || (a.hi | b.hi) & c.hi) continue
      for (const d of D) {
        if ((a.lo | b.lo | c.lo) & d.lo || (a.hi | b.hi | c.hi) & d.hi) continue
        const id = [a.kind, ...[b.kind, c.kind].sort(), d.kind].join('|')
        const k = seen.get(id)
        if (k === undefined) seen.set(id, { n: 1, layout: [a.p, b.p, c.p, d.p] })
        else k.n++
      }
    }
  }
  const all = [...seen.values()].map(k => ({ ...k, v: solve(k.layout, point).at[HOUSE_ROLLS]! })).sort((x, y) => x.v - y.v)
  const n = all.reduce((s, k) => s + k.n, 0)
  const best = all.at(-1)!
  console.log(JSON.stringify({ point, fleets: n, kinds: all.length, worst: +all[0]!.v.toFixed(4), average: +(all.reduce((s, k) => s + k.v * k.n, 0) / n).toFixed(4), best: +best.v.toFixed(4), layout: best.layout }))
}

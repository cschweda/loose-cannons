// House Rules: the same sea, ships and dice, but some rolls do more, as they do in craps.
// The letter counts as a number too (A is 1, F is 6), so every square has a total.
//
//   The point    rolled before you place your ships: 4, 5, 6, 8, 9 or 10. The first time a
//                roll of that total hits a ship, it pays more than half your bet back.
//   Doubles      an extra roll, hit or miss. Double six gives two.
//   Seven        costs an extra roll if it misses.
//
// So here, unlike the real machine, it matters where the ships are, and the best spot moves
// with the point. This is our own game. No casino runs it.
//
// It is still small enough to work out exactly: 12 ship squares, each hit or not, and up to
// six rolls in hand.
import type { Layout } from './battle'
import { shipSquares } from './battle'
import type { Hits, ShipType } from './fleet'
import { MISSILE_CUT, SHIPS, SIZE, SQUARES } from './fleet'
import type { Rng } from './rng'

export const HOUSE_ROLLS = 3
/** Rolls you can hold at once. */
export const MAX_ROLLS = 6
export const HOUSE_SHIPS: readonly ShipType[] = [
  { length: 4, pays: [0, 0, 2, 4, 30] },
  { length: 3, pays: [0, 0, 2, 8] },
  { length: 3, pays: [0, 0, 2, 8] },
  { length: 2, pays: [0, 0, 3] }
]
export const HOUSE_BONUS: readonly number[] = [0, 0, 25, 100, 500]

export const POINTS = [4, 5, 6, 8, 9, 10] as const
export type Point = typeof POINTS[number]
/** For the first hit on the point, in bets. The harder it is to roll, the more it pays. */
export const POINT_PAYS: Readonly<Record<Point, number>> = { 4: 0.85, 5: 0.65, 6: 0.55, 8: 0.55, 9: 0.65, 10: 0.85 }

export const total = (sq: number): number => Math.floor(sq / SIZE) + sq % SIZE + 2
export const isDouble = (sq: number): boolean => Math.floor(sq / SIZE) === sq % SIZE
/** Rolls a square gives or takes on its own, whatever the shot itself does. */
export function swing(sq: number, hit: boolean): number {
  if (sq === SQUARES - 1) return 2
  if (isDouble(sq)) return 1
  return total(sq) === 7 && !hit ? -1 : 0
}
export const rollsAfter = (rolls: number, sq: number, hit: boolean): number =>
  Math.min(MAX_ROLLS, Math.max(0, rolls - (hit ? 0 : 1) + swing(sq, hit)))

/** Two dice, rolled again on a 2, 3, 7, 11 or 12. */
export function drawPoint(rng: Rng): Point {
  for (;;) {
    const n = total(Math.floor(rng() * SQUARES))
    if ((POINTS as readonly number[]).includes(n)) return n as Point
  }
}

export const madePoint = (sea: readonly number[], shots: readonly number[], point: Point): boolean => shots.some(sq => sea[sq]! >= 0 && total(sq) === point)
export function housePrize(hits: Hits, made: boolean, point: Point): number {
  const down = hits.filter((h, i) => h === HOUSE_SHIPS[i]!.length).length
  return hits.reduce((sum, h, i) => sum + HOUSE_SHIPS[i]!.pays[h]!, 0) + HOUSE_BONUS[down]! + (made ? POINT_PAYS[point] : 0)
}

// ── The exact answer for one fleet and one point ────────────────────────────
const CELLS = SHIPS.reduce((sum, s) => sum + s.length, 0)
const FULL = (1 << CELLS) - 1
const WIDTH = MAX_ROLLS + 1
/** What a battle is worth, in bets, for any set of squares hit and any number of rolls in hand. */
export interface Worth { squares: readonly number[], at: Float64Array }

export function solve(layout: Layout, point: Point): Worth {
  const squares = layout.flatMap((p, i) => shipSquares(p, SHIPS[i]!.length))
  const ship = SHIPS.flatMap((s, i) => Array.from({ length: s.length }, () => i))
  const at = new Float64Array((FULL + 1) * WIDTH)
  // how many squares would miss, by what they do to the rolls in hand: −2, −1, 0 or +1
  const empty = [0, 0, 0, 0]
  const kind = (sq: number): number => swing(sq, false) + 1
  for (let sq = 0; sq < SQUARES; sq++) if (!squares.includes(sq)) empty[kind(sq)]!++
  const gain = squares.map(sq => swing(sq, true))
  const onPoint = squares.reduce((bits, sq, i) => total(sq) === point ? bits | 1 << i : bits, 0)
  const found = new Float64Array(WIDTH)

  for (let mask = FULL; mask >= 0; mask--) {
    const hits = [0, 0, 0, 0]
    const miss = [...empty]
    for (let i = 0; i < CELLS; i++) {
      if ((mask >> i & 1) === 0) continue
      hits[ship[i]!]!++
      miss[kind(squares[i]!)]!++
    }
    const now = housePrize(hits as unknown as Hits, (mask & onPoint) !== 0, point)
    const row = mask * WIDTH
    at[row] = now
    if (mask === FULL) {
      at.fill(now, row, row + WIDTH)
      continue
    }
    for (let m = 1; m <= MAX_ROLLS; m++) {
      let sum = 0
      for (let i = 0; i < CELLS; i++) if ((mask >> i & 1) === 0) sum += at[(mask | 1 << i) * WIDTH + Math.min(MAX_ROLLS, m + gain[i]!)]!
      found[m] = sum
    }
    // a double six can add a roll, so these depend on one another: a few passes settle them
    for (let pass = 0; pass < 14; pass++) {
      for (let m = 1; m <= MAX_ROLLS; m++) {
        const top = m === MAX_ROLLS
        const stay = miss[2]! + (top ? miss[3]! : 0)
        at[row + m] = (found[m]! + miss[0]! * at[row + Math.max(0, m - 2)]! + miss[1]! * at[row + m - 1]! + (top ? 0 : miss[3]! * at[row + m + 1]!)) / (SQUARES - stay)
      }
    }
  }
  return { squares, at }
}

const solved = new Map<string, Worth>()
/** The same, remembered for the last few fleets. */
export function worthOf(layout: Layout, point: Point): Worth {
  const id = `${point}/${layout.map(p => `${p.row}${p.col}${p.down ? 'd' : 'a'}`).join()}`
  let w = solved.get(id)
  if (w === undefined) {
    w = solve(layout, point)
    if (solved.size >= 24) solved.delete(solved.keys().next().value!)
    solved.set(id, w)
  }
  return w
}
/** What comes back from each dollar bet on this fleet, buying nothing. */
export const payback = (layout: Layout, point: Point): number => worthOf(layout, point).at[HOUSE_ROLLS]!
/** What one more roll adds, counting any it may win. */
export function rollWorth(layout: Layout, point: Point, shots: readonly number[]): number {
  const { squares, at } = worthOf(layout, point)
  const row = squares.reduce((bits, sq, i) => shots.includes(sq) ? bits | 1 << i : bits, 0) * WIDTH
  return at[row + 1]! - at[row]!
}
/** What it costs, in cents. The house keeps the same share as in the classic game. */
export const rollPrice = (worth: number, betCents: number): number => Math.max(1, Math.ceil(worth * betCents / (1 - MISSILE_CUT) - 1e-9))

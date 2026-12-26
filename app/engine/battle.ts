// The sea itself: where the ships are, where the dice point, and what a missile does.
import type { Hits } from './fleet'
import { SHIPS, SIZE, SQUARES } from './fleet'
import type { Rng } from './rng'

/** Its first square, and whether it lies down the board instead of across. */
export interface Place { row: number, col: number, down: boolean }
export type Layout = readonly Place[]

export const squareAt = (row: number, col: number): number => row * SIZE + col
export const squareName = (sq: number): string => `${'ABCDEF'[Math.floor(sq / SIZE)]}${sq % SIZE + 1}`

export function shipSquares(p: Place, length: number): number[] {
  return Array.from({ length }, (_, i) => squareAt(p.row + (p.down ? i : 0), p.col + (p.down ? 0 : i)))
}
/** Slides a ship back onto the board if it hangs over the edge. */
export function onBoard(p: Place, length: number): Place {
  const top = (along: boolean): number => SIZE - (along ? length : 1)
  return { ...p, row: Math.min(top(p.down), Math.max(0, p.row)), col: Math.min(top(!p.down), Math.max(0, p.col)) }
}
/** Which ship is on each square, or -1. Null if two overlap or one hangs off the board. */
export function chart(layout: Layout): number[] | null {
  const sea = new Array<number>(SQUARES).fill(-1)
  if (layout.length !== SHIPS.length) return null
  for (const [i, p] of layout.entries()) {
    const { length } = SHIPS[i]!
    const kept = onBoard(p, length)
    if (kept.row !== p.row || kept.col !== p.col) return null
    for (const sq of shipSquares(p, length)) {
      if (sea[sq] !== -1) return null
      sea[sq] = i
    }
  }
  return sea
}
export function shuffleLayout(rng: Rng): Place[] {
  for (;;) {
    const layout = SHIPS.map(({ length }) => {
      const down = rng() < 0.5
      const [across, along] = [Math.floor(rng() * SIZE), Math.floor(rng() * (SIZE - length + 1))]
      return down ? { row: along, col: across, down } : { row: across, col: along, down }
    })
    if (chart(layout) !== null) return layout
  }
}

/** Two dice: a letter and a number. */
export const rollSquare = (rng: Rng): number => squareAt(Math.floor(rng() * SIZE), Math.floor(rng() * SIZE))

/** Hits on each ship from every shot so far. A second shot at a square adds nothing. */
export function hitsFrom(sea: readonly number[], shots: readonly number[]): Hits {
  const hits = SHIPS.map(() => 0)
  for (const sq of new Set(shots)) if (sea[sq]! >= 0) hits[sea[sq]!]!++
  return hits as unknown as Hits
}
export type Landing = 'hit' | 'water' | 'again'
export const landing = (sea: readonly number[], before: readonly number[], sq: number): Landing =>
  before.includes(sq) ? 'again' : sea[sq]! >= 0 ? 'hit' : 'water'

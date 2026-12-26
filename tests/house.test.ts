import { describe, expect, it } from 'vitest'
import { chart, hitsFrom, rollSquare, shuffleLayout, squareAt } from '../app/engine/battle'
import { allSunk, MISSILE_CUT, SQUARES } from '../app/engine/fleet'
import { FLEETS } from '../app/engine/fleets'
import type { Point } from '../app/engine/house'
import { drawPoint, HOUSE_ROLLS, housePrize, isDouble, madePoint, payback, POINT_PAYS, POINTS, rollPrice, rollsAfter, rollWorth, total } from '../app/engine/house'
import { seededRng } from '../app/engine/rng'
import { houseFight, labRun } from '../app/engine/simulate'

const [A1, A2, A6, B4, F6] = [squareAt(0, 0), squareAt(0, 1), squareAt(0, 5), squareAt(1, 3), squareAt(5, 5)] as const
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0)

describe('what the dice do', () => {
  it('adds the letter and the number', () => {
    expect([A1, A2, A6, B4, F6].map(total)).toEqual([2, 3, 7, 6, 12])
    const all = Array.from({ length: SQUARES }, (_, sq) => sq)
    expect([all.filter(isDouble).length, all.filter(sq => total(sq) === 7).length]).toEqual([6, 6])
  })
  it('gives a roll for doubles, two for double six, and takes one for a seven that misses', () => {
    const after = (sq: number) => [rollsAfter(3, sq, false), rollsAfter(3, sq, true)]
    expect([A2, A1, A6, F6].map(after)).toEqual([[2, 3], [3, 4], [1, 3], [4, 5]])
    expect([rollsAfter(1, A6, false), rollsAfter(6, F6, true)]).toEqual([0, 6]) // never under none, never over six
  })
  it('draws each point as often as two dice do', () => {
    const rng = seededRng(3)
    const N = 120_000
    const seen = new Map<number, number>()
    for (let i = 0; i < N; i++) {
      const p = drawPoint(rng)
      seen.set(p, (seen.get(p) ?? 0) + 1)
    }
    POINTS.forEach((p, i) => expect(Math.abs(seen.get(p)! / N - [3, 4, 5, 5, 4, 3][i]! / 24)).toBeLessThan(0.006))
    expect(sum([...seen.values()])).toBe(N)
  })
  it('pays the point once, however often it is hit', () => {
    const sea = chart(FLEETS[6].layout)!
    const gold = sea.flatMap((s, sq) => s >= 0 && total(sq) === 6 ? [sq] : [])
    expect(gold.length).toBeGreaterThan(1)
    expect([madePoint(sea, [], 6), madePoint(sea, gold.slice(0, 1), 6)]).toEqual([false, true])
    expect(housePrize([1, 1, 0, 0], madePoint(sea, gold, 6), 6)).toBe(POINT_PAYS[6])
    expect(housePrize([4, 3, 0, 0], false, 4)).toBe(30 + 8 + 25)
  })
})

describe('the exact worth of a fleet', () => {
  it('agrees with battles played out', () => {
    for (const point of [4, 6, 9] as const) {
      const rng = seededRng(point)
      const layout = shuffleLayout(rng)
      const sea = chart(layout)!
      const N = 250_000
      let [paid, squared] = [0, 0]
      for (let i = 0; i < N; i++) {
        const shots: number[] = []
        for (let m = HOUSE_ROLLS; m > 0 && !allSunk(hitsFrom(sea, shots));) {
          const sq = rollSquare(rng)
          const hit = sea[sq]! >= 0 && !shots.includes(sq)
          m = rollsAfter(m, sq, hit)
          if (hit) shots.push(sq)
        }
        const p = housePrize(hitsFrom(sea, shots), madePoint(sea, shots, point), point)
        paid += p
        squared += p * p
      }
      const mean = paid / N
      expect(Math.abs(mean - payback(layout, point))).toBeLessThan(4 * Math.sqrt((squared / N - mean * mean) / N))
    }
  })
  it('is right about the best spots, and none of them beats the house', () => {
    const rng = seededRng(8)
    for (const p of POINTS) {
      const { best, average, worst, layout } = FLEETS[p]
      expect(payback(layout, p)).toBeCloseTo(best, 4)
      expect(best).toBeLessThan(1)
      const some = Array.from({ length: 150 }, () => payback(shuffleLayout(rng), p))
      expect(Math.max(...some)).toBeLessThanOrEqual(best + 1e-4)
      expect(Math.min(...some)).toBeGreaterThanOrEqual(worst - 1e-4)
      expect(Math.abs(sum(some) / some.length - average)).toBeLessThan(0.03)
    }
  })
  it('sells rolls at the same bad price', () => {
    const { layout } = FLEETS[8]
    const sea = chart(layout)!
    const ships = sea.flatMap((s, sq) => s >= 0 ? [sq] : [])
    for (const shots of [[], ships.slice(0, 3), ships.slice(0, 11)]) {
      const worth = rollWorth(layout, 8, shots)
      expect(worth).toBeGreaterThan(0)
      expect(worth / (rollPrice(worth, 100_000) / 100_000)).toBeCloseTo(1 - MISSILE_CUT, 2)
    }
    expect(rollWorth(layout, 8, [...ships, A6])).toBe(0)
  })
})

describe('House Rules by the thousand', () => {
  const cost = (fleet: 'anywhere' | 'best') => {
    const run = labRun({ plan: 'never', fleet, battles: 200, people: 1500, bet: 500 }, 21)
    while (!run.done()) run.playOne()
    const r = run.result()
    return r.paid / r.spent
  }
  it('rewards a good spot', () => {
    const ways: Record<Point, number> = { 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3 }
    const mean = (k: 'best' | 'average') => sum(POINTS.map(p => FLEETS[p][k] * ways[p])) / 24
    expect(Math.abs(cost('best') - mean('best'))).toBeLessThan(0.04)
    expect(Math.abs(cost('anywhere') - mean('average'))).toBeLessThan(0.04)
  })
  it('never spends more than you have', () => {
    const rng = seededRng(4)
    for (let i = 0; i < 150; i++) expect(houseFight('best', 'all', 500, 700, rng).spent).toBeLessThanOrEqual(700)
  })
})

import { describe, expect, it } from 'vitest'
import { chart, hitsFrom, landing, onBoard, rollSquare, shipSquares, shuffleLayout, squareName } from '../app/engine/battle'
import type { Hits } from '../app/engine/fleet'
import { allSunk, endings, MISSILE_CUT, MISSILES, missilePrice, missileWorth, NO_HITS, prize, RETURN, SHIPS, SQUARES, sunk, value } from '../app/engine/fleet'
import { buys, PLANS } from '../app/engine/plans'
import { liveRng, seededRng } from '../app/engine/rng'
import { fight, goalRun, labRun } from '../app/engine/simulate'

const chance = (test: (h: Hits) => boolean): number => endings().filter(e => test(e.hits)).reduce((s, e) => s + e.p, 0)

describe('the exact math', () => {
  it('agrees with the figures published for the real game', () => {
    // minivelvetgames.com/fleet-strike/destroyer-naval-strike, read 2026-12-26
    expect(RETURN).toBeCloseTo(0.9440, 4)
    expect(chance(h => prize(h) === 0)).toBeCloseTo(0.768, 3)
    expect(1 / chance(h => sunk(h) >= 1)).toBeCloseTo(29, 0)
    expect(Math.round(1 / chance(h => sunk(h) >= 2))).toBe(1807)
    expect(1 / chance(h => sunk(h) >= 3) / 175_000).toBeCloseTo(1, 2)
    expect(1 / chance(allSunk) / 37.4e6).toBeCloseTo(1, 2)
    expect(prize([4, 3, 3, 2])).toBe(564)
  })
  it('adds up two ways', () => {
    expect(endings().reduce((s, e) => s + e.p, 0)).toBeCloseTo(1, 12)
    expect(endings().reduce((s, e) => s + e.p * prize(e.hits), 0)).toBeCloseTo(RETURN, 12)
  })
  it('pays the better prize of a ship, not both, and the fleet bonus on top', () => {
    expect([prize(NO_HITS), prize([1, 1, 1, 1]), prize([3, 0, 0, 0]), prize([4, 0, 0, 0]), prize([0, 3, 0, 2]), prize([2, 2, 2, 0])]).toEqual([0, 0, 4, 40, 64, 9])
  })
  it('sells every missile at the same bad price', () => {
    for (const { hits } of endings()) {
      if (allSunk(hits)) continue
      const price = missilePrice(hits, 100_000) / 100_000
      expect(missileWorth(hits) / price).toBeCloseTo(1 - MISSILE_CUT, 2)
      expect(price).toBeGreaterThan(missileWorth(hits))
    }
    expect(missilePrice(NO_HITS, 10_000)).toBe(1228)
    expect(missilePrice([3, 0, 0, 0], 10_000) / 10_000).toBeGreaterThan(1.5) // "over a bet and a half"
    expect(missilePrice([3, 3, 3, 2], 10_000) / 10_000).toBeCloseTo(9, 0) // "around nine bets"
    expect(value([4, 3, 3, 2], 3)).toBe(564)
  })
})

describe('the board', () => {
  it('shuffles legal fleets and refuses the others', () => {
    const rng = seededRng(2)
    for (let i = 0; i < 2000; i++) expect(chart(shuffleLayout(rng))!.filter(s => s >= 0)).toHaveLength(12)
    const at = (row: number, col: number, down = false) => ({ row, col, down })
    expect(chart([at(0, 0), at(0, 3), at(2, 0), at(3, 0)])).toBeNull()
    expect(chart([at(0, 3), at(1, 0), at(2, 0), at(3, 0)])).toBeNull()
    expect(chart([at(0, 0)])).toBeNull()
    expect(onBoard(at(5, 5, true), 4)).toEqual(at(2, 5, true))
    expect(shipSquares(at(1, 1, true), 3).map(squareName)).toEqual(['B2', 'C2', 'D2'])
  })
  it('rolls every square equally', () => {
    const n = new Array<number>(SQUARES).fill(0)
    const rng = seededRng(9)
    for (let i = 0; i < 360_000; i++) n[rollSquare(rng)]!++
    for (const x of n) expect(Math.abs(x - 10_000)).toBeLessThan(450)
    for (let i = 0; i < 500; i++) expect(rollSquare(liveRng)).toBeLessThan(SQUARES)
  })
  it('counts a square once', () => {
    const sea = chart([{ row: 0, col: 0, down: false }, { row: 1, col: 0, down: false }, { row: 2, col: 0, down: false }, { row: 3, col: 0, down: false }])!
    expect(hitsFrom(sea, [0, 0, 1, 35, 6])).toEqual([2, 1, 0, 0])
    expect([landing(sea, [0], 0), landing(sea, [0], 1), landing(sea, [0], 35)]).toEqual(['again', 'hit', 'water'])
  })
  it('plays the same however the ships are placed', () => {
    const block = chart([{ row: 0, col: 0, down: false }, { row: 1, col: 0, down: false }, { row: 2, col: 0, down: false }, { row: 3, col: 0, down: false }])!
    const spread = chart([{ row: 2, col: 5, down: true }, { row: 0, col: 0, down: true }, { row: 5, col: 0, down: false }, { row: 0, col: 3, down: false }])!
    for (const [sea, seed] of [[block, 1], [spread, 2]] as const) {
      const rng = seededRng(seed)
      let paid = 0
      const N = 200_000
      for (let i = 0; i < N; i++) {
        const shots: number[] = []
        for (let m = MISSILES; m > 0;) {
          const sq = rollSquare(rng)
          if (landing(sea, shots, sq) !== 'hit') m--
          shots.push(sq)
          if (allSunk(hitsFrom(sea, shots))) break
        }
        paid += Math.min(prize(hitsFrom(sea, shots)), 100) // rare giants would drown the comparison
      }
      const exact = endings().reduce((s, e) => s + e.p * Math.min(prize(e.hits), 100), 0)
      expect(Math.abs(paid / N - exact)).toBeLessThan(0.03)
    }
  })
})

describe('the simulation', () => {
  it('ends battles as often as the exact math says', () => {
    const rng = seededRng(4)
    const N = 400_000
    const seen = new Map<string, number>()
    for (let i = 0; i < N; i++) {
      const id = fight('never', 100, Infinity, rng).hits.join()
      seen.set(id, (seen.get(id) ?? 0) + 1)
    }
    for (const { hits, p } of endings()) if (p > 0.001) expect(Math.abs((seen.get(hits.join()) ?? 0) / N - p)).toBeLessThan(5 * Math.sqrt(p / N))
  })
  it('makes every plan that buys missiles worse than not buying', () => {
    const cost = PLANS.map(({ id }) => {
      const run = labRun({ plan: id, battles: 100, people: 3000, bet: 500 }, 6)
      while (!run.done()) run.playOne()
      const r = run.result()
      expect(r.ends).toHaveLength(3000)
      expect(Math.abs((r.spent - r.extra) / (300_000 * 500) - 1)).toBeLessThan(1e-9)
      return { id, extra: r.extra }
    })
    expect(cost.map(c => c.extra > 0)).toEqual([false, true, true, true])
    expect(cost[3]!.extra).toBeGreaterThan(cost[2]!.extra)
    expect(buys('one', NO_HITS, 1)).toBe(false)
    expect([buys('close', [3, 0, 0, 0], 2), buys('close', [2, 1, 0, 0], 0)]).toEqual([true, false])
  })
  it('never spends more than you have', () => {
    const rng = seededRng(12)
    for (let i = 0; i < 20_000; i++) expect(fight('all', 500, 700, rng).spent).toBeLessThanOrEqual(700)
  })
  it('makes a smaller goal likelier, and never beats a fair game', () => {
    for (const plan of ['never', 'all'] as const) {
      const run = goalRun(plan, 10_000, 500, [12_500, 15_000, 20_000])
      for (let i = 0; i < 3000; i++) run.playOne()
      const made = run.results().map(r => r.made)
      ;[80, 66.7, 50].forEach((fair, i) => expect(made[i]!).toBeLessThan(fair + 1))
      expect(made[0]!).toBeGreaterThanOrEqual(made[2]!)
    }
  })
  it('knows the ships', () => expect(SHIPS.map(s => s.length)).toEqual([4, 3, 3, 2]))
})

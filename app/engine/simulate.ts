// Battles by the thousand, by the same rules, prizes and prices as the table.
import type { Hits } from './fleet'
import { allSunk, hit, MAX_BOUGHT, MISSILES, missilePrice, NO_HITS, prize, SHIPS, SQUARES } from './fleet'
import type { PlanId } from './plans'
import { buys } from './plans'
import type { Rng } from './rng'
import { seededRng } from './rng'

/** One missile. Where the ships are doesn't matter, so only the squares left on each count. */
function fire(hits: Hits, rng: Rng): Hits | null {
  let at = Math.floor(rng() * SQUARES)
  for (let i = 0; i < SHIPS.length; i++) {
    at -= SHIPS[i]!.length - hits[i]!
    if (at < 0) return hit(hits, i)
  }
  return null
}

export interface Fought { /** cents */ spent: number, extra: number, paid: number, hits: Hits, bought: number }
/** One battle, with at most `purse` cents to spend, the bet included. */
export function fight(plan: PlanId, bet: number, purse: number, rng: Rng): Fought {
  let [hits, missiles, bought, extra] = [NO_HITS, MISSILES, 0, 0]
  for (;;) {
    while (missiles > 0 && !allSunk(hits)) {
      const next = fire(hits, rng)
      if (next === null) missiles--
      else hits = next
    }
    if (allSunk(hits) || bought === MAX_BOUGHT || !buys(plan, hits, bought)) break
    const price = missilePrice(hits, bet)
    if (bet + extra + price > purse) break
    extra += price
    bought++
    missiles = 1
  }
  return { spent: bet + extra, extra, paid: prize(hits) * bet, hits, bought }
}

// ── The lab: many people, each fighting the same number of battles ──────────
export interface LabSetup { plan: PlanId, battles: number, people: number, bet: number }
export interface LabResult extends LabSetup {
  /** cents over everyone */
  spent: number
  extra: number
  paid: number
  /** share of battles that paid anything */
  wins: number
  /** ships sunk per 100 battles */
  sunk: number
  /** cents won or lost by each person, lowest first */
  ends: number[]
  ahead: number
}
export function labRun(setup: LabSetup, seed: number) {
  const rng = seededRng(seed)
  const ends: number[] = []
  let [spent, extra, paid, wins, down] = [0, 0, 0, 0, 0]
  return {
    people: () => ends.length,
    done: () => ends.length >= setup.people,
    playOne() {
      let mine = 0
      for (let i = 0; i < setup.battles; i++) {
        const f = fight(setup.plan, setup.bet, Infinity, rng)
        spent += f.spent
        extra += f.extra
        paid += f.paid
        mine += f.paid - f.spent
        if (f.paid > 0) wins++
        for (let s = 0; s < SHIPS.length; s++) if (f.hits[s] === SHIPS[s]!.length) down++
      }
      ends.push(mine)
    },
    result(): LabResult {
      const n = ends.length * setup.battles
      const sorted = ends.toSorted((a, b) => a - b)
      return { ...setup, people: ends.length, spent, extra, paid, wins: wins / n, sunk: down / n * 100, ends: sorted, ahead: sorted.filter(e => e > 0).length / ends.length }
    }
  }
}

// ── The goal: play until you have it or can't make another bet ──────────────
export interface GoalOdds { /** in 100 */ made: number, /** the middle person's session */ battles: number }
export function goalRun(plan: PlanId, bring: number, bet: number, goals: readonly number[], seed = 1967) {
  const rng = seededRng(seed)
  const made = goals.map(() => 0)
  const lasted = goals.map(() => [] as number[])
  let people = 0
  return {
    people: () => people,
    playOne() {
      let [money, n, next] = [bring, 0, 0]
      while (next < goals.length && money >= bet) {
        const f = fight(plan, bet, money, rng)
        money += f.paid - f.spent
        n++
        while (next < goals.length && money >= goals[next]!) {
          made[next]!++
          lasted[next++]!.push(n)
        }
      }
      for (; next < goals.length; next++) lasted[next]!.push(n)
      people++
    },
    results: (): GoalOdds[] => goals.map((_, i) => ({ made: Math.round(made[i]! / people * 100), battles: lasted[i]!.toSorted((a, b) => a - b)[people >> 1] ?? 0 }))
  }
}

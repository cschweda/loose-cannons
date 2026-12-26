// The rules, and their exact math.
//
// Four ships sit on a 6 × 6 sea. Two dice pick the square: a letter and a number, so all
// 36 are equally likely. You start with four missiles. Hitting a ship where it hasn't been
// hit before gives you another; open water, or a square already hit, uses the missile up.
//
// Where the ships are makes no difference, only how many squares are left on each. That
// keeps the whole game small enough to work out exactly, with nothing simulated.
//
// The prizes are the ones players and the Wizard of Odds are reported to have read off
// Interblock's Destroyer: Naval Strike. The maker hasn't published them.

export const SIZE = 6
export const SQUARES = SIZE * SIZE
export const MISSILES = 4
/** How many more you may buy in one battle: what a reviewer saw at Circa, Las Vegas. */
export const MAX_BOUGHT = 5
/** The house keeps this much of the price of a bought missile. */
export const MISSILE_CUT = 0.12

export interface ShipType { length: number, /** for 0, 1, 2 … hits, in bets; the last is a sinking */ pays: readonly number[] }
export const SHIPS: readonly ShipType[] = [
  { length: 4, pays: [0, 0, 3, 4, 40] },
  { length: 3, pays: [0, 0, 3, 10] },
  { length: 3, pays: [0, 0, 3, 10] },
  { length: 2, pays: [0, 0, 3] }
]
/** On top, for this many ships sunk. */
export const FLEET_BONUS: readonly number[] = [0, 0, 51, 251, 501]

/** Hits on each ship, in the order of SHIPS. */
export type Hits = readonly [number, number, number, number]
export const NO_HITS: Hits = [0, 0, 0, 0]
export const sunk = (hits: Hits): number => hits.filter((h, i) => h === SHIPS[i]!.length).length
export const allSunk = (hits: Hits): boolean => sunk(hits) === SHIPS.length
export const prize = (hits: Hits): number => hits.reduce((sum, h, i) => sum + SHIPS[i]!.pays[h]!, 0) + FLEET_BONUS[sunk(hits)]!
export const hit = (hits: Hits, ship: number): Hits => hits.map((h, i) => i === ship ? h + 1 : h) as unknown as Hits

/** What can come of one missile: each ship with squares left, and its chance. The rest is a miss. */
function chances(hits: Hits): { ship: number, p: number }[] {
  return hits.flatMap((h, ship) => h < SHIPS[ship]!.length ? [{ ship, p: (SHIPS[ship]!.length - h) / SQUARES }] : [])
}
export const hitChance = (hits: Hits): number => chances(hits).reduce((sum, c) => sum + c.p, 0)

const key = (hits: Hits, missiles: number): number => hits.reduce((k, h) => k * 5 + h, missiles)
const values = new Map<number, number>()
/** What the final prize is worth on average, in bets, with this many missiles still to fire. */
export function value(hits: Hits, missiles: number): number {
  if (missiles === 0 || allSunk(hits)) return prize(hits)
  const k = key(hits, missiles)
  let v = values.get(k)
  if (v === undefined) {
    v = (1 - hitChance(hits)) * value(hits, missiles - 1)
    for (const c of chances(hits)) v += c.p * value(hit(hits, c.ship), missiles)
    values.set(k, v)
  }
  return v
}

/** What one more missile adds, counting the free ones it may win. */
export const missileWorth = (hits: Hits): number => value(hits, 1) - prize(hits)
/** What it costs, in cents, for a bet in cents. Always rounded up. */
export const missilePrice = (hits: Hits, betCents: number): number => Math.ceil(missileWorth(hits) * betCents / (1 - MISSILE_CUT) - 1e-9)

/** Every way a battle can end without buying, and how likely each is. */
export function endings(missiles = MISSILES): { hits: Hits, p: number }[] {
  let now = new Map<string, { hits: Hits, m: number, p: number }>([['', { hits: NO_HITS, m: missiles, p: 1 }]])
  const done = new Map<string, { hits: Hits, p: number }>()
  while (now.size > 0) {
    const next = new Map<string, { hits: Hits, m: number, p: number }>()
    for (const { hits, m, p } of now.values()) {
      if (m === 0 || allSunk(hits)) {
        const e = done.get(hits.join()) ?? { hits, p: 0 }
        e.p += p
        done.set(hits.join(), e)
        continue
      }
      const add = (h: Hits, left: number, q: number): void => {
        const id = `${h.join()}/${left}`
        const s = next.get(id) ?? { hits: h, m: left, p: 0 }
        s.p += q
        next.set(id, s)
      }
      add(hits, m - 1, p * (1 - hitChance(hits)))
      for (const c of chances(hits)) add(hit(hits, c.ship), m, p * c.p)
    }
    now = next
  }
  return [...done.values()]
}
export const RETURN = value(NO_HITS, MISSILES)

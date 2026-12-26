// One session: the money, the fleet, the battle and what came of it. All money is in cents.
import { defineStore } from 'pinia'
import type { Landing, Place } from '~/engine/battle'
import { chart, hitsFrom, landing, onBoard, rollSquare, shipSquares, shuffleLayout } from '~/engine/battle'
import type { Hits } from '~/engine/fleet'
import { allSunk, MAX_BOUGHT, MISSILES, missilePrice, missileWorth, NO_HITS, prize, RETURN, SHIPS, SQUARES, sunk } from '~/engine/fleet'
import type { Point } from '~/engine/house'
import { drawPoint, HOUSE_ROLLS, housePrize, madePoint, payback, POINTS, rollPrice, rollsAfter, rollWorth } from '~/engine/house'
import { ADMIRALS } from '~/engine/plans'
import { liveRng } from '~/engine/rng'
import { fight, houseFight } from '~/engine/simulate'
import { BETS, BRING, DEFAULT_BET, DEFAULT_GOAL, GOALS } from '~/utils/money'
import { roomById, ROOMS } from '~/utils/rooms'

export const SAVE_KEY = 'loose-cannons'
/** Battles listed on the History page. The totals cover all of them. */
export const RECORDS_KEPT = 500

export const firstRolls = (rules: 'classic' | 'house'): number => rules === 'house' ? HOUSE_ROLLS : MISSILES
/** placing the fleet, missiles in the rack, an extra one on offer, all over */
export type Phase = 'placing' | 'firing' | 'offer' | 'result'
/** the casino's game, or ours */
export type Rules = 'classic' | 'house'
export interface BattleRecord {
  id: number
  at: number
  room: string
  bet: number
  /** spent on extra missiles, and how many */
  extra: number
  bought: number
  shots: number
  hits: Hits
  paid: number
  after: number
  /** House Rules only: the point, and what came back from each dollar on that fleet */
  point: Point | null
  worth: number | null
}
export interface Totals { battles: number, bet: number, extra: number, bought: number, paid: number, /** what the house could expect to keep */ cost: number, extraCost: number, wins: number, sunk: number, best: number }
const noTotals = (): Totals => ({ battles: 0, bet: 0, extra: 0, bought: 0, paid: 0, cost: 0, extraCost: 0, wins: 0, sunk: 0, best: 0 })

interface Saved {
  room: string
  rules: Rules
  /** House Rules: rolled before the ships are placed */
  point: Point
  goal: number | null
  money: number
  brought: number
  over: boolean
  phase: Phase
  bet: number
  layout: Place[]
  missiles: number
  shots: number[]
  /** a missile in the air: drawn, not yet landed */
  inAir: number | null
  bought: number
  extra: number
  extraCost: number
  records: BattleRecord[]
  totals: Totals
  /** how often the dice have picked each square */
  rolls: number[]
  /** cents won or lost by the other admirals, who bet $5 a battle alongside you */
  admirals: number[]
}
function fresh(room: string, goal: number | null, bet = DEFAULT_BET, rules: Rules = 'classic'): Saved {
  return {
    room, rules, point: drawPoint(liveRng), goal, money: BRING, brought: BRING, over: false, phase: 'placing', bet, layout: shuffleLayout(liveRng),
    missiles: firstRolls(rules), shots: [], inAir: null, bought: 0, extra: 0, extraCost: 0, records: [], totals: noTotals(),
    rolls: new Array<number>(SQUARES).fill(0), admirals: ADMIRALS.map(() => 0)
  }
}

const isPoint = (v: unknown): v is Point => (POINTS as readonly unknown[]).includes(v)
const obj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)
const whole = (v: unknown, min = 0, max = 1e11): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const squares = (v: unknown): v is number[] => Array.isArray(v) && v.length < 1000 && v.every(x => whole(x, 0, SQUARES - 1))
const isHits = (v: unknown): v is Hits => Array.isArray(v) && v.length === SHIPS.length && v.every((h, i) => whole(h, 0, SHIPS[i]!.length))
const isPlace = (v: unknown): v is Place => obj(v) && whole(v.row, 0, 5) && whole(v.col, 0, 5) && typeof v.down === 'boolean'
function readRecord(v: unknown): BattleRecord | null {
  return obj(v) && whole(v.id, 1) && whole(v.at, 0, 1e14) && whole(v.bet, 1) && whole(v.extra) && whole(v.bought, 0, MAX_BOUGHT) && whole(v.shots, 0, 1000) && isHits(v.hits) && whole(v.paid) && whole(v.after)
    ? { id: v.id, at: v.at, room: roomById(String(v.room)).id, bet: v.bet, extra: v.extra, bought: v.bought, shots: v.shots, hits: v.hits, paid: v.paid, after: v.after, point: isPoint(v.point) ? v.point : null, worth: typeof v.worth === 'number' && v.worth > 0 && v.worth < 2 ? v.worth : null }
    : null
}
/** A save that doesn't add up is dropped, not repaired. */
export function readSave(text: string | null): Saved | null {
  let v: unknown
  try {
    v = JSON.parse(text ?? 'null')
  } catch {
    return null
  }
  if (!obj(v) || v.v !== 1 || !whole(v.money) || !whole(v.brought, 1) || !(['placing', 'firing', 'offer', 'result'] as unknown[]).includes(v.phase)) return null
  if (!BETS.some(b => b === v.bet) || !Array.isArray(v.layout) || !v.layout.every(isPlace) || chart(v.layout) === null) return null
  if (!whole(v.missiles, 0, 40) || !squares(v.shots) || !(v.inAir === null || whole(v.inAir, 0, SQUARES - 1)) || !whole(v.bought, 0, MAX_BOUGHT) || !whole(v.extra)) return null
  if (typeof v.extraCost !== 'number' || !Number.isFinite(v.extraCost)) return null
  // saved before there were House Rules
  const rules: Rules = v.rules === 'house' ? 'house' : 'classic'
  if (rules === 'house' && !isPoint(v.point)) return null
  const t = v.totals
  if (!obj(t) || !(['battles', 'bet', 'extra', 'bought', 'paid', 'wins', 'sunk', 'best'] as const).every(k => whole(t[k])) || !(['cost', 'extraCost'] as const).every(k => typeof t[k] === 'number' && Number.isFinite(t[k]))) return null
  const { rolls, admirals } = v
  if (!Array.isArray(rolls) || rolls.length !== SQUARES || !rolls.every(n => whole(n))) return null
  if (!Array.isArray(admirals) || admirals.length !== ADMIRALS.length || !admirals.every(n => whole(n, -1e11))) return null
  return {
    room: roomById(String(v.room)).id, rules, point: isPoint(v.point) ? v.point : 6, goal: GOALS.find(g => g === (v as Record<string, unknown>).goal) ?? null,
    money: v.money, brought: v.brought, over: v.over === true, phase: v.phase as Phase, bet: v.bet as number, layout: v.layout as Place[],
    missiles: v.missiles, shots: v.shots, inAir: v.inAir, bought: v.bought, extra: v.extra, extraCost: v.extraCost,
    records: Array.isArray(v.records) ? v.records.map(readRecord).filter(r => r !== null).slice(-RECORDS_KEPT) : [],
    totals: { ...noTotals(), ...t } as Totals, rolls: rolls as number[], admirals: admirals as number[]
  }
}

export const useBattleStore = defineStore('battle', {
  state: () => ({ ...fresh(ROOMS[0]!.id, DEFAULT_GOAL), xray: false, rapid: false, /** what the last missile did */ landed: null as null | { square: number, what: Landing, ship: number, sank: boolean, /** House Rules: the first hit on the point */ point?: boolean } }),
  getters: {
    sea: (s): number[] => chart(s.layout)!,
    hits(): Hits {
      return this.phase === 'placing' ? NO_HITS : hitsFrom(this.sea, this.shots)
    },
    house: (s): boolean => s.rules === 'house',
    /** the point has been hit in this battle */
    pointMade(): boolean {
      return this.house && this.phase !== 'placing' && madePoint(this.sea, this.shots, this.point)
    },
    /** What comes back from each dollar bet on this fleet, in the long run. */
    fleetWorth(): number {
      return this.house ? payback(this.layout, this.point) : RETURN
    },
    prize(): number {
      return this.house ? Math.round(housePrize(this.hits, this.pointMade, this.point) * this.bet) : prize(this.hits) * this.bet
    },
    price(): number {
      return this.house ? rollPrice(rollWorth(this.layout, this.point, this.shots), this.bet) : missilePrice(this.hits, this.bet)
    },
    worth(): number {
      return (this.house ? rollWorth(this.layout, this.point, this.shots) : missileWorth(this.hits)) * this.bet
    },
    active: (s): boolean => !s.over && (s.totals.battles > 0 || s.phase !== 'placing'),
    /** money on the table counts as yours only once it is paid */
    net: (s): number => s.money - s.brought,
    broke: (s): boolean => (s.phase === 'placing' || s.phase === 'result') && s.money < BETS[0],
    made: (s): boolean => s.goal !== null && (s.phase === 'placing' || s.phase === 'result') && s.money >= s.goal
  },
  actions: {
    open() {
      let saved: Saved | null = null
      try {
        saved = readSave(localStorage.getItem(SAVE_KEY))
      } catch { /* no storage */ }
      if (saved === null) return
      Object.assign(this, saved)
      // the page was closed with a missile in the air: the dice had already rolled
      if (this.inAir !== null) this.land()
    },
    newSession(room: string, goal: number | null, rules?: Rules) {
      Object.assign(this, fresh(roomById(room).id, goal, this.bet, rules ?? this.rules), { landed: null })
      this.save()
    },
    /** The same battle, somewhere else. */
    moveTo(room: string) {
      if (this.inAir !== null) return
      this.room = roomById(room).id
      this.save()
    },
    setBet(cents: number) {
      if (this.phase !== 'placing' || !BETS.some(b => b === cents)) return
      this.bet = cents
      this.save()
    },
    shuffle() {
      if (this.phase !== 'placing') return
      this.layout = shuffleLayout(liveRng)
      this.save()
    },
    /** Put a ship here, if there is room. */
    place(ship: number, to: Place): boolean {
      if (this.phase !== 'placing' || SHIPS[ship] === undefined) return false
      const layout = this.layout.map((p, i) => i === ship ? onBoard(to, SHIPS[i]!.length) : p)
      if (chart(layout) === null) return false
      this.layout = layout
      this.save()
      return true
    },
    start() {
      if (this.phase !== 'placing' || this.over || this.money < this.bet) return
      this.money -= this.bet
      Object.assign(this, { phase: 'firing', missiles: firstRolls(this.rules), shots: [], inAir: null, bought: 0, extra: 0, extraCost: 0, landed: null })
      this.save()
    },
    /** The dice are rolled now, and not before. */
    fire() {
      if (this.phase !== 'firing' || this.inAir !== null || this.missiles === 0) return
      this.inAir = rollSquare(liveRng)
      this.save()
    },
    land() {
      if (this.inAir === null) return
      const square = this.inAir
      const what = landing(this.sea, this.shots, square)
      const had = this.pointMade
      this.inAir = null
      this.shots.push(square)
      this.rolls[square]!++
      if (this.house) this.missiles = rollsAfter(this.missiles, square, what === 'hit')
      else if (what !== 'hit') this.missiles--
      const ship = this.sea[square]!
      this.landed = { square, what, ship, sank: what === 'hit' && this.hits[ship] === SHIPS[ship]!.length, ...(this.house ? { point: this.pointMade && !had } : {}) }
      if (allSunk(this.hits)) this.settle()
      else if (this.missiles === 0) {
        this.phase = 'offer'
        // nothing more for sale, or no money for it
        if (this.bought >= MAX_BOUGHT || this.price > this.money) this.settle()
      }
      this.save()
    },
    buy() {
      if (this.phase !== 'offer' || this.price > this.money) return
      const price = this.price
      this.extraCost += price - this.worth
      this.money -= price
      this.extra += price
      this.bought++
      this.missiles = 1
      this.phase = 'firing'
      this.save()
    },
    /** Take what the battle has won. */
    settle() {
      if (this.phase !== 'offer' && this.phase !== 'firing') return
      const paid = this.prize
      this.money += paid
      const t = this.totals
      const cost = this.bet * (1 - this.fleetWorth) + this.extraCost
      t.battles++
      t.bet += this.bet
      t.extra += this.extra
      t.bought += this.bought
      t.paid += paid
      t.cost += cost
      t.extraCost += this.extraCost
      if (paid > 0) t.wins++
      t.sunk += sunk(this.hits)
      t.best = Math.max(t.best, paid - this.bet - this.extra)
      this.records.push({ id: t.battles, at: Date.now(), room: this.room, bet: this.bet, extra: this.extra, bought: this.bought, shots: this.shots.length, hits: this.hits, paid, after: this.money, point: this.house ? this.point : null, worth: this.house ? this.fleetWorth : null })
      if (this.records.length > RECORDS_KEPT) this.records.splice(0, this.records.length - RECORDS_KEPT)
      ADMIRALS.forEach((a, i) => {
        const f = this.house ? houseFight('anywhere', a.plan, DEFAULT_BET, Infinity, liveRng) : fight(a.plan, DEFAULT_BET, Infinity, liveRng)
        this.admirals[i]! += f.paid - f.spent
      })
      this.phase = 'result'
      this.save()
    },
    next() {
      if (this.phase !== 'result' || this.over) return
      this.phase = 'placing'
      this.shots = []
      this.missiles = firstRolls(this.rules)
      this.point = drawPoint(liveRng)
      this.landed = null
      while (this.bet > this.money && this.bet > BETS[0]) this.bet = BETS[BETS.indexOf(this.bet as 100) - 1]!
      this.save()
    },
    /** Practice only: with a goal there is no cash machine. */
    addMoney() {
      if (this.goal !== null || this.over) return
      this.money += BRING
      this.brought += BRING
      this.save()
    },
    goHome() {
      if ((this.phase !== 'placing' && this.phase !== 'result') || this.over || this.totals.battles === 0) return
      this.over = true
      this.save()
    },
    save() {
      const { room, rules, point, goal, money, brought, over, phase, bet, layout, missiles, shots, inAir, bought, extra, extraCost, records, totals, rolls, admirals } = this
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, room, rules, point, goal, money, brought, over, phase, bet, layout, missiles, shots, inAir, bought, extra, extraCost, records, totals, rolls, admirals }))
      } catch { /* no storage, or it is full: play on without it */ }
    }
  }
})
/** Squares of one ship, for picking it up and lighting it. */
export const squaresOf = (layout: readonly Place[], ship: number): number[] => shipSquares(layout[ship]!, SHIPS[ship]!.length)

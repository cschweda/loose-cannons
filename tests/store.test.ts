// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { MISSILE_CUT } from '../app/engine/fleet'
import { readSave, SAVE_KEY, squaresOf, useBattleStore } from '../app/stores/battle'
import { useTrophyStore } from '../app/stores/trophies'
import { call, houseCall, pointCall } from '../app/utils/caller'
import { dollars, oneIn, short, signed } from '../app/utils/money'
import { ROOMS } from '../app/utils/rooms'
import { LESSONS, TROPHIES } from '../app/utils/trophies'

const LAID = [0, 1, 2, 3].map(row => ({ row, col: 0, down: false }))
const reopen = () => {
  setActivePinia(createPinia())
  const b = useBattleStore()
  b.open()
  return b
}
beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})
function battle(...squares: number[]) {
  const b = useBattleStore()
  b.layout = LAID.map(p => ({ ...p }))
  b.start()
  for (const sq of squares) shoot(sq)
  return b
}
function shoot(sq: number) {
  const b = useBattleStore()
  b.fire()
  b.inAir = sq
  b.land()
}

describe('a battle', () => {
  it('gives a missile for a hit and takes one for a miss or a repeat', () => {
    const b = battle(0, 1, 1, 35)
    expect([b.money, b.missiles, b.hits, b.phase]).toEqual([9500, 2, [2, 0, 0, 0], 'firing'])
    expect(b.landed).toEqual({ square: 35, what: 'water', ship: -1, sank: false })
    shoot(34)
    shoot(33)
    expect([b.phase, b.prize]).toEqual(['offer', 1500])
    b.settle()
    expect([b.phase, b.money, b.net]).toEqual(['result', 11000, 1000])
    expect(b.totals).toMatchObject({ battles: 1, bet: 500, paid: 1500, wins: 1, best: 1000 })
    expect(b.totals.cost).toBeCloseTo(500 * 0.056, 0)
    expect(b.records[0]).toMatchObject({ shots: 6, hits: [2, 0, 0, 0], after: 11000 })
  })
  it('sells missiles at the posted price, five at most', () => {
    const b = battle(35, 35, 35, 35)
    let money = b.money
    for (let i = 0; i < 5; i++) {
      expect(b.phase).toBe('offer')
      const price = b.price
      expect(b.worth / price).toBeGreaterThan(1 - MISSILE_CUT - 0.02)
      b.buy()
      expect(b.money).toBe(money - price)
      money = b.money
      shoot(35)
    }
    expect([b.phase, b.bought, b.records[0]!.bought]).toEqual(['result', 5, 5])
    expect(b.totals.extraCost).toBeGreaterThan(0)
  })
  it('ends by itself when the fleet is gone, and pays for all of it', () => {
    const b = battle(0, 1, 2, 3, 6, 7, 8, 12, 13, 14, 18, 19)
    expect([b.phase, b.records[0]!.paid]).toEqual(['result', 564 * 500])
  })
  it('makes no offer you can\'t pay', () => {
    const b = useBattleStore()
    b.money = 500
    battle(35, 34, 33, 32)
    expect([b.phase, b.money, b.broke]).toEqual(['result', 0, true])
  })
  it('settles a missile in the air when the page is reopened', () => {
    const b = battle(35)
    b.fire()
    const square = b.inAir
    const again = reopen()
    expect([again.inAir, again.shots]).toEqual([null, [35, square]])
  })
  it('can\'t be rearranged once it starts', () => {
    const b = battle()
    b.shuffle()
    b.setBet(100)
    expect(b.place(0, { row: 5, col: 0, down: false })).toBe(false)
    expect([b.layout, b.bet]).toEqual([LAID, 500])
  })
})

describe('House Rules', () => {
  // the ships fill the left of rows A to D, so A3 (a 4) is on a ship, and so is A1 (doubles)
  function house(point: 4 | 6) {
    const b = useBattleStore()
    b.newSession('lagoon', 15000, 'house')
    b.layout = LAID.map(p => ({ ...p }))
    b.point = point
    b.start()
    return b
  }
  it('counts rolls, pays the point once and charges the right cut', () => {
    const b = house(4)
    const worth = b.fleetWorth
    expect(b.missiles).toBe(3)
    shoot(2)
    expect([b.missiles, b.prize, b.landed?.point]).toEqual([3, 425, true])
    shoot(0)
    expect([b.missiles, b.prize]).toEqual([4, 425 + 1000])
    shoot(12) // C1 is a 4 too
    expect([b.prize, b.landed?.point]).toEqual([1425, false])
    shoot(24) // E1 is a 6, and water
    shoot(30) // F1 is a seven
    expect([b.missiles, b.phase]).toEqual([1, 'firing'])
    shoot(34)
    expect([b.missiles, b.phase]).toEqual([0, 'offer'])
    const price = b.price
    expect(b.worth).toBeLessThan(price)
    b.buy()
    shoot(34)
    b.settle()
    expect(b.records[0]).toMatchObject({ point: 4, worth, paid: 1425, extra: price, bought: 1 })
    expect(b.totals.cost).toBeCloseTo(500 * (1 - worth) + b.totals.extraCost, 6)
  })
  it('keeps its point through a reload and rolls a new one each battle', () => {
    const b = house(6)
    expect(reopen()).toMatchObject({ rules: 'house', point: 6, missiles: 3 })
    const seen = new Set<number>()
    for (let i = 0; i < 60; i++) {
      b.phase = 'result'
      b.next()
      seen.add(b.point)
    }
    expect(seen.size).toBeGreaterThan(3)
  })
  it('opens a save from before there were House Rules', () => {
    battle(0, 35)
    const { rules, point, ...old } = JSON.parse(localStorage.getItem(SAVE_KEY)!)
    expect([rules, typeof point]).toEqual(['classic', 'number'])
    expect(readSave(JSON.stringify(old))).toMatchObject({ rules: 'classic', shots: [0, 35] })
    expect(readSave(JSON.stringify({ ...old, rules: 'house', point: 7 }))).toBeNull()
  })
  it('is announced as it is', () => {
    const say = (square: number, what: 'hit' | 'water' | 'again', point = false) => houseCall(ROOMS[0]!, { square, what, ship: what === 'hit' ? 0 : -1, sank: false, point }, '$4.25')
    expect(say(2, 'hit', true)).toContain('That\'s the point: $4.25!')
    expect(say(7, 'water')).toBe('B2: water. Doubles! An extra roll.')
    expect(say(35, 'again')).toContain('Double six! Two extra rolls.')
    expect(say(30, 'water')).toContain('Seven!')
    expect(say(30, 'hit')).not.toContain('Seven!')
    expect(pointCall(8)).toContain('8')
  })
})

describe('the dice map and the other admirals', () => {
  it('count every missile, and give the others a battle too', () => {
    const b = battle(35, 35, 34, 33)
    expect([b.rolls[35], b.rolls.reduce((s, n) => s + n, 0)]).toEqual([2, 4])
    expect(b.admirals).toEqual([0, 0, 0])
    b.settle()
    expect(b.admirals.every(n => n !== 0)).toBe(true)
    expect(reopen().admirals).toEqual(b.admirals)
  })
})
describe('the fleet', () => {
  it('goes where you put it, if there is room', () => {
    const b = useBattleStore()
    b.layout = LAID.map(p => ({ ...p }))
    expect(b.place(3, { row: 5, col: 5, down: true })).toBe(true)
    expect(squaresOf(b.layout, 3)).toEqual([29, 35])
    expect(b.place(3, { row: 0, col: 0, down: true })).toBe(false)
  })
})

describe('a session', () => {
  it('lowers the bet when you can\'t cover it, and ends when you go home', () => {
    const b = battle(35, 34, 33, 32)
    b.settle()
    b.money = 250
    b.next()
    expect(b.bet).toBe(200)
    b.goHome()
    b.start()
    expect([b.over, b.phase, reopen().over]).toEqual([true, 'placing', true])
  })
  it('has a cash machine in practice only, and keeps everything when you move', () => {
    const b = useBattleStore()
    b.addMoney()
    expect(b.money).toBe(10000)
    b.newSession('suite', null)
    b.addMoney()
    expect([b.money, b.net]).toEqual([20000, 0])
    battle(0)
    b.moveTo('canal')
    expect([b.room, b.shots, b.money]).toEqual(['canal', [0], 19500])
  })
  it('knows when the goal is made', () => {
    const b = useBattleStore()
    b.money = 15000
    expect(b.made).toBe(true)
  })
  it('drops a save that makes no sense', () => {
    battle(0, 35)
    const good = JSON.parse(localStorage.getItem(SAVE_KEY)!)
    expect(readSave(JSON.stringify(good))).not.toBeNull()
    for (const change of [{ money: -1 }, { bet: 3 }, { layout: [] }, { shots: [99] }, { phase: 'x' }, { totals: 1 }, { inAir: 36 }, { bought: 9 }, { extraCost: null }, { v: 0 }]) {
      expect(readSave(JSON.stringify({ ...good, ...change })), JSON.stringify(change)).toBeNull()
    }
    for (const junk of [null, '', '{', '[]']) expect(readSave(junk)).toBeNull()
  })
})

describe('the announcer', () => {
  it('says what happened, and where', () => {
    const line = (what: 'hit' | 'water' | 'again', ship: number, sank = false) => call(ROOMS[2]!, { square: 8, what, ship, sank }, 1)
    expect(line('hit', 0)).toBe('B3: a hit on Sir Quacks-a-Lot! You get another champagne cork.')
    expect(line('hit', 1, true)).toBe('B3: Bubbles goes down!')
    expect(line('again', 1)).toContain('used up')
    expect(line('water', -1)).toContain('water')
  })
})
describe('trophies and money', () => {
  it('finish with the platinum', () => {
    const s = useTrophyStore()
    for (const r of ROOMS) s.sawRoom(r.id)
    for (const l of LESSONS) s.read(`${l}/`)
    for (const t of TROPHIES) if (t.id !== 'all') s.earn(t.id)
    expect(s.earned).toHaveLength(TROPHIES.length)
  })
  it('read as dollars', () => {
    expect([dollars(125), short(2000), signed(-75), signed(400), signed(0), oneIn(0.5)]).toEqual(['$1.25', '$20', '−$0.75', '+$4.00', '$0.00', '1 in 2'])
  })
})

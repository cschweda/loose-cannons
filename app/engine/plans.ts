// When to buy another missile. The one real choice in the game.
import type { Hits } from './fleet'
import { SHIPS } from './fleet'

export type PlanId = 'never' | 'one' | 'close' | 'all'
export interface Plan { id: PlanId, name: string, about: string }
export const PLANS: readonly Plan[] = [
  { id: 'never', name: 'Never buy', about: 'Fire what the bet gives you and stop' },
  { id: 'one', name: 'Always buy one', about: 'One extra missile in every battle, whatever the board looks like' },
  { id: 'close', name: 'Buy when it\'s close', about: 'Keep buying while some ship is one hit from sinking' },
  { id: 'all', name: 'Buy all five', about: 'Every missile the machine will sell you' }
]
export const planById = (id: string): Plan => PLANS.find(p => p.id === id) ?? PLANS[0]!

export const oneShort = (hits: Hits): boolean => hits.some((h, i) => h > 0 && h === SHIPS[i]!.length - 1)
export function buys(plan: PlanId, hits: Hits, bought: number): boolean {
  switch (plan) {
    case 'never': return false
    case 'one': return bought === 0
    case 'close': return oneShort(hits)
    case 'all': return true
  }
}

/** The regulars. They fight a battle of their own every time you do. */
export const ADMIRALS: readonly { name: string, plan: PlanId, creed: string }[] = [
  { name: 'Admiral Nickels', plan: 'never', creed: 'Has never bought an extra missile' },
  { name: 'Commodore Almost', plan: 'close', creed: 'Can\'t leave a ship one hit from sinking' },
  { name: 'Captain Allin', plan: 'all', creed: 'Buys all five, every battle' }
]

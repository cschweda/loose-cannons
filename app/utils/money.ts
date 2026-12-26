/** Cents as dollars: 125 → "$1.25". */
export const dollars = (cents: number): string => (Math.abs(cents) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
/** The same without empty cents: 2000 → "$20". */
export const short = (cents: number): string => dollars(cents).replace('.00', '')
export const signed = (cents: number): string => `${cents <= -0.5 ? '−' : cents >= 0.5 ? '+' : ''}${dollars(cents)}`
/** 0.043 → "1 in 23". */
export const oneIn = (chance: number): string => `1 in ${(1 / chance).toLocaleString('en-US', { maximumFractionDigits: 1 / chance < 10 ? 1 : 0 })}`

/** What you walk in with, what you could walk out with, and what a battle costs. In cents. */
export const BRING = 10_000
export const GOALS = [12_500, 15_000, 20_000] as const
export const DEFAULT_GOAL = 15_000
export const BETS = [100, 200, 500, 1_000, 2_500] as const
export const DEFAULT_BET = 500

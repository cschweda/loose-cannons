// What the announcer says.
import { squareName } from '~/engine/battle'
import type { Landing } from '~/engine/battle'
import type { Point } from '~/engine/house'
import { isDouble, total } from '~/engine/house'
import { SQUARES } from '~/engine/fleet'
import type { Room } from './rooms'

const WET: Record<Room['id'], readonly string[]> = {
  lagoon: ['The fish are furious.', 'A volcano has better aim.', 'Somebody\'s daiquiri is ruined.'],
  neon: ['The ocean has been notified.', 'Very bright. Very wet.', 'That one was for the electric company.'],
  suite: ['Suds everywhere.', 'The bath mat took it bravely.', 'Housekeeping would like a word.'],
  canal: ['A waste of good sauce.', 'The pigeons will get it.', 'The gondolier keeps singing.']
}
export const HELLO = 'Arrange your targets, or leave them. It makes no difference to the odds.'
export const pointCall = (p: Point): string => `The point is ${p}. Put a ship on a ${p} if you can, and cover the 7s.`
export function call(room: Room, l: { square: number, what: Landing, ship: number, sank: boolean }, n: number): string {
  const at = squareName(l.square)
  if (l.sank) return `${at}: ${room.ships[l.ship]} goes down!`
  if (l.what === 'hit') return `${at}: a hit on ${room.ships[l.ship]}! You get another ${room.shot}.`
  if (l.what === 'again') return `${at} again. That square was used up already.`
  return `${at}: water. ${WET[room.id][n % 3]}`
}

/** The same shot under House Rules. */
export function houseCall(room: Room, l: { square: number, what: Landing, ship: number, sank: boolean, point?: boolean }, back: string): string {
  const [at, hit] = [squareName(l.square), l.what === 'hit']
  const shot = l.sank ? `${at}: ${room.ships[l.ship]} goes down!` : hit ? `${at}: a hit on ${room.ships[l.ship]}!` : l.what === 'again' ? `${at} again.` : `${at}: water.`
  const roll = l.square === SQUARES - 1 ? ' Double six! Two extra rolls.' : isDouble(l.square) ? ' Doubles! An extra roll.' : hit ? ' Roll again.' : total(l.square) === 7 ? ' Seven! That costs you one more roll.' : ''
  return `${shot}${l.point ? ` That's the point: ${back}!` : ''}${roll}`
}

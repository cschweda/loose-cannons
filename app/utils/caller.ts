// What the announcer says.
import { squareName } from '~/engine/battle'
import type { Landing } from '~/engine/battle'
import type { Room } from './rooms'

const WET: Record<Room['id'], readonly string[]> = {
  lagoon: ['The fish are furious.', 'A volcano has better aim.', 'Somebody\'s daiquiri is ruined.'],
  neon: ['The ocean has been notified.', 'Very bright. Very wet.', 'That one was for the electric company.'],
  suite: ['Suds everywhere.', 'The bath mat took it bravely.', 'Housekeeping would like a word.'],
  canal: ['A waste of good sauce.', 'The pigeons will get it.', 'The gondolier keeps singing.']
}
export const HELLO = 'Arrange your targets, or leave them. It makes no difference to the odds.'
export function call(room: Room, l: { square: number, what: Landing, ship: number, sank: boolean }, n: number): string {
  const at = squareName(l.square)
  if (l.sank) return `${at}: ${room.ships[l.ship]} goes down!`
  if (l.what === 'hit') return `${at}: a hit on ${room.ships[l.ship]}! You get another ${room.shot}.`
  if (l.what === 'again') return `${at} again. That square was used up already.`
  return `${at}: water. ${WET[room.id][n % 3]}`
}

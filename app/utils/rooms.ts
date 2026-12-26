// Where the battle is. A room changes the look and the names. The dice, the prizes and
// the prices are the same in all of them.
export interface Room {
  id: 'lagoon' | 'neon' | 'suite' | 'canal'
  name: string
  about: string
  /** longest first, in the order of SHIPS */
  ships: readonly [string, string, string, string]
  /** the missile */
  shot: string
  wall: string
  trim: string
}
export const ROOMS: readonly Room[] = [
  {
    id: 'lagoon', name: 'Pirate Lagoon', wall: '#062a3a', trim: '#ffc94a', shot: 'cannonball',
    about: 'A volcano, a tiki village and a parking garage. Shows nightly, wind permitting.',
    ships: ['The Resort Fee', 'Bad Parrot', 'Rum Tab', 'Plank Ltd.']
  },
  {
    id: 'neon', name: 'Neon Harbor', wall: '#1b0540', trim: '#ff4fb8', shot: 'laser',
    about: 'The sun never quite sets, and somebody is paying for all that electricity.',
    ships: ['USS Overtime', 'Flicker', 'Blinking 12:00', 'Night Shift']
  },
  {
    id: 'suite', name: 'The Honeymoon Suite', wall: '#4a0f35', trim: '#ff9fc6', shot: 'champagne cork',
    about: 'A heart-shaped tub, a mirrored ceiling and four fleets of rubber ducks.',
    ships: ['Sir Quacks-a-Lot', 'Bubbles', 'Mister Soapy', 'Just Married']
  },
  {
    id: 'canal', name: 'Grand Canal, Level 2', wall: '#17324a', trim: '#f2c14e', shot: 'meatball',
    about: 'Venice, indoors, between the shoe shop and the food court. The sky is paint.',
    ships: ['La Dolce Vegas', 'Gondola With It', 'Extra Parmesan', 'Ciao Bella']
  }
]
export const roomById = (id: string): Room => ROOMS.find(r => r.id === id) ?? ROOMS[0]!

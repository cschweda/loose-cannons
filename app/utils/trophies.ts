// Every trophy is for trying or learning something. None needs a bigger bet, a long
// session or a big win.
export type Tier = 'bronze' | 'silver' | 'gold' | 'platinum'
export interface Trophy { id: string, name: string, how: string, tier: Tier }

export const LESSONS = ['/learn/odds', '/learn/extra', '/learn/placing', '/learn/point'] as const

export const TROPHIES: readonly Trophy[] = [
  { id: 'fired', name: 'Loose Cannon', how: 'Fight a battle', tier: 'bronze' },
  { id: 'paid', name: 'Thar She Pays', how: 'Hit one ship twice and win a prize', tier: 'bronze' },
  { id: 'splash', name: 'Four Splashes', how: 'Miss with all four missiles', tier: 'bronze' },
  { id: 'placed', name: 'Admiral of the Fleet', how: 'Move a ship yourself', tier: 'bronze' },
  { id: 'home', name: 'Back in Port', how: 'Finish a session with a goal, win or lose', tier: 'bronze' },
  { id: 'house', name: 'House Rules', how: 'Fight a battle under House Rules', tier: 'bronze' },
  { id: 'story', name: 'Old Salt', how: 'Read the story of the game', tier: 'bronze' },
  { id: 'xray', name: 'X-Ray Periscope', how: 'Turn on the X-ray and see what a missile is worth', tier: 'silver' },
  { id: 'extra', name: 'One for the Road', how: 'Buy an extra missile, once, to see what it costs', tier: 'silver' },
  { id: 'declined', name: 'Hold Your Fire', how: 'Turn down an extra missile with a ship one hit from sinking', tier: 'silver' },
  { id: 'spot', name: 'Sweet Spot', how: 'Under House Rules, place a fleet within 5¢ of the best spot, X-ray off', tier: 'silver' },
  { id: 'lab', name: 'Lab Coat', how: 'Run a test in the War Room', tier: 'silver' },
  { id: 'rooms', name: 'Seven Seas, Four Rooms', how: 'Fight a battle in all four rooms', tier: 'gold' },
  { id: 'lessons', name: 'Naval Academy', how: 'Read every lesson to the end', tier: 'gold' },
  { id: 'all', name: 'Permanent Fixture', how: 'Earn every other trophy', tier: 'platinum' }
]

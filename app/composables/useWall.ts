import { computed } from 'vue'
import { roomById } from '~/utils/rooms'

const WALLS: Record<string, string> = {
  lagoon: 'radial-gradient(60% 45% at 85% 0, #ff7a2a66, transparent), radial-gradient(50% 40% at 10% 0, #b0307a55, transparent), repeating-radial-gradient(circle at 50% 130%, #ffffff12 0 3px, transparent 3px 46px)',
  neon: 'radial-gradient(60% 40% at 15% 0, #ff4fb866, transparent), radial-gradient(60% 45% at 90% 5%, #29e0ff55, transparent), repeating-linear-gradient(90deg, #ff4fb81f 0 2px, transparent 2px 64px), repeating-linear-gradient(0deg, #29e0ff1a 0 2px, transparent 2px 64px)',
  suite: 'radial-gradient(60% 50% at 50% 0, #ff9ac866, transparent), repeating-linear-gradient(45deg, #ffffff17 0 2px, transparent 2px 52px), repeating-linear-gradient(-45deg, #ffffff17 0 2px, transparent 2px 52px)',
  canal: 'radial-gradient(70% 50% at 50% 0, #7ac8ff66, transparent), repeating-linear-gradient(90deg, #ffffff10 0 40px, transparent 40px 80px)'
}
/** The page behind the table, to match the room. */
export function useWall(room: () => string) {
  return computed(() => {
    const r = roomById(room())
    return { '--trim': r.trim, 'backgroundColor': r.wall, 'backgroundImage': WALLS[r.id] }
  })
}

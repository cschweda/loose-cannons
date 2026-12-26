// The best place for the fleet for each point under House Rules, out of all 633,432 there are.
// Worked out by scripts/best-fleets.ts. Run it again if a rule or a prize in house.ts changes.
import type { Layout } from './battle'
import type { Point } from './house'

export interface Fleets { /** share of a dollar that comes back */ best: number, average: number, worst: number, layout: Layout }
export const FLEETS: Readonly<Record<Point, Fleets>> = {
  4: { best: 0.9693, average: 0.7678, worst: 0.5835, layout: [{ row: 2, col: 0, down: false }, { row: 0, col: 0, down: false }, { row: 1, col: 0, down: false }, { row: 3, col: 2, down: false }] },
  5: { best: 0.981, average: 0.7737, worst: 0.5835, layout: [{ row: 3, col: 0, down: false }, { row: 0, col: 3, down: false }, { row: 2, col: 1, down: false }, { row: 1, col: 1, down: false }] },
  6: { best: 0.9788, average: 0.7699, worst: 0.5664, layout: [{ row: 1, col: 1, down: false }, { row: 2, col: 1, down: false }, { row: 3, col: 1, down: false }, { row: 0, col: 4, down: false }] },
  8: { best: 0.9788, average: 0.7699, worst: 0.5664, layout: [{ row: 4, col: 1, down: false }, { row: 2, col: 2, down: false }, { row: 3, col: 1, down: false }, { row: 1, col: 4, down: false }] },
  9: { best: 0.981, average: 0.7736, worst: 0.5835, layout: [{ row: 2, col: 2, down: false }, { row: 3, col: 2, down: false }, { row: 5, col: 0, down: false }, { row: 4, col: 3, down: false }] },
  10: { best: 0.9886, average: 0.7678, worst: 0.5835, layout: [{ row: 4, col: 1, down: false }, { row: 3, col: 3, down: false }, { row: 5, col: 3, down: false }, { row: 2, col: 2, down: false }] }
}

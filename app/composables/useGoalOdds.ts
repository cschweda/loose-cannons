import { onScopeDispose, ref, watch } from 'vue'
import type { PlanId } from '~/engine/plans'
import type { GoalOdds } from '~/engine/simulate'
import { FLEET_PLANS, goalRun } from '~/engine/simulate'
import { BRING, GOALS } from '~/utils/money'

export const GOAL_PLANS: readonly PlanId[] = ['never', 'close', 'all']
const PEOPLE = 2000
const known = new Map<string, GoalOdds[][]>()

/** Classic: by how you buy missiles. House Rules: by how you place the ships, buying none. */
/** How often each plan makes each goal, by playing it out. Null while it is still counting. */
export function useGoalOdds(bet: () => number, house: () => boolean) {
  const odds = ref<GoalOdds[][] | null>(null)
  let timer = 0
  function count(): void {
    const id = `${bet()}/${house()}`
    window.clearTimeout(timer)
    odds.value = known.get(id) ?? null
    if (odds.value !== null) return
    const runs = house() ? FLEET_PLANS.map(f => goalRun('never', BRING, bet(), GOALS, f.id)) : GOAL_PLANS.map(p => goalRun(p, BRING, bet(), GOALS))
    const slice = (): void => {
      const until = performance.now() + 12
      while (performance.now() < until) {
        const run = runs.find(r => r.people() < PEOPLE)
        if (run === undefined) {
          known.set(id, runs.map(r => r.results()))
          odds.value = known.get(id)!
          return
        }
        run.playOne()
      }
      timer = window.setTimeout(slice)
    }
    timer = window.setTimeout(slice, 60)
  }
  watch([bet, house], count, { immediate: true })
  onScopeDispose(() => window.clearTimeout(timer))
  return odds
}

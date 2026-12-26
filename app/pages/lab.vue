<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { MISSILE_CUT, RETURN } from '~/engine/fleet'
import { FLEETS } from '~/engine/fleets'
import { POINTS, total as sumOf } from '~/engine/house'
import { planById, PLANS } from '~/engine/plans'
import type { PlanId } from '~/engine/plans'
import type { FleetId, LabResult } from '~/engine/simulate'
import { FLEET_PLANS, labRun } from '~/engine/simulate'
import { useTrophyStore } from '~/stores/trophies'
import { BETS, DEFAULT_BET, short } from '~/utils/money'

const PEOPLE = 2000
const LENGTHS = [50, 200, 1000] as const
const trophies = useTrophyStore()
const bet = ref<number>(DEFAULT_BET)
const battles = ref<number>(200)
const share = ref<number | null>(null)
const results = ref<LabResult[]>([])
const shown = ref<PlanId | FleetId>('never')
/** what is being tested: buying missiles in the classic game, or placing ships under House Rules */
const test = ref<'buying' | 'placing'>('buying')
const nameOf = (r: LabResult): string => r.fleet ? FLEET_PLANS.find(f => f.id === r.fleet)!.name : planById(r.plan).name
/** What the house keeps of a dollar, over all six points as often as they come up. */
const kept = (fleet: FleetId): number => {
  const ways = POINTS.map(p => Array.from({ length: 36 }, (_, sq) => sumOf(sq)).filter(n => n === p).length)
  return 1 - POINTS.reduce((s, p, i) => s + ways[i]! * FLEETS[p][fleet === 'best' ? 'best' : 'average'], 0) / ways.reduce((a, b) => a + b, 0)
}
watch(test, () => {
  window.clearTimeout(timer)
  results.value = []
  share.value = null
})
let timer = 0

function run(): void {
  window.clearTimeout(timer)
  results.value = []
  share.value = 0
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!
  const setup = { bet: bet.value, battles: battles.value, people: PEOPLE }
  const jobs = test.value === 'placing'
    ? FLEET_PLANS.map((f, i) => labRun({ plan: 'never', fleet: f.id, ...setup }, seed + i * 7919))
    : PLANS.map((p, i) => labRun({ plan: p.id, ...setup }, seed + i * 7919))
  shown.value = test.value === 'placing' ? 'best' : 'never'
  const slice = (): void => {
    const until = performance.now() + 14
    while (performance.now() < until) {
      const job = jobs.find(j => !j.done())
      if (job === undefined) {
        results.value = jobs.map(j => j.result())
        share.value = null
        trophies.earn('lab')
        return
      }
      job.playOne()
    }
    share.value = jobs.reduce((n, j) => n + j.people(), 0) / (PEOPLE * jobs.length)
    timer = window.setTimeout(slice)
  }
  slice()
}
onBeforeUnmount(() => window.clearTimeout(timer))

const total = computed(() => (PEOPLE * battles.value * results.value.length).toLocaleString('en-US'))
const cents = (n: number): string => `$${(n / 100).toFixed(2)}`
const rows = computed(() => results.value.map((r) => {
  const fought = r.people * r.battles
  const extraCut = r.extra * MISSILE_CUT
  return {
    id: r.fleet ?? r.plan,
    name: nameOf(r),
    spent: cents(r.spent / fought),
    cut: (r.bet * fought * (r.fleet ? kept(r.fleet) : 1 - RETURN) + extraCut) / fought,
    back: `$${(r.paid / r.spent * 100).toFixed(1)}`,
    sunk: r.sunk.toFixed(1),
    ahead: `${(r.ahead * 100).toFixed(1)}%`
  }
}))
const verdict = computed(() => {
  const [least, most] = [rows.value[0]!, rows.value.at(-1)!]
  if (results.value[0]!.fleet) return `The best spot cost ${cents(most.cut)} a battle. Placing without looking cost ${cents(least.cut)}, ${(least.cut / most.cut).toFixed(0)} times as much.`
  return `Never buying lost the least: ${cents(least.cut)} a battle to the house. Buying all five costs ${(most.cut / least.cut).toFixed(1)} times as much.`
})
/** How the chosen plan's people ended, in 24 bars. */
const chart = computed(() => {
  const r = results.value.find(x => (x.fleet ?? x.plan) === shown.value)
  if (r === undefined) return null
  const [lo, hi] = [r.ends[0]!, r.ends[Math.floor(r.ends.length * 0.995)]!]
  const step = Math.max(1, (hi - lo) / 24)
  const bars = Array.from({ length: 24 }, (_, i) => ({ from: lo + i * step, n: 0 }))
  for (const e of r.ends) bars[Math.min(23, Math.max(0, Math.floor((e - lo) / step)))]!.n++
  const top = Math.max(...bars.map(b => b.n))
  const money = (x: number): string => `${x < 0 ? '−' : '+'}$${Math.abs(Math.round(x / 100)).toLocaleString('en-US')}`
  return {
    name: nameOf(r),
    bars: bars.map((b, i) => ({ x: i * 25, h: b.n / top * 150, up: b.from + step / 2 > 0 })),
    zero: lo < 0 && hi > 0 ? -lo / (step * 24) * 600 : null,
    lo: money(lo), hi: `${money(hi)}${hi < r.ends.at(-1)! ? ' and up' : ''}`,
    middle: money(r.ends[r.ends.length >> 1]!)
  }
})
</script>

<template>
  <div class="px-4 py-8 max-w-[980px] mx-auto space-y-6">
    <header class="space-y-2">
      <h1 class="text-4xl font-bold tracking-tight">
        <span class="text-amber-400">War</span> Room
      </h1>
      <p class="text-neutral-300 max-w-2xl leading-relaxed">
        Is an extra missile ever worth it? Under House Rules, does it matter where the ships are? Each plan is tried by 2,000 pretend people. The dice, the prizes and the prices are the ones on the table.
      </p>
    </header>

    <div class="panel controls">
      <label>Test
        <select
          v-model="test"
          data-test="lab-test"
        >
          <option value="buying">Buying missiles (Classic)</option>
          <option value="placing">Placing ships (House Rules)</option>
        </select>
      </label>
      <label>Bet per battle
        <select
          v-model.number="bet"
          data-test="lab-bet"
        >
          <option
            v-for="b in BETS"
            :key="b"
            :value="b"
          >{{ short(b) }}</option>
        </select>
      </label>
      <label>Battles each
        <select
          v-model.number="battles"
          data-test="lab-battles"
        >
          <option
            v-for="n in LENGTHS"
            :key="n"
            :value="n"
          >{{ n.toLocaleString('en-US') }}</option>
        </select>
      </label>
      <button
        type="button"
        data-test="lab-run"
        :disabled="share !== null"
        @click="run"
      >
        {{ share === null ? 'Run the battles' : `Running… ${Math.round(share * 100)}%` }}
      </button>
    </div>

    <div aria-live="polite">
      <template v-if="results.length">
        <div class="panel">
          <p
            class="verdict"
            data-test="lab-verdict"
          >
            {{ verdict }}
          </p>
          <div class="scroll">
            <table data-test="lab-table">
              <caption class="sr-only">
                How each plan did
              </caption>
              <thead>
                <tr>
                  <th scope="col">
                    Plan
                  </th><th scope="col">
                    Spent a battle
                  </th><th scope="col">
                    The house's cut
                  </th><th scope="col">
                    Back from $100
                  </th><th scope="col">
                    Ships sunk in 100
                  </th><th scope="col">
                    People ahead
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="r in rows"
                  :key="r.id"
                  :class="{ on: r.id === shown }"
                >
                  <th scope="row">
                    <button
                      type="button"
                      :aria-pressed="r.id === shown"
                      @click="shown = r.id"
                    >
                      {{ r.name }}
                    </button>
                  </th>
                  <td>{{ r.spent }}</td><td>{{ cents(r.cut) }}</td><td>{{ r.back }}</td><td>{{ r.sunk }}</td><td>{{ r.ahead }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="small">
            That was {{ total }} battles. The house's cut is worked out from the prices, so it holds still. What came back is luck as well: one prize of 500 bets can move it by dollars. Run it again and see.
          </p>
        </div>
        <figure
          v-if="chart"
          class="panel"
        >
          <figcaption><b>{{ chart.name }}:</b> where 2,000 people ended up after {{ battles.toLocaleString('en-US') }} battles. The middle one: <b>{{ chart.middle }}</b>.</figcaption>
          <svg
            viewBox="0 0 600 160"
            role="img"
            :aria-label="`${chart.name}: from ${chart.lo} to ${chart.hi}, the middle person at ${chart.middle}`"
          >
            <rect
              v-for="b in chart.bars"
              :key="b.x"
              :x="b.x + 1"
              :y="158 - b.h"
              width="23"
              :height="b.h"
              :fill="b.up ? '#4ade80' : '#f87171'"
            />
            <path
              v-if="chart.zero !== null"
              :d="`M${chart.zero} 0V160`"
              stroke="#fff"
              stroke-width="2"
              stroke-dasharray="5 4"
            />
          </svg>
          <p class="ends">
            <span>{{ chart.lo }}</span><span>Green ended ahead, red behind</span><span>{{ chart.hi }}</span>
          </p>
        </figure>
      </template>
      <p
        v-else-if="share === null"
        class="panel"
      >
        Before you run it, guess: {{ test === 'placing' ? 'how much is a good spot worth?' : 'does buying extra missiles win the money back?' }}
      </p>
    </div>

    <div class="panel about">
      <h2>The plans</h2>
      <dl>
        <div
          v-for="p in test === 'placing' ? FLEET_PLANS : PLANS"
          :key="p.id"
        >
          <dt>{{ p.name }}</dt><dd>{{ p.about }}.</dd>
        </div>
      </dl>
    </div>
  </div>
</template>

<style scoped>
.panel { padding: 16px; border: 1px solid #404040; border-radius: 12px; background: #171717; margin-bottom: 16px; }
.controls { display: flex; flex-wrap: wrap; align-items: end; gap: 14px; }
label { display: grid; gap: 4px; font-size: 14px; }
select { min-height: 44px; min-width: 120px; padding: 4px 12px; border: 1px solid #737373; border-radius: 8px; background: #0a0a0a; color: #fff; font-size: 16px; }
.controls button { min-height: 44px; min-width: 190px; padding: 4px 22px; border-radius: 22px; background: #fbbf24; color: #1a1206; font-weight: 700; font-size: 16px; cursor: pointer; }
.controls button:disabled { background: #a3a3a3; cursor: default; }
button:focus-visible, select:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.verdict { margin-bottom: 10px; font-size: 20px; font-weight: 700; color: #fcd34d; }
.scroll { overflow-x: auto; }
table { width: 100%; min-width: 560px; border-collapse: collapse; font-size: 15px; }
th, td { padding: 7px 10px; border-top: 1px solid #333; text-align: right; font-variant-numeric: tabular-nums; }
thead th { border: 0; font-size: 13px; color: #d4d4d4; }
th:first-child { text-align: left; }
td { color: #fff; }
.on { background: #fbbf2418; }
tbody button { min-height: 28px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.on button { color: #fcd34d; }
.small { margin-top: 10px; font-size: 14px; line-height: 1.45; }
figcaption { margin-bottom: 10px; font-size: 15px; }
svg { display: block; width: 100%; height: auto; }
.ends { display: flex; justify-content: space-between; gap: 10px; margin-top: 4px; font-size: 13px; }
h2 { margin-bottom: 8px; font-size: 18px; font-weight: 700; color: #fbbf24; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 10px 24px; font-size: 15px; }
dt { font-weight: 700; color: #fff; }
</style>

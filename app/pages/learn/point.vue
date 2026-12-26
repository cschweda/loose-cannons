<script setup lang="ts">
import { computed, ref } from 'vue'
import LearnPage from '~/components/learn/LearnPage.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import { chart } from '~/engine/battle'
import { SQUARES } from '~/engine/fleet'
import { FLEETS } from '~/engine/fleets'
import type { Point } from '~/engine/house'
import { isDouble, POINT_PAYS, POINTS, total } from '~/engine/house'

const point = ref<Point>(6)
const INK = ['#ff8a5a', '#ffd24a', '#7ae0a0', '#ff9ad0']
const sea = computed(() => {
  const ships = chart(FLEETS[point.value].layout)!
  return ships.map((ship, sq) => ({ ship, n: total(sq), kind: total(sq) === point.value ? 'point' : isDouble(sq) ? 'double' : total(sq) === 7 ? 'seven' : '' }))
})
const cents = (x: number): string => `${(x * 100).toFixed(1)}¢`
const ways = (p: number): number => Array.from({ length: SQUARES }, (_, sq) => total(sq)).filter(n => n === p).length
</script>

<template>
  <LearnPage
    title="The point, the doubles and the seven"
    lead="Under House Rules some rolls do more than others. So it matters where your ships are, and the best spot changes every battle."
    :next="{ to: '/learn/glossary', label: 'Next: the glossary' }"
  >
    <LearnSection title="What the dice can do">
      <template #intuition>
        <p>Count the letter as a number: A is 1, F is 6. Add the two dice and you have a total, just as in craps.</p>
        <ul class="list-disc pl-6 space-y-2">
          <li><b>The point.</b> Two dice pick it before you place your ships. The first time a roll of that total hits a ship, you get more than half your bet back, on top of anything else you win.</li>
          <li><b>Doubles.</b> An extra roll, hit or miss: 6 squares in 36. Double six gives you two.</li>
          <li><b>Seven.</b> The commonest total, also 6 in 36. If it misses, it costs you an extra roll. If it hits a ship, it costs nothing.</li>
        </ul>
        <p>You start with three rolls in place of four, because the doubles hand so many back.</p>
      </template>
    </LearnSection>
    <LearnSection title="The best spot for each point">
      <template #intuition>
        <p>There are 633,432 ways to place the fleet. We worked out the exact worth of every one. Pick a point to see the best.</p>
      </template>
      <div
        class="points"
        role="group"
        aria-label="The point"
      >
        <button
          v-for="p in POINTS"
          :key="p"
          type="button"
          :aria-pressed="p === point"
          :data-test="`point-${p}`"
          @click="point = p"
        >
          {{ p }}
        </button>
      </div>
      <div class="split">
        <div
          class="sea"
          aria-hidden="true"
        >
          <i
            v-for="(s, i) in sea"
            :key="i"
            :class="s.kind"
            :style="s.ship >= 0 ? { background: INK[s.ship], color: '#14060c' } : undefined"
          >{{ s.n }}</i>
        </div>
        <dl data-test="best">
          <div><dt>Best spot pays back</dt><dd>{{ cents(FLEETS[point].best) }}</dd></div>
          <div><dt>Ships placed anywhere, on average</dt><dd>{{ cents(FLEETS[point].average) }}</dd></div>
          <div><dt>Worst spot</dt><dd>{{ cents(FLEETS[point].worst) }}</dd></div>
          <div><dt>Rolling a {{ point }}</dt><dd>{{ ways(point) }} in 36</dd></div>
          <div><dt>The point pays, for $1 bet</dt><dd>{{ Math.round(POINT_PAYS[point] * 100) }}¢</dd></div>
        </dl>
      </div>
      <p class="text-neutral-300 leading-relaxed">
        That is out of each dollar you bet. Gold edges mark the point, red the sevens and green the doubles.
      </p>
    </LearnSection>
    <LearnSection title="How to do it by eye">
      <template #intuition>
        <ul class="list-disc pl-6 space-y-2">
          <li>Get as many ships as you can across the gold squares. One hit there is enough.</li>
          <li>Then cover sevens, so that they hit you instead of costing you.</li>
          <li>Don't chase the doubles. They pay the same with a ship on them or not.</li>
          <li>The long ships reach both the point and the sevens. Use them first when the point is 4 or 10, which are far from 7.</li>
        </ul>
        <p>Turn on the X-ray and move a ship: the worth of the fleet changes as you go.</p>
      </template>
    </LearnSection>
    <LearnSection title="Does that beat the house?">
      <template #intuition>
        <p>No. The best spot brings you to within a few cents of even, and extra rolls still cost more than they are worth. What skill does here is lose less. Placing without looking costs you about 23¢ of every dollar, which is worse than the classic game.</p>
        <p>These rules are our own. No casino runs them, and the machine on the casino floor doesn't care where your ships are.</p>
      </template>
    </LearnSection>
  </LearnPage>
</template>

<style scoped>
.points { display: flex; flex-wrap: wrap; gap: 8px; }
.points button { min-width: 48px; min-height: 48px; border: 2px solid #a3a3a3; border-radius: 50%; color: #fff; font-size: 19px; font-weight: 700; cursor: pointer; }
.points [aria-pressed=true] { border-color: #fbbf24; background: #fbbf24; color: #1a1206; }
.points button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.split { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 20px; align-items: center; }
.sea { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; padding: 8px; border-radius: 10px; background: #0c3a5a; }
.sea i { display: grid; place-items: center; aspect-ratio: 1; border: 3px solid transparent; border-radius: 6px; background: #14507a; color: #fff; font-style: normal; font-weight: 700; }
.sea .point { border-color: #ffe27a; }
.sea .seven { border-color: #ff4a5a; }
.sea .double { border-color: #2fd07a; }
dl div { display: flex; justify-content: space-between; gap: 14px; padding: 8px 0; border-top: 1px solid #404040; color: #e5e5e5; }
dd { font-weight: 700; color: #fcd34d; font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>

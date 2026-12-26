<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import LearnPage from '~/components/learn/LearnPage.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import type { Layout } from '~/engine/battle'
import { chart, hitsFrom, landing, rollSquare } from '~/engine/battle'
import { allSunk, endings, MISSILES, prize, SIZE } from '~/engine/fleet'
import { seededRng } from '~/engine/rng'

const p = (row: number, col: number, down = false) => ({ row, col, down })
const FLEETS: { name: string, layout: Layout }[] = [
  { name: 'Huddled in a corner', layout: [p(0, 0), p(1, 0), p(2, 0), p(3, 0)] },
  { name: 'Around the edges', layout: [p(0, 1), p(2, 0, true), p(5, 2), p(3, 5, true)] },
  { name: 'Spread out', layout: [p(1, 1, true), p(0, 3), p(3, 5, true), p(5, 2)] }
]
const seas = FLEETS.map(f => chart(f.layout)!)
const BATTLES = 100_000
const exact = 1 - endings().filter(e => prize(e.hits) === 0).reduce((s, e) => s + e.p, 0)
const won = ref(FLEETS.map(() => 0))
const run = ref(0)
let timer = 0
onMounted(() => {
  const rng = seededRng(crypto.getRandomValues(new Uint32Array(1))[0]!)
  const tally = FLEETS.map(() => 0)
  const slice = (): void => {
    for (let n = 0; n < 1000; n++) {
      seas.forEach((sea, i) => {
        const shots: number[] = []
        for (let m = MISSILES; m > 0 && !allSunk(hitsFrom(sea, shots));) {
          const sq = rollSquare(rng)
          if (landing(sea, shots, sq) !== 'hit') m--
          shots.push(sq)
        }
        if (prize(hitsFrom(sea, shots)) > 0) tally[i]!++
      })
    }
    run.value += 1000
    won.value = [...tally]
    if (run.value < BATTLES) timer = window.setTimeout(slice, 10)
  }
  slice()
})
onBeforeUnmount(() => window.clearTimeout(timer))
const rows = computed(() => FLEETS.map((f, i) => ({ ...f, sea: seas[i]!, share: run.value === 0 ? 0 : won.value[i]! / run.value })))
const INK = ['#ff8a5a', '#ffd24a', '#7ae0a0', '#ff9ad0']
</script>

<template>
  <LearnPage
    title="Where to hide your fleet"
    lead="You get to put the ships wherever you like. It feels like the skill part."
    :next="{ to: '/learn/point', label: 'Next: the point, the doubles and the seven' }"
  >
    <LearnSection
      title="Three fleets, 100,000 battles each"
      headline-label="Battles so far"
      :headline="run.toLocaleString('en-US')"
    >
      <template #intuition>
        <p>These are the ships you are trying to hit, so a good spot would be one the dice like. We tried three arrangements and counted how often each won a prize.</p>
      </template>
      <div class="fleets">
        <figure
          v-for="r in rows"
          :key="r.name"
        >
          <div
            class="sea"
            aria-hidden="true"
          >
            <i
              v-for="(s, i) in r.sea"
              :key="i"
              :style="s >= 0 ? { background: INK[s] } : undefined"
              :data-row="Math.floor(i / SIZE)"
            />
          </div>
          <figcaption>{{ r.name }} <b data-test="share">{{ (r.share * 100).toFixed(1) }}%</b></figcaption>
        </figure>
      </div>
      <p class="text-neutral-300 leading-relaxed">
        The exact answer is {{ (exact * 100).toFixed(1) }}% for all of them, and for every other arrangement there is.
      </p>
    </LearnSection>
    <LearnSection title="Why it can't matter">
      <template #intuition>
        <p>Two dice pick the square. A letter, a number, 36 pairs, each as likely as the next. A1 comes up exactly as often as C4.</p>
        <p>The fleet covers 12 squares wherever you put it. The dice find those 12 one time in three, whether they are in a corner or a neat ring.</p>
        <p>On paper, with a friend, it matters a great deal: people have habits, and they aim near a hit. Dice do neither.</p>
      </template>
    </LearnSection>
    <LearnSection title="So why does the machine ask?">
      <template #intuition>
        <p>Because choosing is fun, and because having a hand in it makes a bet feel more like yours. Psychologists call that the illusion of control. Put the ducks where you like them.</p>
        <p>All of this is about the classic game, the one in the casino. We made up some House Rules where placing does matter: that's the next lesson.</p>
      </template>
    </LearnSection>
  </LearnPage>
</template>

<style scoped>
.fleets { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
.sea { display: grid; grid-template-columns: repeat(6, 1fr); gap: 3px; padding: 6px; border-radius: 10px; background: #0c3a5a; }
.sea i { aspect-ratio: 1; border-radius: 4px; background: #ffffff1c; }
figcaption { margin-top: 8px; font-size: 15px; }
figcaption b { float: right; color: #fcd34d; font-variant-numeric: tabular-nums; }
</style>

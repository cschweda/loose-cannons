<script setup lang="ts">
import LearnPage from '~/components/learn/LearnPage.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import type { Hits } from '~/engine/fleet'
import { allSunk, endings, FLEET_BONUS, prize, RETURN, SHIPS, sunk } from '~/engine/fleet'
import { oneIn } from '~/utils/money'

const all = endings()
const chance = (test: (h: Hits) => boolean): number => all.filter(e => test(e.hits)).reduce((s, e) => s + e.p, 0)
const nothing = chance(h => prize(h) === 0)
const ROWS: [string, number][] = [
  ['Sink any ship', chance(h => sunk(h) >= 1)],
  ['Sink the big one', chance(h => h[0] === 4)],
  ['Sink two ships', chance(h => sunk(h) >= 2)],
  ['Sink three', chance(h => sunk(h) >= 3)],
  ['Sink all four', chance(allSunk)]
]
/** Which prizes the 94.4¢ comes from. */
const worth = (part: (h: Hits) => number): number => all.reduce((s, e) => s + e.p * part(e.hits), 0)
const shipPay = (h: Hits, down: boolean): number => h.reduce<number>((s, n, i) => s + ((n === SHIPS[i]!.length) === down ? SHIPS[i]!.pays[n]! : 0), 0)
const PARTS = [
  { label: 'Two or three hits', v: worth(h => shipPay(h, false)) },
  { label: 'Ships sunk', v: worth(h => shipPay(h, true)) },
  { label: 'Fleet bonuses', v: worth(h => FLEET_BONUS[sunk(h)]!) },
  { label: 'The house keeps', v: 1 - RETURN }
]
</script>

<template>
  <LearnPage
    title="What four missiles are worth"
    lead="You bet a dollar. Four missiles later, how much of it comes back?"
    :next="{ to: '/learn/extra', label: 'Next: the price of one more' }"
  >
    <LearnSection
      title="Most battles pay nothing"
      headline-label="Battles with no prize"
      :headline="`${(nothing * 100).toFixed(1)}%`"
    >
      <template #intuition>
        <p>The ships cover 12 of the 36 squares, so your first missile hits something one time in three. But one hit pays nothing. You need two on the same ship.</p>
        <p>These are the chances of doing better, worked out exactly:</p>
      </template>
      <table data-test="odds-table">
        <tbody>
          <tr
            v-for="[label, p] in ROWS"
            :key="label"
          >
            <th scope="row">
              {{ label }}
            </th><td>{{ oneIn(p) }}</td>
          </tr>
        </tbody>
      </table>
      <p class="text-neutral-300 leading-relaxed">
        That last one pays 564 bets. At a battle a minute, day and night, you would wait about 71 years for it.
      </p>
    </LearnSection>
    <LearnSection
      title="Where a dollar goes"
      headline-label="Paid back from each dollar"
      :headline="`${(RETURN * 100).toFixed(1)}¢`"
    >
      <template #intuition>
        <p>Add up every way a battle can end, each prize times its chance, and you get this:</p>
      </template>
      <div class="space-y-1">
        <BarRow
          v-for="p in PARTS"
          :key="p.label"
          :label="p.label"
          :value="`${(p.v * 100).toFixed(1)}¢`"
          :share="p.v"
          :color="p.label === 'The house keeps' ? '#f87171' : '#fbbf24'"
        />
      </div>
      <p class="text-neutral-300 leading-relaxed">
        Most of what comes back is small prizes. The enormous numbers on the board add only a few cents.
      </p>
    </LearnSection>
    <LearnSection title="How we know">
      <template #intuition>
        <p>
          Only one thing about the board matters: how many squares are left on each ship. That makes the game small enough for a computer to follow every possible battle to its end. The <NuxtLink
            class="underline text-amber-400"
            to="/lab"
          >War Room</NuxtLink> plays it out instead, and lands on the same figures.
        </p>
      </template>
    </LearnSection>
  </LearnPage>
</template>

<style scoped>
table { width: 100%; max-width: 420px; border-collapse: collapse; }
th, td { padding: 7px 4px; border-top: 1px solid #404040; font-variant-numeric: tabular-nums; }
th { text-align: left; font-weight: 500; }
td { text-align: right; font-weight: 700; color: #fff; }
</style>

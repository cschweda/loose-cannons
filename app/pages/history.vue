<script setup lang="ts">
import { computed, ref } from 'vue'
import { SHIPS, SIZE } from '~/engine/fleet'
import { useBattleStore } from '~/stores/battle'
import { dollars, signed } from '~/utils/money'
import { roomById } from '~/utils/rooms'

const PAGE = 50
const store = useBattleStore()
const shown = ref(PAGE)
const t = computed(() => store.totals)
const rows = computed(() => store.records.slice(-shown.value).toReversed().map((r) => {
  const { name, ships } = roomById(r.room)
  return {
    ...r, room: name, net: r.paid - r.bet - r.extra,
    hit: r.hits.reduce((sum, h) => sum + h, 0),
    lost: r.hits.flatMap((h, i) => h === SHIPS[i]!.length ? [ships[i]!] : []).join(', ') || 'None'
  }
}))
/** Where the dice have sent every missile. */
const fired = computed(() => store.rolls.reduce((sum, n) => sum + n, 0))
const most = computed(() => Math.max(1, ...store.rolls))
/** Money after each battle, as a line. */
const line = computed(() => {
  const m = store.records.map(r => r.after)
  if (m.length < 2) return null
  const top = Math.max(...m, store.brought, store.goal ?? 0) * 1.05
  const y = (v: number): number => 150 - v / top * 145
  return { d: m.map((v, i) => `${i ? 'L' : 'M'}${(i / (m.length - 1) * 600).toFixed(1)} ${y(v).toFixed(1)}`).join(''), start: y(store.brought), goal: store.goal === null ? null : y(store.goal) }
})
const luck = computed(() => t.value.paid - t.value.bet - t.value.extra + t.value.cost)
</script>

<template>
  <div class="px-4 py-8 max-w-[1000px] mx-auto space-y-6">
    <h1 class="text-4xl font-bold tracking-tight">
      <span class="text-amber-400">Your</span> battles
    </h1>
    <p
      v-if="t.battles === 0"
      class="text-neutral-300"
    >
      No battles yet this session. <NuxtLink
        class="underline text-amber-400"
        to="/battle"
      >Go and fight one</NuxtLink>.
    </p>
    <template v-else>
      <dl
        class="stats"
        data-test="stats"
      >
        <div><dt>Battles</dt><dd>{{ t.battles }}</dd></div>
        <div><dt>Bet in all</dt><dd>{{ dollars(t.bet) }}</dd></div>
        <div><dt>Extra missiles</dt><dd>{{ t.bought }} for {{ dollars(t.extra) }}</dd></div>
        <div><dt>Paid back</dt><dd>{{ dollars(t.paid) }}</dd></div>
        <div><dt>Battles that paid</dt><dd>{{ t.wins }}</dd></div>
        <div><dt>Ships sunk</dt><dd>{{ t.sunk }}</dd></div>
        <div><dt>Best battle</dt><dd>{{ signed(t.best) }}</dd></div>
        <div><dt>The house's cut</dt><dd>{{ signed(-t.cost) }}</dd></div>
        <div><dt>Your luck</dt><dd>{{ signed(luck) }}</dd></div>
        <div><dt>How you're doing</dt><dd>{{ signed(store.net) }}</dd></div>
      </dl>
      <figure v-if="line">
        <figcaption>Your money after each battle. White is what you brought{{ line.goal === null ? '' : ', green is your goal' }}.</figcaption>
        <svg
          viewBox="0 0 600 152"
          role="img"
          :aria-label="`Your money over ${store.records.length} battles, now ${dollars(store.money)}`"
        >
          <path
            :d="`M0 ${line.start}H600`"
            stroke="#fff"
            stroke-dasharray="4 5"
          />
          <path
            v-if="line.goal !== null"
            :d="`M0 ${line.goal}H600`"
            stroke="#4ade80"
            stroke-dasharray="4 5"
          />
          <path
            :d="line.d"
            fill="none"
            stroke="#fbbf24"
            stroke-width="3"
            stroke-linejoin="round"
          />
        </svg>
      </figure>
      <figure
        v-if="fired > 0"
        class="map"
      >
        <figcaption>Where the dice sent your {{ fired.toLocaleString('en-US') }} missiles. Every square is equally likely, so any pattern here is chance, and it won't tell you where to put a ship.</figcaption>
        <div
          class="sea"
          data-test="map"
        >
          <span
            v-for="(n, i) in store.rolls"
            :key="i"
            :style="{ background: `color-mix(in srgb, #92400e ${Math.round(n / most * 100)}%, #0c3a5a)` }"
          ><small>{{ 'ABCDEF'[Math.floor(i / SIZE)] }}{{ i % SIZE + 1 }}</small> {{ n }}</span>
        </div>
      </figure>
      <div class="overflow-x-auto">
        <table data-test="battles">
          <thead>
            <tr>
              <th
                v-for="h in ['Battle', 'Bet', 'Extra', 'Shots', 'Hits', 'Sunk', 'Paid', 'Result', 'Money', 'Point', 'Fleet worth', 'Room']"
                :key="h"
                scope="col"
              >
                {{ h }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in rows"
              :key="r.id"
            >
              <td>{{ r.id }}</td>
              <td>{{ dollars(r.bet) }}</td>
              <td>{{ r.bought === 0 ? '—' : `${r.bought} for ${dollars(r.extra)}` }}</td>
              <td>{{ r.shots }}</td>
              <td>{{ r.hit }}</td>
              <td>{{ r.lost }}</td>
              <td>{{ dollars(r.paid) }}</td>
              <td :class="{ up: r.net > 0, down: r.net < 0 }">
                {{ signed(r.net) }}
              </td>
              <td>{{ dollars(r.after) }}</td>
              <td>{{ r.point ?? '—' }}</td>
              <td>{{ r.worth === null ? '—' : `${(r.worth * 100).toFixed(1)}¢` }}</td>
              <td>{{ r.room }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <button
        v-if="store.records.length > shown"
        type="button"
        class="more"
        @click="shown += PAGE"
      >
        Show {{ Math.min(PAGE, store.records.length - shown) }} more
      </button>
      <p class="text-sm text-neutral-400">
        Kept only in this browser. The totals count the whole session; the list keeps its last 500 battles.
      </p>
    </template>
  </div>
</template>

<style scoped>
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
.stats div, figure { padding: 12px 14px; border: 1px solid #404040; border-radius: 12px; background: #171717; }
dt, figcaption { font-size: 14px; }
dd { color: #fff; font-size: 22px; font-weight: 700; font-variant-numeric: tabular-nums; }
svg { display: block; width: 100%; height: auto; margin-top: 8px; }
table { width: 100%; min-width: 860px; border-collapse: collapse; font-size: 15px; font-variant-numeric: tabular-nums; }
th, td { padding: 8px 10px; border-top: 1px solid #333; text-align: left; }
thead th { border: 0; font-size: 13px; }
.sea { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; max-width: 460px; margin-top: 10px; }
.sea span { padding: 6px 2px; border-radius: 6px; color: #fff; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
.sea small { display: block; font-size: 11px; font-weight: 500; }
.up { color: #4ade80; }
.down { color: #fca5a5; }
.more { min-height: 44px; padding: 4px 22px; border: 1px solid #fbbf24; border-radius: 22px; color: #fbbf24; cursor: pointer; }
.more:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
</style>

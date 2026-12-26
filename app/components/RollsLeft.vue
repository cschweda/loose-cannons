<!-- How many rolls are left in this battle. Each missile is one roll of the dice; a hit gives
     it back, and up to five more can be bought once they are gone. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { MAX_BOUGHT, MISSILES } from '~/engine/fleet'
import { MAX_ROLLS, swing } from '~/engine/house'
import { useBattleStore } from '~/stores/battle'

const store = useBattleStore()
/** the one in the air has been rolled already */
const left = computed(() => store.phase === 'result' ? 0 : store.missiles - (store.inAir === null ? 0 : 1))
const slots = computed(() => store.house ? MAX_ROLLS : MISSILES)
/** what the last roll did to the count, for a moment */
const note = ref('')
const cost = ref(false)
let timer = 0
watch(() => store.shots.length, (now, before) => {
  window.clearTimeout(timer)
  const l = store.landed
  const by = store.house && l ? swing(l.square, l.what === 'hit') : 0
  cost.value = by < 0
  note.value = now <= before || l === null || store.phase !== 'firing' ? '' : by === 2 ? 'Double six! +2' : by === 1 ? 'Doubles! +1' : by < 0 ? 'Seven! −1' : l.what === 'hit' ? 'Free roll!' : ''
  if (note.value !== '') timer = window.setTimeout(() => (note.value = ''), 1700)
})
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div
    class="rolls"
    :class="{ last: store.phase === 'firing' && left <= 1, none: left === 0 && store.inAir === null }"
    role="img"
    :aria-label="`${left} ${left === 1 ? 'roll' : 'rolls'} left. ${store.bought} of ${MAX_BOUGHT} extra bought.`"
    data-test="missiles"
  >
    <b
      :key="left"
      class="count"
    >{{ left }}</b>
    <span class="side">
      <span
        class="title"
        :class="{ free: note !== '' && !cost, cost: note !== '' && cost }"
      >{{ note !== '' ? note : left === 1 ? 'Roll left' : 'Rolls left' }}</span>
      <span class="rack">
        <i
          v-for="k in slots"
          :key="k"
          :class="{ gone: k > left }"
        />
      </span>
    </span>
    <span class="extra">
      <span>Extra</span>
      <span class="pips"><i
        v-for="k in MAX_BOUGHT"
        :key="k"
        :class="{ used: k <= store.bought }"
      /></span>
      <span>{{ store.bought }} of {{ MAX_BOUGHT }}</span>
    </span>
  </div>
</template>

<style scoped>
.rolls { display: flex; align-items: center; gap: 12px; padding: 6px 14px; border: 3px solid var(--trim); border-radius: 12px; background: #080405; color: #fff; }
.count { min-width: 1ch; color: #ffb84a; font: 700 46px/1 Orbitron, monospace; text-align: center; text-shadow: 0 0 12px #ff8a00b0; animation: flip .4s ease-out; }
.side { display: grid; gap: 5px; }
.title { font: 14px/1 Bungee, sans-serif; white-space: nowrap; }
.free { color: #9af0c0; animation: flip .4s ease-out; }
.cost { color: #ffb3a6; animation: flip .4s ease-out; }
.side { min-width: 128px; }
.rack { display: flex; gap: 6px; }
.rack i { width: 13px; height: 25px; border-radius: 7px 7px 3px 3px; background: linear-gradient(90deg, #a50f26, #ff7a6a, #a50f26); transition: transform .3s, opacity .3s; }
.rack i.gone { background: #ffffff2e; transform: scale(.8); }
.extra { display: grid; justify-items: center; gap: 5px; padding-left: 12px; border-left: 1px solid #ffffff40; font-size: 12px; line-height: 1; white-space: nowrap; }
.pips { display: flex; gap: 4px; }
.pips i { width: 9px; height: 9px; border: 1.5px solid #ffe27a; border-radius: 50%; }
.pips .used { background: #ffe27a; }
.last { border-color: #ff5a48; background: #4a0a14; }
.none .count { color: #d9c9cf; text-shadow: none; }
@keyframes flip { from { transform: scale(1.6); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .count, .free, .cost { animation: none; } .rack i { transition: none; } }
</style>

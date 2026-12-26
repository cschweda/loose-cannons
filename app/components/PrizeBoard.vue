<!-- What each ship pays, in money, and how far along you are. -->
<script setup lang="ts">
import { computed } from 'vue'
import { FLEET_BONUS, hitChance, SHIPS, SQUARES, sunk } from '~/engine/fleet'
import { useBattleStore } from '~/stores/battle'
import { oneIn, short } from '~/utils/money'
import { roomById } from '~/utils/rooms'

const store = useBattleStore()
const rows = computed(() => SHIPS.map((s, i) => {
  const n = store.hits[i]!
  return {
    i, name: roomById(store.room).ships[i]!, length: s.length, n, sunk: n === s.length,
    pays: s.pays.flatMap((p, h) => p > 0 ? [{ label: h === s.length ? 'Sunk' : `${h} hits`, amount: short(p * store.bet), on: h === n, big: h === s.length }] : []),
    chance: n === s.length ? null : (s.length - n) / SQUARES
  }
}))
const down = computed(() => sunk(store.hits))
</script>

<template>
  <div class="board">
    <ul data-test="prizes">
      <li
        v-for="r in rows"
        :key="r.i"
        :class="{ sunk: r.sunk }"
      >
        <div class="who">
          <b>{{ r.name }}</b>
          <span
            class="pips"
            role="img"
            :aria-label="`${r.n} of ${r.length} hit`"
          ><i
            v-for="k in r.length"
            :key="k"
            :class="{ hit: k <= r.n }"
          /></span>
        </div>
        <div class="pays">
          <span
            v-for="p in r.pays"
            :key="p.label"
            :class="{ on: p.on, big: p.big }"
          >{{ p.label }} <strong>{{ p.amount }}</strong></span>
          <em v-if="store.xray">{{ r.chance === null ? 'Gone' : oneIn(r.chance) }}</em>
        </div>
      </li>
    </ul>
    <div class="fleet">
      <b class="sr-only">Extra for sinking</b>
      <span
        v-for="n in [2, 3, 4]"
        :key="n"
        :class="{ on: down === n }"
      >{{ n === 4 ? 'All 4' : `Sink ${n}` }} <strong>{{ short(FLEET_BONUS[n]! * store.bet) }}</strong></span>
    </div>
    <p
      v-if="store.xray"
      class="xray"
      data-test="xray-line"
    >
      Green is the chance of a hit on that ship. On any ship: {{ (hitChance(store.hits) * 100).toFixed(1) }}%. A dollar bet pays back 94.4¢, a dollar of extra missiles 88¢.
    </p>
  </div>
</template>

<style scoped>
.board { display: grid; gap: 5px; color: #fff; }
ul { display: grid; gap: 5px; }
li, .fleet { padding: 5px 10px; border: 2px solid #ffffff33; border-radius: 11px; background: #ffffff0f; }
.sunk { border-color: #ffe27a; background: #3a2708; }
.who { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.who b { font: 15px/1.2 Bungee, sans-serif; }
.pips { display: flex; gap: 4px; }
.pips i { width: 16px; height: 16px; border: 2px solid #ffffffa0; border-radius: 50%; }
.pips .hit { border-color: #ffe27a; background: radial-gradient(circle, #fff6c0, #ff8a1f 55%, #e0301f); }
.pays, .fleet { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin-top: 4px; font-size: 13px; }
.fleet { margin: 0; justify-content: space-between; }
.fleet b { font-size: 14px; }
.pays span, .fleet span { padding: 2px 8px; border-radius: 8px; background: #14060c; white-space: nowrap; }
strong { margin-left: 3px; color: #ffb84a; font: 700 15px/1.2 Orbitron, monospace; }
.pays .on, .fleet .on { background: #ffe27a; color: #2a1408; font-weight: 700; }
.on strong { color: #2a1408; }
em { margin-left: auto; font-style: normal; color: #9af0c0; }
.xray { margin-top: 0; font-size: 13px; color: #9af0c0; }
</style>

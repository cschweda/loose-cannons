<!-- Three regulars, one habit each, and what the habit has done for them. -->
<script setup lang="ts">
import { ADMIRALS } from '~/engine/plans'
import { useBattleStore } from '~/stores/battle'
import { signed } from '~/utils/money'

const store = useBattleStore()
</script>

<template>
  <section
    class="bar"
    aria-labelledby="bar-h"
  >
    <h2 id="bar-h">
      The other admirals
    </h2>
    <p>Each bets $5 on a battle of their own whenever you fight one.</p>
    <ul>
      <li
        v-for="(a, i) in ADMIRALS"
        :key="a.plan"
      >
        <div><b>{{ a.name }}</b> <span>{{ a.creed }}</span></div>
        <strong
          :class="{ up: store.admirals[i]! > 0 }"
          :data-test="`admiral-${a.plan}`"
        >{{ signed(store.admirals[i]!) }}</strong>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.bar { padding: 12px 14px; border-radius: 14px; background: #12060cf2; color: #fff; }
h2 { color: var(--trim); font: 20px/1.1 Bungee, sans-serif; }
p { margin: 4px 0 8px; font-size: 14px; }
ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 6px 22px; }
li { display: flex; align-items: center; gap: 10px; min-height: 40px; border-top: 1px solid #ffffff26; }
li div { flex: 1; min-width: 0; font-size: 15px; line-height: 1.2; }
li span { display: block; font-size: 13px; color: #d9c9cf; }
strong { min-width: 74px; text-align: right; font-variant-numeric: tabular-nums; color: #ffb3a6; }
.up { color: #9af0c0; }
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import LearnPage from '~/components/learn/LearnPage.vue'
import LearnSection from '~/components/learn/LearnSection.vue'
import type { Hits } from '~/engine/fleet'
import { allSunk, hitChance, missilePrice, missileWorth, prize, SHIPS } from '~/engine/fleet'
import { dollars } from '~/utils/money'

const BET = 500
const NAMES = ['The 4-square ship', 'A 3-square ship', 'The other 3-square ship', 'The 2-square ship']
const at = ref([3, 0, 0, 0])
const hits = computed(() => at.value as unknown as Hits)
const over = computed(() => allSunk(hits.value))
const price = computed(() => missilePrice(hits.value, BET))
const worth = computed(() => missileWorth(hits.value) * BET)
</script>

<template>
  <LearnPage
    title="The price of one more"
    lead="Your missiles are gone, and one ship is a single hit from sinking. The machine has an offer."
    :next="{ to: '/learn/placing', label: 'Next: where to hide your fleet' }"
  >
    <LearnSection
      title="Set up a board"
      headline-label="One more missile, on a $5 bet"
      :headline="over ? 'Nothing left to hit' : dollars(price)"
    >
      <template #intuition>
        <p>Choose how many times each ship has been hit. The price follows.</p>
      </template>
      <div class="ships">
        <label
          v-for="(name, i) in NAMES"
          :key="name"
        >{{ name }}
          <select
            v-model.number="at[i]"
            :data-test="`hits-${i}`"
          >
            <option
              v-for="n in SHIPS[i]!.length + 1"
              :key="n"
              :value="n - 1"
            >{{ n - 1 === SHIPS[i]!.length ? 'Sunk' : n === 1 ? 'Not hit' : `${n - 1} hit${n === 2 ? '' : 's'}` }}</option>
          </select>
        </label>
      </div>
      <dl v-if="!over">
        <div><dt>You have won so far</dt><dd>{{ dollars(prize(hits) * BET) }}</dd></div>
        <div><dt>Chance the missile hits any ship</dt><dd>{{ (hitChance(hits) * 100).toFixed(1) }}%</dd></div>
        <div>
          <dt>What it adds, on average</dt><dd data-test="worth">
            {{ dollars(worth) }}
          </dd>
        </div>
        <div><dt>What it costs</dt><dd>{{ dollars(price) }}</dd></div>
      </dl>
    </LearnSection>
    <LearnSection title="Always 12% too much">
      <template #intuition>
        <p>Try any board you like. The price moves from pennies to many times your bet, but it is always the missile's worth and then some. For each dollar you spend on one, 88 cents comes back in the long run.</p>
        <p>The first four missiles are a better deal: they return 94.4 cents. So the extra ones are the most expensive thing on the table, and they are sold at the moment you most want one.</p>
      </template>
    </LearnSection>
    <LearnSection title="But it's so close">
      <template #intuition>
        <p>A ship with one square left is one square out of 36. The dice can't see that it's nearly gone. The missile will find that square about 3 times in 100.</p>
        <p>Because that one hit would pay so much, the price is high. You aren't paying for a good chance. You're paying for a big prize on a poor one.</p>
        <p>If you like the thrill, buy one and enjoy it. Just don't buy one to win back what the last one cost.</p>
      </template>
    </LearnSection>
    <LearnSection title="Where the 12% comes from">
      <template #intuition>
        <p>The maker doesn't publish how it sets its prices. This figure is what <a href="https://minivelvetgames.com/fleet-strike/destroyer-naval-strike">one careful write-up</a> of the casino machine reports, and we use the same.</p>
      </template>
    </LearnSection>
  </LearnPage>
</template>

<style scoped>
.ships { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; }
label { display: grid; gap: 4px; font-size: 14px; }
select { min-height: 44px; padding: 4px 12px; border: 1px solid #737373; border-radius: 8px; background: #0a0a0a; color: #fff; font-size: 16px; }
select:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
dl div { display: flex; justify-content: space-between; gap: 12px; padding: 7px 0; border-top: 1px solid #404040; }
dd { font-weight: 700; color: #fff; font-variant-numeric: tabular-nums; }
a { color: #fbbf24; text-decoration: underline; text-underline-offset: 3px; }
</style>

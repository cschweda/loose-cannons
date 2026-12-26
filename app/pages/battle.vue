<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type SeaTable from '~/components/SeaTable.vue'
import { useWall } from '~/composables/useWall'
import { hitChance, SHIPS } from '~/engine/fleet'
import { FLEETS } from '~/engine/fleets'
import { oneShort } from '~/engine/plans'
import { useBattleStore } from '~/stores/battle'
import { useTrophyStore } from '~/stores/trophies'
import { HELLO, pointCall } from '~/utils/caller'
import { play } from '~/utils/casinoAudio'
import { BETS, dollars, short } from '~/utils/money'
import { roomById, ROOMS } from '~/utils/rooms'

const store = useBattleStore()
const trophies = useTrophyStore()
const wall = useWall(() => store.room)
const room = computed(() => roomById(store.room))
const hello = (): string => store.house ? pointCall(store.point) : HELLO
const said = ref(store.phase === 'placing' ? hello() : store.phase === 'result' ? 'That battle is over. Ready for the next one?' : 'The battle is still on.')
const table = ref<InstanceType<typeof SeaTable> | null>(null)
const tableEl = ref<HTMLElement | null>(null)
const actEl = ref<HTMLElement | null>(null)
const held = ref<number | null>(null)
/** the "you made your goal" note, until it is waved away */
const kept = ref(false)
const spent = computed(() => store.bet + store.extra)
const paid = computed(() => store.phase === 'result' ? store.records.at(-1)?.paid ?? 0 : store.prize)
const close = computed(() => SHIPS.findIndex((s, i) => store.hits[i] === s.length - 1))

let timer = 0
function fire(): void {
  window.clearTimeout(timer)
  if (store.phase !== 'firing' || store.inAir !== null) return
  store.fire()
}
/** Rapid fire: the next one goes by itself. */
function onLanded(): void {
  if (store.rapid && store.phase === 'firing') timer = window.setTimeout(fire, 240)
}
function begin(): void {
  if (store.phase === 'result') {
    store.next()
    if (store.house) { // a new point: the ships may need to move
      said.value = hello()
      play('dice', 2)
      return
    }
  }
  held.value = null
  store.start()
  if (store.phase !== 'firing') return
  // on a phone the buttons are below the sea: bring the battle back into view
  if (window.innerWidth <= 1020) tableEl.value?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  fire()
}
function buy(): void {
  store.buy()
  trophies.earn('extra')
  play('coins', 2)
  fire()
}
function stop(): void {
  if (oneShort(store.hits)) trophies.earn('declined')
  store.settle()
}
function rearrange(): void {
  store.next()
  said.value = hello()
}
function main(): void {
  if (store.over) return
  if (store.phase === 'placing') begin()
  else if (store.phase === 'firing') fire()
  else if (store.phase === 'result' && store.money >= BETS[0] && !(store.made && !kept.value)) begin()
}
/** How well the fleet was placed, once it is over. */
const placed = computed(() => {
  const r = store.records.at(-1)
  return store.phase === 'result' && r?.point && r.worth !== null ? { worth: `${(r.worth * 100).toFixed(1)}¢`, best: `${(FLEETS[r.point].best * 100).toFixed(1)}¢`, point: r.point } : null
})
/** X-ray only: a look at the answer. */
function bestSpot(): void {
  store.layout = FLEETS[store.point].layout.map(p => ({ ...p }))
  held.value = null
  store.save()
}
watch(() => store.phase, (phase) => {
  // on a phone the buttons can be below the edge: show them when there is something to decide
  if ((phase === 'offer' || phase === 'result') && window.innerWidth <= 1020) void nextTick(() => actEl.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  if (phase !== 'result') return
  if (paid.value > spent.value) play(paid.value >= spent.value * 8 ? 'bigWin' : 'win')
  else play(paid.value === spent.value ? 'push' : 'lose') // less than you spent is a loss
})
function again(): void {
  kept.value = false
  store.newSession(store.room, store.goal)
  said.value = hello()
}
const ARROWS: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
function onKey(e: KeyboardEvent): void {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  const el = e.target as HTMLElement | null
  if (el?.closest('input, select, textarea')) return
  const way = ARROWS[e.key]
  if (store.phase === 'placing' && held.value !== null && (way || e.key.toLowerCase() === 'r')) {
    e.preventDefault()
    if (way) table.value?.nudge(held.value, ...way)
    else table.value?.turn(held.value)
  } else if ((e.key === ' ' || e.key === 'Enter') && !el?.closest('button, a')) {
    e.preventDefault()
    main()
  }
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  trophies.merge()
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.clearTimeout(timer)
})
</script>

<template>
  <div
    class="page"
    :style="wall"
  >
    <h1 class="sr-only">
      {{ room.name }}
    </h1>
    <MoneyBar @home="store.goHome()" />
    <div class="cols">
      <div class="left">
        <div ref="tableEl">
          <SeaTable
            ref="table"
            v-model:held="held"
            @call="said = $event"
            @landed="onLanded"
          />
        </div>
        <div class="status">
          <RollsLeft />
          <p
            class="caller"
            aria-live="polite"
            data-test="caller"
          >
            {{ said }}
          </p>
        </div>
      </div>

      <div class="right">
        <GoingHome
          v-if="store.over"
          @again="again"
          @setup="navigateTo('/')"
        />
        <template v-else>
          <div
            v-if="store.made && !kept"
            class="note"
            data-test="made"
          >
            <b>You made your {{ short(store.goal!) }}!</b> The surest way to keep it is to go home now.
            <div>
              <button
                type="button"
                @click="store.goHome()"
              >
                Go home with {{ dollars(store.money) }}
              </button>
              <button
                type="button"
                class="plain"
                @click="kept = true"
              >
                Keep playing
              </button>
            </div>
          </div>
          <div
            v-else-if="store.broke"
            class="note"
            data-test="broke"
          >
            <b>You can't cover another battle.</b>
            <div>
              <button
                type="button"
                @click="store.goal === null ? store.addMoney() : store.goHome()"
              >
                {{ store.goal === null ? 'Add $100' : 'See how it went' }}
              </button>
            </div>
          </div>
          <div class="tools">
            <h2>Prizes for a {{ short(store.bet) }} bet</h2>
            <button
              type="button"
              role="switch"
              :aria-checked="store.xray"
              data-test="xray"
              @click="store.xray = !store.xray"
            >
              X-ray {{ store.xray ? 'on' : 'off' }}
            </button>
            <button
              type="button"
              role="switch"
              :aria-checked="store.rapid"
              data-test="rapid"
              @click="store.rapid = !store.rapid"
            >
              Rapid fire {{ store.rapid ? 'on' : 'off' }}
            </button>
          </div>
          <PrizeBoard />

          <template v-if="store.phase === 'placing'">
            <div
              class="place"
              role="group"
              aria-label="Move a ship"
            >
              <button
                v-for="(name, i) in room.ships"
                :key="name"
                type="button"
                :aria-pressed="held === i"
                :data-test="`ship-${i}`"
                @click="held = held === i ? null : i"
              >
                {{ name }}
              </button>
              <template v-if="held !== null">
                <button
                  v-for="[label, sign, dr, dc] in ([['Up', '↑', -1, 0], ['Down', '↓', 1, 0], ['Left', '←', 0, -1], ['Right', '→', 0, 1]] as const)"
                  :key="label"
                  type="button"
                  :aria-label="label"
                  :data-test="`move-${label}`"
                  @click="table?.nudge(held, dr, dc)"
                >
                  {{ sign }}
                </button>
                <button
                  type="button"
                  data-test="turn"
                  @click="table?.turn(held)"
                >
                  Turn
                </button>
              </template>
              <button
                v-else
                type="button"
                data-test="shuffle"
                @click="store.shuffle()"
              >
                Shuffle all
              </button>
              <button
                v-if="held === null && store.house && store.xray"
                type="button"
                data-test="best-spot"
                @click="bestSpot"
              >
                Show the best spot
              </button>
            </div>
            <fieldset class="bets">
              <legend class="sr-only">
                Bet per battle
              </legend>
              <label
                v-for="b in BETS"
                :key="b"
                :class="{ on: store.bet === b, off: b > store.money }"
              >
                <input
                  type="radio"
                  name="bet"
                  :value="b"
                  :checked="store.bet === b"
                  :disabled="b > store.money"
                  :data-test="`bet-${b}`"
                  @change="store.setBet(b)"
                >{{ short(b) }}
              </label>
            </fieldset>
          </template>

          <div
            v-else
            class="rack"
          >
            <span>{{ store.phase === 'result' ? 'Paid' : 'Won so far' }} <b data-test="prize">{{ dollars(paid) }}</b></span>
          </div>

          <div
            v-if="store.phase === 'offer'"
            class="offer"
            data-test="offer"
          >
            <b>One more for {{ dollars(store.price) }}?</b>
            <p>
              It hits something {{ Math.round(hitChance(store.hits) * 100) }}% of the time.
              <template v-if="close >= 0">
                {{ room.ships[close] }} is one hit from sinking, and the chance of that hit is 1 in 36.
              </template>
            </p>
            <p
              v-if="store.xray"
              class="xray"
              data-test="worth"
            >
              On average it's worth {{ dollars(store.worth) }}. The house keeps the rest.
            </p>
          </div>
          <p
            v-if="store.phase === 'result'"
            class="paid"
            :class="{ win: paid > spent }"
            data-test="paid"
          >
            <template v-if="paid === 0">
              No prize this time. You spent {{ dollars(spent) }}.
            </template>
            <template v-else-if="paid >= spent">
              You win {{ dollars(paid) }}. You spent {{ dollars(spent) }}.
            </template>
            <template v-else>
              You win {{ dollars(paid) }}, but you spent {{ dollars(spent) }}. That's a loss.
            </template>
          </p>

          <p
            v-if="placed"
            class="placed"
            data-test="placed"
          >
            Your fleet was worth {{ placed.worth }} of each dollar. The best spot for a {{ placed.point }}: {{ placed.best }}.
          </p>

          <div
            ref="actEl"
            class="act"
          >
            <template v-if="store.phase === 'offer'">
              <button
                type="button"
                class="plain"
                data-test="buy"
                @click="buy"
              >
                Buy it: {{ dollars(store.price) }}
              </button>
              <button
                type="button"
                class="start"
                data-test="stop"
                @click="stop"
              >
                {{ store.prize > 0 ? `Take ${dollars(store.prize)}` : 'Stop here' }}
              </button>
            </template>
            <template v-else>
              <button
                v-if="store.phase === 'result' && !store.house"
                type="button"
                class="plain"
                data-test="rearrange"
                @click="rearrange"
              >
                Change bet or ships
              </button>
              <button
                type="button"
                class="start"
                data-test="start"
                :disabled="store.inAir !== null || (store.phase !== 'firing' && store.money < BETS[0])"
                @click="store.phase === 'firing' ? fire() : begin()"
              >
                {{ store.phase === 'firing' ? (store.inAir === null ? 'Fire!' : 'Fire away…') : store.phase === 'result' ? (store.house ? 'Roll a new point' : 'Battle again') : `Battle for ${short(store.bet)}` }}
              </button>
            </template>
          </div>
          <p class="keys">
            {{ store.phase === 'placing' ? 'Drag a ship to move it, click it to turn it. Space starts.' : 'Space fires. It never buys.' }}
          </p>
        </template>
      </div>
    </div>
    <OtherAdmirals />
    <nav
      class="rooms"
      aria-label="Other rooms"
    >
      <span>Move to</span>
      <button
        v-for="r in ROOMS.filter(x => x.id !== store.room)"
        :key="r.id"
        type="button"
        :disabled="store.inAir !== null"
        :data-test="`move-${r.id}`"
        @click="store.moveTo(r.id)"
      >
        {{ r.name }}
      </button>
      <span>Your money and your battle come with you.</span>
    </nav>
  </div>
</template>

<style scoped>
.page { min-height: 100%; padding: 12px; display: grid; gap: 12px; align-content: start; justify-content: center; grid-template-columns: minmax(0, 1500px); color: #fff; }
.cols { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 12px; align-items: start; }
.left { display: grid; gap: 8px; width: 100%; max-width: calc((100vh - 250px) * 1.389); min-width: min(100%, 560px); margin: 0 auto; }
.right { display: grid; gap: 8px; padding: 10px 12px; border-radius: 16px; background: #12060cf2; }
.status { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px; }
.caller { min-height: 46px; display: grid; place-items: center; padding: 6px 12px; border-radius: 10px; background: #050807; color: #ffb84a; font: 700 clamp(15px, 1.5vw, 19px)/1.25 Orbitron, monospace; text-align: center; }
h2 { font: 17px/1.2 Bungee, sans-serif; color: var(--trim); }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.tools h2 { flex: 1 0 auto; }
.tools button, .rooms button { min-height: 32px; padding: 3px 12px; border: 1.5px solid #ffffff70; border-radius: 17px; font-size: 13px; font-weight: 600; cursor: pointer; }
.tools [aria-checked=true] { border-color: #9af0c0; color: #9af0c0; }
.act { scroll-margin: 14px; display: flex; gap: 8px; }
.act button, .note button { min-height: 52px; padding: 6px 14px; border-radius: 28px; font-weight: 700; cursor: pointer; }
.start { flex: 1; background: linear-gradient(#d8332e, #a50f26); border: 3px solid #ffd98a; font: 19px/1 Bungee, sans-serif !important; box-shadow: 0 4px 0 #5a0814; }
.start:active { transform: translateY(3px); box-shadow: none; }
.plain { border: 2px solid #ffffff80; }
.note .plain { border-color: #2a1410; }
button:disabled { opacity: .55; cursor: default; }
button:hover:not(:disabled) { filter: brightness(1.15); }
button:focus-visible, a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.paid { padding: 9px 12px; border-radius: 10px; background: #3a2028; font-size: 16px; font-weight: 600; }
.win { background: #ffe27a; color: #2a1408; }
.placed { font-size: 14px; }
.xray { font-size: 14px; color: #9af0c0; }
a { text-decoration: underline; text-underline-offset: 3px; }
.keys { font-size: 13px; color: #d9c9cf; }
.note { padding: 12px 14px; border-radius: 12px; background: #ffe27a; color: #2a1408; font-size: 16px; }
.note b { font-size: 19px; }
.note div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.note button:not(.plain) { background: #a01228; color: #fff; }
.note button:focus-visible { outline-color: #14060c; }
.rooms { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 14px; border-radius: 12px; background: #12060cf2; font-size: 14px; }
.rack { display: flex; align-items: center; justify-content: flex-end; gap: 10px; flex-wrap: wrap; font-size: 15px; }
.rack b { font: 22px/1 Bungee, sans-serif; color: #ffe27a; font-variant-numeric: tabular-nums; }
.rack span { display: flex; align-items: center; gap: 7px; }
.bets { display: flex; gap: 6px; }
.bets label { position: relative; flex: 1; padding: 9px 2px; border: 2px solid #ffffff55; border-radius: 11px; text-align: center; font-weight: 700; font-size: 15px; cursor: pointer; }
.bets label.on { border-color: #ffe27a; background: #3a2708; }
.bets label.off { opacity: .45; cursor: default; }
.bets label:has(:focus-visible) { outline: 3px solid #fff; outline-offset: 2px; }
.bets input { position: absolute; opacity: 0; }
.place { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 14px; }
.place button { min-height: 36px; min-width: 38px; padding: 3px 11px; border: 1.5px solid #ffffff70; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; }
.place [aria-pressed=true] { border-color: #ffe27a; background: #3a2708; }
.offer { padding: 10px 12px; border: 3px solid var(--trim); border-radius: 12px; background: #2a1020; font-size: 15px; line-height: 1.4; }
.offer b { font-size: 18px; }
@media (max-width: 1020px) { .cols { grid-template-columns: minmax(0, 1fr); } .right .tools { order: 8; } .right .board { order: 9; } .keys { display: none; }  }
@media (max-width: 640px) { .page { padding: 8px; gap: 8px; } .right { padding: 8px; } .keys { display: none; } .status { grid-template-columns: minmax(0, 1fr); } .caller { min-height: 58px; } .tools h2 { flex-basis: 100%; } }
</style>

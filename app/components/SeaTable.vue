<!-- The table. Shows the shot the store has drawn, and lets you move the ships before the battle. -->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Place } from '~/engine/battle'
import { SHIPS } from '~/engine/fleet'
import { POINT_PAYS } from '~/engine/house'
import { squaresOf, useBattleStore } from '~/stores/battle'
import { useTrophyStore } from '~/stores/trophies'
import { call, houseCall } from '~/utils/caller'
import { play } from '~/utils/casinoAudio'
import { short } from '~/utils/money'
import { roomById } from '~/utils/rooms'
import type { Scene } from '~/utils/seaArt'
import { CELL, CLOSE, DICE_STOP, drawSea, forgetPaintings, H, LANDS, SEA_X, SEA_Y, W } from '~/utils/seaArt'

const SHOT_MS = 2_300
const RAPID_MS = 900
/** Narrower than this, the sides of the room are left out. */
const PHONE = 620

const store = useBattleStore()
const trophies = useTrophyStore()
const emit = defineEmits<{ call: [text: string], landed: [] }>()
const held = defineModel<number | null>('held', { required: true })
const canvas = ref<HTMLCanvasElement | null>(null)
const close = ref(false)
const room = computed(() => roomById(store.room))

let ctx: CanvasRenderingContext2D | null = null
let [scale, frame, started, blastAt, dropped] = [1, 0, 0, 0, false]
let blast: Omit<NonNullable<Scene['blast']>, 'age'> | null = null
const still = window.matchMedia('(prefers-reduced-motion: reduce)')
let size: ResizeObserver | null = null

function fit(): void {
  const c = canvas.value
  if (c === null) return
  close.value = (c.parentElement?.clientWidth ?? W) < PHONE
  const wide = close.value ? CLOSE.w : W
  scale = Math.min(2, (c.parentElement?.clientWidth ?? W) / wide * Math.min(2, window.devicePixelRatio || 1)) || 1
  c.width = Math.round(wide * scale)
  c.height = Math.round(H * scale)
  paint(performance.now())
}
function paint(now: number): void {
  if (ctx === null) return
  const flight = store.inAir === null ? null : { square: store.inAir, t: Math.min(1, (now - started) / (store.rapid ? RAPID_MS : SHOT_MS)) }
  drawSea(ctx, scale, {
    room: room.value, point: store.house ? { n: store.point, made: store.pointMade } : null, layout: store.layout, shots: store.shots, clock: now / 1000, calm: still.matches, flight,
    blast: blast === null ? null : { ...blast, age: (now - blastAt) / 1000 }, held: store.phase === 'placing' ? held.value : null
  }, close.value ? CLOSE.x : 0)
}
function land(now: number): void {
  store.land()
  const l = store.landed!
  blast = { square: l.square, kind: l.what, sank: l.sank }
  blastAt = now
  emit('call', store.house ? houseCall(room.value, l, short(POINT_PAYS[store.point] * store.bet)) : call(room.value, l, store.rolls[l.square]! + store.shots.length))
  play(l.what === 'hit' ? 'crash' : 'splash')
  if (l.point) play('coins', 3)
  emit('landed')
}
function tick(now: number): void {
  frame = requestAnimationFrame(tick)
  if (document.hidden) return
  if (blast !== null && now - blastAt > 2100) blast = null
  if (store.inAir !== null) {
    const t = (now - started) / (store.rapid ? RAPID_MS : SHOT_MS)
    if (!dropped && t >= DICE_STOP) {
      dropped = true
      play('cannon')
    }
    if (t >= LANDS) land(now)
  }
  // without motion, only paint while something is happening
  if (!still.matches || store.inAir !== null || blast !== null) paint(now)
}

// ── Moving a ship ───────────────────────────────────────────────────────────
let grab: { ship: number, row: number, col: number, moved: boolean } | null = null
function squareUnder(e: PointerEvent): { row: number, col: number } | null {
  const r = canvas.value!.getBoundingClientRect()
  const wide = close.value ? CLOSE.w : W
  const x = (e.clientX - r.left) / r.width * wide + (close.value ? CLOSE.x : 0) - SEA_X
  const y = (e.clientY - r.top) / r.height * H - SEA_Y
  const [row, col] = [Math.floor(y / CELL), Math.floor(x / CELL)]
  return row >= 0 && row < 6 && col >= 0 && col < 6 ? { row, col } : null
}
function put(ship: number, to: Place): boolean {
  const ok = store.place(ship, to)
  if (ok) trophies.earn('placed')
  return ok
}
function onDown(e: PointerEvent): void {
  if (store.phase !== 'placing' || store.over) return
  const at = squareUnder(e)
  const ship = at === null ? -1 : SHIPS.findIndex((_, i) => squaresOf(store.layout, i).includes(at.row * 6 + at.col))
  held.value = ship < 0 ? null : ship
  if (at === null || ship < 0) return
  const p = store.layout[ship]!
  grab = { ship, row: at.row - p.row, col: at.col - p.col, moved: false }
  canvas.value!.setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent): void {
  const at = grab === null ? null : squareUnder(e)
  if (grab === null || at === null) return
  const p = store.layout[grab.ship]!
  const to = { row: at.row - grab.row, col: at.col - grab.col, down: p.down }
  if (to.row === p.row && to.col === p.col) return
  grab.moved = true
  put(grab.ship, to)
}
function onUp(): void {
  if (grab !== null && !grab.moved) turn(grab.ship)
  grab = null
}
/** Turns a ship where it lies, or as near as there is room. */
function turn(ship: number): void {
  const p = store.layout[ship]!
  for (const [dr, dc] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]] as const) if (put(ship, { row: p.row + dr, col: p.col + dc, down: !p.down })) return
  emit('call', 'No room to turn there. Move it first.')
}
/** Moves a ship one way, over anything in between. */
function nudge(ship: number, dr: number, dc: number): void {
  const p = store.layout[ship]!
  for (let i = 1; i < 6; i++) {
    const to = { ...p, row: p.row + dr * i, col: p.col + dc * i }
    if (to.row < 0 || to.col < 0 || to.row > 5 || to.col > 5) break
    if (put(ship, to) && (store.layout[ship]!.row !== p.row || store.layout[ship]!.col !== p.col)) return
  }
}
defineExpose({ turn, nudge })

onMounted(async () => {
  ctx = canvas.value?.getContext('2d') ?? null
  await Promise.all([document.fonts?.load('20px Bungee'), document.fonts?.load('20px Shrikhand')]).catch(() => {})
  if (canvas.value === null) return
  forgetPaintings()
  size = new ResizeObserver(fit)
  size.observe(canvas.value.parentElement!)
  fit()
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  size?.disconnect()
  // leaving with a missile in the air: the dice have rolled, so it counts
  store.land()
})
watch(() => store.inAir, (sq) => {
  if (sq === null) return
  started = performance.now()
  dropped = false
  blast = null
  play('dice', 2)
})
watch([() => store.phase, () => store.room, () => store.layout, () => store.point, held], () => paint(performance.now()))
</script>

<template>
  <div class="sea">
    <canvas
      ref="canvas"
      data-test="table"
      role="img"
      :class="{ placing: store.phase === 'placing' && !store.over }"
      :style="{ aspectRatio: `${close ? CLOSE.w : W} / ${H}` }"
      :aria-label="`${room.name}: a six by six sea with four ships`"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="grab = null"
    />
  </div>
</template>

<style scoped>
.sea { overflow: hidden; border: 4px solid var(--trim); border-radius: 16px; background: #14060c; box-shadow: 0 10px 40px #000a; }
canvas { display: block; width: 100%; height: auto; }
.placing { cursor: grab; touch-action: pan-y; }
</style>

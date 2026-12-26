<!-- A still of a room, drawn by the same code as the battle. -->
<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { roomById, ROOMS } from '~/utils/rooms'
import { drawSea, H, W } from '~/utils/seaArt'

const props = defineProps<{ room: string }>()
const el = ref<HTMLCanvasElement | null>(null)
const SCALE = 0.62
const LAYOUT = [{ row: 1, col: 0, down: false }, { row: 0, col: 5, down: true }, { row: 3, col: 2, down: false }, { row: 4, col: 0, down: true }]
onMounted(async () => {
  await Promise.all([document.fonts?.load('20px Bungee'), document.fonts?.load('20px Shrikhand')]).catch(() => {})
  // one at a time, so four of them don't hold the page up
  await new Promise(done => window.setTimeout(done, 60 * ROOMS.findIndex(r => r.id === props.room)))
  const g = el.value?.getContext('2d')
  if (g) drawSea(g, SCALE, { room: roomById(props.room), layout: LAYOUT, shots: [8, 21, 27, 32, 9], clock: 1.2, calm: false, flight: null, blast: { square: 9, kind: 'hit', sank: false, age: 0.3 } })
})
</script>

<template>
  <canvas
    ref="el"
    :width="W * SCALE"
    :height="H * SCALE"
    aria-hidden="true"
  />
</template>

<style scoped>
canvas { display: block; width: 100%; height: auto; aspect-ratio: 1000 / 720; background: #14060c; }
</style>

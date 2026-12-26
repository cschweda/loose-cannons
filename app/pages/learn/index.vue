<script setup lang="ts">
import LearnTopicCard from '~/components/learn/LearnTopicCard.vue'
import { useTrophyStore } from '~/stores/trophies'

const trophies = useTrophyStore()
const topics = [
  { to: '/learn/odds', icon: 'i-lucide-percent', title: 'What four missiles are worth', blurb: 'Three battles in four pay nothing. Where the other quarter\'s money comes from.' },
  { to: '/learn/extra', icon: 'i-lucide-coins', title: 'The price of one more', blurb: 'The machine always offers a fair-looking price for another shot. How fair is it?' },
  { to: '/learn/placing', icon: 'i-lucide-ship', title: 'Where to hide your fleet', blurb: 'Corners? Edges? All bunched up? We tried it a few hundred thousand times.' },
  { to: '/learn/point', icon: 'i-lucide-dices', title: 'The point, the doubles and the seven', blurb: 'House Rules: some rolls do more, so the best spot for your ships changes every battle.' },
  { to: '/learn/glossary', icon: 'i-lucide-book-a', title: 'Glossary', blurb: 'Payback, for one, near miss: the words around the table, in plain English.' }
]
</script>

<template>
  <div class="px-4 py-8 max-w-[900px] mx-auto space-y-8">
    <header class="space-y-2">
      <h1 class="text-4xl font-bold tracking-tight">
        <span class="text-amber-400">Learn</span> the battle
      </h1>
      <p class="text-neutral-300 max-w-2xl leading-relaxed">
        The table shows you explosions. These pages show you what they cost.
      </p>
    </header>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <LearnTopicCard
        v-for="t in topics"
        :key="t.to"
        v-bind="t"
        :done="trophies.lessons.includes(t.to)"
      />
    </div>
    <NuxtLink
      to="/lab"
      class="inline-flex items-center gap-2 text-sm text-amber-400 hover:text-amber-300"
    >
      Try it all in the War Room →
    </NuxtLink>
  </div>
</template>

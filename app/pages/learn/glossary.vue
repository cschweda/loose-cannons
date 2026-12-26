<script setup lang="ts">
import LearnPage from '~/components/learn/LearnPage.vue'

const WORDS: [string, string][] = [
  ['Again', 'A missile that lands where one has landed before. It does nothing, and it is used up.'],
  ['Battle', 'One bet: four missiles, plus any you win or buy.'],
  ['Coordinates', 'The letter and the number the two dice show, such as C4. There are 36, all equally likely.'],
  ['Doubles', 'House Rules: the same number on both dice, counting A as 1 and F as 6. It gives an extra roll, hit or miss, and double six gives two.'],
  ['Expected value', 'What something pays on average if you did it a great many times. A prize of $40 that comes one time in 100 is worth 40¢.'],
  ['Extra missile', 'A shot you buy after the first four are gone. Its price changes with the board, and the house keeps 12% of it.'],
  ['Fleet bonus', 'The extra prize for sinking two, three or all four ships in one battle: 51, 251 or 501 bets.'],
  ['For one', 'A prize that counts your own bet. 3 for one on $5 hands you $15, and $5 of that was yours.'],
  ['Free missile', 'What you get for hitting a ship on a square that hasn\'t been hit. One hit can lead to another.'],
  ['House Rules', 'Our own version, with ideas from craps. Some rolls do more, so it matters where the ships are. No casino runs it.'],
  ['House edge', 'The share of each bet the casino keeps in the long run. In the classic game it is 5.6% on the battle and 12% on an extra missile.'],
  ['Near miss', 'A ship left one hit from sinking. It feels close. The next missile still has 1 chance in 36 of finding that square.'],
  ['Payback', 'What comes back to players from each dollar, in the long run. A 5.6% edge is a 94.4% payback.'],
  ['Point', 'House Rules: a total of 4, 5, 6, 8, 9 or 10, rolled before you place the ships. The first hit on it pays more than half your bet back.'],
  ['Rapid fire', 'The switch that fires your missiles one after another without waiting. Same dice, same odds.'],
  ['Seven', 'House Rules: the commonest total. If it misses your ships, it costs you an extra roll.'],
  ['X-ray', 'Our own switch. It shows the chance of each hit and what an extra missile is really worth.']
]
</script>

<template>
  <LearnPage
    title="Glossary"
    lead="The words around the table, in plain English."
  >
    <dl class="space-y-4">
      <div
        v-for="[word, meaning] in WORDS"
        :key="word"
        class="border-t border-neutral-800 pt-3"
      >
        <dt class="font-bold text-amber-400">
          {{ word }}
        </dt>
        <dd class="text-neutral-300 leading-relaxed">
          {{ meaning }}
        </dd>
      </div>
    </dl>
  </LearnPage>
</template>

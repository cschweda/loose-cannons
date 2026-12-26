<script setup lang="ts">
import RoomPicture from '~/components/RoomPicture.vue'

const SOURCES = [
  ['Flip the Switch: Interblock breaks new ground', 'https://fliptheswitch.com/we-are-amused-interblock-breaks-new-ground-with-new-releases/'],
  ['GGB Magazine: Destroyer Naval Strike', 'https://ggbmagazine.com/articles/destroyer-naval-strike/'],
  ['Hippodrome Casino: Destroyer Naval Strike', 'https://www.hippodromecasino.com/hippodrome-casino/destroyer-naval-strike/'],
  ['Casino International: the European debut', 'https://casinointernational-online.com/interblocks-destroyer-naval-strike-makes-european-debut-at-the-hippodrome-casino/'],
  ['Mini Velvet Games: prizes and odds', 'https://minivelvetgames.com/fleet-strike/destroyer-naval-strike'],
  ['Wikipedia: Battleship (game)', 'https://en.wikipedia.org/wiki/Battleship_(game)'],
  ['Wikipedia: Treasure Island Hotel and Casino', 'https://en.wikipedia.org/wiki/Treasure_Island_Hotel_and_Casino'],
  ['Wikipedia: The Venetian Las Vegas', 'https://en.wikipedia.org/wiki/The_Venetian_Las_Vegas']
] as const
</script>

<template>
  <article class="story">
    <header>
      <h1>You sank my mortgage payment</h1>
      <p>How a game people played on graph paper ended up on a casino floor, with dice, explosions and a price on every shot.</p>
    </header>
    <RoomPicture
      room="lagoon"
      class="hero"
    />
    <section>
      <h2>A pencil, a grid and a grudge</h2>
      <p>The game of guessing where somebody hid their ships is usually dated to the First World War. It may be older. Russian officers are said to have played it before the war, and a Russian poet mentioned it in his diary in 1907.</p>
      <p>You needed two pencils and some squared paper. In 1931 an American company, Starex, started selling the paper ready-printed, under the name Salvo. Others followed with pads of their own.</p>
      <p>In 1967 Milton Bradley turned it into plastic: two folding boards, little grey ships, red and white pegs. In 1977 it began to beep. In 2025 it entered the National Toy Hall of Fame.</p>
    </section>
    <section>
      <h2>Meanwhile, on the Strip</h2>
      <p>Las Vegas had its own sea battle. When Treasure Island opened in 1993, it had a lagoon out front with two full-size pirate ships in it, and they fought every day, free, for anyone on the sidewalk. Its designer said they had thought it "would be great fun to create a pirate village with sinking ships and pyrotechnics."</p>
      <p>The shows went on, in one form or another, for some twenty years. Down the road, the Venetian put a canal indoors, with gondolas.</p>
      <p>Our Pirate Lagoon and Grand Canal rooms are a nod to both. The art, the names and the ducks are ours.</p>
      <div class="pair">
        <RoomPicture room="canal" />
        <RoomPicture room="suite" />
      </div>
    </section>
    <section>
      <h2>2026: put a coin in it</h2>
      <p>In 2026 Interblock, a company known for electronic roulette and craps, brought out Destroyer: Naval Strike. You place four ships on a grid of 36 squares. Then two real dice, one with letters and one with numbers, are shaken under a dome, and they decide where each missile goes.</p>
      <p>You are both sides at once: you hide the ships, and you hope to hit them. Hits win more missiles. When the missiles run out, the machine offers to sell you another.</p>
      <p>A player who tried it at Circa, downtown, reported that a round took about a minute, and that the machine never showed a running total of what you'd won. By the end of the year it had reached the Hippodrome in London.</p>
    </section>
    <section>
      <h2>What it costs to play</h2>
      <p>The maker hasn't published the odds. Players worked the prizes out from videos, and a write-up of their work puts the house's share at 5.6% of the bet. We did the sum again from those prizes and got the same.</p>
      <div class="bars">
        <BarRow
          label="Four missiles"
          value="5.6%"
          :share="5.6 / 15"
          color="#ffb84a"
        />
        <BarRow
          label="An extra missile"
          value="12%"
          :share="12 / 15"
          color="#ff6a5a"
        />
        <BarRow
          label="Double-zero roulette"
          value="5.26%"
          :share="5.26 / 15"
          color="#4ade80"
        />
      </div>
      <p>So the game itself is priced like roulette. The extra missiles aren't. <NuxtLink to="/learn/extra">Here's how that works</NuxtLink>.</p>
      <p>One figure in that write-up we could not match. It gives the chance of sinking the four-square ship as 1 in 692. From the same rules, we get 1 in 1,034. Every other figure we compared agrees.</p>
    </section>
    <section>
      <h2>What we changed</h2>
      <p>The grid, the four ships, the four missiles, the free ones for hits, the prizes and the prices follow the reports. The limit of five bought missiles is what that player saw at Circa. Casinos may set it differently.</p>
      <p>We added a running total, so you always know what you've won. We tell you when a win is smaller than what you spent. And an X-ray shows what a missile is worth before you buy it.</p>
      <p>House Rules are ours alone. They borrow the point, the doubles and the seven from craps, so that placing the ships becomes a real choice. The casino's machine has nothing like them. <NuxtLink to="/learn/point">How they work</NuxtLink>.</p>
      <NuxtLink
        class="go"
        to="/"
      >
        Man the cannons
      </NuxtLink>
    </section>
    <section class="sources">
      <h2>Sources</h2>
      <ul>
        <li
          v-for="[name, url] in SOURCES"
          :key="url"
        >
          <a :href="url">{{ name }}</a>
        </li>
      </ul>
      <p>Loose Cannons is an original, educational simulator. It isn't connected to Interblock, to Hasbro or to any casino named here.</p>
    </section>
  </article>
</template>

<style scoped>
.story { min-height: 100%; padding: 34px 16px 50px; background: #05182e; color: #f4e9dc; font-size: 18px; line-height: 1.6; }
.story > * { max-width: 780px; margin-inline: auto; }
h1 { font: clamp(34px, 6.5vw, 62px)/1.05 var(--font-sign); color: #ffd76a; text-wrap: balance; }
header p { margin: 14px 0 22px; font-size: 21px; line-height: 1.45; }
h2 { margin: 34px 0 8px; font: clamp(21px, 3.4vw, 28px)/1.15 Bungee, sans-serif; color: #7ae0ff; }
section p + p { margin-top: 12px; }
.hero, .pair canvas { border: 4px solid #e8b64c; border-radius: 14px; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
.bars { margin: 14px 0; padding: 14px 16px; border-radius: 12px; background: #0f0509; line-height: 1.2; }
a { color: #ffd24a; text-decoration: underline; text-underline-offset: 3px; }
a:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.go { display: inline-block; margin-top: 18px; padding: 12px 28px; border: 3px solid #ffd98a; border-radius: 30px; background: #b3122a; color: #fff; font: 20px/1.2 Bungee, sans-serif; text-decoration: none; }
.sources { font-size: 16px; }
.sources ul { margin-bottom: 12px; list-style: disc; padding-left: 22px; }
@media (max-width: 560px) { .pair { grid-template-columns: 1fr; } .story { font-size: 17px; } }
</style>

<p align="center">
  <img src="public/og-image.png" alt="Loose Cannons: pirate ships, neon destroyers, rubber ducks and gondolas under fire" width="820">
</p>

[![CI](https://github.com/cschweda/loose-cannons/actions/workflows/ci.yml/badge.svg?branch=staging)](https://github.com/cschweda/loose-cannons/actions/workflows/ci.yml)
![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)
![License: MIT](https://img.shields.io/badge/license-MIT-1f6feb)

# Loose Cannons

A casino sea battle. Four ships hide on a 6 × 6 sea, two dice pick the square, and you win pretend money for what you hit. When the missiles run out, the house will sell you another. The true odds are always on show. Part of [Metaincognita](https://metaincognita.com).

**No real money, no account, no tracking.** Your session stays in your own browser.

![A battle in the Pirate Lagoon](docs/screenshots/battle.png)

## What's in it

- **The battle.** Four missiles for a bet of $1 to $25. A hit wins another missile. Two hits on a ship pay, sinking it pays more, and sinking several pays a great deal more.
- **One more shot?** Up to five extra missiles, each priced by the board. The price, the chance and what you've won so far are shown together, and stopping is the big button.
- **Four rooms.** Pirate Lagoon (with volcano), Neon Harbor, The Honeymoon Suite (rubber ducks in a heart-lined bath) and Grand Canal, Level 2 (gondolas, meatballs). Only the look changes.
- **Money that means something.** Bring $100, pick a goal, and see your chance of making it beside your chance of going broke. When you go home, you see how much was the house's cut and how much was luck.
- **X-ray.** The chance of each hit, and what an extra missile is really worth.
- **Two sets of rules.** Classic follows the casino's machine. House Rules borrow the point, the doubles and the seven from craps, so placing your ships becomes a real choice.
- **The other admirals.** Nickels never buys a missile, Almost can't resist a close one and Allin buys all five. Watch how that goes.
- **War Room.** Four plans, up to 8 million battles, in your browser.
- **Lessons, glossary, story, battle history with a map of the dice, and trophies.**

| | |
|---|---|
| ![Choosing a room](docs/screenshots/rooms.png) | ![War Room](docs/screenshots/lab.png) |
| ![The Honeymoon Suite](docs/screenshots/suite.png) | ![Grand Canal](docs/screenshots/canal.png) |

## Learn the game

**A short history.** People were hiding ships on squared paper around the time of the First World War, and perhaps before. Printed pads went on sale in 1931, and Milton Bradley's plastic version in 1967. In 2026 Interblock put the idea on casino floors as Destroyer: Naval Strike, with real dice choosing the squares. The app's Story page tells it in full, with sources.

**Good to know**

- In the classic game, where you put your ships makes no difference. The dice reach every square equally often.
- Under House Rules, which are ours and not a casino's, it does. A point, doubles and sevens make some squares worth more, and the best spot moves with the point. Every one of the 633,432 fleets was solved exactly (`scripts/best-fleets.ts`): the best pay back 97% to 99%, an average one about 77%.
- A ship one hit from sinking is still a 1 in 36 shot.
- About three battles in four pay nothing.

**Variations.** The number of extra missiles you may buy can differ between casinos. Five is what a player reported at Circa in Las Vegas.

## The math

Only the squares left on each ship matter, so every possible battle can be followed to its end. Nothing here is estimated.

| | |
|---|---|
| A battle returns | 94.40% |
| An extra missile returns | 88% |
| No prize | 76.8% of battles |
| Sink any ship | 1 in 29 |
| Sink two | 1 in 1,807 |
| Sink all four | 1 in 37.4 million |

The maker has not published its prizes or prices. The prizes and the 88% come from a [write-up](https://minivelvetgames.com/fleet-strike/destroyer-naval-strike) of what players recorded. Our own calculation from those prizes gives the same 94.40%. One of its figures, the chance of sinking the longest ship, does not match ours: it says 1 in 692, and we get 1 in 1,034.

The tests compare the exact math with those figures and with 400,000 simulated battles, and check that different arrangements of the fleet pay the same. Live dice use the browser's cryptographic random numbers.

## Running it

Node 22 and pnpm 10.

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm check        # lint, types, tests
pnpm generate     # the static site, in dist/
pnpm smoke:csp    # opens the built site under its real security headers
pnpm og           # redraws the share picture
```

## Where things are

| | |
|---|---|
| `app/engine/` | Rules, prizes, exact odds, plans and simulations. Plain TypeScript, no Vue |
| `app/stores/battle.ts` | The session: money, fleet, missiles, results |
| `app/utils/*Art.ts` | Everything you see on the sea, drawn in code |
| `app/pages/` | Rooms, battle, War Room, lessons, story, history, trophies |
| `scripts/` | Share picture, security headers, smoke test |

## Credits

The crowd recording is credited in [`public/audio/CREDITS.md`](public/audio/CREDITS.md). Lettering: Bungee, Orbitron and Shrikhand, all under the Open Font License.

Loose Cannons is an original, educational simulator. It isn't connected to Interblock, to Hasbro or to any casino. MIT license.

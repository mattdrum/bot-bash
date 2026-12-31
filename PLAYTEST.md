# Bot Bash • Combat, awards and free-for-all play

The current build supports two through six bots on one screen. The event score still decides each round. Start or Esc opens the current stats. At the buzzer, the same table appears with up to four medals. Players can share a medal. Categories with no qualifying action stay hidden.

## What changed

The current playfield scales once at launch for groups of two through six. The original duel dimensions are unchanged. The earlier balance comparison below used the previous field dimensions.

The Derby check also exercises both formats on Trapworks at every roster size. It checks the warning, jump clearance, fall, protected return, unassisted damage limit, recent strike credit and wreck impulse. Solo falls add to damage taken only. The browser check renders 19 Web Audio cues offline, tests stereo direction and mute, and uses simulated gamepads to select the arena and play through a fall.

The Overpass check runs 30 full matches plus controlled crossings in both directions. It tests the ramp walls, ceiling, separation between levels, contact at ramp entrances, elevated wrecks and respawns. The browser test uses four simulated controllers to check that the deck stays solid for a driver on top, fades for traffic below, stays transparent for the second driver and returns to full opacity when both leave.

| Part | Current behaviour |
| --- | --- |
| Flipper | A stationary Boxer travelled 9.0 metres in the open, or 12.3 with the bolt. Previously the bolt launched it 15.1 metres. |
| Spring fist | A lighter jab sets up a longer punch. Both hit the same stationary target in 45 of 45 tests, up from 0 of 45. A moving rival can still evade. |
| Magnet | Pulls loose items and shakes one cell toward the attacker. At close range the ball and standard Bash Bowl targets are repelled. The upgraded fling only affects successful pulls and cannot dislodge a second cell. |
| Spinner | Reaches a wider area, recharges faster and adds lift to the upgraded full-circle sweep. |
| Forklift | Ball pickups require a clear path, closer range and better aim. The ball stays on the forks for up to 0.65 seconds. Opponents can hit the exposed ball or carrier. The upgraded ball shot starts at 26 m/s, down from 32. The bolt also adds a high shove in Bash Bowl. |
| Jump jets | Protects takeoff, improves air steering and recharges in 2.8 seconds. The second tap with the bolt redirects the jump. |
| Bubble | Defences activate before attacks. A punch and a Bubble on the same tick produce a block in both update orders. The shield lasts 1.2 seconds in Derby and 1.55 seconds elsewhere. It takes 5.5 seconds to recharge. |
| Anchor | Braces for 0.55 seconds. A second tap releases early and the bolt adds a forward launch. CPUs can now use it in Treasure Train too. |
| Pulse | Shorter reach, lower push strength and five seconds between uses. The bolt pulls before pushing. |

## What the counters measure

- Hits count successful attacks against rival bots, including rams, pulls, reflections and separate combo strikes. A ram appears in both the hit and ram totals. Blocks count attacks stopped by Bubble or Anchor. Ordinary body contact, walls and loose objects add no hits.
- Bash Bowl uses the existing knockout credit window. Bot Ball records the final touch for each goal. An own goal in team play adds a team point only. In free-for-all with three or more bots a shot into your own net rebounds.
- Saves count a touch that stops an opponent's shot projected to reach the defending goal mouth within 1.25 seconds at its current velocity. They are an estimate based on the incoming path.
- A Scrap Heist steal requires claiming a different bot's dropped cell. Treasure Train counts each stolen wagon. Deliveries count actual cells or wagons. Train bonus points do not inflate the delivery count.
- Kickoffs and respawns keep stats. Rematch, restart, and the next event clear them. The sound and effects queue is independent.

## Demolition Derby

Only Derby uses HP. The workshop shows damage for the selected tool or offensive gadget. One point of damage removes one HP, up to the amount remaining. The final strike gets the KO. Total damage dealt equals total damage taken across the arena. Wrecking Crew rewards the highest damage total. KO Champ rewards the most knockouts.

| Attack | Regular damage | Golden bolt damage |
| --- | ---: | ---: |
| Flipper | 19 | 22 |
| Spring fist | 17 | 6 + 12 |
| Magnet | 18 | 11 + 11 |
| Spinner | 16 | 20 |
| Forklift | 18 | 22 |
| Boosted ram | 18 | 25 with an upgraded Brick frame |
| Jump jets landing | 9 | 12 |
| Pulse | 19 | 7 + 19 |

Each stage of a combo must connect. Slamming a stunned robot into the wall at 11 m/s or faster adds five damage once per hit. The upgraded Bubble reflects 45% of the blocked strike, rounded to the nearest HP.

In 512 CPU KO races, the regular Magnet won 24 of its 64 matchups after tuning, up from two in the first trial. The upgraded Spring fist won 32 of 64, down from 60. The upgraded Pulse won 33 of 48 gadget matchups and is worth checking in human games. Use `node tests/balance.cjs --derby` and add `--gold` for the upgraded field.

## CPU duels after tuning in the original four events

Each cell shows **regular wins / upgraded wins**. Both drivers used the Boxer frame and racing tyres. The regular comparison put the bolt on the frame. In the upgraded comparison both drivers moved it to the tested part. Each pair played eight seeds from each starting side. Tool comparisons held Jump jets constant. Gadget comparisons held the Flipper constant. Draws give neither player a win.

The 2,048 matches give 64 games per tool and 48 per gadget in each event and upgrade group. The CPU also changed how it uses some abilities. These results identify matchups worth playing with friends. They cannot predict human win rates or isolate the effect of a single upgrade.

| Tool | Bash Bowl | Bot Ball | Scrap Heist | Treasure Train |
| --- | ---: | ---: | ---: | ---: |
| Flipper | 28 / 22 | 21 / 19 | 37 / 38 | 36 / 31 |
| Spring fist | 32 / 19 | 23 / 32 | 35 / 17 | 20 / 29 |
| Magnet | 20 / 22 | 18 / 28 | 23 / 38 | 44 / 44 |
| Spinner | 30 / 33 | 35 / 27 | 28 / 37 | 32 / 20 |
| Forklift | 20 / 23 | 45 / 34 | 32 / 21 | 23 / 35 |

| Gadget | Bash Bowl | Bot Ball | Scrap Heist | Treasure Train |
| --- | ---: | ---: | ---: | ---: |
| Jump jets | 14 / 14 | 17 / 17 | 24 / 16 | 25 / 27 |
| Bubble | 16 / 34 | 20 / 20 | 33 / 28 | 20 / 27 |
| Anchor | 19 / 11 | 27 / 13 | 18 / 20 | 17 / 25 |
| Pulse | 20 / 16 | 25 / 35 | 16 / 28 | 33 / 17 |

**Watch in human play.** The regular Forklift remains a strong Bot Ball option. It won 45 games, drew seven and lost 12, down from 64 wins. The regular Magnet won 23 Scrap Heist games, up from one. The upgraded Bubble in Bash Bowl and upgraded Pulse in Bot Ball still win more than two thirds of their CPU matchups.

## Multiplayer tests

- The rules suite runs 125 full CPU rounds across five bot counts and five events. It includes 2v2, 3v3 and individual Bot Ball goals, plus 720 part and bolt combinations. The Derby suite adds 60 rounds covering KO race and Last Bot Standing.
- Identical robots highlighted a shorter trip from the centre depots. In six-bot Scrap Heist, the two middle seats won all ten original test games between them. After moving the depots, they finished first or tied for first in two of those ten seeds. The gap between the highest and lowest seat averages fell from 12.3 cells to 9.1. Starting positions can still affect results.
- The browser suite uses simulated controllers. It checks the fixed four-seat workshop, manual CPU selection, the pause on disconnect, six independent controllers, four with two shared keyboard players, rematch, results, health bars, desktop layouts and saved workshops. Physical controller limits depend on which inputs reach the browser.

## Original CPU duel results before tuning

| Tool | Bash Bowl | Bot Ball | Scrap Heist | Treasure Train |
| --- | ---: | ---: | ---: | ---: |
| Flipper | 46 / 55 | 26 / 20 | 44 / 43 | 38 / 26 |
| Spring fist | 38 / 31 | 29 / 28 | 39 / 17 | 25 / 20 |
| Magnet | 10 / 24 | 8 / 22 | 1 / 37 | 33 / 38 |
| Spinner | 21 / 12 | 26 / 19 | 32 / 25 | 28 / 27 |
| Forklift | 23 / 14 | 64 / 60 | 38 / 36 | 35 / 46 |

**Gadgets** played 48 games each per event per field.

| Gadget | Bash Bowl | Bot Ball | Scrap Heist | Treasure Train |
| --- | ---: | ---: | ---: | ---: |
| Jump jets | 12 / 14 | 18 / 16 | 17 / 9 | 21 / 15 |
| Bubble | 21 / 26 | 28 / 33 | 33 / 38 | 24 / 31 |
| Anchor | 17 / 19 | 8 / 7 | 12 / 19 | 25 / 22 |
| Pulse | 27 / 19 | 33 / 30 | 34 / 27 | 26 / 28 |

## Repeat the checks

Use `node tests/browser.cjs --joins` for a short check of the empty workshop, keyboard opt-in, two Switch Pro layouts alongside two Xbox layouts, connection events, bulk joining, browser access recovery, disconnections and reloads. This uses simulated controller input.

Run from the Bot Bash folder with Node.js. The last check also needs Playwright and desktop Chrome or Edge.

```text
node tests/rules.cjs
node tests/stats.cjs
node tests/derby.cjs
node tests/overpass.cjs
node tests/abilities.cjs
node tests/balance.cjs
node tests/balance.cjs --gold
node tests/browser.cjs
```

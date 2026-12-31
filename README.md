# Bot Bash

[**Play Bot Bash in your browser**](https://mattdrum.github.io/bot-bash/) · [Circuit Rush](https://mattdrum.github.io/bot-bash/#race) · [1v1](https://mattdrum.github.io/bot-bash/#1v1) · [Free-for-all](https://mattdrum.github.io/bot-bash/#free-for-all) · [Treasure Train](https://mattdrum.github.io/bot-bash/#treasure-train) · [Demolition Derby](https://mattdrum.github.io/bot-bash/#derby) · [Overpass](https://mattdrum.github.io/bot-bash/#overpass)

A shared-screen 3D party game for one to six people. Choose two to six robots for any event. Empty seats stay open until someone joins or you choose to add CPUs. Everything runs locally, including the 3D models, fonts and sound effects.

## Start a game

1. Open the [workshop](https://mattdrum.github.io/bot-bash/) in a recent desktop Chrome or Edge browser with WebGL enabled. All players share the same computer and screen. No installation or GitHub account is needed.
2. Choose **1v1**, **3**, **4**, **5** or **6** at the top. Every seat starts open. Press **A** or **Start (+)** on each pad, or click **Join pads** to seat the controllers the browser detects. Joining and leaving keep the workshop size fixed. To change it, click a number or press **Y** on the first seated pad or keyboard.
3. Build at the same time. Press **up/down** to choose a row and **left/right** to switch parts. The lightning nut marks the one part with a special bonus. Press **X** to move it to your selected part. Everyone can use every part.
4. Pick the event with **LB/RB**. In four- or six-player Bot Ball, press **LT** or **T** to switch between teams and free-for-all. Check the event tile for the active format. Any joined player can press **Start** to play. There is a three-second countdown.
5. At the results, choose **Rematch**, **Next event** or **Workshop**. Use the D-pad and A on a controller, or the arrow keys and Enter.

**Offline play** — Extract the [portable ZIP](https://github.com/mattdrum/bot-bash/releases/latest) or clone this repository. Double-click **Start Bot Bash.cmd** on Windows, or open **index.html** in your browser. In the ZIP, it’s inside the **Bot Bash** folder. Keep the files together.

**Four controllers** — Select **4**, press **A** on each pad and then press **Start**. If any seat still says Open, the workshop waits. You can change the size with Y, add another player or explicitly fill the open seats with CPUs.

**Optional CPU players** — Click an Open badge to add one CPU, or click CPU × to remove it. **RT** on a joined controller or **C** on the keyboard fills the remaining seats. Use it again when full to clear the CPUs. Your seats stay the same for rematches. Reloading clears CPU selections.

Keyboard play is optional. Press **K** or click **Join keyboard** to take one seat, and press **K** again to leave. You can join before or after the controllers. Menu shortcuts work without taking a seat. Reloading clears all seats and keeps your builds, match format, arena, selected event and sound preference when browser storage is available.

## Playing with friends

Choose a bot count to match your group. All five events support free-for-all play at every count, with 1v1 for two. Each count saves its own builds. Rematch and Next event keep your seats. If you switch to fewer bots, extra controllers return when you expand again.

Open **Free for All.html** for a six-bot workshop with both four- and six-bot Bot Ball set to free-for-all. Press Y to change the size of the group. Use LT or T on Bot Ball to return to teams.

- **Six controllers** work when the browser reports six separate gamepads. Choose 6 and press A on each pad.
- **Four controllers and two keyboard players** can play together. Choose 6, join all four controllers, then press **2** or click **Share keyboard**. P5 gets WASD, P6 gets arrows. Any two empty seats work.
- **One keyboard player** can join alongside controllers with **K**. To practise solo, press **K** to join, **C** to fill the remaining seats with CPUs, then Enter.
- **Two keyboard players** can press **2** in the workshop to share or stop sharing. The character cards show which player uses each set of keys. Use Enter to start and Esc to pause.

| Shared keyboard | WASD player | Arrows player |
| --- | --- | --- |
| Move and choose parts | WASD | Arrow keys |
| Fit golden bolt in workshop | X | L |
| Boost | Space | J |
| Tool | F | K |
| Gadget | G | L |

Open **1v1.html** to jump to a duel. Both bots start with matching parts that you can change independently. In 1v1 Bash Bowl, both bots start closer to the middle. In Bot Ball, P1 defends the orange goal and shoots right. P2 defends the teal goal and shoots left. Scrap Heist and Treasure Train put pickups near midfield with one scoring area on each side.

## Controls

On recognized Switch Pro controllers with standard browser mapping, use the printed **A**, **B**, **X** and **Y** labels. **+** is Start and **−** is View. For Xbox-style controllers, A is the bottom face button, B is right and X is left.

| Action | Controller | Keyboard |
| --- | --- | --- |
| Join or leave in the workshop | A or Start (+) to join, B to leave | K |
| Cycle from two to six bots | Y on first pad | Y |
| Fill or clear CPUs | RT | C |
| Switch Derby rules | LT | T |
| Change Derby arena | Click the right stick (R3) | R |
| Switch 3 or 5 laps in Circuit Rush | LT | T |
| Pick a race track | Click the left stick (L3) | V |
| Reverse the course | Click the right stick (R3) | R |
| Bot Ball teams or free-for-all with four or six bots | LT | T |
| Choose row or part | D-pad or left stick | Arrow keys |
| Fit golden bolt | X | X |
| Previous or next event | LB or RB | Q or E |
| Open workshop controls | View / Select | H |
| Start / pause | Start / Menu | Enter / Esc |
| Move and aim | Left stick or D-pad | WASD or arrows |
| Boost | A | Space |
| Front tool | B | J |
| Gadget | X | K |
| Full screen / sound | On-screen buttons | F / M |

Point your bot at the target and tap an action. Each coloured bar under your robot's name refills independently. SP stands for Space. Try tapping the tool again to release a forklift load, or boost while carrying one with the bolt on the forklift.

## Events

- **Bash Bowl** lasts 90 seconds. Knock opponents through the orange gates to score. The gates swap between the short and long edges every eight seconds. The last attacker earns the point if the victim falls out soon after a hit. A solo fall gives no points. Robots return automatically.
- **Bot Ball** lasts two minutes of play. In free-for-all with three to six bots, everyone defends a numbered goal. Last touch wins a point at any rival goal. A ball you send into your own goal bounces back. For 2v2 and 3v3, odd numbers play blue and shoot right, even numbers play pink and shoot left. The floor rings show team colours. A forklift can hold the ball for 0.65 seconds. Hit the ball or its carrier to break the hold. The clock stops briefly after each goal.
- **Scrap Heist** lasts two minutes. Drive into gold cells to carry up to three at once. Bank them in the vault marked with your player number. Your bot slows with each cell. Big hits spill cargo and conveyor belts move robots and loose cells. A cell thrown directly into a vault scores for its owner.
- **Treasure Train** lasts two minutes. Drive through loose gold wagons to hitch them to your robot. Cut through a rival’s train to take the wagon you hit and everything behind it. Bring your train back to the depot bearing your player number to score.
- **Demolition Derby** gives every robot 100 HP in a closed arena. Use the rules below to play for knockouts or survival.
- **Circuit Rush** sends two to six robots around one of three tracks. Cross the finish line first after three or five laps.

Tied leaders share a draw. A rematch starts with fresh scores. All events have their own arena.

The racing circuit uses the same wide view for every group. In the other events, four bots get 44% more floor area than a duel and six get about 85% more. Player tags move aside when robots crowd together. A coloured line points to the right bot.

### Circuit Rush

Open [Circuit Rush](https://mattdrum.github.io/bot-bash/#race) or **Circuit Rush.html**. Click a track above the event tiles or cycle tracks with **L3 / V**. Set the lap count with **LT / T** and the direction with **R3 / R**. The starting spots shuffle on each rematch.

| Track | What to watch for |
| --- | --- |
| [Switchback](https://mattdrum.github.io/bot-bash/#switchback) | Rolling bends, a sliding bumper and orange rumble strips. Try a wide line to pick up a speed pad. |
| [Sky Eight](https://mattdrum.github.io/bot-bash/#sky-eight) | Take the gold bridge first, then come back through the blue underpass. The bridge fades for drivers underneath. Tools and collisions only affect rivals on the same level. |
| [Drop Zone](https://mattdrum.github.io/bot-bash/#drop-zone) | Four sliding trapdoors open in turn. Watch for a yellow warning, then follow the safe arrows or jump. If you fall, you return to the safe lane at the same distance. |

- Steer in the direction you want to travel. Start right on Classic and left on Reverse. Follow the white arrows. An amber arrow beside your robot shows how to turn back if you drive the wrong way.
- Take the short line inside a bend or swing wide for the teal speed pads. Line up close behind another moving bot to draft. Pale blue streaks mean you’re getting a speed boost.
- Dodge the tyre stacks and the sliding bumper. The striped orange patches slow you down. Jump jets clear these hazards and open trapdoors. Every obstacle has a path around it.
- Use tools to knock rivals off their line. The magnet gives you a short burst when it connects. Tools recharge more slowly in races so you have time to recover.
- Your panel shows your lap and position. The centre board shows the leader. Once the first bot finishes, everyone else has up to eight seconds to race for the other places. After two minutes the race ends even if nobody has finished. Unfinished racers rank by distance around the course.

Press **M** to mute or restore the sound. If you start with controllers alone and the browser blocks sound, click once inside the game. Hits, blocks, gadgets and falling parts pan towards the side of the screen where they happen.

### Demolition Derby

Open **Demolition Derby.html** or pick the event in the workshop. **LT** or **T** switches rules. Both formats work with two to six robots and have a 90-second limit.

Click the **arena name**, press **R** or click the **right stick** to switch arenas. The workshop remembers the choice.

- **The Crusher** is the original open floor and the default.
- **Trapworks** has two sliding doors. Watch for a yellow **!** and listen for two warning beeps. You have two seconds to steer away or jump. A fall costs up to 20 HP. A rival who hit you in the last 1.5 seconds gets credit and can finish the KO. A solo fall leaves you at least 1 HP. Surviving bots pop back up beside the door with brief protection.
- **Overpass** has two routes through the middle. Take the amber ramps from the left or right to drive over the bridge. Follow the blue lane from the top or bottom to drive underneath. The deck fades as a bot enters the tunnel and returns when the last one clears it. An amber triangle points up beside a driver on the bridge. A blue triangle points down beside a driver in the tunnel. If two bots line up on screen, a dashed blue ring marks the lower one.

Open **Overpass.html** to go straight to its workshop. Both Derby formats support two to six bots. The ramps have solid sides, so use their ends to change levels. Attacks and rams cannot pass through the road. Try heading through the tunnel to escape a spinner, or hold the top lane and ambush a rival coming up the ramp.

Look for scratches at 80 HP, smoke at 55 and glowing sparks at 30. A pale strip on the health bar shows how much the last hit took. A wreck breaks into the actual parts from your build. Flying debris is harmless. Bash Bowl has a separate tumble through the open gate.

- **KO race** — The most knockouts wins. A wrecked robot returns after two seconds with full health and a brief shield. Damage dealt breaks ties.
- **Last bot standing** — One life per robot. The round ends as soon as only one bot remains. If the clock runs out, the most HP wins. Damage dealt breaks ties. Identical totals share a draw.

Select a tool in the Derby workshop to see its damage. Health appears above your bot and next to its name. A red bar means 30 HP or less. Floating numbers show the damage each hit caused. Pause for damage dealt, damage taken and KO totals. Only HP actually removed counts. The other four events keep their original scoring and have no health loss.

Ram with boost, strike with your tool or use Pulse. A hard hit into a wall adds 5 damage once. Driving into the wall on your own is safe. Jump jets can damage robots near your landing. Bubble and Anchor prevent damage on a block. The upgraded Bubble credits reflected damage to the defender.

## Round stats and awards

Pause with Start or Esc to see everyone’s current stats. At the buzzer, every leader with a positive total wins a medal in that category. Ties share the medal. Awards add no points. All counters reset for the next round.

| Award | How to earn it |
| --- | --- |
| Heavy Hitter | Land the most hits on rival robots. Both jabs of a combo count if they connect. |
| Iron Wall | Stop the most attacks with Bubble or Anchor. |
| Ring King | Get the most knockouts in Bash Bowl. |
| Ram Champ | Land the most boosted rams in Bash Bowl. Rams also count as hits. |
| Sharpshooter | Score the most goals in Bot Ball. In team play an own goal gives the other side a point with no individual credit. |
| Safe Hands | Stop the most goal-bound shots from opponents. |
| Scrap Star | Bank the most cells in Scrap Heist. |
| Master Thief | Take the most spilled cells or rival wagons. Spilling a cell alone earns no steal. |
| Big Haul | Bring home the longest train in a single run. |
| Wrecking Crew | Deal the most damage in Demolition Derby. |
| KO Champ | Get the most knockouts in Demolition Derby. |
| Fastest Lap | Set the quickest complete lap in Circuit Rush. |
| Turbo Hunter | Hit the most speed pads. |

### Workshop tips

The golden Spring fist opens with a light stun and follows with a long punch. The Magnet pulls in loose items and can shake a cell away from its owner. At close range it repels the ball and the standard version repels Bash Bowl rivals. Its golden fling only affects targets it pulled. The golden Forklift adds a stronger shove in Bash Bowl. Tap Anchor again to release it early. Jump jets let you steer in midair, and the golden version adds a second jump.

### Treasure Train tips

Open **Treasure Train.html** to go straight to this event in the workshop. You can also pick it with LB/RB or Q/E.

- Each delivered wagon earns one point. Each set of three in the same delivery earns one extra point. Six wagons delivered together earn eight points.
- The gold number next to your player marker shows how much your current train is worth. Only points banked before time runs out count.
- Your train slows you down and makes turning harder as it grows. Cut close behind the rival robot to steal its whole train. Newly attached wagons have a short protection ring.
- Loose wagons have silver rims. Use the magnet to pull them in or the forklift to pick one up and hitch it after a second. Jumping over a rival’s train avoids a collision, but you need to be on the ground to steal.
- At the end of a round you can see the length of your biggest delivery and how many wagons you stole.

## Controller checks

Connect standard gamepads over USB or Bluetooth. Click inside the game, then press A or Start (+) on each pad. The pad count shows how many controllers the browser sees. The fraction shows occupied seats, including keyboard players and CPUs. If the pad count is correct but seats are empty, click **Join pads**.

If the count stays at zero, try desktop Chrome or Edge and check that the pads respond in Windows Game Controllers. A Bluetooth entry alone does not confirm that Windows can read the buttons. If a controller disconnects during play, the game pauses. Reconnect it and press A to claim its seat, then resume with Start. You can also select **Use CPU instead** or return to the workshop.

## Developer checks

See [the tool and gadget review](PLAYTEST.md) for before and after results and the test method.

Run `node tests/race.cjs` for racing physics and scoring. With Playwright installed, `node tests/browser.cjs --race` tests the racing workshop and results. Add `--live` to test the published game.

No installation or development server is needed to play. Optional tests use Node.js. Run `node tests/rules.cjs`, `node tests/stats.cjs`, `node tests/derby.cjs`, `node tests/overpass.cjs` and `node tests/abilities.cjs` here to exercise the simulation. Run `node tests/browser.cjs` with Playwright installed and Chrome available to exercise the UI and simulated gamepads. Set the BROWSER environment variable to `msedge` for Edge.

The game uses Three.js r160 under the MIT license and Barlow from Fontsource under the SIL Open Font License. The original license notices are in `vendor`.

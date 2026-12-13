# SNIPTAIL

[![Make the best maze game](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Rank](https://make.fun/badge/best-maze-game-20261212-1200/caizhaoqing1028-hash/makefun-sniptail/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Reward](https://make.fun/badge/best-maze-game-20261212-1200/caizhaoqing1028-hash/makefun-sniptail/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

Pip grows a yarn tail on fresh ground. Spend six strands to cut a permanent shortcut through a wall, or carry them through the gate for 600 points. Find your route through 180 mazes on six floating islands.

![Pip weighs a six-strand shortcut in Cloverbank](screenshots/01-cut-or-keep.jpg)

## Play locally

Run `node serve.mjs` with Node 22.18 or newer and open [the game](http://127.0.0.1:8173/) in desktop Chrome. Any static server rooted at `game/` also works. WebGL 2 renders the rocks and walls, with a Canvas fallback. The game uses local files and Web Audio with no build step or runtime packages.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Walk | WASD or arrows, tap or hold | Click a nearby tile or steer down a lane |
| Aim | Tab cycles cuts | Hover over a tool |
| Snip one seam | Space | Click Snip or its marked landing |
| Leap two tiles | E | Click Leap or its marked landing |
| Reel back to a fork | F | Hover over Reel for the path, click to pull |
| Compare two routes | C | Hover over a route tool to see its target |
| Survey map | N | Click the map in the header |
| Tool guide | T | Click Tools |
| Spend yarn | 1–9, 0, minus, equals | Click a tool to use its previewed target |
| Pause, retry, sound, help | P, R, M, H | Use the header or pause menu |
| View the island from the side or above | Q | Keyboard shortcut |
| Visit the six islands | L, arrows, Enter | Click the maze name, then an island |
| Pick any maze | G, arrows, Enter | Click All mazes and pick a number |
| Change the atlas mode | Tab inside the atlas | Click Classic or Star Stitch |
| Daily sprint | D in the atlas | Click Daily challenge |
| Race against the original walk | C after winning | Click the finish map |
| Review a finish or failure | V from results | Click Input replay or Review run |
| Practice from a replay | B during playback, R for a new scored run | Click Practice here |
| Review moves | P to pause, left or right to step, Tab for the next tool, E for speed, Esc to leave | Click the replay timeline or an action |

## Plan a run

The gate is always in the upper right. The clock starts on your first move. A fresh walking step grows one strand and a spool adds five, up to 24. The gold part of your trail shows what the proposed cut will consume. An empty dead end costs two extra steps inland or four at a cliff. Thorns tear off up to four strands. A gold seam costs nine to snip. Ice carries you along a straight lane. On the last two islands you can leap a one-tile gap or cross two walls for seven strands. In Velvet Dusk, each star increases the reach of your light and the map it reveals.

The score includes 120 per remaining step, 100 per kept strand, 1,200 per star and 10 per distinct tile, including the start. A 2,000-point time bonus decays by one every 50 ms. Earn one medal for finishing, one for a clean run and one for using fewer steps than the shortest unassisted walk. Best scores, move tapes, medals and star counts stay in this browser. The ghost follows the highest-scoring finish. Its split compares your clock with its first arrival at the same tile.

Each island contains 30 mazes. The shortest Classic walk rises from 21 to 95 steps, with a tighter sprint budget on six courses per island. The daily seed changes at midnight UTC. The atlas lets you try any course immediately. Hover over a number or use arrow keys to preview the actual board, size, walking par and allowance.

Run score shows the points carried while exploring. Remaining steps, the starting tile and the time bonus are counted at the gate. The finish map can race both paths one move at a time, using the original maze before any cuts. A failed run can be replayed from just before its last mistake. Practice runs never overwrite scores. The islands keep their own records so tapes from the earlier rectangular mazes stay separate.

The marker on the last empty dead end shows how many steps it cost. A red warning points out a visible dead end nearby or a risky leap. Snip and Leap compare walking to the current target with taking the shortcut, including a forced slide or a dead-end penalty on landing. Turn on Compare to trace useful safe shortcuts. The purple walk and cyan bypass stop where the routes rejoin.

The blue knot appears once you have enough yarn to return at least two tiles to the last fork. Reel pulls you back along that branch in a single move, spending one strand per tile. Keep the star or spool you picked up on the way. Reeling preserves mistakes. Cutting, leaping or walking into a new junction resets the knot.

## Thread hunters

The moth telegraphs its next two positions on the map. A repeated position is a wait. A bite eats yarn and the moth then rests for four moves. Each island has two hunter profiles and three types of one-use side-path hazard. Hover over a triangle to identify it. Use Patch to land safely. Each tool counter shows the uses affordable with the current yarn and target.

## Star Stitch

In the atlas, press Tab to switch all 180 boards to their Star Stitch challenges. Take stars 1, 2 and 3 in order, then head for the open gate. Each step limit equals the length of a verified walking tour. Thorns on that tour move off it, and tools can free up steps. Ghosts, medals and best scores are saved separately from Classic. Daily play uses Classic rules with a sprint budget.

## Reproduce the checks

Run `node tests/threadTools.mjs` to check all twelve tools, moth predictions and hazard triggers. Run `node tests/verify.mjs` for connectivity, three-star walks, medals, failure and replay. Run `node tests/routeChoices.mjs` for bypass and reel accounting, then `node tests/starStitch.mjs` for the ordered star courses and clean under-par solutions. For the hand-in, set `MAKEFUN_OUTPUT_DIR` to an empty directory outside the game and run `node main.ts`. The entry copies the static game and four browser captures and calls the unchanged kit library to build the dossier.

The cloud sea was rendered from the original Blender scene in [art/render.py](art/render.py). The game already includes the render. The mesh generator builds each island from its playable cells, with eight coastlines and two camera elevations. All four screenshots are direct browser captures.

Released under the [MIT license](LICENSE).

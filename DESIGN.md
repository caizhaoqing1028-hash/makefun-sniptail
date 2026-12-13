# SNIPTAIL

Pip is a white felt hare with a tail made of red yarn. Explore a quilt, then decide how much of your tail to cut off for a shortcut. Reach the sunlit spool gate before the last stitch unravels.

## Picking a game

| Idea | Risk and route | Readable in a still | Replay and production |
| --- | --- | --- | --- |
| Sniptail | Spend the trail you grow by exploring, or carry it for points. A wall can be a doorway. | A long thread, a pair of scissors, the bypass and its price | Many cuts per maze, easy to verify with graph search |
| Tideprint | Raise water to sail a channel, stranding the return route | Two terrain heights, less obvious direction | Strong alternate paths, expensive softlock checks |
| Bellburrow | Ring for a map, draw the beetles to you | Rings suggest sound, pursuit needs motion | Varied chases, navigation can become secondary |
| Fold Orchard | Fold two orchards together at the expense of the old exit approach | Two configurations needed | Interesting spatial puzzle, harder to read at small sizes |
| Sunparcel | Spend a ray on a fork or light the final greenhouse | Beautiful color, gate links need a legend | Finite key puzzle, less room to improvise |

## The playable bet

Walk onto fresh cloth to gain yarn. A stitched red cord records the tail. Spools at the ends of side paths top it up. Keep each strand for 100 points or spend it. Snip opens a seam forever, Leap skips a longer stretch in one bound. Both show the real step difference to the exit and the cost before you commit. A wrong turn into an empty blind alley consumes extra moves. Backtracking costs moves without growing the tail. Plan the next cut before exhausting your steps.

Each course is solvable on foot with no cuts. Generate spanning trees, open selected loops, calculate distances by breadth-first search, place optional collectibles off the direct path and budget from a verified walk. Introduce brambles, harder seams and tougher budgets across six worlds of 30 courses each. All courses can be picked directly. Generate a daily course from UTC. Keep the best scoring run and its timed command tape locally. Replay the tape through the same movement rules.

## Camera and controls

One full-width fabric diorama. Puffy embroidered walls, cool unexplored fabric, warm surveyed tiles, scarlet yarn, amber spool gate, a hare with direction and squash. A stitched hem holds a growing map, live splits, steps, mistakes, time and course. The lower hem shows the current trade, tools and yarn. WASD / arrows or point to walk, click a highlighted cut or press its hotkey. Pause, retry, mute and the atlas must be reachable with either device.

## Hand-in

Static browser modules under game/. Route trades, exploration, clock, wrong turns, ghost, controls, drawing and sound stay separate. The root TypeScript hand-in uses the unchanged kit library. No downloaded assets or runtime libraries.

Four live captures show a shortcut against a verified personal ghost, a leap across a seam, the six playable atlas panels and a three-star finish with both jumps marked. Every atlas thumbnail is built from its own course. The save tape must reproduce the same moves, tiles, finish and score before a ghost appears.

## Returning to a fork

Reel gives the tail a third use. The farther you carry it beyond a fork, the more of it you need to get back. A star at a blind tip can therefore be worth exploring even when time is short. The price is paid in yarn and one move. A visible knot records the fork. The replay traces the same bends and verifies the landing.

In Star Stitch the gate needs three stars in sequence, with exactly the walking tour as a budget. The target and all route comparisons change after each pickup. The same 180 layouts support both modes. Each has its own local records.

## Sky islands

The playable grid cuts the coastline. The movement rules, shadows, map, camera picking and finish race all use that same grid. The ground mesh extends below the walls to form cliffs. Shrubs, crystals and waterfalls stay on the rim. The default camera looks down at 58 degrees. Q lowers it to 37 degrees. Pip, the tools and the warnings stay upright at either angle.

The seed selection keeps the shortest walk nondecreasing across 180 mazes. An empty cliff end consumes four steps, twice the inland cost. The last two islands allow a leap across a single missing tile. In Velvet Dusk the stars light the terrain, and collecting one extends the survey radius. No tool is required for a solution on foot.

An input replay can become an unscored practice run. Reviewing a failure starts just before the last fault when possible. At a win the finish card can compare two runners at one move per beat, replaying the player's real bends against a walk on the uncut island.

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

Each course is solvable on foot with no cuts. Generate spanning trees, open selected loops, calculate distances by breadth-first search, place optional collectibles off the direct path and budget from a verified walk. Introduce brambles, harder seams and tougher budgets across six worlds of 16 courses each. All courses can be picked directly. Generate a daily course from UTC. Keep the best scoring run and its timed command tape locally. Replay the tape through the same movement rules.

## Camera and controls

One full-width fabric diorama. Puffy embroidered walls, cool unexplored fabric, warm surveyed tiles, scarlet yarn, amber spool gate, a hare with direction and squash. A stitched hem holds a growing map, live splits, steps, mistakes, time and course. The lower hem shows the current trade, tools and yarn. WASD / arrows or point to walk, click a highlighted cut or press its hotkey. Pause, retry, mute and the atlas must be reachable with either device.

## Hand-in

Static browser modules under game/. Route trades, exploration, clock, wrong turns, ghost, controls, drawing and sound stay separate. The root TypeScript hand-in uses the unchanged kit library. No downloaded assets or runtime libraries.

Cover the live cost of a useful cut. Show a seam opening on another quilt, a personal ghost racing on a harder one, then a finished route and result. Use normal play for every shot. Inspect the actual reduced contact sheet twice while improving play. Title direction is SNIPTAIL — Grow your tail or cut through walls, followed by verified course and challenge counts.

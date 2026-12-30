# Design the seam from gameplay

Start with [Design from the game](creative-direction.md). Capture the first playable view, a typical moment in play and the way back. Study the original artwork and use only material cleared for this release.

For a walkable game, compare these views along the same path at player height. They are places to check the design. The pace and character of the transition are yours.

1. **Street.** What makes the building recognisable from a distance? Walk closer. Check how the entrance belongs to the game while the pavement and neon still feel like Vibetropolis.
2. **Just inside the door.** Walk another 10–15 m. GameKit builds a different stretch of Arcade Street for each game. Look for the neon shopfronts, drifting ghosts and clear path back to the city. Check both sides at eye level. Which sign, colour or silhouette hints at the game?
3. **Middle.** Let a shape, material or action from play appear among the city lights, then become part of the game's world. Look back here too. Let the street activity thin out as the game takes over. If only the colours change, give the walk a stronger connection to play. Watch a slow load for gaps and repetitions.
4. **Threshold.** Look through the opening from both sides. Check the floor, light, scale and camera as you cross. Can a player find the way home?

A dedicated seam designer should work from the game and the shared theme. Start with a render of the standard hall. For a walkable game, build distinctive shapes and activity with `way.file` and `hall.js` where the standard pieces fall short. Keep the agreed tower, avatar, gate dimensions and gameplay intact. Compare the same views after rebuilding and refine the weakest part of the walk.

Try a sequence like Rome Terra’s on the game side. Lower furnishings from the ceiling beside the player as they walk. Settle supports first, then their contents and smaller details. Use [timed pieces](hall-pieces.md#the-last-48-m) so GameKit lifts them away in reverse order on the way back. Let the choice of objects and pace suit the game. Keep the neon street visible beyond them.

Record the walk in both directions at player height. Include the objects moving, a turn partway down the hall and the view back to the arcade. Check reduced motion too. Give the maker both clips alongside the stills.

For an arcade game, compare the view from the aisle with the view at the controls and the live screen. Does the cabinet prepare players for the way the game looks and plays?

Check the rendered result on desktop and phone. Compare neighbouring views in both directions for abrupt changes or cuts. Hide the title for a moment and judge what the entrance communicates. Show the maker the connection to gameplay and explain any limits that affected it.

For the walk, follow [SEAMS.md](../SEAMS.md), [TOWER.md](../TOWER.md) and [HALL.md](../HALL.md). For flat games use the [cabinet brief](cabinet-prompt.md).

# Messages and errors

## Messages

All the street and your game say to each other are calls within one page (`guide/verse.md`, `guide/answers.md`); no messages are sent. One event of the window goes from `frame.js` to the street:

| Message | | |
|---|---|---|
| `verse` | Works | `join` was called. For the street, not for you |

## Errors

Errors inside `requestAnimationFrame` are collected in `verse.errors` (Works). When the game can't go on: `verse.fail?.('why')`, and the player is put back in the street (Works). An error that `adapter.js` throws before `join` ends the attempt at once, with its line in the log (Works). A game that shows no progress for a minute and a half (`progress`, `steps`, new files) is given up, and the street says so and tries again.

# The words we use

| | |
|---|---|
| **Street**, **hub** | The place everyone starts in and comes back to: a city street with a tower for every game |
| **Practice street** | A few blocks of it, in this folder, with your tower, its hall and your game. `bash build.sh` puts them there |
| **Tower** | What stands on the street for your game. You describe it as data (`TOWER.md`) |
| **Plot** | The 40 x 40 m your tower stands on. The city gives it, and it never moves |
| **Hall** | What lies behind the tower's door: a passage that begins as the neon city and ends as your game, and grows while the game loads (`HALL.md`) |
| **Line** | The end of the hall, where control changes between street and game. Nobody sees it. It lies on your mouth |
| **Mouth** | The place in your game that is the same ground as the line. One arrives and leaves there on foot |
| **Gate** | The arch, door or tunnel of your game that stands round the mouth. The way home is seen through it |
| **Seam** | All of that together: the stretch where the street turns into a game while you walk |
| **Host** | The part of the street's page that loads a game, turns the picture, swaps the HUD and brings you back. It knows this contract, never a game |
| **Adapter** | The only new code per game: a small file that answers the host's questions |
| **Passport** | Who the player is in every game: name, look, body, stats |
| **Register** | The one list of games in the world, made from every `game.json` |

Changing a game's code is allowed, in a copy and through named changes. What has to survive in every game: the player's name, their figure and their stats.

## Plain data

A game runs in a frame of its own, with its own three.js, HUD and saves. Hand over plain data only, no functions apart from the answers in `guide/answers.md`, and never use `parent` or `top`, except for `parent.verseBody()`. Today only games we have read are let in; what will keep strangers' games apart later is in `guide/next-state.md`, "Isolation".

## Versions

- `kit` in `game.json` and `v` in the passport are whole numbers, now `1`. New optional members don't raise them. A changed meaning or a removed member does.
- Ignore fields you don't know. Test for members before calling them.
- The host keeps speaking an old version as long as a game in the world uses it.

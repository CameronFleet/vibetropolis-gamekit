# Party Games design prompts

Give your agent the path to your game's `game.json` and one of the prompts below. Start with a [four-seat couch manifest](flat-game.md#couch-consoles). Each JSON line is a value for `couch.design`. The four house games use these pairs by default. You can mix the shapes across modes and omit colour overrides to keep your mode's palette.

## Design from your own game

```text
Play a round or study my game's rules and artwork. Pick one action players repeat.
Choose a TV bezel that signals that action across the aisle and a sofa that
echoes it from behind. Use the supported shapes and colours in guide/flat-game.md.
Edit only couch.design in game.json. Show me the pairing and explain what
players can tell about the game before they read its name.
```

## Draw & Guess

```text
Make the drawing game look like an open art kit. Set couch.design to
{"bezel":"sketchbook","sofa":"paintbox"}
TV — Frame the drawing surface with oversized pencils and a sketchpad binding.
Sofa — Use four rounded cushions like paint pans. Check that the piping
separates the colours from behind, so each artist can pick a seat at a glance.
```

## Odd Ink

```text
Make the drawing watch the artists in my bluffing game. Set couch.design to
{"bezel":"inkblot","sofa":"tentacles"}
TV — Let a pair of suspicious eyes peer out of dripping ink above the picture.
Sofa — Carry the ink down to the sofa in curling tentacles. Every seat
should look equally suspicious. Keep the bluffer's identity a secret.
```

## Vibe Dial

```text
Hint at placing a clue between two extremes. Set couch.design to
{"bezel":"tuner","sofa":"spectrum"}
TV — Use an oversized analogue dial, rainbow scale and speakers. Check that
players can tell the decorative needle apart from their guess on screen.
Sofa — Echo the scale in a wave of sculpted cushions with rotary armrests.
Follow the seams across all four seats from one end of the spectrum to the other.
```

## Ballpark

```text
Closest guess wins. Give it a night-game atmosphere. Set couch.design to
{"bezel":"stadium","sofa":"dugout"}
TV — Frame the scoreboard in stadium lights. Let the question mark
suggest the missing number until the game reveals everyone's guesses.
Sofa — Pair glove-coloured upholstery with stitched baseball armrests.
Check that you can spot the curved ends even with all four seats full.
```

## Check the result

The host builds the furniture from the [supported presets](flat-game.md#couch-consoles). Check the empty sofa from the aisle, then the seated view with four players on a connected host. On desktop and phone, look for clear scores, reachable controls and room for the winner's raised hands. Tell the maker which views you could verify.

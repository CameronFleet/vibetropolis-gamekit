# Show the maker before submitting

An instruction to add a game starts the integration. **Stop before submitting.** Whether the agent came from MCP, the website or GitHub, show the maker the local preview and explain every choice. Only the maker can approve it. Never simulate approval, edit a receipt or treat an earlier conversation as approval of new files.

## Review the design

Compare the entrance, the approach to play and the original game as described in [Design from the game](creative-direction.md). Show the maker what a player sees from a distance and up close. Check the board and any keepsakes alongside the game. Explain what the design draws from the game and where a fixed dimension affected it.

## Record the decisions

Create `decisions/<id>.json` in the kit, outside the seam and the release. This is a local companion to the actual manifest, patches, adapter and scan. The page can render without it while you work. Before hand-in, add the reasons for your choices, assumptions, outstanding issues and credits. For a flat game use `Cabinet` in place of `Tower`. Additional headings appear under **Integration & files**.

```json
{
  "choices": {
    "Game": "Exploration earns Adventure. The best score persists between visits.",
    "Tower": "The ring on the roof echoes the coins players collect.",
    "Seam": "The hall opens onto the south field so players can spot the first coins and see their way back.",
    "Keepsakes": "The round button on the 25 VTBIT field cap echoes a coin.",
    "Data and controls": "The adapter shares coin count and play time. Keys and touch both work.",
    "Content": "No ads, purchases, chat or outside servers."
  },
  "issues": ["The phone walk still needs testing."],
  "licences": [{"what":"Game code and art","licence":"MIT","by":"Example"}]
}
```

Use the actual credits for every component. Explain every source edit in `patch.json` using `why`. Include any changes to saves, audio, identity, stats, network access, skill, pricing or supply. Report the tests you ran, their results and limitations. Keep credentials out of these files.

## Run locally

```sh
bun tools/preview.mjs coinfield example/coinfield
```

Replace both arguments with the game ID and its original release folder. Bun builds a fresh copy in memory. The command needs no account, installed browser automation, city checkout or network. Keep it running and give the maker the printed loopback link on their computer. A remote agent should run the command on the maker's machine through its local tools. Stop with Ctrl+C. Restart after edits.

- **Tower or Cabinet** shows the proposed design on one practice block. Drag to turn, zoom or switch to street level. The address is provisional.
- **Seam** walks to the threshold. Select **Game** to continue from there or click inside and walk with W. A cabinet offers Play or E. **Street** returns from the game.
- **Sandbox** runs the patched game as a direct link in a separate opaque frame. It limits scripts and requests to this release, rejects browser storage and Web Workers, delegates autoplay and gamepads, and allows pointer lock for 3D games. Check settings, mouse steering, touch and any controller inputs. Click or tap inside to start sound. **Sandbox diagnostics** reports Web Audio state, save acknowledgements, script errors and blocked requests.
- **Reopen** in Sandbox reloads the game with its latest completed `verse.save` snapshot. Test progress through real gameplay. To exercise `checkpoint` and `leave`, exit the game first. A page refresh clears the temporary slot. Sandbox uses a sample AvatarKit skin for 3D games and has no accounts, cloud sync, custom clothing measurements or street. Use **Seam** for the walk.
- **Keepsakes** fits the actual listings on the practice character. Toggle pieces, clear the outfit, try the set and turn to see the back. One piece fits each slot. No currency changes hands.
- **Review decisions** includes the design settings, complete manifest, file inventory, code changes, licences, scan and open issues. A blocked scan prevents play and approval. A finding for a person still needs review.

The practice block cannot measure full-city performance. Keep the normal tests. Only preview trusted releases. The browser runs the game locally and the scan cannot establish safety or ownership.

## When the maker is satisfied

Get approval for the exact files. The local **Review for submission** button records approval without sending files. Explicit creator approval outside the preview also works for the [publishing CLI](publishing.md). For changes, show a fresh preview. Follow the CLI guide for rights, terms and submission.

### Private operator workflow only

For an operator using `saveGame`, record approval in the preview and run the same command with `--request`.

```sh
bun tools/preview.mjs coinfield example/coinfield --request
```

This prints the JSON for `saveGame` only when the release, seam, licences, choices and scan match the local approval in `out/preview/<id>.json`. Keep `build.handed` in the request so the service checks the files too. Use only with authorised maker access and folders accepted by the service. Moving the hand-in to different paths requires a fresh preview. Never send the companion file or receipt. A maker's approval still leaves the service's own human review to do.

### Optional public game avatar

Put one fixed AvatarKit character in `games/<id>/avatar.json`, next to `game.json`. Include it as `seam/avatar.json` in the submission. Omit the file for no avatar. Use the [AvatarKit guide](https://vibetropolis.com/avatar.md) and check your character in its viewer. The file must fit 200,000 bytes and contain one character without options or outfits. The preview shows six poses. The public identity comes from the game, so a local character ID cannot overwrite another avatar.

Anyone can wear it for free in **From games** while this version is live. Only submit a character you can distribute for other players to wear. Safety and originality review includes the text, sides, close-ups and animation. Address offensive lettering or gestures, impersonation and copied designs. An unresolved finding keeps this version private. To update or retire the character, submit a new version with a replacement file or omit it.

### Animate the game avatar

Design movement alongside the silhouette. Start from the character's behaviour in play. A clockwork toy might pause on each step, a paper puppet might turn a stiff paw about a brass pin. Use AvatarKit's [Custom animation](https://vibetropolis.com/avatar.md#custom-animation) rules. Both `gait` and `motion` belong in the same `avatar.json` as the rig. The six preview poses only show part of the movement.

- Place each rig joint at the centre of its visible hinge. Draw the moving piece in local coordinates around that point. Keep rigid pieces on one bone. Keep the pin centred when the limb turns. Check both sides, especially at the extremes of a swing.
- Tune `gait` for pace, bounce and arm swing. Add optional `motion` clips for idle, walk, run, jump and a signature move (`emote`). The keys add local rotations in degrees to the base pose. Walk and run follow stride. The game controls travel and jump height.
- For example, try this small head tilt and left shoulder wave. Replace the gestures with ones that belong to the character.

```json
{
  "motion": {
    "idle": { "seconds": 4, "keys": [{}, {"head":[0,0,6]}, {}, {"head":[0,0,-6]}] },
    "emote": { "seconds": 2, "keys": [{}, {"leftUpperArm":[0,0,95]}, {"leftUpperArm":[0,0,65]}, {"leftUpperArm":[0,0,105]}, {}] }
  }
}
```

Play Stand, Walk, Run, Jump and Emote in the AvatarKit viewer from front, side and back. Watch a full loop and the return to rest. Check foot contact, joint gaps, slipping pins and clipping. In a supported 3D game, wear the avatar and try **V → Signature move** on foot. Verify a change of character and a return to the street. Report which actions you actually tested.

For a declared drag, swipe or pan, Sandbox and hosted play set a default of `touch-action: none` on canvases. You can override this in your own stylesheet. Set the same property on any overlay that handles continuous finger movement.

# Sound and saves

## Sound

By default the kit keeps sound silent until `enter` and after `leave`.

A two-way tower can offer `hallMusic()` on the object passed to `verse.join`. The host calls it repeatedly while the player approaches and walks back, including a silent lead-in. Prepare or update the score only. Reuse the same Web Audio mixer during play and on return. Keep effects and raw media silent during these calls. Never start gameplay, save or award progress here. The host fades the mixer from halfway to three quarters of the way through the actual hall and reverses it if the player turns back.

Start your mixer in `enter` even if the player has never tapped inside your game. Walking in can carry a gesture from the street. If the browser requires another gesture, the kit retries on the next touch.

Route music and effects through your AudioContext destination. GameKit fades this output as players walk in and out. Keep your own volume and mute controls. For streamed music, connect a MediaElementAudioSourceNode to your mixer. Test entry without tapping the game, turning back halfway, and leaving with sound muted.

### Speech

`speechSynthesis.speak` works, but only with voices installed on the player's device (`localService`): the others may send your words to a company. If the voice you want, or the browser's own choice, isn't one, the kit takes an installed voice of the same language. If there is none, nothing is heard, and the utterance still gets its `start` and `end`. So show the words as well.

Speech recognition is off: `window.SpeechRecognition` isn't there.

## Saves

When integrating the build, GameKit prefixes simple literal keys in direct `localStorage.getItem`, `setItem` and `removeItem` calls with the permanent game ID and a dot. This affects the generated copy only. For example, `coins` becomes `coinfield.coins`. Already scoped keys keep their names. Ambiguous reads, collisions and keys that would exceed 64 UTF-8 bytes stop automatic editing across the build. Check the warning and apply a consistent prefix yourself. The tool never truncates keys or migrates existing values.

The hosted frame rejects even reading `localStorage` or `sessionStorage`, including prefixed keys. Check every menu, including Settings, in the [Sandbox preview](preview.md). Keep temporary keys in a private Map and persist player preferences with the save.

The street gives your game a private slot through GameKit. In the practice street and as a guest this stays in the browser. When signed in, it also syncs to your account. A player can change a save. Never trust it for rewards in other games.

```js
const saved = await verse.load() // null or { data, time, version }
if (saved?.version === 1) restore(saved.data)
const keep = () => verse.save(snapshot(), { version: 1 }).catch(showSaveError)
```

Save plain JSON up to 1 MiB. Save on progress, periodically, in `leave()` and in `checkpoint()`. Call immediately when the tab is going away. If the local journal is full the street tries IndexedDB directly. Wait for the save promise before showing success. On `quota` or `storage`, ask the player to free space or enable storage before leaving. The latest changes sync when connected, up to six writes per minute. The street asks the player about conflicts. Storage can fail. Show a warning on `offline`, reduce the payload for `too-big`, and check your data for `format`. On `newer` load the selected save again.

## Returning to a game

GameKit remembers the active game on reload. For a 3D world where players can return to the same spot, set `"resumePosition": true` in `game.json`. Players who sign in during play stay in your game. If they sign out inside, their account remembers the spot for the next sign-in. Walking out or choosing Street ends the visit.

Return `{ x, z, yaw, look }` from `where()` in game coordinates. Use `yaw` for the player and `look` for the camera. Include `y` if you have several floors. On return, `enter(me, mouth, at)` receives `at.resume === true` and `speed: 0`. Check the position against your map and the player's progress. Use `at.y` to choose a safe surface when available. Use the entrance if the spot is unsafe. GameKit supplies the entrance when the release has changed or no position was available.

A 2D game can use `at.resume` on reload to restore its own snapshot, as in Moth Minute. Keep inventory, quests and other game state in the player's save. GameKit calls `checkpoint()` before switching accounts. A guest can choose whether to bring their saves along when signing in.

Keep reporting stats separately. The street never derives passport stats from a save.

# Limits

| | |
|---|---|
| Start-up | Work in slices of at most 12 ms with a frame between them, also for the first drawing: the street is still being drawn on the same thread. `guide/loading.md` |
| Picture | 16.7 ms while played. Aim for 8 ms while the street looks in, because both are drawn |
| Memory | Measure it and write it down, without taking pictures meanwhile: they alone add 100 MB and more. How: `TESTING.md`, "Memory". No limit is set until a real iPhone has been tested. For comparison: the largest game so far holds about 1,200 MB, which is too much |
| Size | 150 MB in all, 25 MB a file: above that a person decides. Over 400 MB is refused |

## What your game may not use

- **Other servers.** Everything the game needs is in its own files: no fonts, scripts, pictures or music from elsewhere. Direct lines to other computers (WebRTC) aren't there either. (A server of your own can be named, and then a person decides: `REVIEW.md`.)
- **Code made while it runs, and WebAssembly:** no `eval`, no `new Function`, no text as code in `setTimeout`. The test server refuses them, as the review does. What to take instead of WebAssembly: `guide/technology.md`.
- **Camera, microphone, location, clipboard and screen capture** are refused.
- **The tab.** The game can't send it elsewhere. Links with `target="_blank"` work.
- **`alert`, `confirm` and `prompt`, forms that submit, and downloads** don't work in the frame. Build your own dialogue; read a form's fields in a script.
- **Speech recognition** isn't there, and speech uses only installed voices: `guide/sound-and-saves.md`.
- **`parent` and `top`,** except for a local practice fallback after checking `window.verse.body`.

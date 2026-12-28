# The clock

The kit replaces `requestAnimationFrame`. While `verse.mode` is `held`, the street decides when a picture is drawn, and the game may get none for minutes. After `enter` it is `free`.
- Drive everything from `requestAnimationFrame` (three's `setAnimationLoop` is fine). Timers rest while nobody is near; workers don't, so stop those in `leave`.
- **Keep every time step between 0 and 0.05 s**, both ends. The kit takes care that time never runs backwards, but a first step can be 0, and after a pause it can be minutes:
  ```js
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  ```
  Don't divide by it.
- Draw inside the callback itself, not after an `await`, or the host finds an empty canvas.
- Ask for the next picture first, `requestAnimationFrame(frame)` at the top of `frame`. If you ask at the end, one error in one picture stops the game for good.

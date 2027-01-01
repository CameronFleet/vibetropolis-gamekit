# Cabinet design prompt

If `front.machine` is `couch`, use the [Party Games prompts](couch-prompt.md) for the upstairs TV and sofa. The prompt below covers the ground-floor cabinet.

Give the agent the game name and the manifest files it owns, then use the following prompt.

Play the game or study its source and artwork. Design a cabinet that feels like it belongs to this particular game. What should the player notice from the aisle? At the controls, does the cabinet frame the live picture well and suggest how to play? Let the game determine the silhouette, detail and use of space. Check title readability and preserve the screen aspect ratio. Change only the manifest's `front` data. Design its [animated loading scene](cabinet-loading.md) as the next beat of the same idea, or agree the motif and palette with its designer. Explain your choices briefly.

## Available surfaces

See [the front fields](flat-game.md) for the machine, screen and finishes. Custom `front.art` is optional. When present, supply `profile` (`swept`, `stepped` or `round`), `controls` (`stick`, `twin` or `ball`) and three polygon arrays (`side`, `crown`, `apron`). Use an empty array for an unused panel.

Each polygon is ["#rrggbb", glow, x1,y1,x2,y2,...] with glow 0 to 2 and 3–24 vertices, simple noncrossing outline, drawn in order. Use coordinates 0–100, origin top left. Side is mirrored on both sides, back at left, on a narrow 0.46 × 1.70 m panel. Crown is a cutout ABOVE the marquee, 0.8 × 0.28 m, bottom must connect to marquee. Apron is the front below controls, 0.68 × 0.73 m, coin door covers central x35–65 y20–62. Max 80 polygons total and 500 vertices. Keep text out of polygons.

## Use the whole bay

If the design calls for more depth or a different outline, `art.fins` accepts an array of up to 16 mirrored extruded simple polygons, each ["#rrggbb", glow, depth, x1,y1,...] where depth is 0.03 to 0.42 metres. Coordinates are in CENTIMETRES from cabinet centreline and floor. x=34 to 69 (positive only, mirrored automatically), y=0 to 245. Standard shell half width 40, deck y=95, screen y=105–157, marquee y=161–184, existing crown y=184–212. Connect fins to shell. Each successive polygon is drawn a bit further forward. 128 extra vertices max, 16 vertices per polygon. Every modern bay is 1.42 m wide. The 82 cm shell leaves nearly 30 cm per side for the game's own silhouette. Use it. Aim for a connected sculptural outline around 1.25–1.38 m wide, with a strong crest near 2.3–2.45 m. Carry a signature shape down the flanks as well as above the title. Layer contrasting planes, edge light and cutouts. A couple of skinny stripes reaching the limits will still look small. Check the silhouette, contact with the casing and clear space in front of the controls. Keep purposeful gaps. The hardware limit is 3,000 triangles. If the game's identity needs a compact outline, explain the choice in the preview. Old narrow bays compress the same fins.

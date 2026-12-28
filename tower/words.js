// What the city calls things, in this one place. Only words people read hang on it: plots are known by their key, games by their id.
export const MAIN = 'Main Thread St'; // the main street
export const BUILD = 'Build a game', STITCH = 'and stitch it in'; // the small house at its head, and the panel it opens
/** A plot's address, as people read it: "10 Main Thread St"; a lot of the arcade: "Arcade 1", as it stands over its door */
export const addressOf = p => p.avenue === 'Arcade' ? `Arcade ${p.no}` : `${p.no} ${p.avenue}`;
const parts = s => [s.match(/\d+/)?.[0], s.replace(/\d+/, '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/^(boulevard|main thread)$/, MAIN.toLowerCase())].join(' ');
/** Does this text mean that plot? "10 main thread st", "Main Thread St 10", without St as well; Boulevard was the street's first name */
export const means = (text, p) => parts(text) === parts(addressOf(p));

// Every game in the arcade. To add a game: make games/<name>/meta.js and list it here
// (and add its files to the list at the top of tv.html and controller.html).
import pong from './pong/meta.js';
import lanedash from './lanedash/meta.js';
import hole from './hole/meta.js';
export const GAMES = { pong, lanedash, hole };

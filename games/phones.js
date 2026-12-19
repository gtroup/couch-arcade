// Every game's phone part, for controller.html (audit, Dec 19). To add a game: make games/<name>/phone.js
// with id, name, css, lobbyHtml, padHtml and init(ui), list it here, and add it to the file list
// at the top of tv.html and controller.html.
// init(ui) returns any of: status(m), settings(m), summary(m) -> text, message(m) -> true if handled, playing(on).
import pong from './pong/phone.js';
import lanedash from './lanedash/phone.js';
import hole from './hole/phone.js';
export const PHONES = [pong, lanedash, hole];

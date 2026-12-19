// Shared lobby for every game (TV side). Handles joining, colors, walls,
// rejoining after a drop, and starting the game. Games only see players and inputs.
import { hostRoom } from './connection.js';

// One slot per wall, each with its own neon color.
export const SLOTS = [
  { wall: 'left',   color: '#00ffff', colorName: 'Cyan' },  // players 1 and 2 face each other
  { wall: 'right',  color: '#ff00ff', colorName: 'Pink' },  // across the TV's long side (decided Dec 16)
  { wall: 'bottom', color: '#39ff14', colorName: 'Green' },
  { wall: 'top',    color: '#ffd700', colorName: 'Gold' },
];
const DROP_AFTER_MS = 6000;  // phones send a heartbeat every 2s; silence this long = dropped
const FREE_AFTER_MS = 60000; // in the lobby, a dropped player's slot is held this long for them

// onChange(players, started) redraws the screen; onStart() begins the game;
// onInput(player, data) gets every other phone message during play. canStart() can block Start (optional).
export function createLobby({ onReady, onChange, onStart, onInput, canStart = () => true }) {
  // players[i] belongs to SLOTS[i], or is null if empty.
  const players = SLOTS.map(() => null);
  let started = false;

  const find = (conn) => players.find((p) => p && p.conn === conn);
  const connected = () => players.filter((p) => p && p.connected);
  // The leader (who can press Start) is the connected player who joined first.
  const leader = () => connected().sort((a, b) => a.joinedAt - b.joinedAt)[0];

  // Tell every phone its current status, then redraw the TV.
  function update() {
    const lead = leader();
    for (const p of connected()) {
      p.conn.send({ type: 'status', slot: p.slot, name: p.name, color: p.color,
                    colorName: p.colorName, wall: p.wall, started,
                    isLeader: p === lead, playerCount: connected().length });
    }
    onChange(players, started);
  }

  // id: a hidden ID each phone keeps, so the TV knows a returning phone even if two players share a name.
  function hello(conn, name, id) {
    // Strip < > & " so a name can't garble the TV's page (audit, Dec 19).
    name = String(name || 'Player').replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Player';
    // Rejoin: the same phone gets its old slot back. This also covers a phone that reconnects
    // before the TV noticed it was gone (the old connection is replaced).
    // Phones without an ID (an old cached page) fall back to matching by name.
    let i = id ? players.findIndex((p) => p && p.id === id)
               : players.findIndex((p) => p && !p.id && p.name.toLowerCase() === name.toLowerCase());
    if (i === -1) {
      // Same name as someone else: number it, "Sam 2" (Greg's choice, Dec 19).
      const taken = (n) => players.some((p) => p && p.name.toLowerCase() === n.toLowerCase());
      if (taken(name)) { let k = 2; while (taken(name.slice(0, 10) + ' ' + k)) k++; name = name.slice(0, 10) + ' ' + k; }
      // New players can only join before the game starts (decided Dec 12).
      if (started) return conn.send({ type: 'refused', reason: 'The game has already started. Wait for the next one.' });
      i = players.findIndex((p) => p === null);
      if (i === -1) return conn.send({ type: 'refused', reason: 'The game is full (4 players).' });
      players[i] = { slot: i, name, id, ...SLOTS[i], joinedAt: Date.now() };
    }
    Object.assign(players[i], { conn, connected: true, lastSeen: Date.now() });
    update();
  }

  function drop(p) {
    if (!p || !p.connected) return;
    p.connected = false;
    p.droppedAt = Date.now(); // slot is held for them (see FREE_AFTER_MS)
    update();
  }

  // Check for silent phones (closed tab, screen locked, out of range).
  setInterval(() => {
    for (const p of connected()) if (Date.now() - p.lastSeen > DROP_AFTER_MS) drop(p);
    // In the lobby, free a slot whose player has been gone a full minute. Mid-game it's kept.
    if (!started) players.forEach((p, i) => {
      if (p && !p.connected && Date.now() - p.droppedAt > FREE_AFTER_MS) { players[i] = null; update(); }
    });
  }, 1000);

  function start() {
    if (started || connected().length === 0 || !canStart()) return;   // canStart: e.g. a game has been picked
    started = true;
    update();
    onStart(players);
  }

  hostRoom({
    onReady,
    onLeave: (conn) => drop(find(conn)), // find() only matches the player's current connection
    onMessage(conn, data) {
      if (data.type === 'hello') return hello(conn, data.name, data.id);
      const p = find(conn);
      if (!p) return;
      p.lastSeen = Date.now();
      if (data.type === 'ping') return;
      // The phone left the page (switched apps, screen locked): mark them gone right away, so the game
      // can pause. They get their slot back when they rejoin with the same name.
      if (data.type === 'away') return drop(p);
      if (data.type === 'start') { if (p === leader()) start(); return; }
      onInput(p, data); // game inputs, and lobby extras like settings (the TV page decides)
    },
  });

  // Lets the TV page start the game too (keyboard), and go back to the lobby.
  return {
    start,
    // Send a message from the game to every connected phone (e.g. "game over").
    broadcast(msg) { for (const p of connected()) p.conn.send(msg); },
    // Send a message to one player's phone (e.g. a buzz).
    sendTo(p, msg) { if (p && p.connected) p.conn.send(msg); },
    // True if this player is the one who can press Start / Play again.
    isLeader(p) { return p === leader(); },
    backToLobby() {
      started = false;
      players.forEach((p, i) => { if (p && !p.connected) players[i] = null; });
      update();
    },
  };
}

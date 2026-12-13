// Shared phone <-> TV connection code, built on PeerJS (loaded by a <script> tag on each page).
// The TV is the "hub": it gets a room code, and phones connect to it by that code.

const PREFIX = 'couch-arcade-'; // keeps our room ids from clashing with other PeerJS users

// Make a short, easy-to-read room code (no 0/O or 1/I mix-ups).
function makeRoomCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

// TV side. Calls onReady(code) once the room exists, onJoin(conn) per phone,
// onMessage(conn, data) for every input, onLeave(conn) when a phone drops.
export function hostRoom({ onReady, onJoin, onMessage, onLeave }) {
  const code = makeRoomCode();
  const peer = new Peer(PREFIX + code);
  peer.on('open', () => onReady(code));
  peer.on('connection', (conn) => {
    conn.on('open', () => onJoin && onJoin(conn));
    conn.on('data', (data) => onMessage(conn, data));
    conn.on('close', () => onLeave && onLeave(conn));
  });
  peer.on('error', (err) => {
    // Rare: the code is already taken. Reload to get a fresh one.
    if (err.type === 'unavailable-id') location.reload();
    else console.error(err);
  });
  return peer;
}

// Phone side. Returns a promise for a send(data) function once connected.
// onStep(text) reports progress so a stuck connection shows where it stopped.
export function joinRoom(code, { onClose, onMessage = () => {}, onStep = () => {} } = {}) {
  return new Promise((resolve, reject) => {
    // Give up after 15 seconds instead of spinning forever.
    const timer = setTimeout(() => reject(new Error('timeout')), 15000);
    onStep('Step 1 of 2: reaching the connection service…');
    const peer = new Peer();
    peer.on('open', () => {
      onStep('Step 2 of 2: connecting to the TV…');
      const conn = peer.connect(PREFIX + code.toUpperCase());
      conn.on('open', () => { clearTimeout(timer); resolve((data) => conn.send(data)); });
      conn.on('data', onMessage);
      conn.on('close', () => onClose && onClose());
    });
    peer.on('error', (err) => { clearTimeout(timer); reject(err); });
  });
}

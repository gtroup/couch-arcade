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
export function joinRoom(code, { onClose } = {}) {
  return new Promise((resolve, reject) => {
    const peer = new Peer();
    peer.on('open', () => {
      const conn = peer.connect(PREFIX + code.toUpperCase(), { reliable: false });
      conn.on('open', () => resolve((data) => conn.send(data)));
      conn.on('close', () => onClose && onClose());
    });
    peer.on('error', reject);
  });
}

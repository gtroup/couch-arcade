# Decision Log

Newest at the top. One entry per meaningful choice: what was decided, and why.

## 2026-12-12: Project kickoff
- **Web pages, not a TV app.** Anything that can open a web address can be the TV, so we can start with casting and upgrade later without rewriting the game.
- **Start by casting a Chrome tab.** Zero setup. The lag is fine for Pong. Faster games (tanks) will likely need an HDMI cable. M7 tests this.
- **Direct phone-to-TV connections (PeerJS), no server of our own.** Free, fast, and nothing to maintain.
- **GitHub Pages hosting.** Free, and HTTPS is required for tilt controls on iPhone.
- **Up to 4 players. Square Pong arena with empty walls solid. First to a set score wins.**
- **Players choose their own control type** (slider, buttons, tilt).
- **Neon arcade look.**
- **Build as a reusable "Couch Arcade" system with Pong as game #1,** because a tank game is planned.

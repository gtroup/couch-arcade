# Decision Log

Newest at the top. One entry per meaningful choice: what was decided, and why.

## 2026-12-12: Bounce Invaders design choices
- **Co-op,** so it suits a couch party: everyone against the aliens.
- **Only player shots bounce,** which keeps the walls a tool for players and keeps the game readable.
- **Friendly fire on,** so bank shots carry some risk.
- **One shot on screen per player,** as in the classics, so aiming matters more than tapping fast.
- **Own lives per player, shields at the bottom.**
- **Order: Pong, then Bounce Invaders, then tanks.** Bounce Invaders is a smaller step up from Pong and reuses its left/right controls. Tanks are harder and more sensitive to lag.

## 2026-12-12: Add an invaders-style game to the roadmap
- **Added "Bounce Invaders" (working title) as a future game,** an original shooter where shots bounce off side walls like Pong. Phone moves left/right, tap to fire.
- **Concept only, no code.** Pong stays the current focus. Order vs. the tank game is still open.
- **Original name and art,** not a copy of Space Invaders.

## 2026-12-12: Project kickoff
- **Web pages, not a TV app.** Anything that can open a web address can be the TV, so we can start with casting and upgrade later without rewriting the game.
- **Start by casting a Chrome tab.** Zero setup. The lag is fine for Pong. Faster games (tanks) will likely need an HDMI cable. M7 tests this.
- **Direct phone-to-TV connections (PeerJS), no server of our own.** Free, fast, and nothing to maintain.
- **GitHub Pages hosting.** Free, and HTTPS is required for tilt controls on iPhone.
- **Up to 4 players. Square Pong arena with empty walls solid. First to a set score wins.**
- **Players choose their own control type** (slider, buttons, tilt).
- **Neon arcade look.**
- **Build as a reusable "Couch Arcade" system with Pong as game #1,** because a tank game is planned.

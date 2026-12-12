# Couch Arcade — Project Plan

## What we're building
A small system for party games that show on the TV and use phones as controllers.
**Pong is game #1.** A tank game, or anything else, plugs into the same system later.

- The TV shows a web page, the **host**. It draws the game.
- Each player opens a web page on their phone, the **controller**, by scanning a QR code on the TV.
- Phones send their inputs straight to the TV page. No app to install.

## Decisions made (Dec 12, 2026)
| Topic | Decision |
|---|---|
| Built as | Plain web pages (HTML + JavaScript). Any device that can open a web address can be the TV. |
| Getting it on the TV | Start by casting a Chrome tab from the laptop. Later: HDMI cable, then maybe the TV browser. The game code doesn't change. |
| Players | Up to 4 |
| Controls | Each player picks: drag slider, up/down buttons, or tilt |
| Pong arena | Square, one paddle per wall. Empty walls are solid and bounce the ball. |
| Winning | First to a set score (host picks the number) |
| Look | Neon arcade glow |
| Phone ↔ TV link | Direct connection (WebRTC via the free PeerJS library). No server of our own. |
| Hosting | GitHub Pages (free, HTTPS, which tilt controls need on iPhones) |
| Where it's built | Claude Code on the user's Windows laptop |
| Roles | User = project manager / product owner. Claude Code = developer. |

## Open questions (decide when we get there)
- **4-player scoring:** when the ball gets past your paddle, who scores? Proposed: the last player to touch the ball gets the point. Nobody scores if no one touched it.
- Can players join mid-game, or only in the lobby?
- Game settings: target score, ball speed, ball speeding up over time?

## Milestones
Each milestone ends with something you can **see and test yourself**. Don't start the next one until the current one passes its checks.

### M0. Project setup ✔ DONE (Dec 12, 2026)
- Project folder, git, GitHub repo, GitHub Pages turned on.
- A "Hello" page loads at the public web address.
- ✅ Check: open the address on your laptop and your phone.

### M1. Connection proof (the most important milestone)
- TV page shows a room code + QR code.
- Phone scans it, joins, and dragging a finger moves a glowing dot on the TV.
- ✅ Check: it works with the TV page cast to the TV. The dot follows your finger without noticeable lag.

### M2. Lobby
- Up to 4 phones join. Each gets a color and a name and is assigned a wall.
- Host starts the game. A phone that drops out can rejoin.
- ✅ Check: join with 2+ phones, leave and rejoin, start the game.

### M3. Pong, two players
- Two paddles, ball, bounces, scoring, first to N wins, play again.
- Slider control only.
- ✅ Check: play a full game against Lauren.

### M4. Pong, four walls
- Square arena, up to 4 paddles, empty walls are solid.
- Scoring rule from "Open questions" decided and built.
- ✅ Check: a 3-player game works (one solid wall).

### M5. Control choices
- Phone screen lets each player pick slider, buttons, or tilt.
- ✅ Check: each control type works on an iPhone and an Android if available.

### M6. Neon polish
- Glow effects, sounds, phone buzzes when your paddle hits, settings screen.
- ✅ Check: it looks and feels like an arcade game on the TV.

### M7. TV options test
- Try casting a tab vs. HDMI cable vs. the TV's own browser. Note lag and smoothness of each.
- ✅ Check: a short note in DECISIONS.md saying which one we use going forward.

### Later: Game #2 (tanks)
Before starting it, confirm the shared parts (lobby, connections, controller screens) are separated from Pong so the tank game reuses them unchanged.

## How a game plugs in (target design)
- `shared/`: room codes, QR, connections, lobby, player list, controller screens.
- `games/pong/`: only Pong's rules and drawing.
- Each game tells the system: how many players, which controls the phones should show, and how to update and draw each frame.

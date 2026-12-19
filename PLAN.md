# Couch Arcade — Project Plan

## What we're building
A small system for party games that show on the TV and use phones as controllers.
**Pong is game #1.** Four more games are planned (see "Game order" below), and they plug into the same system.

- The TV shows a web page, the **host**. It draws the game.
- Each player opens a web page on their phone, the **controller**, by scanning a QR code on the TV.
- Phones send their inputs straight to the TV page. No app to install.

## Decisions made (Dec 12, 2026)
| Topic | Decision |
|---|---|
| Built as | Plain web pages (HTML + JavaScript). Any device that can open a web address can be the TV. |
| Getting it on the TV | HDMI cable from the laptop (Greg's TVs can't cast a Chrome tab). Maybe the TV browser later. The game code doesn't change. |
| Players | Up to 4 |
| Controls | Each player picks: drag slider or tilt (buttons dropped Dec 16) |
| Pong arena | Square, one paddle per wall. Empty walls are solid and bounce the ball. |
| Winning | First to a set score (host picks the number) |
| Look | Neon arcade glow |
| Phone ↔ TV link | Direct connection (WebRTC via the free PeerJS library). No server of our own. |
| Hosting | GitHub Pages (free, HTTPS, which tilt controls need on iPhones) |
| Where it's built | Claude Code on the user's Windows laptop |
| Roles | User = project manager / product owner. Claude Code = developer. |

## Open questions (decide when we get there)

## Milestones
Each milestone ends with something you can **see and test yourself**. Don't start the next one until the current one passes its checks.

### M0. Project setup ✔ DONE (Dec 12, 2026)
- Project folder, git, GitHub repo, GitHub Pages turned on.
- A "Hello" page loads at the public web address.
- ✅ Check: open the address on your laptop and your phone.

### M1. Connection proof ✔ DONE (Dec 12, 2026, over HDMI)
- TV page shows a room code + QR code.
- Phone scans it, joins, and dragging a finger moves a glowing dot on the TV.
- ✅ Check: it works with the TV page cast to the TV. The dot follows your finger without noticeable lag.

### M2. Lobby ✔ DONE (Dec 16, 2026)
- Up to 4 phones join. Each gets a color and a name and is assigned a wall.
- Host starts the game. A phone that drops out can rejoin.
- ✅ Check: join with 2+ phones, leave and rejoin, start the game.

### M3. Pong, two players ✔ DONE (Dec 16, 2026)
- Two paddles, ball, bounces, scoring, first to N wins, play again.
- Slider control only.
- ✅ Check: play a full game against Lauren.

### M4. Pong, four walls ✔ DONE (Dec 16, 2026, tested with 4 phones)
- Square arena, up to 4 paddles, empty walls are solid.
- Scoring rule from "Open questions" decided and built.
- ✅ Check: a 3-player game works (one solid wall).

### M5. Control choices ✔ DONE (Dec 16, 2026)
- Phone screen lets each player pick slider or tilt.
- ✅ Check: each control type works on an iPhone and an Android if available.

### M6. Neon polish ✔ DONE (Dec 16, 2026)
- Glow effects, sounds, phone buzzes when your paddle hits, settings screen.
- ✅ Check: it looks and feels like an arcade game on the TV.

### M7. TV options test ✔ DONE (Dec 16, 2026): HDMI. See DECISIONS.md
- Try casting a tab vs. HDMI cable vs. the TV's own browser. Note lag and smoothness of each.
- ✅ Check: a short note in DECISIONS.md saying which one we use going forward.

### Game order: easiest to hardest
Games are built from least to most difficult. Pong (underway), then Lane Dash, Bounce Invaders, Sharpshooter, and tanks.

### Later: Game #2, Lane Dash (working title), concept only
Difficulty: **easy**, the simplest after Pong.

- **Idea:** each player hops across the screen, lane by lane, dodging moving obstacles. Reach the far side to score, then start again. Lanes get faster and busier as the game goes on.
- **Players:** 1 to 4, racing at the same time.
- **Controls:** move forward, back, left and right. Each player picks swipe or arrow buttons. Movement is one hop at a time, so a little lag doesn't hurt.
- **Reuses from shared/:** lobby, connections, controller screens. Adds a 4-way version of the controls.

**Decided (Dec 16, 2026):**
- **Winning:** most crossings in a timed round. Default 60 seconds; the first player picks 30, 60 or 90.
- **Hit by an obstacle:** back to the start. No lives, nobody is out.
- **No bumping:** players pass through each other.
- **Controls:** Swipe or Arrows (big tap buttons), picked on each phone. Tilt may come in L4.
- **Picking the game:** the first player picks Pong or Lane Dash on their phone in the lobby.

**Milestones:**
- **L1. Hop around** ✔ DONE (Dec 16, 2026): pick Lane Dash in the lobby; each swipe or arrow tap hops your square one space on the TV. Reaching the goal scores a crossing.
  ✅ Check: 2 phones, one on Swipe and one on Arrows, both hop all four ways and score a crossing.
- **L2. Lanes and dodging** ✔ DONE (Dec 16, 2026): moving obstacles in lanes; a hit sends you back to the start.
  Also: **hold an arrow to keep hopping** (Greg, Dec 16). After a short pause (about a third of a second), you hop again about every 0.2 seconds until you let go. (Built early, Dec 16.)
  ✅ Check: blocks slide both ways; touching one blinks you back to START (Android buzzes); you can still cross and score.
- **L3. Full game** ✔ DONE (Dec 16, 2026): 60-second round (first player picks 30, 60 or 90 seconds), lanes speed up to 50% faster by the end, winner or tie shown, play again.
  ✅ Check: a full 30-second round ends on its own, shows the right winner on TV and phones, and Play again starts a new round.
- **L4. Polish** ✔ DONE (Dec 16, 2026): difficulty setting (Easy / Normal / Hard), green ride blocks (about 1 in 4), sparks on hits and crossings. No tilt, no hop trail (Greg, Dec 16).
  ✅ Check: Easy and Hard feel clearly different; you can ride a green block and hop off; riding to the edge sends you back to START.

**Lane Dash is COMPLETE (Dec 16, 2026).** Later, optional: an art pass that turns the blocks into more interesting things (rules stay the same).

### Later: Game #3, Bounce Invaders (working title), concept only
Difficulty: **easy-medium.**

- **Idea:** a classic "shoot the descending alien rows" game, but the side walls bounce like Pong. Original name, art and enemies (no Space Invaders names or graphics).
- **Players:** 1 to 4, each with a cannon along the bottom of the screen.
- **Controls:** phone moves your cannon left/right (reuses the Pong slider, buttons, or tilt). Tap anywhere else on the phone screen to fire.
- **Core loop:** rows of enemies march side to side and step down. Shoot them before they reach the bottom. Clear the wave, next wave is faster.
- **Pong-style walls:** shots that hit a side wall bounce off at an angle instead of disappearing, so you can bank shots around shields and into enemies.
- **Reuses from shared/:** lobby, connections, controller screens. Adds one new control: a "fire" tap zone.

**Decided (Dec 12, 2026):**
- **Two modes:** *Team* (all players are one team against the aliens) and *Everyone for themselves* (aliens still attack, top score wins).
- **Only player shots bounce,** once per shot, off a side wall. Shots that reach the top leave the screen.
- **Friendly fire is on:** a bounced shot can hit another player.
- **One shot on screen per player** at a time, like the classics.
- **Each player has their own lives.**
- **Out of lives:** in Everyone for themselves, the player can rejoin.
- **Team mode is lost** when an enemy reaches any player's shield.
- **Shields** sit at the bottom, wear down when hit, and come back at the start of each wave.

- **Team mode friendly fire:** a hit from a teammate freezes you for 2 seconds. No life is lost.
- **Everyone for themselves friendly fire:** hitting another player costs them a life and earns you bonus points.

**Decided (Dec 19, 2026):**
- **Team mode, out of lives:** that player is out for good for the rest of the game.
- **Everyone for themselves ends on a time limit.** Top score when time runs out wins.
- **Rejoining in Everyone for themselves costs no points.**
- **Aliens:** three original neon pixel "critters" (jellyfish blob 30 pts, crab-ish walker 20, round eyeball 10), each wiggling between two poses.
- **Wave 1:** 5 rows of 10 aliens.
- **Movement:** the block steps sideways, drops a row at a side wall, speeds up as it thins out. Each new wave starts lower and faster.
- **All cannons stay on the bottom wall.**

**REDESIGN (Dec 19, 2026, Greg):** the bottom-wall version was put on hold as not multiplayer friendly. New version, replacing the bottom-wall layout, bouncing shots and shields above where they conflict:
- **Aliens hatch from the center** of the arena and drift outward toward the border in waves.
- **Cannons ride the whole border,** always facing the center. Players pass through each other.
- **Controls:** tilt the phone to move (tilt right = clockwise, always; an arrow on the TV shows your direction). Tap anywhere on the phone to fire.
- **No bouncing shots.** A miss disappears at the far wall. Friendly fire stays (freeze in Team, lose a life in Versus).
- **Team mode:** one shared health bar; each alien reaching the border takes some. Empty bar = game over.
- **Everyone for themselves:** no border health; score by kills, timed round, top score wins.
- **First milestone:** ride the border by tilting, to prove the controls feel right.
- **Name: The Hole** (Greg, Dec 19). Aliens crawl out of a hole in the center.
- **Square arena** in the middle of the TV, so every wall is the same length.
- **Aliens fight back lightly:** some spit slow shots outward. Team: a hit freezes you 2 seconds. Versus: a hit costs a life (3 lives, rejoin with no point loss).
- **Setup:** laptop on HDMI to the TV, as with Pong and Lane Dash. The laptop screen alone works too.

**Milestones (The Hole):**
- **H1. Ride the border** ✔ DONE (Dec 19, 2026): pick The Hole in the lobby; hold the phone sideways and steer it like a wheel to move your cannon around the square (right = clockwise), with an arrow showing direction.
  ✅ Check: iPhone and Android each ride a full lap both ways; two cannons pass through each other.
- **H2. Shoot the aliens** ✔ DONE (Dec 19, 2026, iPhone + Android): tap fires toward the center; aliens crawl out of the hole and drift outward; a shot kills one.
  ✅ Check: each phone can shoot aliens; your shot disappears at the far wall if it misses.
- **H3. Team game** ✔ DONE (Dec 19, 2026): shared health bar (10; each alien that gets through takes 1), waves of 8 aliens +3 per wave and 10% faster, clearing a wave heals 2, alien spit and friendly fire freeze you 2 seconds, team score (10 per alien), game over and play again. No personal lives in Team mode (Greg, Dec 19).
  ✅ Check: 2 phones play until the health bar runs out; Play again works.
- **H4. Everyone for themselves** ✔ DONE (Dec 19, 2026): first player picks the mode and a 1, 2 (default) or 3-minute round; 10 points per alien, 25 bonus for hitting a player; 3 lives (spit, critters and other players each cost 1); out of lives = back in 3 seconds with full lives and points kept; aliens that reach the border just vanish; top score wins. Also new sounds and stronger buzzes (Greg, Dec 19).
  ✅ Check: a full round ends on time with the right winner on TV and phones.
- **H5. Polish:** neon look for the hole and aliens, sounds, Android buzz, lobby settings. ✅ DONE 2026-12-19 (critter kinds, starfield, pulsing hole, shake; starting-wave picker 1-8 replaces Easy/Normal/Hard).
  ✅ Check: it looks and feels like an arcade game on the TV.

### Later: Game #4, Sharpshooter (working title), concept only
Difficulty: **medium-hard.**

- **Idea:** a shooting gallery. Each phone aims its own crosshair on the TV, and you tap to shoot at targets that pop up and move.
- **Controls:** the phone's motion sensor (gyroscope) moves the crosshair as you turn the phone. Tap to fire. A "recenter" button fixes drift. On iPhone, a one-time tap grants motion permission (works over HTTPS on GitHub Pages).
- **Difficulty:** medium-hard. The game rules are simple, but making aiming feel smooth and precise is the hard part. Lag shows up right away, so it likely needs the HDMI setup from M7.
- **Reuses from shared/:** lobby, connections, the tilt control from Pong (M5), and the fire tap from Bounce Invaders.

**Open questions:**
- Players compete for the highest score, or work together?
- Fixed number of rounds, or a time limit?
- Any targets you must not hit (penalty targets)?

### Later: Game #5 (tanks)
Difficulty: **hard**, the most difficult: free movement in any direction, aiming, a map with obstacles, and very sensitive to lag.

Before starting it, confirm the shared parts (lobby, connections, controller screens) are separated from Pong so the tank game reuses them unchanged.

## How a game plugs in (target design)
- `shared/`: room codes, QR, connections, lobby, player list, controller screens.
- `games/pong/`: only Pong's rules and drawing.
- Each game tells the system: how many players, which controls the phones should show, and how to update and draw each frame.

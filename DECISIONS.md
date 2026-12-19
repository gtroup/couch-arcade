# Decision Log

Newest at the top. One entry per meaningful choice: what was decided, and why.













## 2026-12-19: The Hole H4 passed; self-hits and angrier critters
- **H4 passed.** Lobby tweaks (Player 1-4, no game picked by default, no big room code) and lobby sounds also passed.
- **Shooting yourself counts as a hit** (Greg): if you drive into your own shot on the far wall, it freezes you (Team) or costs a life (Versus), with no bonus.
- **The Hole is tilt only on phones** (Greg): no touch or slider steering. The first tap turns tilt on if it wasn't switched on in the lobby. Critters spit about 3 times as often (Greg saw too few).
- **In Everyone for themselves, a hit also freezes you for 2 seconds** (Greg), on top of losing a life.
- **Phone shows a clock dial instead of a steering bar** (Greg): one hand pointing where your cannon is on the square, so one lap = one turn.
- **The game pauses when a player leaves their phone's game page** (Greg), for example by touching outside it, and carries on when they come back. The phone rejoins by itself. Applies to every game.
- **The Hole setup options** (Greg): shots on screen per player 1-3 (default 3), player speed and critter speed Slow/Normal/Fast. The first player sets them in the lobby.
- **Every hit on a player makes all critters 5% faster,** up to double speed, for the rest of the game (Greg).
## 2026-12-19: The Hole H3 passed; Everyone for themselves details (H4)
- **A critter that runs into a cannon stuns it** for 2 seconds (Greg). The critter is used up and the team loses no health.
- **Fire taps ignore the screen edges** and show a "TAP HERE TO FIRE" box, because holding the phone sideways put thumbs on the phone's own edge gestures.
- **H3 passed.**
- **Everyone for themselves:** 1/2/3-minute round (2 default), 10 per alien, 25 bonus per player hit, 3 lives, back in 3 seconds after losing all lives (points kept), no border health.
- **Up to 3 shots on screen per player** (Greg), instead of 1. Faster, more forgiving firing.
- **Sounds and stronger buzzes** (Greg). Buzzes work on Android only; iPhones don't allow web pages to vibrate.
## 2026-12-19: The Hole H2 passed; Team mode details (H3)
- **H2 passed** with 2 players on an iPhone and an Android.
- **No personal lives in Team mode** (Greg). Hits in Team mode only freeze you, so lives would never be used. This replaces "out of lives = out for good" for Team mode. Lives stay in Everyone for themselves.
- **Team settings:** 10 shared health, waves start at 8 aliens and add 3 each wave at 10% more speed, clearing a wave heals 2, 10 points per alien.
## 2026-12-19: The Hole H1 passed; steer with the phone sideways
- **Hold the phone sideways and turn it like a steering wheel** (Greg, after trying it upright). Turning right = clockwise. Works whichever end is on the left.
- **Phones without tilt** (like the laptop test window) hold the right or left half of the screen instead.
- **H1 passed** on Greg's phones, using the laptop screen as the TV.
## 2026-12-19: Bounce Invaders redesigned around the whole border
- **Aliens spawn in the center and move out; cannons ride the whole border.** Fixes the crowding of four cannons on one wall, so every player gets room.
- **Tilt to move (right = clockwise, always), tap anywhere to fire.** Greg chose this over an on-screen ring dial because it needs less finger skill. One fixed rule is easy to learn; the TV arrow helps.
- **No bouncing shots,** since a miss now flies toward the far wall where other players are.
- **Players pass through each other** on the border, so nobody gets stuck.
- **Team mode shares one health bar** that aliens drain when they reach the border. **Everyone for themselves** scores kills in a timed round with no border health, which is simpler and fair.
- **New name: "The Hole"** (Greg), replacing "Bounce Invaders" since nothing bounces now.
- **Square arena,** so no player gets a short wall. **Aliens fight back lightly** (slow spit shots), so Versus has some danger.
- **Milestones H1 to H5,** starting with riding the border by tilting, the riskiest part.
## 2026-12-19: Bounce Invaders open rules settled
- **Team mode: out of lives means out for good.** It keeps the stakes high and the rule simple.
- **Everyone for themselves ends on a time limit,** like Lane Dash, so a round has a known length.
- **Rejoining costs no points.** Losing your lives is penalty enough.
- **Look and movement:** original neon critters in 5 rows of 10, with the classic step-and-drop march that speeds up.
- **Cannons stay on the bottom wall.** Moving around the whole border would need aliens coming from the center, which is really a different game. Kept as an idea for later.
- **Bounce Invaders is on hold.** Greg chose to skip it for now because it doesn't feel multiplayer friendly (four cannons crowded on one wall); the remaining questions wait until it resumes.
## 2026-12-16: Lane Dash polish (L4)
- **Difficulty setting:** Easy (blocks 25% slower), Normal, Hard (30% faster). The first player picks it in the lobby.
- **Green ride blocks:** about 1 in 4 blocks, at random. Standing on one carries you safely. If it carries you to the screen edge, that counts as a hit and you go back to START (Greg changed this Dec 16; first version dropped you off safely).
- **Sparks** on hits and crossings. **No hop trail and no tilt** for Lane Dash (Greg's call; full-screen arrows work better).
- **Better art later:** the game rules and the drawing are separate, so a later art pass can replace the blocks with more interesting things without touching the rules.

## 2026-12-16: Lane Dash full game (L3)
- **Round length: 30, 60 or 90 seconds,** picked by the first player; 60 is the default (Greg's pick, short party rounds).
- **Lanes speed up through the round,** ending 50% faster than they start.
- **Most crossings wins; equal top scores are shown as a tie.**

## 2026-12-16: Full-screen arrows; slower, roomier lanes (Lane Dash)
- **Arrows now fill the whole phone,** split into 4 triangles like an X: tap the top, bottom, left or right part. Greg found small buttons hard to hit without looking at the phone.
- **Blocks are slower (about 40%) with wider gaps,** after Greg found the first version too fast and crowded.

## 2026-12-16: Always load fresh game files
- **Problem:** after merging L2, the laptop kept showing the old Lane Dash even after Ctrl+F5, because the browser reused saved copies of the game files.
- **Fix:** the TV and phone pages now ask for fresh copies of every game file on each load, so a normal refresh shows updates (once GitHub Pages has published them, about 1 to 4 minutes). The files are tiny, so this costs nothing noticeable.

## 2026-12-16: Hold an arrow to hop repeatedly (Lane Dash)
- **Holding an arrow button keeps hopping,** so you can cross several lanes in a row without tapping each time (Greg's ask). A short pause before repeating stops a normal tap from turning into two hops. Built in L2.

## 2026-12-16: Lane Dash rules and controls
- **Most crossings in a timed round wins. Default round is 1 minute** (Greg's pick), and the host can change it.
- **Getting hit sends you back to the start.** No lives, so nobody sits out.
- **No bumping:** players pass through each other. Simpler, and nobody can block a lane.
- **Arrow buttons are back for Lane Dash** (Greg's call), next to Swipe. Movement is one hop per tap, so buttons fit here even though Pong dropped them.
- **The first player picks the game** (Pong or Lane Dash) on their phone in the lobby. Same QR, same lobby, for every game.

## 2026-12-16: M6 passed; TV options settled (M7)
- **M6 passed:** effects, sounds, buzz and settings all approved as is.
- **M4 passed:** a 4-phone game worked (the check asked for 3). All Pong milestones are now done.
- **M7 result: we use an HDMI cable from the laptop.** Casting a Chrome tab isn't possible on either of Greg's TVs (they only cast from video apps). HDMI has worked smoothly since M1, with no noticeable lag. The TV's own browser wasn't tried. It's optional later, and the game code wouldn't change.

## 2026-12-16: Neon polish (M6)
- **No 3-2-1 countdown before serves** (Greg's call). The short pause before each serve stays.
- **Effects:** a fading trail behind the ball, spark bursts on hits and points, a quick court flash in the scorer's color, and fireworks for the winner.
- **Sounds are generated in code on the TV**, so there are no sound files to find or license. Browsers block sound until someone clicks or presses a key on the TV page, so the TV shows a reminder until then.
- **Phone buzz:** short on your paddle hit, longer when the ball gets past you. **Android only:** iPhones don't let web pages vibrate.
- **Settings on the first player's phone in the lobby:** points to win (3, 5, 7, 11) and ball speed (Slow, Normal, Fast = 80%, 100%, 120%). The TV and the other phones show the current choice.

## 2026-12-16: Control choices (M5)
- **Started M5 before the M4 3-player check.** Greg will test 3 players when 3 phones are together. M4 and M5 don't affect each other.
- **Two controls: Slider and Tilt. Up/down arrow buttons dropped** (Greg's call). The plan's "buttons" option is removed.
- **Picked in the lobby, remembered on the phone.** iPhones start on Slider each visit, because they forget tilt permission.
- **Tilt sets the paddle position directly:** tipping about 25° from how you held the phone at the start reaches the end of the wall. A "Re-center tilt" button resets the middle. Side players tip forward and back. Top and bottom players tip left and right.
- **Controls live in shared/controls.js** and only send a 0 to 1 position, so Pong didn't change and later games can reuse them.

## 2026-12-16: Slower ball on the square court
- **With 3 or 4 players the ball starts about 30% slower** (480 instead of 690), and its top speed is lower too. Greg found the square court gives less time to react. Two-player speed is unchanged.

## 2026-12-16: Four-wall Pong rules (M4)
- **Scoring: the last player to touch the ball scores** when it gets past anyone's paddle (option A from the plan). Nobody scores if no one touched it, or if it goes into the toucher's own wall. The ball glows in the last toucher's color so everyone can see who's "holding" it.
- **3 or 4 players play on a square court** in the middle of the TV, so every wall and paddle is the same size. 2 players keep the wide court. Greg raised that a wide court is unfair to top and bottom players.
- **No dead-straight returns:** every paddle hit leaves at 15° or more, so the ball reaches all walls instead of bouncing between two players.
- **Serves go diagonally (20° to 40°) toward the player who lost the point.**
- **Bottom and top players slide left and right on their phone.** Side players slide up and down.

## 2026-12-16: M3 passed; ball starts 15% faster
- **M3 passed:** a full two-player game worked on the TV with two phones.
- **Starting ball speed raised 15%** (600 to 690) after the first playtest felt a bit slow. The speed-up per hit is unchanged.

## 2026-12-16: Two-player Pong rules (M3)
- **First to 7 wins** for now. A settings screen to change it comes in M6.
- **The ball speeds up 6% on every paddle hit** (with a top speed), and resets after each point. Rallies get tense without starting too fast.
- **Serve goes toward the player who just lost the point,** so they're ready for it.
- **Where the ball hits your paddle sets its angle.** Edges send it off steeply. This is what makes aiming possible.
- **A missing player's wall acts as a solid wall,** so one person can practice alone.

## 2026-12-16: First two players get the side walls
- **Slot order is now left (cyan), right (pink), bottom (green), top (gold).** Greg's call. Two-player Pong plays across the TV's wide side, the classic layout, with paddles moving up and down.

## 2026-12-16: Keep players' lobby slots when a phone naps
- **Problem found in testing:** player 1 was dropped from the lobby a few seconds after player 2 joined. Phones pause web pages when the screen dims or you switch apps, so the "I'm here" signal stopped.
- **Fix:** phones ask to keep the screen awake, and rejoin automatically, by name, when the page comes back. The lobby now holds a dropped player's slot for 1 minute instead of freeing it at once.
- **Side effect:** two players can't use the same name, since a name is how a player gets their slot back.

## 2026-12-12: Lobby rules (M2)
- **New players join only in the lobby.** A player who drops mid-game can rejoin and gets their slot back, matched by name. This keeps games fair and the code simple.
- **The first player to join presses Start on their phone,** so nobody has to walk to the laptop. Enter on the laptop also works.
- **Slots are fixed: bottom (cyan), top (pink), left (green), right (gold).** The first two players face each other, which suits 2-player Pong. *(Changed Dec 16, see below.)*
- **A phone that goes quiet for 6 seconds counts as dropped.** Phones send an "I'm here" signal every 2 seconds, because closed tabs don't always say goodbye.

## 2026-12-12: Use an HDMI cable for the TV; M1 passed
- **HDMI instead of casting.** Both TVs only allow casting from video apps like YouTube, not a whole Chrome tab. HDMI was already the planned upgrade and has the least lag.
- **M1 passed:** the phone joined by QR, and the dot followed a finger smoothly on the TV over HDMI.

## 2026-12-12: M1 connection details
- **4-character room codes** without look-alike characters (no 0/O, 1/I), so they're easy to read off a TV.
- **QR code made in the browser** (qrcode-generator library from a CDN), so no outside QR service sees our addresses.
- **Phone inputs use the standard (reliable) channel.** We first tried "fast, not guaranteed" messages, but switched back while debugging a stuck connection. On home Wi-Fi the difference in speed is tiny.

## 2026-12-12: Build games from easiest to hardest; add Lane Dash
- **Rule: games are built from least to most difficult,** so each one builds on the one before it and the hard problems (aiming, lag) come once the system is proven.
- **Added "Lane Dash" (working title),** a crossing game where you hop across moving lanes. It's the easiest after Pong.
- **New order:** Pong, Lane Dash, Bounce Invaders, Sharpshooter, tanks. Sharpshooter moves ahead of tanks because tanks are harder. This replaces the earlier order entries.

## 2026-12-12: Add a shooting-gallery game to the roadmap
- **Added "Sharpshooter" (working title) as a future game,** where the phone aims a crosshair on the TV, and a tap shoots.
- **It reuses** the tilt and fire controls built earlier. Precise aiming is lag-sensitive.

## 2026-12-12: Bounce Invaders design choices
- **Two modes: Team and Everyone for themselves.** This replaces the earlier "co-op only" choice. It gives a party option and a competitive option. Team mode means all players are one team against the aliens.
- **Only player shots bounce, once per shot. Shots leave through the top.** This keeps bank shots possible without filling the screen with stray shots.
- **Friendly fire on,** so bank shots carry some risk. In Team mode a hit freezes a player for 2 seconds. In Everyone for themselves it costs them a life and earns the shooter bonus points.
- **One shot on screen per player,** so aiming matters more than tapping fast.
- **Own lives per player.** In Everyone for themselves, a player who is out can rejoin.
- **Team mode is lost when an enemy reaches any player's shield.**
- **Shields wear down and come back at the start of each wave.**
- **Order: Pong, then Bounce Invaders, then tanks.** Bounce Invaders is a smaller step up from Pong. Tanks are harder and more sensitive to lag.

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

## 2026-12-19: The Hole, losing points when hit
Greg asked that being hit costs points. In Everyone for themselves, any hit (critter, spit, another player, or your own shot) now takes away 10 points, and a score never goes below 0. Team mode has no change because it has no personal score.

## 2026-12-19: The Hole, faster red dial hand
Greg asked for the phone's clock hand to spin at 2x the player's speed and be red. The hand now makes two turns per lap of the border.

## 2026-12-19: The Hole, friendly fire costs Team points
Greg asked that in Team mode, a player shooting another player costs points. It now takes 10 points off the team score (never below 0), as well as freezing the player. Critter hits in Team mode still only freeze.

## 2026-12-19: Code audit, all fixes approved
Greg asked for an audit of reusable pieces and problems, then approved every item ("all of them, in whatever order makes sense"). Order chosen: quick connection and lobby fixes first, then shared controls (tilt permission, tap-to-fire, sideways screen), then a cleanup so each game owns its own phone screen, settings and sounds, then basic automated checks.

## 2026-12-19: Audit batch 1, connection and lobby fixes
- Reloading the TV keeps the same room code (remembered for that browser tab), so phones rejoin by themselves.
- Each phone closes its old connection before rejoining (before, they piled up).
- Each phone keeps a hidden ID; the TV recognizes returning phones by it, not by name. Two players with the same name are numbered, "Sam" and "Sam 2" (Greg chose this over "pick another name").
- The pause screen waits 30 seconds for a missing player, then the game goes on without them. Enter skips the wait. They can still rejoin. A missing Hole player's cannon stops moving.
- Names can't contain < > & " (they could garble the TV page).
- The TV only resizes its drawing area when the window changes size.
## 2026-12-19: The Hole won't start until everyone has tilt on
Greg asked that The Hole refuse to start if any player hasn't turned on tilt. Pressing Start then shows a big red message on the TV naming who still needs to tap "Turn on tilt", and those phones show a reminder too. Phones now tell the TV whether tilt is on every 2 seconds.

## 2026-12-19: The Hole's phone screen locked sideways
Greg didn't want the phone screen flipping with how it's held. The Hole's phone screen is now locked to the standard sideways view (phone turned a quarter turn left, right long side on top), so tilt always steers the same way. The red hand still turns twice per lap.

## 2026-12-19: Audit batch 2, shared tilt switch, tap-to-fire and sideways screen
Tilt permission, tap-to-fire (edge taps ignored, full screen on first tap) and the locked sideways screen moved from The Hole's part of the phone page into `shared/controls.js`, so Sharpshooter and Tanks can reuse them. Pong and The Hole now share one tilt switch, so turning tilt on for one counts for the other. Side fix: the Android "hold the sideways view" request never actually ran before (a name clash on the phone page); it now does.

## 2026-12-19: Audit batch 3, each game brings its own TV setup
Each game now has a small `meta.js` file (name, lobby settings and their allowed values, the settings line on the TV, sounds and buzzes, game-over text). The TV page reads these from `games/index.js` instead of having every game's details written into it. Adding a game now means a new folder plus one line in `games/index.js`, not edits in four places of tv.html. The phone page split comes next, as its own step.
## 2026-12-19: The Hole, speed follows tilt more
Greg wanted speed to follow how far the phone is tilted. Full speed now comes at 45° of tilt (was 25°), and top speed is 1.5x faster than before. Under 4° you still don't move.

## 2026-12-19: Audit batch 4, each game brings its own phone screen, plus automatic checks
The phone page (controller.html) no longer holds every game's buttons and controls. Each game's lobby options, play screen and controls moved to `games/<name>/phone.js`; the page builds them from `games/phones.js`. It went from about 500 lines to about 230. Option buttons work the same way for every game, so a new game's settings need no extra phone code. An automatic check (`tests/smoke.js`) now runs on every pull request: it opens the TV and a phone page in a hidden browser with a fake connection and tries every game. It can't test real tilt or real phones, so phone tests by Greg are still needed.
## 2026-12-19: The Hole H5 polish (part 1)
Greg said go on H5. Added three critter kinds: small fast ones (20 pts), regular (10 pts), and big slow ones that take 2 hits (30 pts). Also a twinkling starfield, a pulsing hole, and a screen shake when a player is hit or a critter reaches the border. The Easy/Normal/Hard picker comes after the phone-page cleanup lands, because it needs the setup screen.

## 2026-12-19: The Hole, starting-wave picker (finishes H5)
Greg asked to pick which wave The Hole starts on, so players can jump ahead to harder play. The lobby has one box with up/down arrows, waves 1 to 8 (default 1). Starting later gives that wave's critter count and speed. This replaces the planned Easy/Normal/Hard picker, and with it H5 is done.

## 2026-12-19: The Hole, steeper difficulty between waves
Greg found wave 8 too slow. Each wave is now 20% faster than the last (was 10%) and adds 4 critters (was 3). Wave 8 is now about 3.6x wave 1's speed with 36 critters (was about 2x with 29).

## 2026-12-19: Sound stays standard; bigger reminder
Greg asked for sound on by default. Browsers don't allow that without one click or key press, and Greg didn't want a special laptop setup that other players wouldn't have. Instead the TV's "turn sound on" reminder is now a big pulsing yellow banner.

## 2026-12-19: The Hole, aim with fore-aft tilt
Greg's idea: tipping the phone's top edge away from or toward you aims your shots, up to 45° either side; a level phone fires straight at the hole as before. Tipping away leans the shot the same way as steering right (clockwise along the border). The TV shows a crosshair and faint aim line in each player's color. Re-center resets both steering and aim.

## 2026-12-19: The Hole, aiming is a lobby option; no aim line
Greg: aiming is now an On/Off choice on the setup screen (default On). Off = no tilt aiming, shots go straight at the hole like before, and no crosshair. The faint line from the cannon to the crosshair is gone.

## 2026-12-19: Keep playing when a player drops (2+ players)
Greg: with more than one player, if someone drops the game keeps going without them, and they can rejoin from their phone. A small note at the bottom of the TV says who left. The game still pauses (with the 30-second wait) when everyone is gone, such as a one-player game. Applies to all games.

## 2026-12-19: In-game menu on the phone
Greg asked for a menu button on the phone while playing. A small ☰ button sits in the top corner of every game's play screen. It opens: Pause/Resume (anyone; pauses for everyone, TV says who paused), Re-center tilt (games with tilt), and End game, back to lobby (first player only).

## 2026-12-19: Steering and aiming tilt no longer mix
Greg found tipping the phone forward/back also moved his player. Steering now reads only how much the phone's long side slopes (turning the wheel), and aiming reads only how much the screen faces the sky (tipping toward/away), so tipping only moves the crosshair.

## 2026-12-19: Easier to hold still
Greg wanted it easier to stay in one place. The steering dead zone is now 10° (was 4°), and speed builds gently just past it (full speed still at 45°).

## 2026-12-19: Wider aim
Greg: the crosshair can now swing up to 70° either side of straight at the hole (was 45°). Full tip still comes at 30° of fore-aft tilt.

## 2026-12-19: How to play demos
Greg asked for an instructions demo for each game that only plays when a player asks. Once a game is picked, every phone's lobby shows "❓ How to play". Tapping it shows a looping demo on the TV: a cartoon phone doing the controls next to a mini game, plus the game's rules. "✓ Got it" closes it; pressing Start also closes it. Each game keeps its demo in games/<name>/howto.js; the drawing helpers are in shared/howto.js.

## 2026-12-19: How to play steps through each rule
Greg: the demo now highlights one rule at a time for 3 seconds (with a progress bar under it) and the animation acts out that rule, e.g. a critter spitting at a still cannon that freezes, or a Lane Dash runner riding a green block off the edge.

## 2026-12-19: How to play rules last 6 seconds
Greg: each rule in the How to play demo now stays highlighted for 6 seconds (was 3). Its acted-out scene plays twice in that time.

## 2026-12-19: How to play phone motions fixed
Greg found the demo phone didn't match the rules. Fixed: in The Hole, turning right now moves the cannon clockwise (left along the bottom wall), and tipping is drawn in perspective with a "top edge tips AWAY / TOWARD you" label, with the crosshair leaning the same way as in the game. Pong's tilt demo now shows tipping forward/back (how Pong tilt really works) instead of turning.

## 2026-12-19: The Hole says "tilt", not "turn like a wheel"
Greg: steering is by tilt, so the demo rule, demo caption and phone hints now say "tilt left or right" (tilt right = clockwise). Controls unchanged.

## 2026-12-19: How to play shows one rule at a time
Greg: only one rule on screen, then the next, cycling until Got it. Applies to all games.

## 2026-12-19: The Hole demo phone dips instead of spinning
Greg: tilting left/right means the phone lies nearly flat and the left or right end dips. The demo now shows that in 3D.

# Instructions for Claude Code

## Who you're working with
The user is the **project manager and product owner, not a programmer**. They understand logic and can read
syntax, but haven't built software in ~20 years. They are learning to manage many projects like this one.
Talk to them in plain English. Explain choices in one or two sentences. Skip jargon, or define it once.

## Source of truth
- `PLAN.md`: goals, decisions, milestones. Read it at the start of every session.
- `DECISIONS.md`: log of decisions and why. Add an entry when a meaningful choice is made.
- If a request conflicts with PLAN.md, point it out and ask before proceeding.

## How to work
1. **One milestone at a time.** Work only on the current milestone in PLAN.md.
2. **Plan before code.** Before starting a milestone, give a short plan (what you'll build, files touched,
   anything the user must do, like creating a GitHub repo). Wait for approval.
3. **Small steps.** Build in pieces the user can test. Tell them exactly how to test each piece
   (what to open, on which device, what they should see).
4. **Ask, don't guess,** on anything in PLAN.md's "Open questions" list or anything that changes how the game plays.
5. **Finish a milestone** by: running through its ✅ check with the user, marking it done in PLAN.md,
   committing to git with a plain-English message, and pushing so GitHub Pages updates.
6. **End each session** with a 3-line status: what's done, what's next, anything blocking.

## Technical ground rules
- Plain HTML, CSS, and JavaScript (ES modules). No build step or framework unless the user approves.
- Keep shared code (`shared/`) separate from game code (`games/pong/`). Future games must reuse `shared/` unchanged.
- PeerJS for phone ↔ TV connections, loaded from a CDN. The TV page is the hub, and phones connect to it.
- The TV page must work at 1920×1080 and scale to any screen. Controller pages are phone-first, portrait, big touch targets.
- Tilt controls need HTTPS and, on iPhone, a permission tap. Handle both.
- Windows laptop: give PowerShell commands when the user needs to run something.
- Local testing: run a simple local server. Phones on the same Wi-Fi can open the laptop's address.
  Use the GitHub Pages address for anything needing HTTPS (tilt).
- Comment code briefly so the user can follow the logic.
- New .js module files must be added to the file list at the top of tv.html and controller.html (it makes browsers fetch fresh copies on every load).
- Each game lives in `games/<name>/`: the game itself, `meta.js` (TV side: settings, sounds, buzzes) and `phone.js`
  (phone side: lobby options, play screen, controls). Register it in `games/index.js` and `games/phones.js`.
  Reusable phone controls (tilt switch, tilt steering, tap-to-fire, sideways screen, swipe) go in `shared/controls.js`.
- `tests/smoke.js` runs automatically on every pull request. Keep it passing; extend it when adding a game.

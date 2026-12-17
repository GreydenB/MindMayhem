# The Daily Five

Each UTC calendar day has one edition for all players. Normal training continues to use random session seeds, saved tiers and the historical game IDs. A daily run never enters training history or changes a tier. Roll Call has a separate local-calendar schedule and adaptive review history.

## Edition 4.1

Jester’s Gambit moves all pieces together. Following a guard into a vacated square is safe. A head-on swap captures halfway through the 480 ms step, and a shared landing captures at the end. Playback, the court solver and server replay use the same collision test. Each seeded court blocks both routes along the perimeter. Generation verifies that no route avoids all patrols and that a timed escape exists.

## Edition 3.1

Race Line draws each formation from the slot seed and trial index. Arrow keys and swipes share direction codes 0 through 3 in clockwise order from up. Jester’s Gambit records those same directions, `wait`, `undo`, and `clear` as edits. Only `execute` starts the patrol clock. A checkpoint restores the draft or advances playback to the server’s elapsed time.

## Edition 2.1

Rune Forge uses the existing `reasonable` slot and score target. Each of three levels raises the rule tier by one up to Expert. Expert draws use a seeded shuffle without replacement. The opening evidence and subsequent pairs use separate per-level streams. An answer records `yes` or `no`, and every rule reveal waits for a `continue` event, including the last reveal. The server reconstructs the experiment log from the seed and input stream.

Schedule the cutover at UTC midnight, before the next manifest is created. Existing results stay visible. If deployments overlap, unchanged games can finish against their frozen manifest. Jester’s Gambit requires edition 4.1 and Race Line requires at least 3.1. Rune Forge, Tea Cups and Order Up require at least 2.1. These checks prevent replaying old inputs against a different puzzle or control scheme.

The server inserts the first manifest for the UTC date in `mm_daily`. Concurrent requests read back the winner. The manifest stores the ordered categories, IDs, levels, puzzle seeds, score targets and both version numbers. The API sends the puzzle seed only on start. A new edition of the rules or scoring needs a new version and an overlapping compatibility window for the existing daily manifest. Switch versions at UTC rollover or retain both handlers.

Each category uses a separate date/category stream over the sorted eligible IDs. Difficulty and content use two more streams that also include the chosen game. The stream names use permanent category keys. FNV-1a over JavaScript UTF-16 code units initializes Mulberry32. Bounded draws use rejection sampling. Each trial starts from a new index, keeping later content independent of previous draws. Adaptive rules depend only on the same logical clock and the player's actions.

## Official results

Start records the server time once per username, game and date. Inputs carry integer offsets in milliseconds. The server checks dates, version, event bounds, chronological order and the persisted prefix. A conditional update prevents a stale tab from replacing another tab's inputs or a completed result. The server replays the rules at finish or resume and ignores client score fields. The official clock runs while the tab is closed. If a timed game expires while away, reopening it settles the result from the saved input history. A saved untimed puzzle continues until midnight UTC. Brief study windows and transfers also use the elapsed clock.

The browser queues checkpoints and caches the active input log on the device. The last server checkpoint is the recovery point on another device. Interrupted network access can lose a pending batch on a different device. Reopening on the original device retries its cached batch. Five completions earn one streak day. The standings count only completed sets from the same date and version. The shared card includes points and categories without seeds or solutions.

The existing app identifies profiles by username. This is a casual challenge. Usernames have no credential verification, and client input timing cannot establish that a human played unaided. There is no stronger account or anti-cheat guarantee.

## Points

The score fraction is the raw score divided by the game's target and capped at 1. Multiply by 70 + 30 × accuracy, then round to the nearest integer. Accuracy ranges from 0 to 1. Each slot contributes 0–100, for 500 possible points. Targets use the game's scoring model, attainable perfect boards and expected response budgets. For example, twelve unique circuits at 102 points reach Wired's target. The figures are initial design values and have not been calibrated on a population. Compare scores only within an edition.

| Game | Daily tiers | Full-credit target |
| --- | ---: | ---: |
| Janus | 2–6 | 2050 |
| Crosswire | 2–7 | 2300 |
| Flight Control | 2–6 | 2100 |
| Beacon Rush | 2–6 | 2100 |
| Race Line | 2–7 | 2200 |
| Snap Twin | 2–7 | 1900 |
| Galactic Survey | 1–5 | 1320 |
| Time Rift | 1–5 | 1600 |
| Alchemist's Shelf | 2–6 | 1490 |
| Ghost Trail | 1–5 | 1140 |
| Summit | 1–5 | 1950 |
| Wooden Memory | 1–4 | 1100 |
| Anatomy Lab | 2–6 | 1060 |
| Sleight of Mind | 1–5 | 1000 |
| Tea Cups | 1–4 | 1170 |
| Message Match | 1–4 | 980 |
| Order Up | 1–5 | 1300 |
| Waterworks | 1–6 | 1250 |
| Shapesmith | 2–6 | 1112 |
| Jester's Gambit | 1–5 | 1160 |
| Rune Forge | 1–6 | 1050 |
| Wired | 2–6 | 1224 |
| Equilibrium | 2–6 | 1150 |
| Cargo Relay | 2–7 | 1120 |
| Power Grid | 2–7 | 1120 |
| Oddity | 1–4 | 1650 |
| Tricks Recall | 1–5 | 2600 |
| Folded Kingdom | 1–5 | 1950 |

## Run and verify

- `npm run dev` serves the app and a local API with ephemeral PGlite storage. Restarting Vite clears the development server's profiles and official attempts. Guest training and Roll Call use browser storage. Production API handlers use the existing Neon connection and create the extra tables with `ensureSchema`.
- `npm test` exercises the game rules at tiers 1–10, rotation and path solvers, album scheduling, 400 manifest dates, concurrent saves, interrupted attempts and result persistence in a fresh isolated PostgreSQL instance.
- `npm run check` checks front-end and API types. `npm run build` produces the production client.
- Open `/?daily` for the challenge or `/?play=tea-cups` for a training briefing. The reset countdown uses the API clock and the viewer’s local time zone.

## Roll Call

Portrait IDs and names are permanent. A first session teaches four names. Subsequent albums prioritize due, low-confidence associations. Fast successful recall doubles the review interval up to 60 days. Errors and uncertain answers bring a name back the next day. New introductions are bounded by mastery and free space. Spare slots practice known names when the review pool is small. Every fourth question, starting with the third, asks for a portrait by name. Reopening an album resumes the saved step, including unacknowledged answer feedback.

Signed-in profiles use a revision-checked PostgreSQL row in `mm_albums`. Guests use the browser's profile storage and Web Locks where available. The next album opens at local midnight using the player's IANA time zone. Clearing guest site data also clears this history. No photo uploads are supported.

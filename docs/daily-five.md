# The Daily Five

All players get the same five games at midnight in America/Chicago. The reset is at 06:00 UTC in winter (CST) and 05:00 UTC in summer (CDT). The server calculates the next midnight separately to cover the 23-hour and 25-hour days when the clocks change.

Each edition has one game from Memory, Awareness, Multitasking, Logic and Processing Speed. Any primary or secondary Strategy tag excludes a game, including Checkmate and Jester’s Gambit.

The Central rotation uses `YYYY-MM-DD@central-balanced` for the stored lineup, attempts and puzzle seeds. The first request after the 9.1 deployment opens a fresh set. Earlier results remain in storage and a completed set still counts toward a streak once per calendar date. Keep the same key for subsequent releases unless another reset is intended.

Normal training continues to use random session seeds, saved tiers and the historical game IDs. A daily run never enters training history or changes a tier. Roll Call has a separate local-calendar schedule and adaptive review history.

## Edition 9.1

The five slots span the minimum, lower quarter, midpoint, upper quarter and maximum of their respective daily tier ranges. The category order is shuffled. Tricks Recall takes the middle slot when selected, so the memory grid starts with four tiles before adjusting to the player's answers. Ghost Trail uses its competitive tiers. Folded Kingdom requires tier 5 for quarter turns and tier 7 for half turns. Parallax uses a new city with three kinds of viewpoints.

Training can replace optional timers with fixed rounds. This preference is saved for guests and profiles and included in training replays. Daily Five keeps its standard timing for everyone.

## Edition 7.1

Message Match now uses a tier-based satchel, irreversible moves and a speed bonus. Each map lasts until delivery or until the rider cannot afford another road. Older unfinished Message Match attempts restart on the published map. Completed scores and compatible checkpoints in other games remain valid.

## Edition 4.1

Jester’s Gambit moves all pieces together. Following a guard into a vacated square is safe. A head-on swap captures halfway through the 480 ms step, and a shared landing captures at the end. Playback, the court solver and server replay use the same collision test. Each seeded court blocks both routes along the perimeter. Generation verifies that no route avoids all patrols and that a timed escape exists.

## Edition 3.1

Race Line draws each formation from the slot seed and trial index. Arrow keys and swipes share direction codes 0 through 3 in clockwise order from up. Jester’s Gambit records those same directions, `wait`, `undo`, and `clear` as edits. Only `execute` starts the patrol clock. A checkpoint restores the draft or advances playback to the server’s elapsed time.

## Edition 2.1

Rune Forge uses the existing `reasonable` slot and score target. Each of three levels raises the rule tier by one up to Expert. Expert draws use a seeded shuffle without replacement. The opening evidence and subsequent pairs use separate per-level streams. An answer records `yes` or `no`, and every rule reveal waits for a `continue` event, including the last reveal. The server reconstructs the experiment log from the seed and input stream.

The server stores the first manifest for the Central date in `mm_daily`. Concurrent requests read back the winner. The manifest stores the ordered categories, IDs, levels, puzzle seeds, score targets and both version numbers. Guests receive seeds with the lineup. A signed-in player receives a seed on start. A new edition of the rules or scoring needs a new version and an overlapping compatibility window for the existing daily manifest.

Each category uses a separate date/category stream over the sorted eligible IDs. The slot position determines the difficulty within the game's range. The puzzle stream also includes the chosen game. The stream names use permanent category keys. FNV-1a over JavaScript UTF-16 code units initializes Mulberry32. Bounded draws use rejection sampling. Each trial starts from a new index, keeping later content independent of previous draws. Adaptive rules depend only on the same logical clock and the player's actions.

## Official results

Start records the server time once per username, game and date. Inputs carry integer offsets in milliseconds. The server checks dates, version, event bounds, chronological order and the persisted prefix. A conditional update prevents a stale tab from replacing another tab's inputs or a completed result. The server replays the rules at finish or resume and ignores client score fields. Leaving pauses an attempt at its saved checkpoint. Players can resume it until the next Central midnight.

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
| Ghost Trail | 4–6 | 1140 |
| Summit | 1–5 | 1950 |
| Wooden Memory | 1–4 | 1100 |
| Anatomy Lab | 2–6 | 1060 |
| Sleight of Mind | 1–5 | 1000 |
| Tea Cups | 1–4 | 1170 |
| Message Match | 1–4 | 980 |
| Order Up | 1–5 | 1300 |
| Waterworks | 1–6 | 1250 |
| Shapesmith | 2–6 | 1112 |
| Parallax | 1–9 | 1000 |
| Rune Forge | 1–6 | 1050 |
| Wired | 2–6 | 1224 |
| Equilibrium | 2–6 | 1150 |
| Cargo Relay | 2–7 | 1120 |
| Power Grid | 2–7 | 1120 |
| Oddity | 1–4 | 1650 |
| Tricks Recall | 3 | 2600 |
| Folded Kingdom | 1–5 | 1950 |

## Run and verify

- `npm run dev` serves the app and a local API with ephemeral PGlite storage. Restarting Vite clears the development server's profiles and official attempts. Guest training and Roll Call use browser storage. Production API handlers use the existing Neon connection and create the extra tables with `ensureSchema`.
- `npm test` exercises the game rules at tiers 1–10, rotation and path solvers, album scheduling, 400 manifest dates, concurrent saves, interrupted attempts and result persistence in a fresh isolated PostgreSQL instance.
- `npm run check` checks front-end and API types. `npm run build` produces the production client.
- Open `/?daily` for the challenge or `/?play=tea-cups` for a training briefing. The reset countdown uses the API clock and displays the next Chicago midnight.

## Roll Call

Portrait IDs and names are permanent. A first session teaches four names. Subsequent albums prioritize due, low-confidence associations. Fast successful recall doubles the review interval up to 60 days. Errors and uncertain answers bring a name back the next day. New introductions are bounded by mastery and free space. Spare slots practice known names when the review pool is small. Every fourth question, starting with the third, asks for a portrait by name. Reopening an album resumes the saved step, including unacknowledged answer feedback.

Signed-in profiles use a revision-checked PostgreSQL row in `mm_albums`. Guests use the browser's profile storage and Web Locks where available. The next album opens at local midnight using the player's IANA time zone. Clearing guest site data also clears this history. No photo uploads are supported.

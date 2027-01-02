# The Daily Five

All players get the same five games at midnight in America/Chicago. The reset is at 06:00 UTC in winter (CST) and 05:00 UTC in summer (CDT). The server calculates the next midnight separately to cover the 23-hour and 25-hour days when the clocks change.

Each edition has one game from Memory, Awareness, Multitasking, Logic and Processing Speed. Any primary or secondary Strategy tag excludes a game, including Checkmate and Jester’s Gambit.

The Central rotation uses `YYYY-MM-DD@central-balanced` to select the five games. Edition 12.1 keeps those titles and uses `YYYY-MM-DD@central-balanced-progressive` for the stored lineup, attempts and puzzle seeds. This gives everyone a fresh attempt under the new rules. Earlier results remain in storage and a completed set still counts toward a streak once per calendar date. Keep the same key for subsequent releases unless another reset is intended.

Normal training continues to use random session seeds, saved tiers and the historical game IDs. A daily run never enters training history or changes a tier.

## Edition 14.1

Order Up grades each submitted table or Impossible answer. Rearranging dishes, trying to submit an incomplete table or tapping the same unchanged answer twice costs no extra guesses. Each wrong guess costs 35 raw points on that table, subject to the score floor. Correct answers earn the table value plus a speed bonus of up to 90 points. The daily target is 1,300. Five correct submissions and three misses give 5/8 or 62.5% accuracy, regardless of which tables had misses. The per-table miss limit only controls when the game moves on.

Anatomy Lab counts specimens actually selected. Sleight of Mind counts each cup pick and inventory answer once for accuracy, while retaining their different point values. Cargo Relay grades individual carriers. Power Grid measures uptime. Games with response deadlines still count expired prompts as misses.

Guest and official results use the same calculation and include correct and total counts where applicable. The display rounds percentages to one decimal place. Scoring uses the full fraction. Existing daily editions retain their original rules and saved results.

## Edition 13.1

Timed games still last 45 seconds. Each game can now set its own `dailyRounds` to spread difficulty across a brisk run. This is the first board at maximum difficulty. Play continues until time runs out. The seed and board number determine the prompts and deadlines, so a slow response or a mistake cannot change the next puzzle. The two continuous games still advance with active time. Published editions keep their original timing, scores and saved attempts.

Janus reaches its hardest prompts on word 36, up from 25. Its base timer goes from 3.5 to 2.25 seconds. A question switch adds 200 ms. Each letter past four adds 150 ms for counting or 75 ms for checking the first letter. Only one of the first 16 words has six or seven letters. Later blocks have two such words per eight, always separated by at least two short words. No word exceeds seven letters.

Flight Control also grants 200 ms when the instrument changes. Janus, Flight Control, Race Line and Snap Twin ignore taps for 180 ms after a timeout to keep a late answer from carrying into the next prompt. Alchemist’s Shelf and Galactic Survey keep at least 900 ms for study. Equilibrium allows at least 1.4 seconds per symbol and Power Grid schedules demand changes at least two seconds apart.

The design accounts for [slower responses when switching tasks](https://pubmed.ncbi.nlm.nih.gov/12639695/) and the [tradeoff between speed and accuracy](https://pmc.ncbi.nlm.nih.gov/articles/PMC4052662/). The timings are game design choices. [Daily pacing tests](../tests/daily-pacing.cjs) simulate accurate play at three speeds and include time spent waiting for animations. At the reference pace each game with discrete boards should earn at least 85 points. Taking 20% less time per answer should earn 100. Taking 30% more time should still earn at least 55 without repeated timeouts. These are synthetic benchmarks. The adjusted targets are 1,300 for Janus and Alchemist’s Shelf and 3,250 for Oddity.

## Edition 12.1

Each of the five games starts at tier 1 and follows its own progression to tier 10. All players get the same difficulty for a given round. Training history, mistakes and prior games in the lineup have no effect. Difficulty stays hidden. The briefing shows the game length. During play, fixed sets show progress through the set and timed games show time remaining. A published lineup keeps its original rules for the entire Central date, including resumed attempts.

- Fixed-length games reach mastery on their final round. Ghost Trail uses 2, 3, 4, 5, 7 and 9 doors, starting on a 3×3 grid and moving to 4×4 for round two. Memory Matrix starts at four tiles and adds one per board.
- Timed question games use a common sequence of boards. The second board moves up and longer sets group multiple questions at intermediate tiers. The last planned board and all additional boards use tier 10. Time can expire before a player reaches that board. Warm-up images do not count. Time Rift stays two-back.
- Power Grid and Equilibrium use ten equal stages of active play across 45 seconds. Paused time does not advance the stage.

Training can replace optional timers with fixed rounds. This preference is saved for guests and profiles and included in training replays. Daily Five keeps its standard timing for everyone.

## Edition 7.1

Message Match now uses a tier-based satchel, irreversible moves and a speed bonus. Each map lasts until delivery or until the rider cannot afford another road. Older unfinished Message Match attempts restart on the published map. Completed scores and compatible checkpoints in other games remain valid.

## Edition 4.1

Jester’s Gambit moves all pieces together. Following a guard into a vacated square is safe. A head-on swap captures halfway through the 480 ms step, and a shared landing captures at the end. Playback, the court solver and server replay use the same collision test. Each seeded court blocks both routes along the perimeter. Generation verifies that no route avoids all patrols and that a timed escape exists.

## Edition 3.1

Race Line draws each formation from the slot seed and trial index. Arrow keys and swipes share direction codes 0 through 3 in clockwise order from up. Jester’s Gambit records those same directions, `wait`, `undo`, and `clear` as edits. Only `execute` starts the patrol clock. A checkpoint restores the draft or advances playback to the server’s elapsed time.

## Edition 2.1

Rune Forge uses the existing `reasonable` slot and score target. In edition 12 the three rounds use game tiers 1, 6 and 10. The last two draw distinct Expert rules and increase the streak requirement. Expert draws use a seeded shuffle without replacement. The opening evidence and subsequent pairs use separate per-level streams. An answer records `yes` or `no`, and every rule reveal waits for a `continue` event, including the last reveal. The server reconstructs the experiment log from the seed and input stream.

The server stores the first manifest for the Central date in `mm_daily`. Concurrent requests read back the winner. The manifest stores the ordered categories, IDs, levels, puzzle seeds, score targets and both version numbers. Guests receive seeds with the lineup. A signed-in player receives a seed on start. A new edition of the rules or scoring needs a new version and an overlapping compatibility window for the existing daily manifest.

Each category uses a separate date/category stream over the sorted eligible IDs. Every slot opens at tier 1. The puzzle stream also includes the chosen game. The stream names use permanent category keys. FNV-1a over JavaScript UTF-16 code units initializes Mulberry32. Bounded draws use rejection sampling. Each trial starts from a new index, keeping later content independent of previous draws. Round number or elapsed simulation time determines daily difficulty.

## Official results

Start records the server time for each player, game and date. Inputs carry strictly increasing positive offsets in milliseconds. Each new round with input requires a checkpoint using the latest server challenge. The server replays the game, checks pacing and issues the next challenge against the saved inputs. A conditional update prevents a stale tab from replacing another tab's inputs or a completed result. The server computes the score from the replay. Leaving pauses an attempt at its saved checkpoint. Players can resume it until the next Central midnight.

The browser queues checkpoints and caches the active input log on the device. The last server checkpoint is the recovery point on another device. Interrupted network access can lose a pending batch on a different device. Reopening on the original device retries its cached batch. Five completions earn one streak day. The standings count only completed sets from the same date and version. The shared card includes points and categories without seeds or solutions.

Official attempts require a signed-in [account](accounts.md). Server replay checks scores, though input timing alone cannot establish that a player completed a challenge unaided.

## Friends and global placement

The Daily Five leaderboard shows your completed set and those of accepted friends. Ties share a rank. Pending requests grant no access. Guests can still play locally. Guest scores stay outside both comparisons.

After your fifth official result, the global comparison becomes available once at least 25 players have finished that edition. The server publishes one snapshot for the day, rounding the average and population standard deviation to the nearest ten points. Later finishes leave the snapshot unchanged. The curve shows how your score compares with this approximate distribution and is hidden when the rounded spread is zero.

The server sums the five saved results in `mm_attempts` for the edition and its published games. No second score submission is needed. Only the names and scores of friends and the signed-in player appear in the response. Global comparisons return aggregate statistics.

## Points

The score fraction is the raw score divided by the game's target and capped at 1. Multiply by 70 + 30 × accuracy, then round to the nearest integer. Accuracy ranges from 0 to 1. Each slot contributes 0–100, for 500 possible points. Targets use the game's scoring model, attainable perfect boards and expected response budgets. For example, twelve unique circuits at 102 points reach Wired's target. The figures are initial design values and have not been calibrated on a population. Compare scores only within an edition.

The `scale` table in [src/play/daily.ts](../src/play/daily.ts) lists each game's supported tiers and full-credit target. The server saves the target with the daily lineup.

## Run and verify

- `npm run dev` serves the app and a local API with ephemeral PGlite storage. Restarting Vite clears the development server's profiles and official attempts. Guest training uses browser storage. Production API handlers use the existing Neon connection and create the extra tables with `ensureSchema`.
- `npm test` exercises the game rules at tiers 1–10, rotation and path solvers, 400 manifest dates, concurrent saves, interrupted attempts and result persistence in a fresh isolated PostgreSQL instance.
- `npm run check` checks front-end and API types. `npm run build` produces the production client.
- Open `/?daily` for the challenge or `/?play=tea-cups` for a training briefing. The reset countdown uses the API clock and displays the next Chicago midnight.

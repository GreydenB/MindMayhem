export interface TutorialPractice {
  prompt: string;
  sample: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface GameTutorialSpec {
  objective: string;
  steps: string[];
  practice: TutorialPractice;
}

export const GAME_TUTORIALS: Record<string, GameTutorialSpec> = {
  'breaker-box': {
    objective: 'Complete the missing numbers in each aqueduct gate from left to right.',
    steps: [
      'Spot the arithmetic rule between neighboring gates (constant step, alternating step, or rising difference).',
      'Select a valve from the tray, then tap an empty "?" gate to fit it in.',
      'Hit Release to test your sequence. Up to 4 failed tests are allowed per channel before moving on.',
    ],
    practice: {
      prompt: 'Which valve completes the channel below?',
      sample: '4  →  9  →  14  →  [ ? ]  →  24',
      options: ['18', '19', '20'],
      answer: 1,
      explanation: 'Each gate adds +5 (14 + 5 = 19, and 19 + 5 = 24).',
    },
  },
  shapesmith: {
    objective: 'Rotate and fit every cut mosaic stone into its matching frame slot.',
    steps: [
      'Select a stone in the tray and turn it in 45° steps using Q/E, Left/Right arrows, or the rotate buttons.',
      'Drag the rotated stone onto its matching silhouette (or tap the matching space).',
      'Each frame advances automatically after 5 wrong placements.',
    ],
    practice: {
      prompt: 'Before dragging a stone into a seam, what must match?',
      sample: 'Stone angle + seam outline',
      options: [
        'Only its color needs to match',
        'Both its rotation angle (0° alignment) and matching frame slot',
        'Pieces lock regardless of rotation',
      ],
      answer: 1,
      explanation: 'Both the angle and the exact slot must line up before a stone locks.',
    },
  },
  'plot-line': {
    objective: 'Seat every dish using the order slip clues — quickly for a speed bonus.',
    steps: [
      'Drag or tap meals from the kitchen onto numbered seats. Tapping two filled plates swaps them.',
      'Faster valid serves earn up to +90 speed bonus points.',
      'Up to 5 failed Serve checks are allowed per table before advancing. In advanced tables, choose Impossible if clues contradict.',
    ],
    practice: {
      prompt: 'Clues: "Pizza is left of Soup" and "Taco is next to Soup". Which 3-seat order fits?',
      sample: 'Seats: [ 1 ]  [ 2 ]  [ 3 ]',
      options: ['Soup · Pizza · Taco', 'Pizza · Soup · Taco', 'Taco · Pizza · Soup'],
      answer: 1,
      explanation: 'Pizza sits left of Soup, and Taco sits directly adjacent to Soup.',
    },
  },
  'stray-dispatch': {
    objective: 'Pick up every letter and deliver it to its matching tower within the energy budget.',
    steps: [
      'Tap connected posts along roads showing stone (1), dirt (2), or rough (3) energy costs.',
      'You automatically pick up a letter at its matching post and deliver it at its colored tower.',
      'Each map has a 60-second limit and allows up to 6 low-energy bumps before advancing. Use Undo/Reset freely to optimize!',
    ],
    practice: {
      prompt: 'If a direct road costs 3 energy and a 2-hop stone detour costs 1 + 1, which saves energy?',
      sample: 'Direct = 3 energy   |   Detour = 1 + 1 energy',
      options: ['Take the 2-hop stone detour (cost 2)', 'Take the direct rough road (cost 3)', 'Both use the same energy'],
      answer: 0,
      explanation: 'Lower road costs beat fewer hops whenever total energy stays within budget.',
    },
  },
  'pirates-journey': {
    objective: 'Plot your full route past moving guards to grab the key and reach the golden arch.',
    steps: [
      'Trace each guard’s patrol arrows mentally — every guard moves 1 tile per step, even on Wait steps.',
      'Queue moves with arrows/WASD (or tap adjacent tiles) and Space to wait one turn, then press Execute.',
      'You may step onto a square a guard just vacated, but never share a square or cross head-on.',
    ],
    practice: {
      prompt: 'A guard is on square B moving to C next turn. Can you safely step onto B on that same turn?',
      sample: 'Turn N: Guard moves B → C',
      options: [
        'Yes — following into a vacated square is safe',
        'No — you will be captured on B',
        'Only if you hold the key',
      ],
      answer: 0,
      explanation: 'Guards leave B as you enter B. Only landing together or swapping head-on captures you.',
    },
  },
  reasonable: {
    objective: 'Deduce the secret compatibility law connecting pairs of runes.',
    steps: [
      'Inspect shape, color, inner symbol, and number on both runes and check the history log.',
      'You have unlimited comparisons to test hypotheses — get 5 right in a row to reveal the rule.',
      'Stuck on a tough rule? Use Give Up at any time to reveal the law and move to the next level.',
    ],
    practice: {
      prompt: 'Example 1 (Compatible): Red Star 4 & Red Moon 4. Example 2 (Incompatible): Blue Star 4 & Red Star 4. Which fits?',
      sample: 'Log shows Same Color = Compatible',
      options: ['Green Bolt 2 & Green Leaf 7 → Compatible', 'Green Bolt 2 & Blue Bolt 2 → Compatible', 'Neither works'],
      answer: 0,
      explanation: 'Both runes share Green, matching the "same color" evidence while the counterexample had matching symbol & number without matching color.',
    },
  },
  checkmate: {
    objective: 'Find White’s forced checkmate sequence against the Black king.',
    steps: [
      'Every puzzle is White to move, aiming for checkmate in 2 or 3 moves.',
      'Tap a White piece to see legal moves, then tap the destination square. Black automatically plays the best defense.',
      'Up to 4 non-winning attempts are allowed per board before advancing. Use Hint if you need a nudge on which piece starts.',
    ],
    practice: {
      prompt: 'Why is a checking move (forcing the king) often strongest in Mate-in-3 puzzles?',
      sample: 'White Rook delivers check along the back rank',
      options: [
        'Checks severely restrict Black’s legal replies and maintain tempo',
        'Black cannot capture checking pieces',
        'Any check ends the game immediately',
      ],
      answer: 0,
      explanation: 'Checks force Black to respond to the king threat instead of escaping or counterattacking.',
    },
  },
  'polar-drift': {
    objective: 'Steer sugar cubes across a rotating garden maze to reach every teacup.',
    steps: [
      'Movement keys always keep their true garden direction — watch the arrows rotate when the board turns!',
      'Deliver every sugar cube across 3 gardens to score.',
      'Avoid bumping hedges too often: 8 hedge bumps (or running out of time on a garden) advances to the next garden.',
    ],
    practice: {
      prompt: 'When the tea garden rotates 90° clockwise, which edge does the upward arrow (W) point toward on screen?',
      sample: 'Garden turned 90° clockwise',
      options: ['Top edge (unchanged)', 'Right edge of the screen', 'Bottom edge of the screen'],
      answer: 1,
      explanation: 'The keypad labels rotate with the garden, so 90° clockwise sends W toward the right.',
    },
  },
  'wake-memory': {
    objective: 'Spot which potion bottle changed after the shutters reopen.',
    steps: [
      'Memorize every bottle’s color, silhouette, liquid fill level, and label before the shutters close.',
      'Tap the single bottle that altered when the shelf opens again.',
      'Remember the updated shelf — each change carries forward into the next flash!',
    ],
    practice: {
      prompt: 'After you spot Bottle #3 turned from round to tall, what should you memorize for the next shutter close?',
      sample: 'Shelf keeps updating each turn',
      options: [
        'Only the very first shelf from turn 1',
        'The new updated shelf including tall Bottle #3',
        'Only the color of Bottle #1',
      ],
      answer: 1,
      explanation: 'Each change stays permanent for the rest of the 45-second round.',
    },
  },
  'snap-twin': {
    objective: 'Compare each arriving jewel strictly with the immediately preceding jewel.',
    steps: [
      'Study the very first jewel, then quickly press ← (Different) or → (Match) for each new one.',
      'Both shape AND color must match to count as a Match.',
      'Keep your streak alive — fast, accurate answers build speed multipliers over 45 seconds.',
    ],
    practice: {
      prompt: 'Previous: Gold Hexagon. Current: Blue Hexagon. What is the right answer?',
      sample: 'Shape matches · Color differs',
      options: ['Match (→)', 'Different (←)', 'Skip'],
      answer: 1,
      explanation: 'Both shape AND color must be identical for a Match.',
    },
  },
  'pack-and-fold': {
    objective: 'Choose the safe tile that avoids all buildings once the glass blueprint folds.',
    steps: [
      'Watch any 90° or 180° rotation arrow shown before folding the overlay across the town.',
      'Pick a clear diamond where neither folded palaces (2×2) nor bridges (2×1) will overlap it.',
      'You get one pick per kingdom across the 45-second timer.',
    ],
    practice: {
      prompt: 'If a palace sits 2 squares left of the vertical fold line, where does it land after folding across the center?',
      sample: 'Mirror across the fold crease',
      options: [
        '2 squares right of the fold line',
        'Stays on the left side untouched',
        'Moves down 2 squares',
      ],
      answer: 0,
      explanation: 'Folding mirrors positions symmetrically across the crease line.',
    },
  },
  'split-even': {
    objective: 'Estimate rapidly which star sector holds more planets before both vanish.',
    steps: [
      'Ignore planet sizes — only the total count of planets matters.',
      'After the eclipse hides both sides, pick Left (←) or Right (→).',
      'Trust rapid visual grouping ("subitizing") rather than counting one by one.',
    ],
    practice: {
      prompt: 'Left has 2 giant planets. Right has 5 tiny planets. Which side wins?',
      sample: 'Left: 2 large   |   Right: 5 small',
      options: ['Left (larger mass)', 'Right (more planets)', 'Tie'],
      answer: 1,
      explanation: 'Only total planet count matters — planet radius is just a distraction!',
    },
  },
  'sous-chef': {
    objective: 'Memorize the joinery work order, close it, and execute every step at the bench.',
    steps: [
      'Read each action + wooden piece in strict sequence, then tap Close order (faster reads earn a small bonus).',
      'Select the action tool first, then tap the matching wooden piece.',
      'Carry out steps in exact order — 3 misses on an order advances automatically to the next order.',
    ],
    practice: {
      prompt: 'Order says: "1. Sand the stool   2. Drill the plank". What is your very first click on the bench?',
      sample: 'Tools on top · Wood pieces below',
      options: [
        'Tap "Sand", then tap "Stool"',
        'Tap "Stool", then tap "Drill"',
        'Tap "Drill", then tap "Plank"',
      ],
      answer: 0,
      explanation: 'Always follow the work order from step 1 downward, picking Tool then Piece.',
    },
  },
  'marsh-hop': {
    objective: 'Recall the exact sequence of lantern doors the ghost opens.',
    steps: [
      'Track each door in exact chronological order as it opens across the courtyard.',
      'On higher trails, the ghost can leap across non-adjacent doors.',
      'Tap the doors in the same order. One wrong door ends that trail and advances.',
    ],
    practice: {
      prompt: 'Doors opened in order: Top-Left → Center → Bottom-Right. Which do you tap second?',
      sample: '1st: Top-Left   2nd: Center   3rd: Bottom-Right',
      options: ['Top-Left', 'Center', 'Bottom-Right'],
      answer: 1,
      explanation: 'Replay the doors in exact forward order: Center is second.',
    },
  },
  'shadow-trail': {
    objective: 'Track arriving portal artifacts and name what appeared N steps ago.',
    steps: [
      'Check the N-back label above the portal (e.g., 2 turns ago or 3 turns ago).',
      'Tap or press 1–4 for the artifact from N steps earlier while folding the newest arrival into memory.',
      'Keep your mental queue sliding smoothly for all 45 seconds.',
    ],
    practice: {
      prompt: 'Sequence so far (2-back): Orb → Crown → Chalice. What appeared 2 turns ago?',
      sample: 'Prompt: "2 turns ago"',
      options: ['Orb', 'Crown', 'Chalice'],
      answer: 0,
      explanation: 'With Chalice just arriving, 1 turn ago was Crown and 2 turns ago was Orb.',
    },
  },
  'tricks-recall': {
    objective: 'Memorize which blueprint tiles flash and tap every target cell once they go dark.',
    steps: [
      'Watch the glowing cells briefly illuminate; order of clicking does not matter.',
      'Click every target cell accurately. Finishing with 0 misses grows the next grid!',
      'Two misses on a single blueprint advances immediately to the next round.',
    ],
    practice: {
      prompt: 'If 5 tiles flashed, does it matter which one of the 5 you tap first?',
      sample: '5 lit cells across a 4×4 grid',
      options: [
        'No — any order works as long as all 5 are right',
        'Yes — top to bottom only',
        'Yes — clockwise only',
      ],
      answer: 0,
      explanation: 'In Tricks Recall, only the set of positions matters, not click order.',
    },
  },
  'bellhop-tally': {
    objective: 'Follow which cup holds the balls and update a running mental count per color.',
    steps: [
      'Watch balls drop into the middle cup, then track every swap so you can spot the loaded cup for +18.',
      'Between rounds, answer surprise inventory checks (e.g. "At least 4 Red?").',
      'Remember: if enough balls exist, that quantity leaves the total immediately afterward!',
    ],
    practice: {
      prompt: 'You have 5 Blue balls. A check asks "Remove 3 Blue?" and you say Yes. How many Blue remain?',
      sample: 'Initial: 5 Blue   |   Check: 3 Blue',
      options: ['2 Blue remain', '5 Blue remain', '3 Blue remain'],
      answer: 0,
      explanation: 'Because 5 >= 3, 3 balls are removed, leaving 2 Blue in the cup.',
    },
  },
  'low-tide': {
    objective: 'Examine a fresh specimen every turn without repeating one for the active patient.',
    steps: [
      'Check the active patient badge at the top before tapping — trays shuffle after every examination.',
      'On higher tiers, you juggle 2 or 3 patients simultaneously, each with an independent history.',
      'Picking an already-examined specimen ends that round immediately.',
    ],
    practice: {
      prompt: 'Patient A already saw the Skull. Patient B is brand new. Can you tap the Skull for Patient B?',
      sample: 'Active patient: Patient B',
      options: [
        'Yes — each patient has their own separate history',
        'No — specimens are shared globally',
        'Only after shuffling twice',
      ],
      answer: 0,
      explanation: 'Histories are tracked separately per patient within a round.',
    },
  },
  'roll-call': {
    objective: 'Build lasting face-name memory across a daily spaced-repetition album.',
    steps: [
      'Study any new portraits first, then match each portrait to its name (or vice versa).',
      'Quick, confident answers extend how many days until a face returns for review.',
      'A fresh album opens each day at local midnight.',
    ],
    practice: {
      prompt: 'How do fast, correct recalls affect your daily album?',
      sample: 'Response <= 5.2s vs slow/missed',
      options: [
        'They boost confidence and space the review further into the future',
        'They delete the person from your album',
        'Timing makes no difference',
      ],
      answer: 0,
      explanation: 'Fast accurate answers grow spaced-repetition intervals.',
    },
  },
  vanguard: {
    objective: 'Identify the direction of the center car’s nose inside a shifting flock.',
    steps: [
      'Look straight at the center car’s pointed nose (broad rear wing sits opposite the nose).',
      'Surrounding flanker cars often point the opposite way to trick your eyes — ignore them!',
      'Beat both the per-formation bar and the 45s clock: your score depends on BOTH how many you get right and your accuracy.',
    ],
    practice: {
      prompt: 'Surrounded by 4 cars pointing LEFT, the single center car’s pointed nose faces UP. What do you press?',
      sample: 'Flankers ←   |   Center ↑',
      options: ['Left Arrow', 'Up Arrow', 'Down Arrow'],
      answer: 1,
      explanation: 'Always follow only the center car’s pointed nose.',
    },
  },
  'pond-watch': {
    objective: 'Keep eyes on gold-crate carriers as robots bounce and transfer cargo.',
    steps: [
      'Lock onto every robot starting with a gold crate before the crates vanish.',
      'Watch flashing transfer beams closely when robots hand cargo off to another robot.',
      'Tap all final carriers and Confirm across 4 checks.',
    ],
    practice: {
      prompt: 'Robot 1 starts with a crate, bounces off Robot 3 without a beam, then flashes a beam to Robot 4. Who holds it?',
      sample: 'Transfer occurs only on a beam',
      options: ['Robot 1', 'Robot 3', 'Robot 4'],
      answer: 2,
      explanation: 'Regular collisions never swap cargo — only crate-transfer beams move a crate.',
    },
  },
  monolith: {
    objective: 'Recall the positions of numbered holds from lowest number to highest.',
    steps: [
      'Wait briefly while holds light up with ascending numbers.',
      'Once hidden, tap the holds strictly in ascending numeric order (e.g., 2 → 7 → 14).',
      'Finishing a pitch adds 100 m; one wrong hold ends that pitch immediately.',
    ],
    practice: {
      prompt: 'Numbers flashed: 19, 4, 11. What order do you click them in?',
      sample: 'Lowest → Highest',
      options: ['19 → 11 → 4', '4 → 11 → 19', '4 → 19 → 11'],
      answer: 1,
      explanation: 'Even when numbers skip values, always tap from lowest to highest.',
    },
  },
  oddity: {
    objective: 'Spot the single unique symbol that has no identical twin on the board.',
    steps: [
      'Every glyph appears twice except one — check shape, color, hollowness, and inner dot.',
      'Tap the lone symbol as quickly as possible during the 45-second run.',
      'Up to 3 wrong taps on one board advances automatically to the next board.',
    ],
    practice: {
      prompt: 'Two hollow blue stars share a dot, while one solid-filled blue star has no dot. Which is the oddity?',
      sample: 'Compare all 4 features',
      options: ['The solid-filled blue star without a dot', 'Either hollow blue star', 'All three match'],
      answer: 0,
      explanation: 'Every paired symbol matches on all four attributes; only one is unique.',
    },
  },
  'train-of-thought': {
    objective: 'Keep the sphere balanced on the tilting beam while catching target seals.',
    steps: [
      'Drag the slider or use A/D to counter gravity and gusts before the ball rolls off.',
      'Press Match (or Space) ONLY when the large seal matches the target shown.',
      'Ignore non-matching seals — false alarms and ball drops cost points.',
    ],
    practice: {
      prompt: 'What happens if you press Space when the big seal differs from the target?',
      sample: 'Divided attention + inhibition',
      options: [
        'Nothing',
        'A false-alarm miss is recorded and costs points',
        'It stabilizes the sphere',
      ],
      answer: 1,
      explanation: 'Only press Match when the displayed seal matches the active target.',
    },
  },
  'steam-and-pour': {
    objective: 'Keep all city districts powered by routing a limited reserve.',
    steps: [
      'Compare each district’s green demand bar against its supplied units.',
      'Tap + to send reserve energy where needed, and − to reclaim excess power from over-supplied blocks.',
      'During shortages, rotate power toward buildings with the lowest stability first.',
    ],
    practice: {
      prompt: 'District A has +2 extra supply while District B is short by 1. What should you do?',
      sample: 'Reserve empty · District A surplus',
      options: [
        'Tap − on District A, then + on District B',
        'Tap + on District A',
        'Wait for stability to hit zero',
      ],
      answer: 0,
      explanation: 'Reclaiming surplus with − frees reserve capacity to rescue starving districts.',
    },
  },
  janus: {
    objective: 'Answer the active window’s question before the golden bar expires.',
    steps: [
      'Top window asks: Does the word have an EVEN number of letters? (e.g., 4 or 6 letters = Yes)',
      'Bottom window asks: Does it start with a vowel (A, E, I, O, U)?',
      'React with ← (Yes) or → (No) as rules switch between cards.',
    ],
    practice: {
      prompt: 'The word "ORBIT" (5 letters) appears in the BOTTOM window. Yes or No?',
      sample: 'Bottom window = Starts with vowel (A, E, I, O, U)',
      options: ['Yes (←) — "O" is a vowel', 'No (→) — 5 is odd', 'No (→) — "R" is consonant'],
      answer: 0,
      explanation: 'In the Bottom window you check only the starting letter ("O" is a vowel), ignoring letter count!',
    },
  },
  crosswire: {
    objective: 'Count how many tiles appear — ignore the number printed inside them.',
    steps: [
      'Tap buttons 1–4 or press number keys 1–4 matching how many tiles are on screen.',
      'If you see two tiles both showing the digit "4", the answer is 2.',
      'Tile colors are purely decorative — stay fast for streak multipliers.',
    ],
    practice: {
      prompt: 'You see: [ 4 ]  [ 4 ]  [ 4 ]. Which key do you press?',
      sample: 'Count tiles · Ignore digits',
      options: ['Press 4', 'Press 3', 'Press 1'],
      answer: 1,
      explanation: 'There are 3 tiles on screen, regardless of the digit 4 printed on them.',
    },
  },
  'split-axis': {
    objective: 'Read the instrument card below the radar, then classify heading or altitude.',
    steps: [
      'Wait for the radar and check the colored badge directly underneath it: Heading OR Altitude.',
      'Heading asks North vs South (plane nose). Altitude asks Above vs Below 10,000 ft.',
      'Both tasks share the exact same two buttons (North/Above vs South/Below) and ←/→ keys.',
    ],
    practice: {
      prompt: 'Radar shows plane pointing North at 8,500 ft. Badge below says "Altitude". Which button?',
      sample: 'Plane ↑ (North)   |   8,500 ft   |   Badge: Altitude',
      options: ['North / Above', 'South / Below', 'Wait for switch'],
      answer: 1,
      explanation: 'Altitude is 8,500 ft (below 10,000 ft), so choose South / Below even though it points North!',
    },
  },
  windward: {
    objective: 'Use the light color to switch which property you compare.',
    steps: [
      'Red (or Blue in alt palette): tap the BRIGHTEST light.',
      'Green (or Amber in alt palette): tap the LARGEST light.',
      'Let only the active color rule your pick across the 45-second rush.',
    ],
    practice: {
      prompt: 'Four GREEN lights appear: one tiny bright glow and one huge dim glow. Which do you tap?',
      sample: 'Color = Green (Largest)',
      options: ['The huge dim light', 'The tiny bright light', 'Whichever is centered'],
      answer: 0,
      explanation: 'Green means LARGEST size — ignore brightness completely!',
    },
  },
  constellations: {
    objective: 'Wire different valid circuits from the amber source to the teal receiver.',
    steps: [
      'Drag or tap pairs of posts to lay wires meeting the active rule above the board.',
      'Find 3 distinct circuits on each board to rotate to a fresh board (duplicates score 0).',
      'Z undoes a wire, R resets the board, and Enter submits your circuit.',
    ],
    practice: {
      prompt: 'You already submitted Path A→B→D. If you click D→B→A next, does it count as a second unique circuit?',
      sample: 'Same edges in reverse order',
      options: [
        'No — the set of wired edges must be genuinely different',
        'Yes — reverse order counts as new',
        'Yes — after waiting 2 seconds',
      ],
      answer: 0,
      explanation: 'Circuits are compared by their exact wired connections, not drawing order.',
    },
  },
};

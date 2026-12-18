import type { PlayEvent, Replay } from './engine';

export interface DemoFrame {
  target: string;
  caption: string;
  replay: Pick<Replay, 'seed' | 'events' | 'elapsed'>;
}

// Each line points at a real control on a tier-one board. Apply the inputs
// before showing the frame. Replaying from the same seed also makes Back exact.
type Step = [target: string, caption: string, elapsed?: number, ...inputs: string[]];
function demo(...steps: Step[]): DemoFrame[] {
  const events: PlayEvent[] = [];
  return steps.map(([target, caption, elapsed = 0, ...inputs]) => {
    for (const input of inputs) events.push([elapsed, input]);
    return { target, caption, replay: { seed: 'guide', elapsed, events: events.slice() } };
  });
}

export const GAME_TUTORIALS: Record<string, DemoFrame[]> = {
  expedition: demo(
    ['.atlas', 'Reach Aster Vale in two practice days. You have 10 leagues to travel and three actions each day.'],
    ['.supplies', 'Food fuels travel. Energy powers work. Wood buys upgrades. Keep morale at 3 or more to avoid slowing down.'],
    ['[data-move="canoe"]', 'Research a sail with your three starting materials to move three leagues on water instead of two. Tap an action to preview, then confirm below.'],
    ['.preview', 'With the sail fitted, Explore moves you three leagues. Check the food and energy cost, then explore twice.', 300, 'canoe'],
    ['.entry', 'Six leagues down, four to go. Sleep to start day two right away. Rest to recover energy, then explore twice to reach the city.', 800, 'explore', 'explore'],
  ),
  parallax: demo(
    ['.parallax-traveler', 'Find the traveler in gold by the fountain. Their arrow points up the street at the windmill.'],
    ['.parallax-views button:first-child', 'Imagine standing there. The sails should be straight ahead, with the clock tower out of sight to your left. Choose view 1.'],
    ['.parallax-views .match', 'The green frame shows the match. After every answer you’ll move down to the traveler’s viewpoint.', 400, '0'],
    ['.parallax-world', 'Follow the path as the camera comes down. The mill gets larger and the fountain disappears behind you.', 1340],
    ['.parallax-world', 'Here’s the view from the street. In practice, look for bridges, roof colors and trees to tell similar views apart.', 2100],
  ),
  kiln: demo(
    ['[data-order="2"]', 'This carafe pays 85 coins. It arrives on turn 2 and needs two turns, so you must fire it on turns 2 and 3.'],
    ['[data-order="4"]', 'Look ahead. The pitcher needs turns 3 through 5. The carafe would block it. Can you earn more with smaller orders first?'],
    ['[data-order="1"]', 'Select the crock to preview its gold turn, then tap Fire. It pays 60 and leaves the kiln free on turn 2.'],
    ['[data-order="0"]', 'Select the moon jar and fire it for 35. With the pitcher, that earns 155 coins. The crock and carafe would pay 145.', 500, '1'],
    ['[data-order="4"]', 'Start the pitcher on turn 3. Orange turns are still firing. They turn green as they finish. Use Wait when you want to save space for a later order.', 900, '0'],
    ['.kiln-summary', 'All remaining orders have closed. This schedule earns the maximum. At higher tiers, you can load two kilns in one turn.', 1300, '4'],
  ),
  stormwatch: demo(
    ['.readings', 'The heat gauge reads 35 out of 100. The log beside it shows how often heat struck on ten similar days in this fictional valley.'],
    ['.forecast tbody tr:first-child', 'The forecast gives heat a 35% chance. If it strikes, orchards lose 39 points and gear loses 27. Clear skies cause no losses.'],
    ['[data-asset="2"]', 'You have one supply. Cover the trees to protect the largest expected loss. That saves 39 × 0.35, or 13.65 points on average.'],
    ['.commit', 'The green column is protected. Commit the plan before the weather arrives. In later days, check each joint storm as its own outcome.', 400, '2'],
    ['.storm-report', 'The weather affects this scene. The forecast at the time of your choice determines your strategy score, even if the skies stay clear.', 900, 'commit'],
  ),
  wildframe: demo(
    ['.photo-quality', 'This photograph scores 40. Capture ends this round. Pass gives up the shot forever and reveals the next one.'],
    ['.odds', 'Every new sighting has a 20% chance at each of these five scores. Even a single random shot averages 60 here.'],
    ['.pass', 'Nine chances remain, so waiting is worth more than 40. Pass. If just one chance remained, passing would keep it automatically.'],
    ['.commit', 'This shot scores 100, the highest possible. Capture it now.', 400, 'pass'],
    ['.contact-sheet', 'The gold shot scores 195. A better photo can reward a calculated risk. Poor odds still cost planning points, and ending below a strong shot you passed costs extra.', 800, 'capture'],
  ),
  'breaker-box': demo(
    ['[aria-label="Gate 2"]', 'Read the gates from left to right. From 7 to 13 is a jump of 6. From 25 to 31 is also 6.'],
    ['.valves button:last-child', 'Add 6 to 13 to get 19. Select the 19 valve in the tray.'],
    ['[aria-label="Gate 3"]', 'Tap the first gap to fit 19. That leaves one more gap after 31.', 500, 'v3'],
    ['[aria-label="Gate 6"]', 'Select 37 and tap the last gate. To fix a placement, tap the filled gate again.', 900, '2', 'v0'],
    ['.tools .action', 'Every jump is now 6. Press Release to test the whole channel.', 1300, '5'],
    ['.arena-response span', 'Water restored! Check the gaps again on each new channel. The jump can change.', 1700, 'test'],
  ),
  shapesmith: demo(
    ['[aria-label="Stone 2"]', 'Start with the selected triangle. Its long edge is horizontal, but the left seam needs a vertical edge.'],
    ['.stone-count', 'This is the fewest turns for the whole frame. Each extra turn on a stone costs 8 points. Finish fast for up to 40 more.'],
    ['.tools button:last-child', 'Turn it clockwise twice. Each tap rotates the selected stone 45 degrees.'],
    ['[data-slot="1"]', 'Now the long edge runs down the left. Tap the matching space or drag the stone there.', 500, 'right', 'right'],
    ['[data-slot="1"]', 'The stone locks in and the next one is selected. Compare its edges with the remaining seams.', 900, '1'],
  ),
  'plot-line': demo(
    ['.order-slip', 'Soup must sit immediately left of pizza and somewhere left of taco. It has to go first.'],
    ['.kitchen button:nth-child(2)', 'Pick the soup from the kitchen. You can also drag meals directly to plates.'],
    ['[data-plate="0"]', 'Tap seat 1. Put pizza beside it in seat 2, leaving seat 3 for taco.', 300, 'm2'],
    ['.tools .action', 'Check both clues against the plates, then press Serve. Tap two filled plates to swap them if needed.', 900, '0', 'm0', '1', 'm1', '2'],
    ['.arena-response span', 'Both clues fit, so the table clears. On advanced orders, choose Impossible if the clues conflict.', 1400, 'serve'],
  ),
  'stray-dispatch': demo(
    ['[aria-label^="Post 2 "]', 'Start at the rider. Tap the adjacent starred letter. The road costs 1 energy.'],
    ['.mail-slots', 'The triangle takes one slot. Higher tiers have fewer slots. If the satchel fills up, deliver a letter before coming back for another.', 300, '1'],
    ['[aria-label^="Post 3 "]', 'Ride right again to pick up the diamond for 1 more energy. Every ride is final.', 500],
    ['[aria-label^="Post 5 "]', 'Ride back one post, then down to the diamond tower. Delivery happens automatically.', 700, '2', '1'],
    ['[aria-label^="Post 4 "]', 'One letter left. The road to the triangle tower costs 3. There’s enough energy to ride straight there.', 1100, '4'],
    ['.arena-response span', 'Both delivered. Finishing quickly earns up to 20 extra points. After a minute the bonus runs out, but you can keep planning.', 1500, '3'],
  ),
  'pirates-journey': demo(
    ['.court-jester', 'Start at the jester. Plan a route to the golden arch in the top right. If there’s a key, visit it first.'],
    ['.guard', 'The rook follows its arrows one square per turn. You can follow it, but landing together or swapping squares gets you caught.'],
    ['.steps button:first-child', 'Plan Up, then Right. The pieces wait while you draw. A Wait spends a turn without moving.'],
    ['.route-strip', 'The first two steps cross the patrol before the rook arrives. Continue up twice, right twice, up, then right.', 300, '0', '1'],
    ['.edit-route .action', 'Press Execute. Each step moves both pieces. Undo edits the last step before you set off.', 600, '0', '0', '1', '1', '0', '1'],
    ['.draft-path', 'The route is set. Watch the rook move as the jester heads for the arch.', 900, 'execute'],
    ['.court-jester', 'Eight safe turns bring the jester to the arch. Plan around the patrol on the next court.', 4800],
  ),
  reasonable: demo(
    ['.forge-log li:nth-child(2)', 'Look at example 4. These two runes match in shape, color, symbol and number. They’re compatible.'],
    ['.forge-log li:first-child', 'In example 5 only the color differs. That pair fails. Try the rule that all four features must match.'],
    ['.forge-pair', 'Compare the new runes. The outlines and symbols match, the colors are the same and both show 7.'],
    ['.forge-actions button:first-child', 'Choose Compatible. The history records the true result even if you guess wrong.'],
    ['.forge-streak', 'That’s one correct prediction. Get five in a row to reveal the rule. Each level has a new rule.', 400, 'yes'],
  ),
  checkmate: demo(
    ['[aria-label="e5 Q"]', 'White has two moves to checkmate. Tap the white queen on e5 to see its legal destinations.'],
    ['[aria-label="e8"]', 'Move the queen straight up to e8. The king is trapped behind its pawns, so Black must take the queen.'],
    ['[aria-label="e8 Q"]', 'Check! Black moves automatically. Watch the rook on d8.', 300, 'e5e8'],
    ['[aria-label="e1 R"]', 'The black rook took the queen. Select your rook on e1 and capture that rook on e8.', 800],
    ['.chess-sq.in-check', 'Checkmate. The king has no escape, and Black has no piece left that can block the check.', 1200, 'e1e8'],
  ),
  'polar-drift': demo(
    ['.sugar-stack', 'Guide the sugar stack through the paths. The first opening is two squares down.'],
    ['.tea-pad button:nth-child(2)', 'Turn right at the junction. The hedge blocks the way down, so follow the path all the way to the right.', 500, '2', '2'],
    ['.sugar-stack', 'From this corner the path continues down. Remember that direction as the garden turns.', 1600, '1', '1', '1', '1', '1', '1'],
    ['.tea-pad button:nth-child(3)', 'The garden turned halfway around. Down still means the original garden direction, which now goes up on screen.', 4900],
    ['.sugar-stack', 'Four Down presses and two Left presses deliver a cube. Visit the other cup with the last cube.', 5800, '2', '2', '2', '2', '3', '3'],
  ),
  'wake-memory': demo(
    ['[aria-label="Bottle 4"]', 'Study each bottle’s color, shape, fill and markings. Notice the turquoise liquid at bottom right.'],
    ['.apothecary', 'The shutters hide one change. Keep the old shelf in mind until they reopen.', 2600],
    ['[aria-label="Bottle 4"]', 'The bottom-right liquid changed from turquoise to pink. Tap that bottle.', 3000],
    ['[aria-label="Bottle 4"]', 'The highlight confirms the change. Remember the pink bottle for the next comparison.', 3400, '3'],
  ),
  'snap-twin': demo(
    ['.gem-well', 'Remember the first jewel. It’s gold with six points. The buttons unlock when the next jewel appears.'],
    ['.gem-well', 'This jewel is purple with five points. Compare it with the gold one you just saw.', 1300],
    ['.choices button:first-child', 'Tap Different if either feature changed. Tap Match only when both the shape and color repeat.', 1500],
    ['.gem-well', 'Now compare this peach jewel with the purple one. Always keep just the previous jewel in mind.', 1800, '0'],
  ),
  'pack-and-fold': demo(
    ['.kingdom-guide', 'Read the fold direction. This glass folds right. If a turn is shown, picture that turn before folding.'],
    ['.kingdom-glass .bridge', 'The bridge covers two tiles. Mirror both across the hinge. They’ll cover the first two spaces in the town’s top row.'],
    ['[aria-label="Place pavilion in row 2, column 1"]', 'The middle row stays clear of the bridge. Tap the diamond in its first column to place your pavilion.'],
    ['.kingdom-table', 'The glass swings over the hinge. You only get one placement, so check the whole building footprint.', 300, '3'],
    ['.kingdom-prompt', 'The pavilion fits. Find another clear diamond when the next town appears.', 1200],
  ),
  'split-even': demo(
    ['.solar button:first-child', 'Count the planets on the left. There are three, including the small one near the bottom.'],
    ['.solar button:nth-child(2)', 'There are six on the right. Remember the more crowded side, regardless of planet size.'],
    ['.solar button:nth-child(2)', 'After the eclipse, tap the right system or press the right arrow. Six beats three.', 1600],
    ['.scout', 'The scout jumps to the winning side. Scan both groups again on the next view.', 2000, '1'],
  ),
  'sous-chef': demo(
    ['.work-order li:first-child', 'Read each line as a pair. Drill the table, seal the stool, then stain the chair. Close the order when ready.'],
    ['.tools button:nth-child(5)', 'Start with the first verb. Select Drill before touching a piece of wood.', 500, 'ready'],
    ['.workbench button:nth-child(4)', 'Tap Table to complete the first pair. Choosing a tool alone doesn’t finish a step.', 800, 't4'],
    ['.tools button:nth-child(4)', 'The counter advances. Select Seal and tap Stool, then select Stain and tap Chair.', 1100, '1'],
    ['.arena-prompt', 'That completes the order. Memorize the next list from the beginning.', 1600, 't3', '3', 't1', '0'],
  ),
  'marsh-hop': demo(
    ['[aria-label="Door 1"]', 'Watch without tapping. The first door opens at the top left.'],
    ['[aria-label="Door 5"]', 'Next the ghost visits the center. Picture a diagonal line from the first door.', 800],
    ['[aria-label="Door 2"]', 'It ends at the top middle. Remember the turns in order.', 1600],
    ['[aria-label="Door 1"]', 'The ghost is gone. Tap the first door at the top left.', 2300],
    ['[aria-label="Door 5"]', 'Now tap the center, then the top middle. One wrong door ends the trail.', 2700, '0'],
    ['[aria-label="Door 2"]', 'The numbers trace the path you just followed. Watch for a new sequence next time.', 3200, '4', '1'],
  ),
  'shadow-trail': demo(
    ['.time-wheel', 'The first object is an axe. Remember it as the start of a two-item list.'],
    ['.time-wheel', 'A vase arrives. Your list is now axe, then vase.', 1500],
    ['.choices button:nth-child(2)', 'A coin arrives. Two turns back was the axe. Tap the axe, then replace it in memory with the coin.', 2900],
    ['.choices button:last-child', 'Now the vase is two turns back. Tap it. Keep dropping the oldest item and remembering the new arrival.', 3500, '1'],
  ),
  'tricks-recall': demo(
    ['.matrix', 'Look for a shape in the lit tiles. Here two gold tiles span the top row and one sits just below the top right.'],
    ['[aria-label="Tile 2"]', 'Once the grid goes dark, tap a remembered position. Start with the top middle.', 1300],
    ['[aria-label="Tile 6"]', 'The green tile is correct. Tap the middle right and the top right in either order.', 1600, '1'],
    ['.matrix', 'All three turned green. Clear the previous pattern from memory before the new grid lights up.', 2000, '5', '2'],
  ),
  'bellhop-tally': demo(
    ['[aria-label="Cup 2"]', 'Four blue balls go under the middle cup. Keep a running total for each color while following that cup.', 800],
    ['[aria-label="Cup 3"]', 'The loaded cup moves to the right. The count stays at four blue.', 2100],
    ['[aria-label="Cup 1"]', 'It moves again, this time to the left. When the shuffle stops, tap the left cup for a bonus.', 3200],
    ['.arena-prompt', 'You found the cup. The next question tests how many balls are inside.', 3500, '0'],
    ['.choices button:last-child', 'At least six blue? Four is fewer than six, so tap No. Subtract only the balls you see removed.', 4600],
    ['.arena-prompt', 'None were removed. Carry all four blue balls into the next count.', 4900, '1'],
  ),
  'low-tide': demo(
    ['.chart-tag', 'Look at the patient’s name. This is Alex’s first tray, so every specimen is available.', 1100],
    ['[aria-label="Lungs"]', 'Choose the lungs. Remember what you picked for Alex, because the tray will shuffle.', 1200],
    ['.arena-prompt', 'Wait for the tray to reopen. Keep “Alex, lungs” in mind as the pieces move.', 1500, '1'],
    ['[aria-label="Lungs"]', 'The lungs moved. They still belong to Alex’s chart. Picking them again would end the round.', 1900],
    ['[aria-label="Heart"]', 'The heart is new for Alex, so tap it. In later rounds keep a separate list for each patient.', 2200],
  ),
  'roll-call': demo(
    ['.studio', 'Meet Tomas. Pick one feature you’ll recognize and say his name to yourself.'],
    ['.arena-scene > button', 'Tap Got it to meet the next person. Keep each face paired with its name.'],
    ['.roll-choices button:first-child', 'After studying the album you see this face again. Tap Tomas. Sometimes you’ll see a name and choose the face instead.', 500, '-1', '-1', '-1', '-1'],
    ['.roll-choices [data-grade="yes"]', 'Green shows the correct pairing. Take another look before tapping Next.', 900, '79'],
  ),
  vanguard: demo(
    ['.grid-car:first-child .lane-car', 'Find the car at the center of the group, even if the group is off to one side. Its pointed nose faces right.'],
    ['.race-instruction', 'Press the right arrow or swipe right on the track. The wide wing is the back of the car.'],
    ['.grid-car:first-child .lane-car', 'Find the new center. This car faces up, so press Up before the bar empties.', 500, '1'],
    ['.grid-car:first-child .lane-car', 'The four outside cars face down, but the middle car points up. Answer Up again.', 1000, '0'],
  ),
  'pond-watch': demo(
    ['[aria-label="Robot 4"]', 'Two robots start with crates. Remember the one on the left and the one at the top right.'],
    ['[aria-label="Robot 2"]', 'Watch the dashed line. The left robot passes its crate to the robot above it. Follow the receiver now.', 3850],
    ['[aria-label="Robot 4"]', 'The other crate moves down and right to a new carrier. Track both receivers until they stop.', 6250],
    ['[aria-label="Robot 2"]', 'Tap the two carriers at the upper left and upper right. Tap a selected robot again to undo it.', 8500],
    ['.action', 'Both are outlined. Press Confirm to reveal their cargo.', 8800, '1', '3'],
    ['.floor', 'Both crates are accounted for. Keep following these carriers into the next check.', 9100, 'ok'],
  ),
  monolith: demo(
    ['[aria-label="Hold 16"]', 'Remember where each number sits. The lowest is 2 at the bottom right. Next come 24 and 25.', 800],
    ['[aria-label="Hold 16"]', 'Once the numbers disappear, tap the bottom-right hold first. The numbers can skip ahead.', 1900],
    ['[aria-label="Hold 7"]', 'Tap the spot where 24 was, near the upper right.', 2300, '15'],
    ['[aria-label="Hold 13"]', 'Finish on 25 at bottom left. A wrong hold ends the pitch.', 2700, '6'],
    ['.arena-response span', 'That sequence gains 100 meters. Memorize a fresh set of numbers for each climb.', 3100, '12'],
  ),
  oddity: demo(
    ['[aria-label="Symbol 1"]', 'Look for identical pairs. This purple diamond has a dark dot. Find its twin before moving on.'],
    ['[aria-label="Symbol 5"]', 'Here’s the second purple diamond. Cross both off your mental list. Check color, outline and dot as well as shape.'],
    ['[aria-label="Symbol 10"]', 'Only one green ring has a dot inside. Tap that ring to clear the board.'],
    ['.odd-tray', 'The next set appears immediately. Pair up matching symbols again and choose the one left over.', 500, '9'],
  ),
  'train-of-thought': demo(
    ['.seal-goal', 'Watch for a plus sign. The large seal is a diamond, so let it pass. Keep an eye on the ball too.'],
    ['.beam-controls input', 'The ball is drifting right. Slide a little left to tilt the beam against the drift.', 1500],
    ['.beam-controls > svg', 'The left tilt slows the ball. Ease the slider back to center before the ball rolls too far the other way.', 1600, '70'],
    ['.seal', 'The large seal keeps changing while you balance. Wait for the target shape.', 2400, '100'],
    ['.action', 'Both seals are plus signs. Press Match once or hit Space, then keep balancing.', 4000],
    ['.seal', 'That match is counted. Wait for a new seal before pressing Match again.', 4250, 'match'],
  ),
  'steam-and-pour': demo(
    ['.district:first-child', 'Read supply first and need second. Harbor has 4 of 5, so its stability will fall.'],
    ['[aria-label="Theater decrease"]', 'Theater has 4 but needs only 3. Tap minus once to put its spare unit back into reserve.'],
    ['[aria-label="Harbor increase"]', 'Theater is stable at 3 of 3. Tap plus at Harbor to draw one unit from the reserve.', 300, '2'],
    ['.districts', 'All three now have enough power. When needs change, move spare power to the least stable district first.', 800, '1'],
  ),
  janus: demo(
    ['.word-gate[data-lit="true"]', 'The top window lights up. Count the letters in “salt”. Four is even.'],
    ['.choices button:first-child', 'Choose Yes or press the left arrow. Check which window lights up next.'],
    ['.word-gate[data-lit="true"]', 'The word moved down. Look at the first letter of “ape”. A is a vowel, so choose Yes again.', 600, '0'],
    ['.choices button:last-child', 'Back on top, “earth” has five letters. Five is odd, so choose No or press the right arrow.', 1200, '0'],
  ),
  crosswire: demo(
    ['.count-track', 'Count the tiles. There’s one tile here, so tap 1. The next group will show why counting matters.'],
    ['.count-track', 'Each tile says 1, but there are two separate tiles.', 500, '0'],
    ['.choices button:nth-child(2)', 'Tap 2 or press the 2 key. The printed digit and the tile color can both distract you.', 600],
    ['.choices button:last-child', 'Now there are four tiles. Choose 4 even though the printed digits stayed the same.', 1100, '1'],
  ),
  'split-axis': demo(
    ['.flight-instrument', 'Read the instrument first. Heading asks which way the plane points. Ignore the altitude for now.'],
    ['.choices button:first-child', 'The nose points north. Choose North / Above even though 6,500 feet is below 10,000.'],
    ['.choices button:last-child', 'Still Heading. The nose now points south, so choose South / Below.', 500, '0'],
    ['.flight-instrument', 'The instrument changed to Altitude. Read 7,000 feet. That’s below 10,000, so choose South / Below.', 1000, '1'],
    ['.choices button:first-child', 'The plane still faces south, but 13,000 feet is above 10,000. Choose North / Above.', 1500, '1'],
  ),
  windward: demo(
    ['.arena-prompt', 'Check the color first. Green asks for the largest light. Red asks for the brightest.'],
    ['[aria-label="Right"]', 'These are green. Tap the right light or press Right. It’s the widest even though it’s dark.'],
    ['[aria-label="Up"]', 'A few signals later the lights turn red. The small top light is brightest. Tap it or press Up.', 1600, '1', '1', '2', '3'],
    ['.palette-choice', 'Prefer the alternate colors? Blue asks for brightness and amber asks for size.', 2100, '0'],
  ),
  constellations: demo(
    ['[aria-label="Source"]', 'Read the rule above the board. Any route is allowed here. Start at the amber plus.'],
    ['[aria-label="Receiver"]', 'Drag to the teal minus, or tap both posts. That makes a direct connection.'],
    ['.tools .action', 'Press Submit to test the circuit. You need three different sets of wires on this board.', 400, '01'],
    ['.switchboard', 'The current flows. For the next circuit, route the wire through a white post.', 800, 'submit'],
    ['[aria-label="Post 3"]', 'Connect amber to this white post, then the same post to teal. Changing the wires makes this a new circuit.', 1500, '02', '21'],
  ),
};

# Forethought artwork

## Playable catalog, 2026-12-17

The models in `src/play` are original SVG drawings, gradients and CSS solids. They use layered faces, highlights, shadows and scripted motion. The portal icons and the featured scene reuse these models. The existing Folded Kingdom terraces, Tricks Recall tile design, Oddity glyphs and Forethought architecture remain project artwork. Audio uses synthesized Web Audio tones. Existing typefaces and interface icons are supplied by the installed Fontsource and Lucide packages. The design references informed the overall geometry and palette. No third-party game scenes or character files are bundled in the new art.

Power Grid takes its concurrent monitoring and shifting priorities from the concepts in [NASA's Multi-Attribute Task Battery](https://software.nasa.gov/software/LAR-17835-1) and [Gopher's attention research](https://ierbw05.net.technion.ac.il/research/). Its buildings, controls, demand rules and scoring are original. These references do not establish clinical benefits.

### Name review

The approved titles remain in the interface. Public catalogs show existing uses including [Power Grid](https://www.riograndegames.com/games/power-grid-recharged/), [Flight Control](https://news.ea.com/press-releases/press-releases-details/2011/EA-to-Acquire-Firemint/default.aspx), [Wired](https://store.steampowered.com/app/885470/Wired/), [Order Up](https://store.steampowered.com/app/4584630/Order_Up/) and [Time Rift](https://store.steampowered.com/app/1257660/Time_Rift/). This preliminary screen is incomplete. No trademark clearance is claimed. See [USPTO guidance on clearance searching](https://www.uspto.gov/trademarks/search/federal-trademark-searching) before commercial release.

## Roll Call, 2026-12-17

All 100 fictional adults are original AI-generated images. No real identities are intended. The four studio sheets in public/portraits were generated with OpenAI imagegen, then encoded as WebP. Stable numeric IDs use sheet index × 25 + row × 5 + column, starting at zero. The project uses no downloaded Place.photo images.

Generation prompt for each sheet

Use case: photorealistic editorial headshot photography. Single production sprite atlas for Roll Call, a memory game. Output a perfectly SQUARE borderless 5 by 5 contact sheet grid. EXACTLY FIVE COLUMNS across, EXACTLY FIVE ROWS down, 25 different fictional adult humans total. Every tile exactly square, equal size, image edges meet, zero gutters zero margins no borders. One head-and-shoulders professional studio photo in each cell, centered at its exact midpoint with a bit of headroom, chin, neck and dressed shoulders fully visible, front facing and eye contact, eyes level at 45% height; plain solid soft cool light gray studio backdrop and a broad warm softbox, sharp natural detailed skin texture in every photo. Each of the 25 unique adults has a very distinct face shape, eyes, hair color, hairstyle, features, expression, and different colored contemporary clothing. Mix genders and varied Black, White, Middle Eastern, Indigenous, Latino, South Asian, East Asian and Pacific Islander backgrounds and varied complexions. Varied ordinary people, subtle smiles, no celebrities, only adults, no text, absolutely no writing, no watermarks or logos, no props or captions, no numbering.

The four variants requested adult cohorts of 25–35, 38–49, 50–65 and 66–85 years respectively. Each used distinct styling and a mix of ages within the cohort.

## Archived artwork

The navigation mark lives in `public/icon.svg`. The featured scene, library icons and game introductions use original SVG drawings in `src/components/`. The painted covers below are archived artwork.

The built-in imagegen tool produced the source illustrations. The website serves individual WebP files under `public/art/`. The game pieces retain their original transparency. Covers use the game IDs in `src/engine/categories.ts`.

## Export guide

Read each sheet left to right, top to bottom. Cut between the sprites at transparent gaps, trim empty margins and fit each within 384 × 384 pixels without stretching. Save the listed sprites at WebP quality 92. Unlisted decorative cells are unused. For the cover grids, split into two columns and three rows, inset each crop by five pixels and save at quality 91. Keep the wide Pirate's Journey image intact for the carousel.

## Final generation prompts

### voyage

Files in `public/art/voyage/` in reading order

`sloop.webp`, `rocks.webp`, `island.webp`, `red.webp`, `yellow.webp`, `pink.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 3 columns x 2 rows, six sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Row 1 left to right: heroic little wooden sloop with bright ivory cream sails and blue pennant facing right, jagged gray sea rocks with foam at base, small sandy treasure island with large bold red X on sand and one palm. Row 2: three identical enemy pirate ships with skull emblem on one large billowing square sail, wooden hull, facing left. First vivid red sail, second bright yellow sail, third hot pink magenta sail.

### dispatch

Files in `public/art/dispatch/` in reading order

`car.webp`, `dog.webp`, `cat.webp`, `bun.webp`, `bird.webp`, `fox.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 3 columns x 2 rows, six sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Row 1 left to right: jaunty red and cream little pet rescue car with paw emblem and amber roof light in three-quarter view, happy golden puppy with amber collar, grey tabby kitten with blue collar. Row 2: white rabbit with pink ears, emerald green parrot, red fox with a purple scarf. Animals are expressive cute face busts.

### homes

Files in `public/art/homes/` in reading order

`dog.webp`, `cat.webp`, `bun.webp`, `bird.webp`, `fox.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 3 columns x 2 rows, six sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Six identical cute little cottages front three quarter view with chimney, garden bushes, big saturated colored roof, matching front door, cream stucco, round attic window. Row 1 left to right: golden orange roof, bright sky blue roof, hot pink roof. Row 2: emerald green roof, bright purple roof, red roof.

### garden

Files in `public/art/garden/` in reading order

`carrot.webp`, `tomato.webp`, `corn.webp`, `lettuce.webp`, `eggplant.webp`, `radish.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 3 columns x 2 rows, six sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Single vegetables tilted slightly. Row 1 left to right: fresh orange carrot with short green tops, bright red tomato, yellow corn cob in open husk. Row 2: round frilly green lettuce, deep purple eggplant, round pink radish with white tip and short leaves.

### wildlife

Files in `public/art/wildlife/` in reading order

`penguin.webp`, `chick.webp`, `fish.webp`, `bluebird.webp`, `canary.webp`, `seed.webp`, `frog.webp`, `pad.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 3 columns x 3 rows, nine sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Row 1 left to right: adorable blue penguin with white belly and blue scarf, adorable golden yellow baby penguin chick with white belly, bright silver fish with orange fins. Row 2: little blue songbird facing RIGHT, yellow canary facing LEFT, single sunflower seed. Row 3: cheerful bright orange frog squatting front view without leaf, one flat round green lily pad with notch seen directly from above, single pink lotus blossom.

### pack

Files in `public/art/pack/` in reading order

`sneaker.webp`, `shirt.webp`, `lotion.webp`, `headphones.webp`, `sunglasses.webp`, `socks.webp`, `camera.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, square 3 columns x 3 rows, nine isolated sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Clear transparent background, absolutely no fill behind objects. Travel items. Row 1: red and white sneaker, turquoise t-shirt, bottle of orange sun lotion. Row 2: purple headphones, black sunglasses, red striped pair of socks. Row 3: silver camera with cyan lens, brown suitcase, straw hat.

### kitchen

Files in `public/art/kitchen/` in reading order

`tomato.webp`, `cheese.webp`, `mushroom.webp`, `pepper.webp`, `egg.webp`, `herb.webp`, `onion.webp`, `garlic.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, wide 2:1 4 columns x 2 rows, eight sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Row 1 left to right: red tomato, yellow swiss cheese wedge, brown mushroom, green bell pepper. Row 2: one whole tan egg, sprig of fresh green basil, red onion, white bulb of garlic.

### shore

Files in `public/art/shore/` in reading order

`shell.webp`, `crab.webp`, `star.webp`, `pearl.webp`, `bottle.webp`, `ball.webp`, `coral.webp`, `anchor.webp`, `compass.webp`, `gem.webp`, `conch.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, landscape 4 columns x 3 rows, twelve sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Row 1 left to right: fluted pink scallop shell, cute red crab, orange starfish, open oyster with large white pearl. Row 2: corked turquoise message bottle with paper scroll inside, striped colorful beach ball, red branching coral, steel anchor. Row 3: brass compass with red needle, translucent turquoise chunk of sea glass, hermit crab in yellow spiral shell, gold doubloon.

### cast

Files in `public/art/cast/` in reading order

`maya.webp`, `leo.webp`, `priya.webp`, `mateo.webp`, `clara.webp`, `omar.webp`, `tessa.webp`, `noah.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, wide 2:1 4 columns x 2 rows, eight separate portraits. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Beautiful memorable unique adult characters, warm friendly expressions, hand painted animation character design, equal scale, isolated head and shoulders portraits only, cropped at shoulders. Row 1 left to right: young brown skinned woman with curly dark hair in bun paintbrush behind ear and red headband, blond bearded man with fedora and denim shirt, South Asian woman with long black hair round glasses and navy star patterned blouse, tan Latino man in white chef hat and apron with black moustache. Row 2: pale woman with neat auburn bob and glasses pink turtleneck, black man with short curls and purple space jacket, blonde woman with straw garden hat green overalls, fair East Asian man with black tousled hair round spectacles and teal shirt.

### creatures

Files in `public/art/creatures/` in reading order

`otter.webp`, `beaver.webp`, `frog.webp`, `duck.webp`, `turtle.webp`, `swan.webp`, `crab.webp`, `salmon.webp`

> Use case: stylized-concept. Asset: one production game sprite atlas, square 3 columns x 3 rows, nine isolated sprites. Equal sized invisible cells in a perfectly regular grid. Each sprite centered at center of its cell, occupying ~78 percent of its cell, with generous TRANSPARENT gap between neighbors for cutting. Truly transparent alpha background throughout, no scenery or cast shadows, no panel lines, no frames, no sticker borders, no words, absolutely no text. Every object fully visible, bold compact silhouette, readable at 40px. Polished original indie game art, charming hand painted gouache storybook illustration, subtly textured angular cel shading, warm directional highlights, rich saturated colors and strong dark ink contours. Clear transparent background, absolutely no fill behind objects. Charming river animals full bodies in lively natural poses. Row 1 left to right: river otter, bucktoothed beaver with flat tail, green bullfrog. Row 2: male mallard duck, green pond turtle, white swan. Row 3: red river crab, red sockeye salmon, dragonfly.

### pirates-journey

Files in `public/art/covers/` in reading order

`pirates-journey.webp`

> Use case: illustration-story. Create an ultra-wide landscape 3:1 panoramic hand-painted game cover for a premium indie puzzle game about a pirate voyage. A glorious old wooden pirate galleon under full dark navy sails, large ivory stylized skull emblem on its main sail, little windblown vermilion pennants and warm lit cabin windows, dramatic side three-quarter view sailing left on stylized choppy turquoise waves with flecks of cream sea foam. Put ship centered at 68% width as dominant subject, show entire mast and hull with breathing room above and below. Low enormous pale yellow setting sun behind just to the LEFT of ship, peach and rich apricot golden orange sky, bold graphic streaky clouds, distant jagged rocky islands layered in teal mist. Framing silhouettes of tropical cliffs and palm trees in deep blue-green on far right, shadowy lagoon cliffs spreading across the left third in dark petrol teal for UI text that will be added later. A few seabirds. Very art-directed, vivid screenprinted vintage adventure travel poster meets modern stylized 2D animation background painting, strong angular shapes, lovely expressive atmospheric depth, subtle tactile grain, confident gouache brushwork, flat planes of color. Stunning rich contrast. Full bleed landscape illustration only. No type, no buttons, absolutely no words or letters, no frame or border.

### covers0

Files in `public/art/covers/` in reading order

`polar-drift.webp`, `stray-dispatch.webp`, `marsh-hop.webp`, `plot-line.webp`, `sous-chef.webp`, `low-tide.webp`

> Use case: illustration-story. One rectangular landscape game cover atlas, exactly TWO columns by THREE rows, six separate beautiful panoramic illustrations each 2:1. Overall canvas 4:3 landscape. Perfectly equal-sized rectangles, edges touching with NO margins or gutters. Straight grid seams at x=50% and y=33%,66%. Absolutely NO typography, letters, numbers, titles, logos, frames, borders or UI. Premium indie puzzle game key art. Very art-directed vintage travel poster meets modern stylized 2D animation background painting, rich and vibrant saturated colors, bold graphic shapes, atmospheric depth, subtle tactile grain, expressive gouache brushwork, warm rim light. Each image has a LARGE centered subject filling the middle of the image, instantly readable at thumbnail size. The six distinct pictures in reading order are: Row 1 left: Close-up of an adorable smiling little navy penguin with orange beak and bright red scarf flying back, belly sliding fast toward us on gleaming ice spray between snowy peaks under cyan sky.. Row 1 right: Close-up happy golden floppy eared puppy with teal collar and pink tongue riding with paws out of a little red rescue truck window, sunny ocher suburban houses and trees behind.. Row 2 left: Close-up lively orange tree frog with huge glossy eyes sitting on green lily pad among pink lotus flowers in lush emerald teal tropical pond, sunbeams.. Row 2 right: Sunlit rustic basket of fresh orange carrots, red tomatoes and a purple eggplant in a bright green vegetable garden with wooden fence and red barn, buttery yellow sky.. Row 3 left: Close-up of a chef's white toque, pan with red tomato, mushrooms and herbs tossed through air in a cozy terracotta kitchen. Row 3 right: pink scallop shell and orange starfish on pale sunny sand, turquoise surf foam curling diagonally above it.

### covers1

Files in `public/art/covers/` in reading order

`pack-and-fold.webp`, `train-of-thought.webp`, `split-even.webp`, `wake-memory.webp`, `roll-call.webp`, `pond-watch.webp`

> Use case: illustration-story. One rectangular landscape game cover atlas, exactly TWO columns by THREE rows, six separate beautiful panoramic illustrations each 2:1. Overall canvas 4:3 landscape. Perfectly equal-sized rectangles, edges touching with NO margins or gutters. Straight grid seams at x=50% and y=33%,66%. Absolutely NO typography, letters, numbers, titles, logos, frames, borders or UI. Premium indie puzzle game key art. Very art-directed vintage travel poster meets modern stylized 2D animation background painting, rich and vibrant saturated colors, bold graphic shapes, atmospheric depth, subtle tactile grain, expressive gouache brushwork, warm rim light. Each image has a LARGE centered subject filling the middle of the image, instantly readable at thumbnail size. The six distinct pictures in reading order are: Row 1 left: Open orange suitcase full of vacation clothes and vintage camera, sunglasses, breezy seaside resort with palms. Row 1 right: Dynamic red steam train at speed bursting through pine mountain landscape with huge creamy billowing steam in blue sky. Row 2 left: Two happy round songbirds blue and yellow sharing sunflower seeds on a tree stump, golden autumn foliage. Row 2 right: Happy river otter face with whiskers swimming in bright blue river ripples between forest banks. Row 3 left: Close-up group portrait of three diverse adult friends smiling together, painter woman with dark curls and red headband, blond bearded man and brown woman in glasses, lavender background. Row 3 right: Two bright orange white koi carp swimming in deep jade pond under water lilies from above

### covers2

Files in `public/art/covers/` in reading order

`breaker-box.webp`, `shapesmith.webp`, `reasonable.webp`, `snap-twin.webp`, `shadow-trail.webp`, `tricks-recall.webp`

> Use case: illustration-story. One rectangular landscape game cover atlas, exactly TWO columns by THREE rows, six separate beautiful panoramic illustrations each 2:1. Overall canvas 4:3 landscape. Perfectly equal-sized rectangles, edges touching with NO margins or gutters. Straight grid seams at x=50% and y=33%,66%. Absolutely NO typography, letters, numbers, titles, logos, frames, borders or UI. Premium indie puzzle game key art. Very art-directed vintage travel poster meets modern stylized 2D animation background painting, rich and vibrant saturated colors, bold graphic shapes, atmospheric depth, subtle tactile grain, expressive gouache brushwork, warm rim light. Each image has a LARGE centered subject filling the middle of the image, instantly readable at thumbnail size. The six distinct pictures in reading order are: Row 1 left: Retro industrial power box with chunky red lever, toggle switches and glowing yellow electric arcs in dark workshop. Row 1 right: Bright multicolor wooden tangram puzzle pieces arranged to form a fox on a light oak work table from above. Row 2 left: Three playfully tilted playing cards with diamond heart and spades, dark violet stage spotlight. Row 2 right: Two matching indigo cards flying with brilliant gold star shapes over dynamic cyan streaks. Row 3 left: Line of mysterious dark cards with gold crescent motifs on moonlit mountain path, purple night. Row 3 right: Isometric architectural labyrinth of deep navy cubes with glowing aqua tiles and stairs like blueprint in blue light

### covers3

Files in `public/art/covers/` in reading order

`bellhop-tally.webp`, (unused), (unused), `vanguard.webp`, `monolith.webp`, `oddity.webp`

> Use case: illustration-story. One rectangular landscape game cover atlas, exactly TWO columns by THREE rows, six separate beautiful panoramic illustrations each 2:1. Overall canvas 4:3 landscape. Perfectly equal-sized rectangles, edges touching with NO margins or gutters. Straight grid seams at x=50% and y=33%,66%. Absolutely NO typography, letters, numbers, titles, logos, frames, borders or UI. Premium indie puzzle game key art. Very art-directed vintage travel poster meets modern stylized 2D animation background painting, rich and vibrant saturated colors, bold graphic shapes, atmospheric depth, subtle tactile grain, expressive gouache brushwork, warm rim light. Each image has a LARGE centered subject filling the middle of the image, instantly readable at thumbnail size. The six distinct pictures in reading order are: Row 1 left: Vintage hotel luggage cart stacked with bright colorful suitcases in opulent red art deco hotel lobby. Row 1 right: [unused]. Row 2 left: [unused]. Row 2 right: V formation of white birds swooping through peach sky over blue mountains, close-up leading bird. Row 3 left: Towering geometric basalt pillars on mysterious misty island in orange sunrise. Row 3 right: Playful cluster of colorful geometric solids, one golden star among vivid purple cubes, pink background

### covers4

Files in `public/art/covers/` in reading order

`steam-and-pour.webp`, `janus.webp`, `crosswire.webp`, `split-axis.webp`, `windward.webp`, `constellations.webp`

> Use case: illustration-story. One rectangular landscape game cover atlas, exactly TWO columns by THREE rows, six separate beautiful panoramic illustrations each 2:1. Overall canvas 4:3 landscape. Perfectly equal-sized rectangles, edges touching with NO margins or gutters. Straight grid seams at x=50% and y=33%,66%. Absolutely NO typography, letters, numbers, titles, logos, frames, borders or UI. Premium indie puzzle game key art. Very art-directed vintage travel poster meets modern stylized 2D animation background painting, rich and vibrant saturated colors, bold graphic shapes, atmospheric depth, subtle tactile grain, expressive gouache brushwork, warm rim light. Each image has a LARGE centered subject filling the middle of the image, instantly readable at thumbnail size. The six distinct pictures in reading order are: Row 1 left: Close-up white cappuccino cup with latte art and elegant steam under a brass espresso machine, cozy cafe. Row 1 right: Two dramatic classical statue face profiles back to back, one midnight blue one sun orange. Row 2 left: Dramatic crossing splashes of red, blue and yellow paint on dark indigo. Row 2 right: Four colorful glossy tiles with different geometric shapes flipping through the air against turquoise. Row 3 left: Swirling green and orange maple leaves blown by wind in autumn forest, blue sky. Row 3 right: Luminous golden constellation of a bear above dark pine mountains and deep violet starry sky

## Playable miniatures

The built-in imagegen tool produced nine transparent sheets. The 68 game pieces live in `public/mini/`. Each folder below follows the reading order of its sheet. Unlisted cells were omitted. The game library and briefings use the same pointed frames and illustrated symbols.

To reproduce the exports, split the cells along transparent gaps, trim each image, fit it within 300 × 300 pixels with its proportions intact, and export transparent WebP at quality 87. Moving and recolorable models, including stations, trains, cranes, and koi, use inline SVG. The landscape and game boards use SVG and CSS.

### Shared prompt and subjects

Combine the following direction with the dimensions and subjects for each sheet.

> Use case: stylized-concept. A miniature game sprite sheet. Regular grid. Every subject isolated with CLEAR TRANSPARENT gaps, one centered in each equal invisible cell at 75% of cell width and height. Real transparent background, no frames, no tiles, no ground plane, no shadows below, no words, no type. Art direction: ultra simple charming low-poly 3D diorama puzzle game miniatures. Sculptural, bold, pared down geometric shapes, flat faceted polygon planes, no outlines. Matte colored paper models, pastel highlights, rich saturated midtones, soft purple shadows on one side, tiny details only, memorable and clear when very small.

#### `creatures/` · 3 columns × 3 rows

`otter.webp`, `beaver.webp`, `frog.webp`, `duck.webp`, `turtle.webp`, `swan.webp`, `crab.webp`, `salmon.webp`

> First row: sleek brown otter with cream cheeks swimming towards viewer, sitting dark beaver with buck teeth flat tail, seated bright green bullfrog. Second row: male mallard duck, pond turtle, graceful ivory swan. Third row: red crab, red sockeye salmon, blue dragonfly. Give each a distinctive silhouette and adorable tiny dot eyes.

#### `pack/` · 3 columns × 3 rows

`sneaker.webp`, `shirt.webp`, `lotion.webp`, `headphones.webp`, `sunglasses.webp`, `socks.webp`, `camera.webp`

> Summer travel items viewed from directly above as if laid in luggage. Row one: coral sneaker with white sole, turquoise short sleeved folded shirt, yellow sunscreen tube. Row two: indigo headphones, black sunglasses, pair of striped coral socks. Row three: silver vintage camera with cyan lens, straw hat, green passport.

#### `voyage/` · 3 columns × 2 rows

`sloop.webp`, `rocks.webp`, `island.webp`, `red.webp`, `yellow.webp`, `pink.webp`

> Tiny maritime models viewed in isometric 3/4. Row one: wooden sailboat with two large white sails, cluster of jagged dark gray sea rocks, miniature golden sand island with bold vermilion X treasure marker and one palm tree. Row two: matching pirate sailboats with single big square sail and tiny dark skull motif, first bright RED sail, second bright YELLOW sail, third bright MAGENTA sail.

#### `dispatch/` · 3 columns × 2 rows

`car.webp`, `dog.webp`, `cat.webp`, `bun.webp`, `bird.webp`, `fox.webp`

> Row one: small red and cream rescue van, cute tan puppy, grey tabby cat. Row two: white rabbit with long pink ears, emerald green parrot, bright orange fox. Mini animal toy models with simple black dot eyes and chubby silhouettes.

#### `wildlife/` · 3 columns × 3 rows

`penguin.webp`, `chick.webp`, `fish.webp`, `bluebird.webp`, `canary.webp`, `seed.webp`, `frog.webp`, `pad.webp`

> Row one: adorable blue penguin, matching bright yellow penguin chick, silver blue fish. Row two: cute round blue songbird facing RIGHT, round yellow songbird facing LEFT, single golden almond seed. Row three: friendly chunky bright orange frog facing viewer, one round green lily pad with notch seen from above, pink water lily blossom.

#### `garden/` · 3 columns × 2 rows

`carrot.webp`, `tomato.webp`, `corn.webp`, `lettuce.webp`, `eggplant.webp`, `radish.webp`

> Vegetables. Row 1: fresh orange carrot with green leaves, red tomato, yellow corn cob with green husk. Row 2: light green lettuce head, purple eggplant, pink radish.

#### `kitchen/` · 4 columns × 2 rows

`tomato.webp`, `cheese.webp`, `mushroom.webp`, `pepper.webp`, `egg.webp`, `herb.webp`, `onion.webp`, `garlic.webp`

> Cooking ingredients. Row 1: red tomato, swiss cheese wedge, brown mushroom, green bell pepper. Row 2: egg, sprig of basil, red onion, garlic bulb.

#### `shore/` · 4 columns × 3 rows

`shell.webp`, `crab.webp`, `star.webp`, `pearl.webp`, `bottle.webp`, `ball.webp`, `coral.webp`, `anchor.webp`, `compass.webp`, `gem.webp`, `conch.webp`

> Row 1: pink scallop, red crab, orange starfish, open oyster with pearl. Row 2: green corked message bottle, red yellow white beach ball, salmon pink coral, steel anchor. Row 3: brass compass, chunk of turquoise sea glass, hermit crab with yellow spiral shell, gold coin.

#### `cast/` · 4 columns × 2 rows

`maya.webp`, `leo.webp`, `priya.webp`, `mateo.webp`, `clara.webp`, `omar.webp`, `tessa.webp`, `noah.webp`

> Eight memorable adult human busts, head and shoulders only, friendly, each centered facing camera at same scale, simple minimalist facial features. Row 1: brown skinned woman curly hair bun red headband, blond bearded man with fedora, South Asian woman long black hair round glasses, tan man in white chef hat with black moustache. Row 2: fair woman neat auburn bob glasses pink turtleneck, dark skinned black man with short curls and purple shirt, blonde woman in straw garden hat, fair East Asian man with black tousled hair spectacles green shirt.

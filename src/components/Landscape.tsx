import { memo, useId } from 'react';
// KingdomSky used to load these styles for the interactive board.
import '../games/speed/kingdom.css';
import { Village } from './Village';

type Palette = [string, string, string, string, string, string];
const palettes: Record<string, Palette> = {
  coral: ['#6d3864', '#e8848c', '#ffe998', '#ffbe78', '#ca6870', '#743864'],
  jade: ['#13465c', '#20a695', '#ccffbe', '#7cddbf', '#1b969c', '#1c647d'],
  twilight: ['#201d51', '#4d4092', '#db84b1', '#9372c5', '#574e98', '#272058'],
  lagoon: ['#1b4170', '#4e94d0', '#fff1af', '#64dcdb', '#348dac', '#1d467d'],
  dune: ['#623966', '#c96875', '#ffce7e', '#da8671', '#935779', '#41346f'],
  frost: ['#28466c', '#6ba1ce', '#dcfff6', '#99dcdf', '#737ec5', '#48478e'],
  dawn: ['#344c8f', '#8277b6', '#ffb999', '#d99399', '#755e99', '#403f76'],
  fjord: ['#224c77', '#77b2cc', '#ffddb5', '#5fbdc5', '#267e9b', '#185174'],
  mint: ['#245374', '#52b6ad', '#fff2b3', '#69cbb5', '#299d90', '#156477'],
  dusk: ['#272756', '#71539c', '#eb919c', '#8d6899', '#524880', '#2e315f'],
  polar: ['#344179', '#6f97cd', '#c6f6ef', '#8ecddf', '#547fbc', '#3b518b'],
  night: ['#17193e', '#363277', '#9861ac', '#534488', '#31336f', '#1b214b'],
  orchard: ['#355776', '#6aadb4', '#ffe2ac', '#9dc497', '#459b85', '#23697a'],
  honey: ['#664676', '#cc7795', '#ffcd8b', '#e8a077', '#ac657b', '#724b75'],
};

type Setting = 'abbey' | 'forest' | 'coast' | 'keep' | 'hamlet' | 'river' | 'snow';
const worlds: Record<string, [string, Setting]> = {
  'wake-memory': ['jade', 'forest'],
  vanguard: ['fjord', 'coast'],
  'train-of-thought': ['dawn', 'river'],
  'pond-watch': ['lagoon', 'river'],
  'marsh-hop': ['twilight', 'forest'],
  'pirates-journey': ['dusk', 'coast'],
  'low-tide': ['mint', 'forest'],
  'polar-drift': ['orchard', 'abbey'],
  'plot-line': ['coral', 'hamlet'],
  'split-even': ['night', 'forest'],
  'stray-dispatch': ['orchard', 'hamlet'],
  'sous-chef': ['honey', 'hamlet'],
  'steam-and-pour': ['night', 'hamlet'],
  'bellhop-tally': ['night', 'keep'],
  'roll-call': ['dawn', 'abbey'],
  'shadow-trail': ['dusk', 'forest'],
  'snap-twin': ['frost', 'snow'],
  'tricks-recall': ['dusk', 'hamlet'],
  'split-axis': ['mint', 'river'],
  'breaker-box': ['lagoon', 'river'],
  shapesmith: ['coral', 'abbey'],
  reasonable: ['dune', 'keep'],
  checkmate: ['dusk', 'keep'],
  expedition: ['orchard', 'river'],
  parallax: ['dawn', 'hamlet'],
  kiln: ['twilight', 'hamlet'],
  stormwatch: ['fjord', 'coast'],
  wildframe: ['jade', 'forest'],
  monolith: ['polar', 'snow'],
  oddity: ['polar', 'snow'],
  janus: ['honey', 'abbey'],
  crosswire: ['twilight', 'keep'],
  windward: ['night', 'coast'],
  constellations: ['mint', 'keep'],
  'pack-and-fold': ['twilight', 'keep'],
};

type Ridge = [number, number][];
// Uneven crests, with the folds on the sunlit side facing into the valley.
const divide: Ridge = [
  [-100, 288],
  [58, 252],
  [139, 265],
  [186, 307],
  [273, 312],
  [357, 370],
  [494, 339],
  [570, 354],
  [648, 401],
  [780, 420],
  [908, 364],
  [1032, 335],
  [1118, 357],
  [1177, 353],
  [1282, 309],
  [1365, 283],
  [1440, 296],
  [1533, 221],
  [1700, 195],
];
const range: Ridge = [
  [-100, 341],
  [62, 305],
  [216, 345],
  [301, 395],
  [380, 406],
  [525, 449],
  [642, 423],
  [723, 446],
  [831, 475],
  [971, 414],
  [1046, 392],
  [1220, 416],
  [1358, 370],
  [1498, 352],
  [1700, 253],
];
const foothills: Ridge = [
  [-100, 318],
  [73, 369],
  [183, 395],
  [277, 462],
  [431, 470],
  [558, 517],
  [692, 492],
  [804, 513],
  [911, 493],
  [1103, 473],
  [1169, 436],
  [1295, 428],
  [1480, 360],
  [1700, 378],
];
function RidgeLine({
  points,
  color,
  shade,
  snow = false,
}: {
  points: Ridge;
  color: string;
  shade: string;
  snow?: boolean;
}) {
  return (
    <g>
      <path fill={color} d={'M' + points.join(' ') + 'V710H-100Z'} />
      {points.slice(1).map(([x, y], i) => {
        const [a, b] = points[i],
          dx = x - a;
        const fold = a + dx * (i % 2 ? 0.7 : 0.04),
          base = Math.max(y, b) + 75 + (i % 4) * 23;
        return (
          <g key={i}>
            <path
              d={`M${a} ${b}L${x} ${y} ${fold} ${base} ${a - 49} ${base + 39}Z`}
              fill={a < 780 === y > b ? '#ffdbbe' : shade}
              opacity={((i % 3) + 1) * 0.054}
            />
            <path d={`M${x} ${y}L${fold} ${base} ${x + 47} ${base + 25}Z`} fill={shade} opacity=".12" />
            {snow && Math.min(y, b) < 340 && (
              <path
                d={`M${a} ${b}L${x} ${y} ${x - dx * 0.29} ${y + 55} ${a + dx * 0.46} ${(y + b) * 0.5 + 18} ${a + dx * 0.4} ${b + 67}Z`}
                fill={y > b ? '#fff6e7' : '#a5c7ef'}
                opacity=".88"
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
function Cloud({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${w / 400})`}>
      <path fill="currentColor" d="M0 0L82-12 159-43 234-21 276-30 363-4 400 5Z" />
      <path fill="#765785" opacity=".5" d="M0 0L159-43 134-4ZM163 2L234-21 297 3Z" />
      <path fill="#fff4ca" opacity=".43" d="M276-30L363-4 315 1ZM159-43L234-21 222-9Z" />
    </g>
  );
}
function Sky({
  id,
  palette,
  moon,
  snow,
  coast,
}: {
  id: string;
  palette: Palette;
  moon: boolean;
  snow: boolean;
  coast: boolean;
}) {
  const [top, mid, glow, , ridge, deep] = palette;
  return (
    <>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={top} />
          <stop offset=".37" stopColor={mid} />
          <stop offset=".67" stopColor={glow} />
        </linearGradient>
        <radialGradient id={id + 'haze'}>
          <stop stopColor={moon ? '#afb2ff' : '#ffdf90'} stopOpacity=".47" />
          <stop offset="1" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + 'air'} x2="0" y2="1">
          <stop stopColor={mid} stopOpacity="0" />
          <stop offset=".49" stopColor={glow} stopOpacity={moon ? 0.08 : 0.18} />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id + 'mist'} x2="0" y2="1">
          <stop stopColor={deep} />
          <stop offset=".5" stopColor={ridge} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <path fill={'url(#' + id + 'sky)'} d="M0 0H1600V700H0Z" />
      <ellipse cx="1238" cy="234" rx="408" ry="317" fill={'url(#' + id + 'haze)'} />
      {moon ? (
        <g fill="#fff5c9">
          <path d="M1260 166A54 54 0 1 0 1312 241A60 60 0 0 1 1260 166Z" />
          {Array.from({ length: 45 }, (_, i) => (
            <circle key={i} r={i % 5 === 0 ? 2 : 1} cx={(i * 173) % 1577} cy={38 + ((i * 227) % 305)} />
          ))}
        </g>
      ) : (
        <circle cx="1244" cy="244" r="50" fill="#fff7cd" opacity=".91" />
      )}
      <g className="breeze" color={moon ? '#ad94ed' : glow} opacity={moon ? 0.38 : 0.64}>
        <Cloud x={-132} y={148} w={620} />
        <Cloud x={310} y={212} w={329} />
        <Cloud x={1094} y={128} w={613} />
        <Cloud x={880} y={286} w={289} />
        <Cloud x={1138} y={264} w={387} />
        <Cloud x={378} y={343} w={380} />
        <Cloud x={698} y={376} w={242} />
      </g>
      {coast && (
        <g color={moon ? '#7c6bb5' : '#ffc69f'} opacity=".54">
          <Cloud x={170} y={348} w={670} />
          <Cloud x={697} y={423} w={358} />
          <Cloud x={1108} y={371} w={530} />
        </g>
      )}
      <g transform={coast ? 'translate(0 158) scale(1 .82)' : undefined}>
        <g opacity=".8">
          <RidgeLine points={divide} color={'url(#' + id + 'mist)'} shade={deep} snow={snow} />
        </g>
        <g transform="translate(1600 27) scale(-1 1)" opacity=".77">
          <RidgeLine points={range} color={deep} shade={top} snow={snow} />
        </g>
        <g opacity=".77">
          <RidgeLine
            points={foothills}
            color={moon ? '#27446a' : snow ? '#769ed0' : '#376979'}
            shade="#162b53"
          />
        </g>
        <rect y="285" width="1600" height="317" fill={'url(#' + id + 'air)'} />
      </g>
    </>
  );
}

function Water({ id, y, palette }: { id: string; y: number; palette: Palette }) {
  const [, , glow, surface, ridge, deep] = palette;
  return (
    <g transform={`translate(0 ${y})`}>
      <defs>
        <linearGradient id={id + 'water'} x2="0" y2="1">
          <stop stopColor={surface} />
          <stop offset=".22" stopColor={ridge} />
          <stop offset=".77" stopColor={deep} />
        </linearGradient>
        <pattern id={id + 'waves'} patternUnits="userSpaceOnUse" width="416" height="118">
          <path d="M0 12L90 0 300 26 168 48ZM122 87L358 57 414 79 295 110Z" fill="#c8fcff" opacity=".14" />
          <path
            d="M120 0L300 26 383 4ZM37 118L143 81 0 62ZM183 44L303 26 351 58Z"
            fill="#132651"
            opacity=".18"
          />
          <path d="M9 42L127 38 55 47ZM154 95L237 92 271 94Z" fill="#fffeda" opacity=".42" />
        </pattern>
      </defs>
      <path fill={'url(#' + id + 'water)'} d="M0 0H1600V395H0Z" />
      <path fill="#103972" opacity=".38" d="M0 0H1600V395H0Z" />
      <g fill={glow} opacity=".44">
        <path d="M977 19L1110 0 1228 29 1107 44ZM1034 72L1180 43 1288 70 1189 89ZM873 139L1131 90 1452 148 1214 197ZM915 251L1127 192 1340 225 1144 262Z" />
        <path d="M671 48L710 0 757 26 723 42 801 57 718 76ZM631 97L718 76 774 98 720 119Z" />
      </g>
      <rect width="1600" height="395" fill={'url(#' + id + 'waves)'} />
      <path
        className="stream-glints"
        fill="#fffed9"
        d="M462 58L605 52 622 57ZM799 152L945 149 867 154ZM1033 34L1174 28 1061 36ZM1219 111L1389 109 1272 114ZM863 247L1043 240 1002 248Z"
      />
    </g>
  );
}

type PanoramaProps = { game: string; banner?: boolean };
export const Panorama = memo(function Panorama({ game, banner = false }: PanoramaProps) {
  const id = useId();
  const [theme, setting] = worlds[game] ?? ['dusk', 'keep'];
  const palette: Palette =
    banner && game === 'stormwatch'
      ? ['#1d2363', '#6058ab', '#f3a182', '#54bada', '#325794', '#153463']
      : palettes[banner && game === 'kiln' ? 'dawn' : theme];
  const [top, , , surface, , deep] = palette;
  const snow = setting === 'snow',
    coast = setting === 'coast',
    forest = setting === 'forest';
  const moon = ['night', 'twilight', 'dusk'].includes(theme) && !(banner && game === 'kiln');
  const grass = moon
    ? '#365776'
    : snow
      ? '#c2ddef'
      : theme === 'jade' || theme === 'mint'
        ? '#559989'
        : '#93944d';
  const green = moon ? '#1b3755' : snow ? '#336289' : '#274d48';
  const rock = moon ? '#56517c' : snow ? '#93b3cf' : '#756375';
  const leaves = moon ? '#526192' : snow ? '#9bbdd4' : theme === 'orchard' ? '#7e9c38' : '#c38b38';
  const road = moon ? '#a18aac' : snow ? '#8a9db9' : '#f1c49e';
  const bridge = setting === 'river' || (setting === 'abbey' && !banner) || game === 'parallax';
  const highland = setting === 'keep' || snow;
  const item = (name: string, x: number, y: number, s = 1, color = green) => (
    <use
      key={name + x + ',' + y}
      href={'#' + id + name}
      transform={`translate(${x} ${y}) scale(${s})`}
      color={color}
    />
  );
  const firs = (points: number[][]) => points.map(([x, y, s]) => item('fir', x, y, s));
  const flowers = (x: number, y: number) => (
    <g transform={`translate(${x} ${y})`}>
      {item('bush', 0, 0, 1, green)}
      {item('bush', 29, -6, 0.53, '#d4788c')}
      {item('bush', 7, -13, 0.37, '#ffa59b')}
      {item('bush', 16, -1, 0.39, '#ab536e')}
    </g>
  );
  // The banner takes a shallower view across the water. Keep a clear stretch
  // of shore between the copy panel and the window in the foreground.
  const mirror =
    !banner &&
    [
      'wake-memory',
      'vanguard',
      'train-of-thought',
      'roll-call',
      'oddity',
      'split-axis',
      'expedition',
      'stray-dispatch',
      'tricks-recall',
      'janus',
      'crosswire',
      'split-even',
      'windward',
    ].includes(game);
  return (
    <svg
      className="panorama"
      aria-hidden="true"
      focusable="false"
      viewBox={banner ? '0 277 1600 478' : '0 0 1600 900'}
      preserveAspectRatio={banner ? 'xMidYMid slice' : 'xMinYMax slice'}
    >
      <Village id={id} snow={snow} />
      <g transform={mirror ? 'translate(1600 0) scale(-1 1)' : undefined}>
        <Sky id={id} palette={palette} moon={moon} coast={coast} snow={snow} />
        {coast ? (
          <>
            <Water id={id} y={552} palette={palette} />
            <path
              fill={deep}
              d="M0 403L91 444 205 455 285 509 473 508 599 543 727 579H0ZM771 581L899 523 1032 520 1166 441 1600 430V581Z"
            />
            <path
              fill={surface}
              opacity=".31"
              d="M0 459L205 455 292 525 235 521 366 568H101ZM771 581L899 523 1032 520 953 546Z"
            />
            <path
              fill={rock}
              d="M1130 640L1211 594 1283 564 1375 472 1488 441 1600 423V678L1498 665 1395 626Z"
            />
            <path
              fill="#272947"
              opacity=".48"
              d="M1130 640L1346 536 1375 472 1426 452 1395 626ZM1498 665L1488 441 1568 544Z"
            />
            <path
              fill="#ffbca2"
              opacity=".34"
              d="M1283 564L1375 472 1320 559 1216 625ZM1438 510L1488 441 1498 608Z"
            />
            <path fill={grass} d="M1344 503L1375 472 1488 441 1600 423V462L1495 479Z" />
            {item('beacon', 1480, 458, banner ? 0.54 : 1.08)}
            {item('house', 1560, 458, 0.5, '#9b4345')}
            {banner && item('bridge', 1244, 719, 1)}
            <path fill={grass} d="M0 490L156 536 236 573 410 629 465 710 110 747 0 755Z" />
            {item('house', 119, 590, 0.89, '#9b463b')}
            {item('stone', 298, 634, 1.14, rock)}
            {item('stone', 364, 652, 0.76, rock)}
            {firs([
              [18, 589, 1.44],
              [53, 597, 0.91],
              [238, 619, 1.1],
              [286, 634, 0.7],
            ])}
          </>
        ) : (
          <>
            <path
              fill={grass}
              opacity=".55"
              d="M0 370L187 417 399 492 552 503 721 561 1038 491 1254 469 1487 423 1600 413V730H0Z"
            />
            <path
              fill={green}
              opacity=".45"
              d="M0 449L239 452 465 543 753 592 898 511 1157 509 1533 410 1600 460V725H0Z"
            />
            <g opacity=".67">
              {Array.from({ length: 54 }, (_, i) => {
                const x = i * 31;
                return item(
                  'fir',
                  x,
                  465 + Math.sin(i * 0.057) * 126 + 13 * Math.sin(i * 0.53),
                  0.46 + ((i * 13) % 7) * 0.057,
                );
              })}
            </g>
            <path
              fill={grass}
              d="M0 486L196 522 423 531 688 590 868 595 1040 548 1158 564 1508 450 1600 475V736H0Z"
            />
            <path
              fill={green}
              opacity=".49"
              d="M0 486L196 522 48 527 295 554 97 620 491 550 725 605 981 580 1312 553 1508 450 1600 475V730H0Z"
            />
            <path
              fill={road}
              d="M1501 486Q1359 506 1316 540T1196 571Q1062 580 1171 615L1229 611Q1086 584 1210 574T1325 541Q1378 505 1501 486Z"
            />
            <Water id={id} y={635} palette={palette} />

            <path fill={rock} d="M0 633L188 534 490 576 631 608 838 648 723 679 542 732 293 758 0 821Z" />
            <path fill={grass} d="M0 550L189 529 479 562 655 600 839 648 651 659 494 731 296 825 0 794Z" />
            <path
              fill={green}
              opacity=".42"
              d="M0 550L179 569 309 551 424 577 558 571 452 609 187 623 0 588ZM326 733L442 660 651 659 494 731ZM0 698L190 647 250 698 94 740Z"
            />
            <path
              fill={grass}
              d="M991 627L1179 564 1344 571 1600 462V847L1501 764 1371 763 1216 700 1037 689 1130 668Z"
            />
            <path
              fill={green}
              opacity=".51"
              d="M991 627L1179 564 1143 592 1238 595 1057 619 1207 667 1351 601 1500 576 1600 503V700L1468 678 1307 724 1153 685Z"
            />
            {banner && !bridge && (
              <>
                <path fill={grass} d="M630 650L826 610 902 675 874 754H746L781 690Z" />
                <path fill={green} opacity=".48" d="M645 648L857 643 756 680Z" />
                <path fill={road} d="M805 760Q923 703 756 662T831 558Q576 620 747 672T773 760Z" />
                {item('lamp', 790, 672, 0.8)}
              </>
            )}
            <path
              fill={road}
              d="M1690 676Q1302 588 1332 578Q1390 551 1441 558Q1300 552 1308 578Q1318 612 1640 700Z"
            />
            {highland && (
              <>
                <path fill={rock} d="M0 458L171 408 334 444 485 569 511 625 173 643 0 620Z" />
                <path fill={green} d="M0 458L171 408 334 444 369 474 226 525 0 491Z" />
                <path fill={grass} d="M0 458L171 408 334 444 135 476Z" />
                <path fill="#ffdfba" opacity=".28" d="M0 455L94 471 66 584 0 613ZM215 498L332 462 263 628Z" />
                <path
                  fill="#16264d"
                  opacity=".34"
                  d="M334 444L414 545 310 606 365 500ZM109 478L226 525 88 616Z"
                />
              </>
            )}
            <path
              fill={road}
              d="M94 913Q363 795 247 741T266 678Q567 661 467 613Q454 602 531 583Q414 604 451 622Q533 659 264 665Q56 671 204 757Q295 812 0 851V900Z"
            />
            {bridge && (
              <>
                <path fill={road} d="M158 699Q396 725 672 644L724 646Q439 739 173 717Z" />
                {item('bridge', 648, 723, 1.14)}
                <path
                  fill={grass}
                  d="M506 699L613 643 667 637 706 690 607 698 529 730ZM1038 679L1067 629 1150 623 1251 720 1114 691Z"
                />
                <path fill={rock} d="M626 701L669 662 706 690ZM1038 679L1064 655 1104 693Z" />
                <path
                  fill={road}
                  d="M1046 633Q1229 626 1311 582Q1262 626 1068 647ZM477 672L667 636 665 648Z"
                />
                {item('stone', 647, 698, 0.73, rock)}
                {item('stone', 1088, 698, 0.72, rock)}
                {item('lamp', 658, 628, 0.76)}
                {item('lamp', 1059, 626, 0.79)}
              </>
            )}
            {firs([
              [63, 574, 1.28],
              [155, 580, 0.9],
              [303, 595, 1.4],
              [337, 593, 0.91],
              [375, 596, 1.19],
              [512, 590, 0.56],
              [560, 606, 1.12],
              [582, 615, 0.61],
              [769, 628, 0.89],
              [804, 632, 0.65],
              [1250, 610, 0.68],
              [1459, 574, 1.23],
              [1511, 577, 1.61],
              [1566, 576, 1],
            ])}
            {forest ? (
              firs([
                [134, 599, 2.1],
                [206, 621, 1.56],
                [290, 616, 1.7],
                [423, 658, 1.47],
                [626, 624, 1.13],
                [708, 631, 1.56],
                [1182, 650, 1.34],
                [1362, 575, 1.23],
                [1420, 615, 1.41],
                [1597, 623, 2.1],
              ])
            ) : (
              <>
                {setting === 'keep' ? (
                  item('castle', 178, 457, 1.09)
                ) : setting === 'abbey' || snow ? (
                  item('church', 195, snow ? 462 : 600, snow ? 0.94 : 1.07)
                ) : (
                  <>
                    {item('house', 148, 568, 1.13, '#994640')}
                    {item('tower', 255, 569, 0.9)}
                    {item('house', 221, 613, 1.06, '#765165')}
                  </>
                )}
                {highland && item('house', 208, 610, 0.96, '#7a4042')}
                {item('house', 381, 627, 0.91, '#9d4535')}
                {item('house', 490, 586, 0.53, '#6d4a57')}
                {item('house', banner ? 691 : 653, 625, 0.74, '#814353')}
                {item('house', 721, 602, 0.44, '#614968')}
                {item('house', 1338, 619, 0.88, '#a34a3c')}
                {item('house', 1429, 582, 0.71, '#4f4863')}
                {setting === 'river' && item('tower', 1204, 605, 0.8)}
              </>
            )}
            {snow ? item('fir', 68, 681, 2.1) : item('oak', 74, 673, 1.32, leaves)}
            {item('lamp', 290, 686, 1.14)}
            {item('lamp', 1382, 641, 1.18)}
            {flowers(96, 678)}
            {flowers(379, 644)}
            {flowers(767, 638)}
            {flowers(1357, 633)}
            {item('stone', 537, 725, 1, rock)}
            {item('stone', 581, 711, 0.51, rock)}
            {setting === 'hamlet' && !banner && (
              <>
                <path fill={grass} d="M1156 690L935 787 954 812 1226 869 1406 824 1467 713Z" />
                <path fill={green} d="M1406 824L1139 790 1226 869Z" />
                {item('house', 1196, 745, 1.05, '#703f4c')}
                {item('oak', 1096, 776, 0.73, leaves)}
                {flowers(1214, 770)}
              </>
            )}
            {item('stone', 1411, 764, 0.81, rock)}
            {item('stone', 1304, 745, 1.12, rock)}
          </>
        )}
        <path
          fill={grass}
          d="M0 673L104 704 188 765 206 802 306 817 406 793 480 837 704 900H0ZM1600 584L1494 668 1517 748 1416 800 1319 810 1186 900H1600Z"
        />
        <path
          fill={green}
          opacity=".65"
          d="M0 779L79 732 270 862 406 793 508 862 704 900H0ZM1600 668L1494 668 1517 748 1416 800 1478 807 1323 894 1371 813 1186 900H1600Z"
        />
        {!coast && (
          <>
            <path fill={road} d="M0 867Q294 809 187 745L251 760Q335 825 86 900H0Z" />
            {item('lamp', 203, 798, 1.25)}
          </>
        )}
        {item('stone', 91, 787, 1.94, rock)}
        {item('stone', 408, 905, 2.12, rock)}
        {item('stone', 482, 905, 0.97, rock)}
        {item('stone', 1288, 898, 1.82, rock)}
        {item('stone', 1453, 820, 0.96, rock)}
        {firs([
          [3, 816, 2.38],
          [1560, 742, 2.4],
          [1612, 786, 3.53],
        ])}
        {!snow && !coast && !forest && item('oak', 1517, 763, 1.18, leaves)}
        {forest && item('fir', 1504, 770, 3.05, green)}
        {flowers(141, 806)}
        {moon &&
          forest &&
          [
            [514, 652],
            [653, 584],
            [754, 489],
            [483, 729],
            [1512, 522],
            [1564, 605],
          ].map(([x, y]) => (
            <g key={x} className="wick">
              <circle cx={x} cy={y} r="14" fill={'url(#' + id + 'light)'} />
              <circle cx={x} cy={y} r="2" fill="#fff8ae" />
            </g>
          ))}
        {flowers(1484, 775)}
        <rect width="1600" height="900" fill={top} opacity={moon ? 0.16 : 0.065} />
      </g>
    </svg>
  );
});

export const Landscape = memo(function Landscape({ game }: { game: string }) {
  const [theme] = worlds[game] ?? ['dusk'];
  return (
    <div className="landscape" style={{ backgroundColor: palettes[theme][0] }} aria-hidden="true">
      <Panorama game={game} />
    </div>
  );
});

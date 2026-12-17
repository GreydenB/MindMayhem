const items = [
  // Each carving has a lit face, a shadow plane and an enamel inlay.
  [
    'Flint axe',
    '#aabdc9',
    'M18 13L58 8 86 30 74 54 54 44 45 94 30 88 38 38 15 31Z',
    'M58 8L86 30 74 54 60 28 18 13M38 38L54 44 45 94 30 88Z',
    'M27 25L59 34 56 43 24 33Z',
  ],
  [
    'Amphora',
    '#f3976c',
    'M30 7H70L62 28Q96 43 56 85L64 94H36L44 85Q4 43 38 28Z',
    'M50 7H70L62 28Q96 43 56 85L64 94H50Z',
    'M24 39H76V48H24ZM29 55H71L66 63H34Z',
  ],
  [
    'Coin',
    '#ffcd5c',
    'M50 5L80 15 96 49 81 82 50 95 19 82 4 49 20 15Z',
    'M80 15L96 49 81 82 50 95 19 82 64 67Z',
    'M50 15L80 50 50 85 20 50Z',
  ],
  [
    'Helm',
    '#b1d6e1',
    'M12 50Q14 6 50 8Q86 6 88 50L80 89 58 93 50 66 42 93 20 89Z',
    'M50 8Q86 6 88 50L80 89 58 93 50 66Z M19 47H81L73 62H27Z',
    'M45 1H55V73H45ZM11 36H89V45H11Z',
  ],
  [
    'Scroll',
    '#ffe4aa',
    'M17 8H80L91 22 77 32 70 91H14L6 77 21 67Z',
    'M17 8H80L91 22 77 32H21ZM6 77H73L70 91H14Z',
    'M31 42H63V46H31ZM30 52H53V56H30ZM51 68L61 58 71 68 61 80Z',
  ],
  [
    'Compass',
    '#ffc06b',
    'M49 1L93 35V67L50 98 7 67V35Z',
    'M49 12L83 40V62L50 86 17 62V40Z',
    'M65 22L55 57 35 78 45 43Z',
  ],
  [
    'Printing press',
    '#d29676',
    'M14 8H86V93H14V82H24V21H14ZM35 21V82H70V21Z',
    'M46 8H57V52H72V65H31V52H46Z',
    'M24 32L79 22V29L24 39ZM29 73H73V81H29Z',
  ],
  [
    'Camera',
    '#8bc1b9',
    'M5 26H31L38 13H63L72 26H95V84H5Z',
    'M5 41H95V75H5Z',
    'M50 29L73 42V67L50 81 27 67V42Z',
  ],
  [
    'Sundial',
    '#edab63',
    'M7 61L49 36 94 60V73L50 95 7 74Z',
    'M7 61L50 82 94 60V73L50 95 7 74Z',
    'M50 9L50 70 24 60Z',
  ],
  [
    'Pocket watch',
    '#ffa849',
    'M40 3H60V16L83 32 90 62 71 89 37 96 11 69 14 34 40 16Z',
    'M58 16L83 32 90 62 71 89 37 96 63 67Z',
    'M46 23H53V55L71 63 66 69 46 58Z',
  ],
  [
    'Rail lantern',
    '#e8685e',
    'M28 6H72L88 30 75 37 77 72 86 88H14L23 72 25 37 12 30Z',
    'M50 6H72L88 30 75 37 77 72 86 88H50Z',
    'M34 37H66V71H34Z',
  ],
  [
    'Radio',
    '#de936c',
    'M8 30H92V88H8ZM12 30L73 3 74 7 20 30Z',
    'M16 39H60V78H16Z',
    'M67 40H84V49H67ZM67 57H84V70H67Z',
  ],
  [
    'Ink pot',
    '#84a9fd',
    'M34 32H66L62 45 83 60V89H17V60L38 45Z',
    'M50 32H66L62 45 83 60V89H50Z',
    'M44 57L66 14 91 3 74 32Z',
  ],
  [
    'Sextant',
    '#eeb962',
    'M45 7H55L96 73Q50 108 4 73ZM50 26L21 68Q50 89 79 68Z',
    'M47 16H54V82H47Z',
    'M20 30H83V40H20Z',
  ],
];
export function Artifact({ id }: { id: number }) {
  const [name, c, a, b, d] = items[id];
  return (
    <svg role="img" aria-label={name} viewBox="0 0 100 100">
      <path d={a} fill={c} fillRule="evenodd" />
      <path d={b} fill="#19193b77" />
      <path d={d} fill={id === 4 ? '#c36846' : '#fff2bd'} />
      {[2, 5, 7, 9].includes(id) && <circle cx="50" cy="53" r={id === 7 ? 16 : 6} fill="#375076" />}
    </svg>
  );
}

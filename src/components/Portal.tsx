import { useId, type CSSProperties, type ReactNode } from 'react';

// Each miniature sits at (0, 0) on the upper landing, facing the viewer.
const ink = '#242447';
const ivory = '#fff7da';
const gold = '#ffba61';
const coral = '#fc6d67';
const mint = '#76ead6';
const sky = '#8fcaff';
const blue = '#506ac1';
const lilac = '#c1aaff';

export function Jewel({x=0, y=0, r=6, color=ivory}: {x?:number; y?:number; r?:number; color?:string}) {
  return <path fill={color} d={`M${x} ${y-r}l${r} ${r} -${r} ${r} -${r} -${r}Z`}/>;
}

export function Block({ x=0, y=0, w=20, h=10, top=ivory, left='#efb3a4', right='#8989c7' }: {
  x?:number; y?:number; w?:number; h?:number; top?:string; left?:string; right?:string;
}) {
  const d = w/2;
  return <g transform={`translate(${x} ${y})`}>
    <path fill={left} d={`M0 ${d}l-${w} -${d}v${h}l${w} ${d}Z`}/>
    <path fill={right} d={`M0 ${d}l${w} -${d}v${h}l-${w} ${d}Z`}/>
    <path fill={top} d={`M0 -${d}l${w} ${d} -${w} ${d} -${w} -${d}Z`}/>
  </g>;
}

function Prism({color=lilac}: {color?:string}) {
  return <>
    <path d="M0 -83L35 -45 0 -4 -35 -45Z" fill={color}/>
    <path d="M0 -83V-4L-35 -45Z" fill="white" opacity=".32"/>
    <path d="M-35 -45H35L0 -4Z" fill={ink} opacity=".37"/>
    <path d="M0 -83L-35 -45H0Z" fill="white" opacity=".38"/>
    <path d="M0 -83V-4M-35 -45H35" fill="none"/>
  </>;
}

export function Sloop() {
  return <g strokeLinejoin="round">
    <path d="M-51 -56L-17 -89 48 -27M-17 -87V-20M16 -70V-18M-48 -25L-17 -85" fill="none" strokeWidth="1.5"/>
    <path d="M-18 -21V-98M16 -23V-76" fill="none" stroke="#422e4b" strokeWidth="3"/>
    <path d="M-17 -98C-30 -105 -37 -93 -48 -99L-41 -91 -47 -86C-34 -81 -27 -93 -17 -87Z" fill={coral} stroke="none"/>
    <path d="M16 -76L-2 -73 16 -67Z" fill={gold} stroke="none"/>
    <path d="M-41 -29Q-27 -58 -20 -81Q-7 -63 -4 -34Z" fill={ivory}/>
    <path d="M-20 -80L-4 -34 -17 -38Z" fill="#fab0a1" stroke="none"/>
    <path d="M-41 -29L-17 -38 -4 -34Z" fill="#ef9383" stroke="none"/>
    <path d="M-11 -78Q17 -67 14 -32L1 -33Q-2 -57 -11 -78Z" fill="#fff5d5"/>
    <path d="M21 -64L48 -31 19 -35Z" fill="#fff2c7"/>
    <path d="M21 -64L31 -39 48 -31Z" fill="#ffad83" stroke="none"/>
    <path d="M-55 -24L-35 -31 9 -26 47 -29 56 -32 31 -9 -6 1 -41 -9Z" fill="#784161"/>
    <path d="M-55 -24L-8 -16 56 -32 31 -9 -6 1 -41 -9Z" fill="#fd7867"/>
    <path d="M-8 -16L56 -32 31 -9 -6 1Z" fill="#a34260"/>
    <path d="M-51 -20L-8 -12 48 -26" stroke="#ffcb7b" strokeWidth="3.5" fill="none"/>
    {[-3,7,17,27].map(x=><circle key={x} r="1.4" cx={x} cy={-7-x*.25} fill={ivory} stroke="none"/>)}
  </g>;
}

function Penguin() {
  return <>
    <path d="M-12 -7L-32 -2 -15 3 0 -2 11 5 30 0 17 -9Z" fill={gold}/>
    <path d="M-25 -43L-47 -16 -36 -14 -20 -27M18 -48L44 -25 43 -15 22 -25" fill="#444b95"/>
    <path d="M-21 -8L-29 -24 -22 -64 -11 -76 9 -79 25 -67 24 -48 29 -23 18 -8 0 -3Z" fill="#34406e"/>
    <path d="M-24 -26L-18 -53 1 -66 19 -61 24 -33 16 -12 0 -5 -15 -11Z" fill="#fffceb"/>
    <path d="M-24 -26L-18 -53 -5 -61 -11 -35 0 -5 -15 -11Z" fill="#abdbf6" stroke="none"/>
    <path d="M-24 -43L-3 -38 24 -44 26 -35 -2 -29 -25 -34 -44 -29 -52 -36 -35 -43Z" fill={coral}/>
    <path d="M3 -50L11 -57 20 -51 11 -46Z" fill={gold}/>
    <circle cx="-5" cy="-56" r="2" fill={ink}/><circle cx="16" cy="-59" r="1.5" fill={ink}/>
  </>;
}

function Cottage({color=coral}: {color?:string}) {
  return <>
    <Block y={-40} w={35} h={30}/>
    <path d="M-36 -40L-17 -67 1 -22Z" fill={ivory}/>
    <path d="M-42 -40L-19 -72 19 -87 42 -41 1 -20 -18 -62 -35 -37Z" fill={color}/>
    <path d="M-19 -72L1 -20 42 -41 19 -87Z" fill={ink} opacity=".16"/>
    <path d="M-26 -5V-22Q-26 -35 -14 -26Q-10 -22 -10 -15V1Z" fill={ink}/>
    <path d="M9 -18L18 -22V-12L9 -8ZM23 -25L31 -29V-19L23 -15Z" fill={ivory}/>
    <Block x={12} y={-79} w={6} h={13}/>
    <Jewel x={-17} y={-43} r={4} color={gold}/>
  </>;
}

function Puppy() {
  return <g transform="translate(10 -1) scale(.68)">
    <path d="M-42 -49L-27 -65 -5 -63 13 -48 9 -21 -13 -5 -41 -19Z" fill={gold}/>
    <path d="M-31 -16L-14 -30 -3 -19 8 -22 8 -9 -10 -1 -33 -8Z" fill={ivory}/>
    <path d="M-39 -58L-63 -40 -56 -19 -40 -24 -27 -52M-5 -58L16 -48 24 -29 12 -21 0 -35Z" fill="#a95445"/>
    <circle cx="-28" cy="-33" r="2"/><circle cx="0" cy="-35" r="2"/>
    <path d="M-19 -22H-7L-13 -16Z" fill={ink}/>
  </g>;
}

function Frog() {
  return <>
    <path d="M-48 -8Q-35 -31 27 -23L44 -12 16 -3 48 -2Q27 20 -26 9Z" fill="#71ca77"/>
    <path d="M-21 -26L-34 -32 -41 -17 -24 -7 13 -6 37 -16 33 -31 21 -27Z" fill="#de6846"/>
    <path d="M-26 -32L-16 -46 17 -46 27 -31 19 -13 -7 -8 -23 -18Z" fill="#ffe58c"/>
    <path d="M-36 -43L-25 -62 20 -64 35 -48 30 -34 6 -27 -24 -32Z" fill="#ff9751"/>
    <path d="M-31 -38L-10 -48 28 -44 32 -35 5 -28 -24 -32Z" fill="#ffd283" stroke="none"/>
    {[-17,18].map(x=><g key={x} transform={`translate(${x} -58)`}>
      <circle r="13" fill="#ff9846"/><circle r="8.6" fill={ivory}/><circle r="5.7" fill={ink}/>
      <circle cx="-2" cy="-2" r="2" stroke="none" fill="white"/>
    </g>)}
    <path d="M-8 -38Q2 -33 14 -39M-14 -24L-19 -6 -28 -5M11 -24L17 -7H25" fill="none" strokeWidth="2.5"/>
  </>;
}

function Engine() {
  return <>
    <path d="M-39 -19L-44 -8 14 6 44 -9 37 -21Z" fill={ink}/>
    <path d="M-39 -25V-68L-5 -57V-16Z" fill={coral}/>
    <path d="M-5 -16V-57L20 -67V-30Z" fill="#bc3e59"/>
    <path d="M-46 -67L-19 -80 23 -70 -6 -53Z" fill={ink}/>
    <path d="M-46 -69L-19 -83 23 -72 -6 -59Z" fill="#ff9871"/>
    <path d="M-33 -56L-14 -50V-35L-33 -40Z" fill={ivory}/>
    <path d="M-16 -29L-12 -46 1 -54 30 -45 38 -35 33 -15 19 -8Z" fill="#43658d"/>
    <path d="M0 -50L24 -41 14 -33 -12 -41Z" fill="#8dbeda" stroke="none"/>
    <path d="M9 -48V-60L4 -70H27L22 -60V-46Z" fill={ink}/>
    <ellipse cx="27" cy="-29" rx="15" ry="18" fill="#243455"/>
    <circle cx="27" cy="-29" r="8" fill={gold}/><circle cx="27" cy="-29" r="4" fill={ivory} stroke="none"/>
    <path d="M13 -9L41 -19 51 -9 19 3Z" fill={coral}/>
    {[-31,-8,9].map((x,i)=><g key={x} transform={`translate(${x} ${-18+i*6})`}>
      <circle r={i ? 8 : 11} fill={ink}/><circle r="4" fill={gold}/>
    </g>)}
    <path d="M18 -75Q-1 -81 13 -93Q21 -95 23 -103Q36 -84 18 -75" fill={ivory} stroke="none"/>
  </>;
}

function Bloom() {
  return <>
    <path d="M-29 -33L-22 -5 0 3 24 -6 30 -34Z" fill="#de6a5b"/>
    <path d="M0 -23L30 -34 24 -6 0 3Z" fill="#a44c60"/>
    <Block w={35} y={-33} h={8} left="#ffac72" right="#ef7d55" top="#ffd89c"/>
    <path d="M-24 -33L0 -45 24 -33 0 -21Z" fill="#684255"/>
    <path d="M0 -32V-78" fill="none" strokeWidth="4"/>
    <path d="M0 -42L-32 -51 -43 -74 -14 -67ZM0 -56L10 -76 37 -88 30 -64Z" fill="#8add9c"/>
    <path d="M0 -42L-32 -51 -43 -74ZM0 -56L37 -88 30 -64Z" fill="#269a83"/>
    <path d="M0 -74L-12 -87 0 -101 12 -87Z" fill={gold}/>
  </>;
}

function Case() {
  return <g transform="translate(0 -6)">
    <path d="M-9 -58V-72L10 -77V-62" strokeWidth="5" fill="none"/>
    <path d="M-43 -52L25 -71 43 -62 -24 -43Z" fill="#ffe69b"/>
    <path d="M-43 -52V-3L-24 6V-43Z" fill="#df6752"/>
    <path d="M-24 -43L43 -62V-13L-24 6Z" fill="#ffb457"/>
    <path d="M-9 -48V2M29 -57V-9" stroke="#743955" strokeWidth="6"/>
    <path d="M-14 -30H-5V-22H-14ZM24 -40H34V-32H24Z" fill="#ffedbc"/>
    <Jewel x={10} y={-26} color={mint} r={10}/>
  </g>;
}

export function Koi() {
  return <g transform="rotate(-25 0 -43)">
    <path d="M-24 -45Q-52 -30 -54 -58L-44 -49 -45 -68Q-28 -67 -24 -45" fill={coral}/>
    <path d="M-8 -49L-2 -72 11 -55 13 -25 -13 -15 0 -33Z" fill="#ff9052"/>
    <path d="M-29 -45Q19 -80 46 -41Q16 -5 -29 -45Z" fill={ivory}/>
    <path d="M-29 -45Q-6 -36 11 -40Q33 -45 46 -41Q16 -5 -29 -45Z" fill="#ffc1a2" stroke="none"/>
    <path d="M-23 -48Q-12 -56 -4 -56Q-13 -42 -6 -33ZM15 -59Q32 -57 42 -45Q30 -38 23 -46Z" fill={coral} stroke="none"/>
    <circle cx="30" cy="-40" r="2.5" fill={ink}/>
  </g>;
}

export function Constellation() {
  const points = [[-42,-35],[-29,-70],[-8,-45],[10,-85],[39,-66],[28,-29],[0,-12]];
  return <>
    <polyline points=" -42,-35 -29,-70 -8,-45 10,-85 39,-66 28,-29 0,-12 -8,-45 39,-66" stroke="#ffedb3" fill="none" strokeWidth="2"/>
    {points.map(([x,y],i)=><Jewel key={i} x={x} y={y} color={i===3?gold:ivory} r={i===3?10:6}/>)}
  </>;
}


// The remaining symbols share the same light direction and dark leading.
const symbols: Record<string, ReactNode> = {
  'polar-drift': <Penguin/>,
  'stray-dispatch': <><g transform="translate(10 -8) scale(.88)"><Cottage/></g><g transform="translate(-21 4)"><Puppy/></g></>,
  'marsh-hop': <Frog/>,
  'train-of-thought': <Engine/>,
  'plot-line': <Bloom/>,
  'pack-and-fold': <Case/>,
  constellations: <Constellation/>,
  'pirates-journey': <Sloop/>,
  'pond-watch': <Koi/>,
  'low-tide': <>
    <path fill="#ffa3a3" d="M-18 -3L-42 -45Q-48 -58 -31 -60Q-31 -75 -15 -71Q0 -88 15 -71Q31 -75 31 -60Q48 -58 42 -45L18 -3Z"/>
    <path fill="#ffddbc" d="M-31 -60L-8 -8 -15 -71 -2 -8 0 -77 7 -9 15 -71 13 -8 31 -60 18 -3 -18 -3Z"/>
    <path fill="#fb858c" d="M-38 -18L-9 2 13 1 40 -21 0 -29Z"/>
    <circle cy="-27" r="14" fill="#ffeede"/><circle cx="-4" cy="-32" r="5" stroke="none" fill="white"/>
  </>,
  'sous-chef': <>
    <path d="M-46 -45L-30 -10 0 1 30 -9 46 -45Z" fill={coral}/>
    <path d="M-39 -26L0 -18 43 -34 31 -8 0 1 -30 -10Z" fill="#b84462"/>
    <ellipse cy="-45" rx="46" ry="14" fill="#ffcd7d"/>
    <path d="M-38 -46Q0 -92 38 -46Q0 -29 -38 -46" fill={ivory}/><ellipse cy="-70" rx="10" ry="6" fill={ink}/>
    <path d="M-17 -75Q-26 -82 -17 -90M20 -75Q27 -83 20 -94" stroke="white" strokeWidth="3" fill="none"/>
  </>,
  'split-even': <>
    <path d="M-34 -4L34 -76" fill="none" stroke="#ffbe85" strokeWidth="6"/>
    {[-1,1].map(n=><g key={n} transform={`translate(${n*26} ${n*19-39}) scale(${-n} 1)`}>
      <path d="M-28 -8L-10 -3Q-1 -31 18 -15L22 2Q3 30 -20 5Z" fill={n>0?gold:sky}/>
      <path d="M-19 0L8 -4Q7 14 -19 0Z" fill={n>0?coral:blue}/>
      <circle cx="11" cy="-9" r="2"/><path d="M19 -10L31 -4 21 0Z" fill="#ffb263"/>
    </g>)}
  </>,
  'wake-memory': <>
    <path d="M-47 -33L-27 -24Q-13 -55 11 -30Q20 -74 3 -65L-13 -68Q-5 -86 13 -80Q43 -73 30 -25Q16 9 -23 -6Z" fill={ivory}/>
    <path d="M-12 -67L-30 -58 -4 -58 0 -66Z" fill={gold}/>
    <circle cx="4" cy="-71" r="2" fill={ink}/>
    <path d="M-34 -30L13 -24Q2 -1 -34 -30" fill="#cbcef1"/>
    <path d="M-43 -7H-12M0 -2H31M26 -12H46" stroke="#fffbe3" strokeWidth="3"/>
  </>,
  'roll-call': <>
    {[-1,1].map(n=><g key={n} transform={`translate(${n*20} ${n*7})`}>
      <path d="M-26 -8Q-20 -44 0 -37Q24 -40 27 -7L0 1Z" fill={n>0?mint:lilac}/>
      <path d="M-19 -65L-9 -77 12 -76 20 -57 15 -37 0 -30 -16 -40Z" fill={n>0?'#fdc398':'#ba7061'}/>
      <path d="M-24 -52Q-26 -85 1 -84Q25 -82 20 -51L11 -67 -10 -60 -14 -39Z" fill={n>0?coral:ink}/>
    </g>)}
  </>,
  'breaker-box': <>
    <Block w={33} h={34} y={-41} top={sky} left={blue} right={ink}/>
    <path d="M-1 -95L-29 -47H-8L-20 -15 27 -62 3 -60 16 -95Z" fill="#ffde75"/>
    <path d="M-18 -18L3 -60 27 -62Z" fill="#ff9a55"/>
  </>,
  shapesmith: <>
    <path d="M0 -87L44 -43 0 1 -44 -43Z" fill={mint}/>
    <path d="M0 -87L22 -65 -22 -21 -44 -43Z" fill={coral}/>
    <path d="M-22 -21L0 -43 22 -21 0 1Z" fill={gold}/>
    <path d="M-44 -43H44L0 -87V-43Z" fill={ivory}/>
    <path d="M0 -43H44L22 -21Z" fill={blue}/>
  </>,
  reasonable: <>
    <Block w={12} y={-11} h={9}/>
    <path d="M0 -13V-77M-41 -52L42 -69" stroke="#ffd586" strokeWidth="5"/>
    {[-1,1].map(n=><g key={n} transform={`translate(${n*33} ${-60-n*7})`}>
      <path d="M-19 32L0 0 19 32" fill="none"/><path d="M-20 32Q0 62 20 32Z" fill={gold}/>
    </g>)}
    <Jewel y={-81} color={coral}/>
  </>,
  'snap-twin': <>
    <g transform="translate(-20 -27) scale(.73)"><Prism color={mint}/></g>
    <g transform="translate(18 1) scale(.82)"><Prism color={gold}/></g>
  </>,
  'shadow-trail': <>
    <path d="M-14 -4L-46 -67 8 -93 36 -21Z" fill="#8479c8"/>
    <path d="M-17 -65L32 -55 21 6 -28 -7Z" fill={ivory}/>
    <path d="M11 -49A20 20 0 1 0 18 -18Q-15 -20 11 -49Z" fill={lilac}/>
  </>,
  'tricks-recall': <>{[0,1,2,3,4,5,6,7,8].map(i=>
    <Block key={i} x={(i%3-1)*26} y={-65+Math.floor(i/3)*26} w={13} h={10}
      top={[1,3,5,7].includes(i)?gold:ivory} left="#ca92a8" right={blue}/>)}</>,
  'bellhop-tally': <>
    <Block y={-17} w={40} h={11} left="#ce5861" right="#934466"/>
    <path d="M-37 -23Q-36 -68 0 -70Q37 -68 37 -23Q0 -5 -37 -23Z" fill="#ffdc84"/>
    <path d="M0 -70Q38 -68 37 -23L8 -17Q26 -42 0 -70Z" fill="#fc9757"/>
    <circle cy="-77" r="8" fill={ivory}/>
  </>,
  ricochet: <>
    {[-1,1].map(n=><g key={n} transform={`translate(${n*27} -21) rotate(${-n*38})`}>
      <rect x="-28" y="-10" width="56" height="19" rx="9" fill={coral}/>
      <circle cx={n*17} r="5" fill={gold}/>
    </g>)}
    <circle cy="-59" r="24" fill="#a6d9ff"/>
    <path d="M-22 -51Q6 -38 19 -73A24 24 0 0 1 -22 -51Z" fill="#676ab7"/>
    <circle cx="-7" cy="-67" r="8" fill="#fff" stroke="none"/>
  </>,
  pulseline: <>
    {[-2,-1,0,1,2].map((i,n)=><Block key={i} x={i*19} y={-[32,65,85,53,25][n]} w={10}
      h={[32,65,85,53,25][n]} left={[coral,gold,mint,sky,lilac][n]} right={blue}/>)}
  </>,
  vanguard: <>
    <path d="M-6 -17L-52 -74 -10 -53 0 -86 10 -53 52 -74 6 -17 0 1Z" fill={ivory}/>
    <path d="M-6 -17L-10 -53 -52 -74ZM6 -17L10 -53 52 -74Z" fill="#b9c7ef"/>
    <path d="M0 -86L10 -53 0 -57 -10 -53Z" fill={coral}/>
    <path d="M0 -57V1L-10 -53Z" fill={sky}/>
  </>,
  monolith: <>
    <Block x={0} y={-84} w={21} h={79} top={gold} left={coral} right="#9e466b"/>
    <Block x={-27} y={-50} w={17} h={40}/><Block x={24} y={-31} w={18} h={24}/>
    <Jewel x={-9} y={-56} r={6}/>
  </>,
  oddity: <>{[[0,-74],[-31,-42],[31,-42],[0,-10]].map(([x,y],i)=>i===2?
    <circle key={i} cx={x} cy={y} r="15" fill={coral}/>:
    <Jewel key={i} x={x} y={y} r={19} color={ivory}/>)}</>,
  'steam-and-pour': <>
    <ellipse cy="-11" rx="46" ry="12" fill="#e7d4f7"/>
    <path d="M18 -25Q61 -31 41 -54H22" stroke={ivory} strokeWidth="9" fill="none"/>
    <path d="M-37 -53Q-36 -6 -7 -8Q27 -4 28 -53Z" fill={ivory}/>
    <ellipse cx="-4" cy="-52" rx="32" ry="10" fill="#aa6045"/>
    <path d="M-11 -63C-26 -82 -5 -78 -12 -96M4 -66C-6 -74 11 -78 5 -88" fill="none" stroke={ivory} strokeWidth="4"/>
  </>,
  janus: <>{[-1,1].map(n=><g key={n} transform={`scale(${n} 1)`}>
    <path d="M2 -75Q23 -89 37 -67L35 -47 48 -36 35 -32 32 -15 18 -15 18 -1 2 1Z" fill={n===1?ivory:lilac}/>
    <path d="M18 -55L34 -51 25 -45Z" fill={ink}/></g>)}</>,
  crosswire: <>{([[0,-58,coral],[-21,-25,sky],[21,-25,gold]] as const).map(([x,y,c],i)=>
    <circle key={i} cx={x} cy={y} r="25" fill={c} fillOpacity=".88"/>)}</>,
  'split-axis': <>
    <Block w={42} y={-44} h={34} top={ivory} left={coral} right={blue}/>
    <path d="M0 -23V-77L42 -98V-44Z" fill={mint}/>
    <Jewel x={19} y={-60} r={9}/><Jewel x={-20} y={-17} r={8}/>
  </>,
  windward: <>
    <path d="M-28 -13L-36 -54 -13 -77 32 -94 38 -53 19 -24Z" fill="#a8df80"/>
    <path d="M-28 -13L32 -94 38 -53 19 -24Z" fill="#37af87"/>
    <path d="M-37 0L27 -87M-9 -38L-14 -61M3 -56L23 -56" stroke="#fff6b6" strokeWidth="3" fill="none"/>
  </>,
};

// Rim, twilight, horizon, sun, shadow
const glass = [
  ['#86e5ff','#344485','#88ddf2','#fff9d3','#4372aa'],
  ['#ffc0a0','#833e70','#ffb391','#fff1b0','#ac5366'],
  ['#83efcb','#175472','#8ee7bc','#fff5ad','#178f8c'],
  ['#ffd997','#b35d5b','#ffda8f','#fff1c9','#bc7069'],
  ['#ceafff','#564491','#efacea','#fff4c4','#7a62ae'],
  ['#ffa1b0','#703d83','#fe999b','#ffdbb1','#91477d'],
] as const;
const palette: Record<string,number> = {
  'polar-drift':0, 'stray-dispatch':1, 'marsh-hop':2, 'train-of-thought':3, 'plot-line':4,
  'low-tide':1, 'pack-and-fold':4, constellations:0, 'sous-chef':5, 'split-even':2,
  'wake-memory':2, 'roll-call':3, 'breaker-box':4, shapesmith:1, 'pirates-journey':0,
  reasonable:4, 'snap-twin':2, 'shadow-trail':5, 'tricks-recall':0, 'bellhop-tally':3,
  ricochet:5, pulseline:4, vanguard:0, 'pond-watch':2, monolith:1,
  oddity:3, 'steam-and-pour':1, janus:4, crosswire:2, 'split-axis':0, windward:2,
};

const aperture = 'M90 20L140 68Q155 82 155 103V143Q155 158 143 170L90 218 37 170Q25 158 25 143V103Q25 82 40 68Z';

export function Portal({game}: {game:string}) {
  const id = useId();
  const tone = palette[game] ?? 0;
  const [rim,skyTop,skyBase,sun,far] = glass[tone];
  const flipped = tone%2===1;
  const turn = flipped ? 'translate(180 0) scale(-1 1)' : undefined;
  return <svg className="portal" viewBox="0 0 180 238" aria-hidden="true" style={{'--rim':rim} as CSSProperties}>
    <defs>
      <clipPath id={id}><path d={aperture}/></clipPath>
      <linearGradient id={id+'s'} x2="0" y2="1">
        <stop stopColor={skyTop}/><stop offset=".58" stopColor={skyBase}/><stop offset="1" stopColor={far}/>
      </linearGradient>
      <linearGradient id={id+'r'} x2="0" y2="1">
        <stop stopColor={rim}/><stop offset=".51" stopColor={skyTop}/><stop offset=".96" stopColor={rim}/>
      </linearGradient>
    </defs>
    <g fill="none" stroke={rim} strokeWidth=".9">
      <path opacity=".42" d="M9 112V94Q9 77 25 61L72 15 78 21 72 27 66 21 90 1 114 21 108 27 102 21 108 15 155 61Q171 77 171 94V112M9 129V148Q9 167 28 184L81 231 90 223 99 231 152 184Q171 167 171 148V129"/>
      <Jewel x={9} y={120} r={2.8} color={rim}/><Jewel x={171} y={120} r={2.8} color={rim}/>
      <path d={aperture} stroke={`url(#${id}r)`} strokeWidth="4" transform="translate(90 119) scale(1.11 1.08) translate(-90 -119)"/>
    </g>
    <g clipPath={`url(#${id})`}>
      <path d={aperture} fill={`url(#${id}s)`}/>
      <g transform={turn}>
        <circle cx="120" cy="84" r="25" fill={sun} opacity=".88"/>
        <path d="M18 146V84L52 119 74 103 109 135 140 93 172 113V156" fill={far} opacity=".54"/>
        <path d="M15 149V102L57 132 83 111 133 147 159 120V162" fill={far}/>
        <path d="M0 142H200V226H0Z" fill={skyBase}/>
        <path d="M12 156L111 190 156 159V222H12Z" fill={far} opacity=".5"/>
      </g>
      <g stroke={ink} strokeWidth="1.55" strokeLinejoin="round">
        <g transform={turn}>
          <Block x={42} y={156} w={26} h={53} top={sun} left={skyBase} right={far}/>
          <Block x={145} y={139} w={18} h={52} left={skyBase} right={far}/>
          <Block x={90} y={146} w={48} h={77} top={ivory} left="#ffd9cb" right={far}/>
          <path d="M102 214V178Q102 164 113 159Q124 154 124 167V198Z" fill={skyTop}/>
          {Array.from({length:7},(_,i)=><g key={i} transform={`translate(${79-5*i} ${164+5*i})`}>
            <path d="M-17 -8L-12 -10.5 5 -2.5 0 0V2.5L-17 -5.5Z" fill={ivory}/>
            <path d="M-17 -8L0 0" stroke={ink} fill="none"/>
          </g>)}
        </g>
        <Block x={90} y={136} w={39} h={8} top={sun} left={skyBase} right={far}/>
        <path d="M60 137L90 122 120 137 90 152Z" fill={far} stroke="none" opacity=".38"/>
        <g transform="translate(90 138) scale(.92)">{symbols[game] ?? <Prism/>}</g>
        <Jewel x={43} y={94} r={4}/><Jewel x={137} y={114} r={3.7}/>
        <Jewel x={70} y={58} r={2.8}/>
      </g>
    </g>
    <path d={aperture} fill="none" stroke={rim} strokeWidth="1.6"/>
    <Jewel x={90} y={21} r={7} color={rim}/>
    <Jewel x={90} y={21} r={3} color={ink}/>
    <Jewel x={90} y={234} r={3} color={rim}/>
  </svg>;
}

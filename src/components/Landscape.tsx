import { memo } from 'react';

type Palette = [string, string, string, string, string, string];
const palettes: Record<string, Palette> = {
  dawn: ['#514582','#ad7cb2','#ffbe97','#d99399','#755e99','#403f76'],
  fjord: ['#224c77','#77b2cc','#ffddb5','#5fbdc5','#267e9b','#185174'],
  mint: ['#245374','#52b6ad','#fff2b3','#69cbb5','#299d90','#156477'],
  dusk: ['#272756','#71539c','#eb919c','#8d6899','#524880','#2e315f'],
  polar: ['#344179','#6f97cd','#c6f6ef','#8ecddf','#547fbc','#3b518b'],
  night: ['#17193e','#363277','#9861ac','#534488','#31336f','#1b214b'],
  orchard: ['#355776','#6aadb4','#ffe2ac','#9dc497','#459b85','#23697a'],
  honey: ['#664676','#cc7795','#ffcd8b','#e8a077','#ac657b','#724b75'],
};

const worlds: Record<string, [string, string]> = {
  'wake-memory': ['mint','river'], vanguard: ['fjord','sky'], 'pack-and-fold': ['dawn','travel'],
  ricochet: ['night','arcade'], 'train-of-thought': ['orchard','rail'],
  'pond-watch': ['mint','river'], 'marsh-hop': ['orchard','river'],
  'pirates-journey': ['fjord','harbor'], 'low-tide': ['fjord','shore'],
  'polar-drift': ['polar','ice'], 'plot-line': ['orchard','garden'],
  'split-even': ['mint','garden'], 'stray-dispatch': ['dawn','town'],
  'sous-chef': ['honey','town'], 'steam-and-pour': ['honey','town'],
  'bellhop-tally': ['dusk','city'], 'roll-call': ['dawn','city'],
  'shadow-trail': ['dusk','moon'], 'snap-twin': ['polar','city'],
  'tricks-recall': ['dusk','city'], 'split-axis': ['mint','temple'],
  'breaker-box': ['night','arcade'], 'shapesmith': ['dawn','temple'],
  reasonable: ['mint','temple'], pulseline: ['night','arcade'],
  monolith: ['honey','temple'], oddity: ['polar','temple'],
  janus: ['dawn','city'], crosswire: ['dusk','town'],
  windward: ['honey','garden'], constellations: ['night','moon'],
};

// Tiny solids in a shared oblique projection. The top center anchors each model.
function Block({ x, y, w, h, face = '#ffefd7', light = '#edb6aa', shade = '#8e789e' }: {
  x: number; y: number; w: number; h: number; face?: string; light?: string; shade?: string;
}) {
  const d = w / 2;
  return <g transform={`translate(${x} ${y})`}>
    <path fill={shade} d={`M0 ${d}l${w} -${d}v${h}l-${w} ${d}Z`} />
    <path fill={light} d={`M0 ${d}l-${w} -${d}v${h}l${w} ${d}Z`} />
    <path fill={face} d={`M0 -${d}l${w} ${d} -${w} ${d} -${w} -${d}Z`} />
  </g>;
}

function Spire({x, y, scale = 1}: {x: number; y: number; scale?: number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <Block x={0} y={-8} w={43} h={8} />
    <Block x={0} y={-120} w={34} h={112} />
    <path d="M-25 -21v-35a9 13 0 0 1 18 9v35Z" fill="#9a6481"/>
    <path d="M8 -76v-17a4 7 0 0 1 8 -4v17zm13 -6v-17a4 7 0 0 1 8 -4v17z" fill="#554974"/>
    <path d="M-26 -83v-14a4 6 0 0 1 8 4v14z" fill="#ffeaba"/>
    <Block x={0} y={-125} w={39} h={7} />
    <path d="M-40 -127L0 -189v82Z" fill="#ff8969" />
    <path d="M40 -127L0 -189v82Z" fill="#c45270" />
    <path d="M0 -187v-36" stroke="#ffeed0" strokeWidth="2.5" />
    <path className="pennant" d="M1 -223c15 -10 27 8 48 0l-10 9 8 6c-19 7-27-11-46 0Z" fill="#ff6b65" />
  </g>;
}

function Pine({x, y, s = 1, gold = false}: {x:number;y:number;s?:number;gold?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0l50 9 -11 6Z" fill="#222f66" opacity=".2" />
    <path d="M0 0v-22" stroke="#64516a" strokeWidth="5" />
    <path d="M0 -86L-19 -22L0 -13Z" fill={gold ? '#ffad56' : '#238883'} />
    <path d="M0 -86L19 -22L0 -13Z" fill={gold ? '#e56e54' : '#265673'} />
  </g>;
}

function Beacon() {
  return <g transform="translate(74 240)">
    <Block x={0} y={-4} w={50} h={9}/>
    <path d="M-36 -5L-24 -143H24L36 -5 0 13Z" fill="#fff8de"/>
    <path d="M-32 -45L0 -29 32 -45 29 -78 0 -64 -29 -78ZM-27 -103L0 -90 27 -103 24 -133 0 -121 -24 -133Z" fill="#fa786b"/>
    <path d="M0 13V-139H24L36 -5Z" fill="#44336c" opacity=".29"/>
    <Block x={0} y={-144} w={33} h={12}/>
    <Block x={0} y={-180} w={22} h={36} light="#fff6ae" shade="#ffc570"/>
    <path d="M-29 -180L0 -218V-165Z" fill="#f96762"/>
    <path d="M29 -180L0 -218V-165Z" fill="#90385f"/>
    <circle cy="-159" r="36" fill="#fff994" opacity=".14"/>
    <path d="M20 -164L320 -225V-131L20 -151Z" fill="#fffbb8" opacity=".24"/>
  </g>;
}

function Arcade() {
  // Two open arches, each plane skewed by the same slope as the steps.
  return <g transform="translate(118 256)">
    {[-1,1].map(k=><g key={k} transform={`scale(${k} 1) skewY(-26.565)`}>
      <path d="M-5 0V-94H82V-8H66V-44A24 24 0 0 0 18 -44V0Z" fill={k===1?'#9581ac':'#f4baad'}/>
      <path d="M17 0V-44A24 24 0 0 1 66 -44V-32A24 24 0 0 0 26 -31V-4Z" fill="#675886"/>
      <path d="M-4 -92H82V-82H-4Z" fill="#ffc797"/>
    </g>)}
    <Block x={0} y={-100} w={88} h={9}/>
    <Block x={0} y={-111} w={31} h={10}/>
    <Block x={0} y={-119} w={23} h={8}/>
    <g className="prism">
      <path d="M0 -204L-27 -168 0 -135 27 -168Z" fill="#fff3a9"/>
      <path d="M0 -204V-135L27 -168Z" fill="#ffad77"/>
      <path d="M-27 -168H27L0 -135Z" fill="#f56166" opacity=".55"/>
    </g>
  </g>;
}

function Observatory() {
  return <g transform="translate(88 250)">
    <Block x={0} y={-80} w={54} h={70} />
    <path fill="#76577e" d="M-38 -30V-57a12 16 0 0 1 24 12V-18Z"/>
    <path fill="#ffe19c" d="M12 -30V-44a6 8 0 0 1 12 -6v14ZM32 -40V-54a6 8 0 0 1 12 -6v14Z"/>
    <Block x={0} y={-85} w={61} h={9} />
    <path d="M-54 -83Q-52 -143 0 -150Q52 -143 54 -83L0 -58Z" fill="#8b9ad8"/>
    <path d="M-34 -68Q-35 -123 0 -150Q-22 -121 -16 -65Z" fill="#c2c2f4"/>
    <path d="M0 -150Q52 -143 54 -83L0 -58Z" fill="#6659a7"/>
    <path d="M0 -188V-148" stroke="#ffcc85" strokeWidth="4"/>
    <circle cy="-190" r="7" fill="#fff2a5"/>
  </g>;
}

function Balloon() {
  return <svg className="balloon" viewBox="0 0 110 162">
    <path d="M27 94L43 138M83 94L67 138" stroke="#71406a" strokeWidth="2" fill="none"/>
    <path d="M40 120L8 76Q-12 16 55 5Q122 16 102 76L70 120Z" fill="#ffe6b1"/>
    <path d="M40 120L8 76Q-12 16 55 5Q-2 28 45 120ZM70 120L102 76Q122 16 55 5Q112 28 65 120ZM55 5Q28 27 50 120H60Q82 27 55 5" fill="#fa7967"/>
    <path d="M55 5Q122 16 102 76L70 120H55Z" fill="#583672" opacity=".22"/>
    <Block x={55} y={135} w={16} h={15} light="#b8655b" shade="#91495b"/>
  </svg>;
}

function Bank({ right, kind }: {right: boolean; kind: string}) {
  const wild = ['river', 'garden', 'ice', 'rail'].includes(kind);
  const beacon = (kind === 'harbor' || kind === 'shore') && !right;
  const dome = kind === 'moon' || (right && kind === 'city');
  const arches = kind === 'temple' || kind === 'arcade' || (right && kind === 'town');
  const stone = kind === 'ice';
  const terrace = wild ? {face:stone ? '#e6fbff' : '#a9d899',light:stone ? '#9fcbe3':'#459592',shade:'#316484'} : {};
  return <svg aria-hidden="true" className={`bank ${right ? 'east' : 'west'}`} viewBox="0 0 380 540">
    <g transform={right ? 'translate(380 0) scale(-1 1)' : undefined}>
      <path d="M-20 410l270 -30 130 65 -250 62L0 480Z" fill="#162355" opacity=".15"/>
      <Block x={72} y={336} w={160} h={58} {...terrace}/>
      <Block x={218} y={369} w={72} h={40} {...terrace}/>
      <Block x={67} y={232} w={102} h={89} {...terrace}/>
      {wild ? <>
        {stone ? <Block x={52} y={170} w={62} h={55} {...terrace}/> : <>
          <Pine x={37} y={224} s={1.58}/><Pine x={95} y={248} s={1.18}/>
          <Pine x={67} y={262} s={.8} gold={kind === 'garden'} />
          <Pine x={164} y={340} s={1.28}/><Pine x={205} y={366} s={.86} gold/>
          <Pine x={246} y={378} s={.52}/>
        </>}
        <Block x={32} y={337} w={49} h={32} {...terrace}/>
      </> : <>
        {beacon ? <Beacon/> : arches && !right ? <Arcade/> :
          dome || arches ? <Observatory/> : <Spire x={88} y={229} scale={right ? .74 : .96}/>}

        {Array.from({length:10},(_,i) => <Block key={i} x={134+9*i} y={260+11*i} w={17} h={13} />)}
        <Pine x={38} y={338} s={1.05} gold/>
        <Pine x={78} y={361} s={.76} />
        <Pine x={114} y={355} s={.52} gold/>
        <Block x={242} y={349} w={16} h={24} />
        <Block x={242} y={330} w={13} h={19} light="#fff2ad" shade="#ffb170"/>
        <Block x={242} y={326} w={16} h={5} face="#ff9d79" light="#da635d" shade="#914266"/>
      </>}
      <Block x={right ? 299 : 149} y={467} w={28} h={13} {...terrace}/>
      <Block x={right ? 242 : 199} y={490} w={12} h={7} {...terrace}/>
    </g>
  </svg>;
}

function Mountains({snow}: {snow:boolean}) {
  return <svg className="horizon" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">
    {[0,1,2].map(i => <g key={i} transform={`translate(0 ${i*62})`}>
      <path d={`M0 400V${45+i*30}L150 145 281 ${60+i*26} 523 296 650 219 792 304 996 149 1067 198 1262 ${23+i*29} 1440 130V400Z`} fill="var(--ridge)" opacity={.2+i*.12} />
      <path d="M0 20l347 380H0zm1440 138l-82 -40 -277 282h359Z" fill="var(--deep)" opacity={.14+i*.09}/>
      {snow && i === 0 && <path fill="#ecffff" opacity=".78" d="M1192 86l70 -63 77 46 -55 -8 -22 20 -13 -15ZM219 100l62 -40 64 62 -55 -30 -18 14 -18 -14Z"/>}
    </g>)}
  </svg>;
}

export const Landscape = memo(function Landscape({ game }: {game:string}) {
  const [theme,kind] = worlds[game] ?? ['dusk','city'];
  const [top,mid,glow,surface,ridge,deep] = palettes[theme];
  const sky = kind === 'sky';
  return <div className={`landscape land-${kind}`} aria-hidden="true"
    style={{'--zenith':top,'--mist':mid,'--glow':glow,'--water':surface,'--ridge':ridge,'--deep':deep} as React.CSSProperties}>
    <div className="sun-disc" />
    <Mountains snow={sky || kind === 'ice'}/>
    {!sky && <div className="lake">
      {Array.from({length:42},(_,i) => <i key={i} style={{
        left: (i*37%97)+'%', top:((i*61 + (i*i%19)*7)%98)+'%', width: 8+(i*7%40),
        animationDelay: -i*.53+'s',
      }} />)}
    </div>}
    {[0,1,2,3,4].map(i=><div className="sky-wisp" key={i} style={{left: [4,18,72,84,63][i]+'%', top:[35,23,39,15,32][i]+'%',animationDelay:-i*6+'s'}}/>)}
    {kind === 'travel' && <Balloon/>}
    {!sky && <><Bank kind={kind} right={false}/><Bank kind={kind} right/></>}
    <div className="motes">
      {Array.from({length:30},(_,i) => <i key={i} style={{left:(i*47%100)+'%',top:(i*19%100)+'%',animationDelay:-i*.82+'s'}}/>)}
    </div>
  </div>;
});

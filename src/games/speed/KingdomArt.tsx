// Each model stands on the same diamond footprint, with its base centered at (0, 0).
export type Landmark = 'tower' | 'grove' | 'gate' | 'spire' | 'observatory';

function Plinth({ gold = false }: { gold?: boolean }) {
  return <>
    <path fill={gold ? '#cd6738' : '#706195'} d="M-32 -2L0 11 32 -2V4L0 18 -32 4Z"/>
    <path fill={gold ? '#ffae51' : '#e2a79e'} d="M-32 -2L0 11V18L-32 4Z"/>
    <path fill={gold ? '#fff498' : '#fff7de'} d="M0 -16L32 -2 0 12 -32 -2Z"/>
  </>;
}

function Pennant() {
  return <g stroke="none">
    <path d="M-1 -48V-74H1V-48" fill="#9a565f"/>
    <path className="pennant" d="M0 -73C10 -78 19 -66 32 -71L25 -65 30 -61C16 -58 11 -69 0 -64Z" fill="#ff5363"/>
  </g>;
}

// Also used at a larger scale in the library's stained-glass window.
export function GoldenPavilion() {
  return <>
    <Plinth gold/>
    <path d="M-23 -35V-4L0 6 23 -4V-35Z" fill="#ae4d41"/>
    <path d="M0 -32V6L23 -4V-35Z" fill="#753956"/>
    <path d="M-15 -11V-23L0 -17 15 -23V-11L0 -4Z" fill="#fab44d" stroke="none"/>
    <path d="M-22 -3V-36L0 -27V7L-4 5V-9Q-4 -17 -12 -23Q-18 -22 -18 -15V-1Z" fill="#fff6b7"/>
    <path d="M22 -3V-36L0 -27V7L4 5V-9Q4 -17 12 -23Q18 -22 18 -15V-1Z" fill="#ffb447"/>
    <path d="M-30 -37L0 -49 30 -37V-32L0 -19 -30 -32Z" fill="#ea7836"/>
    <path d="M-30 -37L0 -49 30 -37 0 -24Z" fill="#fff799"/>
    <path d="M0 -72C-3 -59 -23 -57 -23 -39L0 -30 23 -39C23 -57 3 -59 0 -72Z" fill="#ffb529"/>
    <path d="M0 -72C-8 -55 -16 -58 -15 -36L-5 -32Q-8 -51 0 -72Z" fill="#fff999" stroke="none"/>
    <path d="M0 -72Q11 -52 9 -34L23 -39C23 -57 3 -59 0 -72Z" fill="#ee742c" stroke="none"/>
    <path d="M0 -80L4 -74 0 -68 -4 -74Z" fill="#fff9b1"/>
  </>;
}

function Tower({ dome = false }: { dome?: boolean }) {
  return <>
    <Plinth/>
    <path d="M-21 -37L0 -41 21 -37V-4L0 6 -21 -4Z" fill="#ffdbb7"/>
    <path d="M0 -35L21 -37V-4L0 6Z" fill="#a67792"/>
    <path d="M-15 -14V-23Q-15 -30 -9 -27Q-6 -26 -6 -20V-10ZM6 3V-12Q6 -19 12 -21Q17 -22 17 -15V-2Z" fill="#4d416d"/>
    <path d="M-14 -16V-22Q-14 -27 -11 -26V-15Z" fill="#fff9b5"/>
    <path d="M-25 -39L0 -48 25 -39V-34L0 -23 -25 -34Z" fill="#bd8597"/>
    <path d="M-25 -39L0 -49 25 -39 0 -28Z" fill="#fff6d5"/>
    {dome ? <>
      <path d="M-21 -40A21 21 0 0 1 21 -40L0 -32Z" fill="#3bbabb"/>
      <path d="M0 -61Q11 -57 11 -36L21 -40A21 21 0 0 0 0 -61Z" fill="#25729a"/>
      <path d="M-15 -38Q-15 -55 0 -61Q-8 -56 -8 -36Z" fill="#8af2d7"/>
      <path d="M0 -73L4 -66 0 -59 -4 -66Z" fill="#ef9445"/>
    </> : <>
      <Pennant/>
      <path d="M-27 -39L0 -64V-27Z" fill="#ff8555"/>
      <path d="M27 -39L0 -64V-27Z" fill="#ce385e"/>
      <path d="M-27 -39L0 -64 -17 -35Z" fill="#ffaf63"/>
    </>}
  </>;
}

function Cypress({x,y,scale}: {x:number;y:number;scale:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-3 0V-23H3V0L0 2Z" fill="#804b61"/>
    <path d="M0 -69L-13 -33 -12 -16 0 -9 14 -17 13 -32Z" fill="#1c9b91"/>
    <path d="M0 -69L-13 -33 -12 -16 -5 -28Z" fill="#6edbb2"/>
    <path d="M0 -69L14 -31 14 -17 0 -9Z" fill="#205279"/>
    <path d="M0 -69L14 -31 5 -25 0 -9Z" fill="#137487"/>
  </g>;
}

function Grove() {
  return <>
    <Plinth/>
    <path d="M-26 -2L0 -13 26 -2 0 9Z" fill="#78bd93"/>
    <Cypress x={-8} y={-1} scale={1}/>
    <Cypress x={10} y={1} scale={.7}/>
    <Cypress x={-1} y={6} scale={.42}/>
  </>;
}

function Gate() {
  return <>
    <Plinth/>
    <g transform="translate(-2 -7) skewY(20)">
      <path d="M-22 9V-33H22V9H14V-7A12 12 0 0 0 -10 -7V9Z" fill="#715384"/>
      <path d="M-24 8V-37H17V8H9V-6Q9 -18 -4 -23Q-16 -18 -16 -6V8Z" fill="#faad82"/>
      <path d="M17 -37L29 -46V-1L17 8Z" fill="#a14d69"/>
      <path d="M-27 -38L-14 -47H31L20 -38Z" fill="#fffadf"/>
      <path d="M-27 -38H20V-31H-27Z" fill="#fff2bf"/>
      <path d="M20 -38L31 -47V-40L20 -31Z" fill="#c97882"/>
    </g>
    <path d="M-3 -63L4 -54 -3 -45 -10 -54Z" fill="#eb5060"/>
    <path d="M-3 -63L-10 -54 -3 -45Z" fill="#ffac5b"/>
  </>;
}

function Spire() {
  return <>
    <Plinth/>
    <path d="M-21 -6V0L0 9 21 0V-6L0 -15Z" fill="#9671be"/>
    <path d="M-21 -6L0 3 21 -6 0 -15Z" fill="#d1b2ef"/>
    <path d="M-14 -7L-9 -46 0 -68 9 -46 14 -7 0 -1Z" fill="#6461ac"/>
    <path d="M-14 -7L-9 -46 0 -42V-1Z" fill="#968ded"/>
    <path d="M-9 -46L0 -68 9 -46 0 -42Z" fill="#ffb254"/>
    <path d="M-9 -46L0 -68V-42Z" fill="#fff6a9"/>
    <path d="M0 -34L4 -27 0 -20 -4 -27Z" fill="#fff7dc"/>
  </>;
}

const models = {
  tower: <Tower/>, observatory: <Tower dome/>, grove: <Grove/>, gate: <Gate/>, spire: <Spire/>, pavilion: <GoldenPavilion/>,
};

export function Miniature({ kind }: {kind: Landmark | 'pavilion'}) {
  return <svg className="kingdom-model" viewBox="-50 -82 100 102" aria-hidden="true">
    {models[kind]}
  </svg>;
}

// The same foundation travels with the glass and covers the whole parcel.
// Towers face the camera independently of the deck's rotation.
function BridgeDeck({ vertical }: { vertical: boolean }) {
  return <>
    <svg className="estate-plan" viewBox="0 0 200 100" aria-hidden="true"
      style={vertical ? {width:'200%', height:'50%', left:'-50%', top:'25%', rotate:'90deg'} : undefined}>
      <path d="M6 18L19 5H181L194 18V82L181 95H19L6 82Z" fill="#575685"/>
      <path d="M6 14L18 2H182L194 14V78L182 90H18L6 78Z" fill="#fff0c4"/>
      <path d="M12 16L21 7H179L188 16V74L179 84H21L12 74Z" fill="#65ccd2"/>
      <path d="M46 26H154V65H46Z" fill="#a26a81"/>
      <path d="M52 68V58Q64 34 76 58V68M88 68V58Q100 34 112 58V68M124 68V58Q136 34 148 58V68" fill="#437a9e"/>
      <path d="M40 27H160V48H40Z" fill="#ffe1a0"/>
      <path d="M40 32H160V43H40Z" fill="#f4a36a"/>
      <path d="M62 37H138" stroke="#fff5ca" strokeWidth="2" strokeDasharray="6 3"/>
      <path d="M23 38L45 27 67 38 45 50ZM133 38L155 27 177 38 155 50Z" fill="#fff6ce"/>
      <path d="M84 76H104M66 72H78M119 70H136M84 17H110" stroke="#e1fff9" strokeWidth="2"/>
    </svg>
    {[0,1].map(i => <div className="bridge-end" key={i} style={vertical
      ? { top: (i * 50) + '%', height:'50%' }
      : { left: (i * 50) + '%', width:'50%' }}>
      <span className="kingdom-stand"><Miniature kind="tower"/></span>
    </div>)}
  </>;
}

function Palace() {
  return <>
    <svg className="estate-plan" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M3 13L13 3H87L97 13V87L87 97H13L3 87Z" fill="#614775"/>
      <path d="M3 10L12 1H88L97 10V83L88 92H12L3 83Z" fill="#ffefbd"/>
      <path d="M7 13L14 6H86L93 13V80L86 87H14L7 80Z" fill="#ca9ed7"/>
      <path d="M11 15L17 9H83L89 15V77L83 83H17L11 77Z" fill="#8b70ac"/>
      <path d="M50 5L91 46 50 86 9 46Z" fill="#f5cade"/>
      <path d="M42 59H58V94H42Z" fill="#fff3cd"/>
      <path d="M42 79H58M42 83H58M42 87H58M42 91H58" stroke="#bd7f8a" strokeWidth="1.6"/>
    </svg>
    <span className="kingdom-stand">
      <svg className="kingdom-model" viewBox="0 0 160 136" aria-hidden="true">
        <path d="M8 102L80 69 152 102 80 136Z" fill="#553960" opacity=".38"/>
        <path d="M26 65L80 47 134 65V108L80 129 26 108Z" fill="#ffc4a4"/>
        <path d="M80 85L134 65V108L80 129Z" fill="#c9758a"/>
        <path d="M24 66L80 42 136 66 80 91Z" fill="#fff1ce"/>
        <path d="M54 118V89Q63 73 72 94V125ZM89 125V95Q98 76 106 90V119Z" fill="#694274"/>
        {[-1,1].map(side => <g key={side} transform={`translate(80 0) scale(${side} 1) translate(53 0)`}>
          <path d="M-13 54H13V107L0 112 -13 107Z" fill="#ffdfb1"/>
          <path d="M0 60H13V107L0 112Z" fill="#c2829e"/>
          <path d="M-16 55L0 22 16 55 0 62Z" fill="#a66ac6"/>
          <path d="M0 22L16 55 0 62Z" fill="#5f4b9e"/>
          <path d="M-9 82V72Q-6 65 -3 73V84Z" fill="#664577"/>
          <path d="M0 13L3 21 0 27 -3 21Z" fill="#ffe792"/>
        </g>)}
        <path d="M49 46H111V68L80 82 49 68Z" fill="#ffe5b9"/>
        <path d="M80 49H111V68L80 82Z" fill="#d97188"/>
        <path d="M44 45L80 27 116 45 80 62Z" fill="#ffbd5a"/>
        <path d="M80 9C76 22 49 22 49 44L80 56 111 44C111 22 84 22 80 9Z" fill="#7461bb"/>
        <path d="M80 9Q66 34 69 52L49 44C49 22 76 22 80 9Z" fill="#c393ed"/>
        <path d="M80 9Q95 28 92 52L111 44C111 22 84 22 80 9Z" fill="#4b4491"/>
        <path d="M80 0L84 8 80 16 76 8Z" fill="#ffdc78"/>
      </svg>
    </span>
  </>;
}

export function EstateModel({ kind, vertical }: {kind:'bridge' | 'palace'; vertical:boolean}) {
  return kind === 'bridge' ? <BridgeDeck vertical={vertical}/> : <Palace/>;
}

// Paths line up with the next plot even across the different board sizes.
export function TownPaths({ index }: {index:number}) {
  return <svg className="kingdom-paths" aria-hidden="true" viewBox="0 0 100 100">
    <path fill="#ffebbc" d="M0 46H44V0H56V46H100V58H56V100H44V58H0Z"/>
    <path stroke="#edd09b" d="M0 52H100M50 0V100" strokeWidth="1.4" strokeDasharray="4 4"/>
    <path fill="#fff2cd" d="M50 21L82 52 50 81 18 52Z"/>
    <g transform={index % 3 === 0 ? 'translate(100 0) scale(-1 1)' : undefined}>
      <path fill="#429980" opacity=".45" d="M6 77L22 69 39 83 19 88Z"/>
      <path fill="#279879" d="M5 74L12 61 19 74 12 79Z"/>
      <path fill="#20756d" d="M12 61V79L19 74Z"/>
      <path fill="#61b978" d="M12 83L21 66 30 83 21 88Z"/>
      <path fill="#29866f" d="M21 66V88L30 83Z"/>
      <path fill="#ec9664" d="M85 23L90 18 95 23 90 28Z"/>
      <path fill="#fff3aa" d="M86 17L90 13 94 17V22L90 25 86 22Z"/>
    </g>
  </svg>;
}

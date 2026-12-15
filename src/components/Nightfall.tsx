import { Block, Constellation, Jewel, Koi, Sloop } from './Portal';

export function Nightfall() {
  return <div className="nightfall" aria-hidden="true">
    <svg className="mountains" viewBox="0 0 1600 420" preserveAspectRatio="none">
      <defs>
        <linearGradient id="haze" x2="0" y2="1">
          <stop stopColor="#64769c"/><stop offset="1" stopColor="#b0dad2"/>
        </linearGradient>
        <linearGradient id="foothills" x2="0" y2="1">
          <stop stopColor="#2e596b"/><stop offset="1" stopColor="#16263d"/>
        </linearGradient>
      </defs>
      <path fill="url(#haze)" opacity=".42" d="M0 125L230 318 397 188 557 335 760 149 860 242 921 189 1103 312 1340 85 1529 291 1600 230V420H0Z"/>
      <path fill="#bfc9cd" opacity=".26" d="M1340 85L1298 247 1157 294ZM760 149L755 288 643 255Z"/>
      <path fill="#a0c9cd" opacity=".39" d="M0 186L237 260 361 217 534 357 815 182 933 269 996 213 1105 297 1310 147 1377 204 1568 47 1600 78V420H0Z"/>
      <path fill="#508492" opacity=".65" d="M0 84L204 259 327 187 590 368 849 246 938 314 1049 244 1199 349 1436 100 1600 220V420H0Z"/>
      <path fill="#34586d" opacity=".55" d="M45 148L274 350 428 250 655 389 761 313 963 383 1149 248 1201 307 1476 92 1600 215V420H0Z"/>
      <path fill="url(#foothills)" d="M0 93L259 328 348 265 624 415 761 352 913 407 1027 322 1127 371 1300 250 1360 300 1600 86V420H0Z"/>
      <path fill="#182f48" d="M0 170L282 385 408 315 669 420H0ZM1620 102L1502 288 1442 226 1196 420H1600Z"/>
      <path fill="#0e1e32" d="M0 240L260 420H0ZM1330 420L1600 239V420Z"/>
    </svg>
    <div className="starlight">{Array.from({length:86},(_,i)=>
      <i key={i} style={{left:(i*41%103)+'%',top:((i*13+i*i*7)%89)+'%',animationDelay:-i*.37+'s'}}/>
    )}</div>
  </div>;
}

function Lantern({x,y}:{x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    <Block w={11} h={12} top="#fff4c5" left="#fab7a5" right="#757ea6"/>
    <Block w={7} h={14} y={-14} top="#ffd09c" left="#ffeaa7" right="#ffac70"/>
    <Block w={10} h={3} y={-16} top="#ffb38d" left="#e98175" right="#bc606f"/>
  </g>;
}

export function FeatureModel({game}:{game:string}) {
  const pond = game === 'pond-watch';
  const stars = game === 'constellations';
  return <svg viewBox="0 0 500 365" className="feature-model" aria-hidden="true">
    <defs>
      <linearGradient id="pool" x2="1" y2=".65">
        <stop stopColor={stars?'#9983e7':'#9cfae6'}/><stop offset="1" stopColor={pond?'#23c78c':stars?'#434696':'#3cb3d4'}/>
      </linearGradient>
    </defs>
    <path className="crescent" fill="#fff9dc" d="M320 40A101 101 0 1 0 160 192A111 111 0 0 1 320 40"/>
    <g className="suspended">
      <path d="M110 211L250 141 390 211 250 281Z" fill="#a2f1ff" opacity=".2"/>
      <Block x={250} y={237} w={84} h={33} top="#f9dbb1" left="#957aa0" right="#46608e"/>
      <path d="M181 272l13 6v-14q-6 -14 -13 -7ZM202 282l13 7v-15q-6 -14 -13 -6ZM307 278l12 -6v-15q-6 -6 -12 7Z" fill="#303657"/>
      <Block x={250} y={213} w={112} h={20} top="#fff6da" left="#ffbeac" right="#8187bb"/>
      <Block x={250} y={204} w={121} h={9} top="#ffedbc" left="#ffd5be" right="#a4ace0"/>
      <path d="M139 204L250 149 361 204 250 260Z" fill="url(#pool)"/>
      <path d="M141 204L250 149 358 203" fill="none" stroke="#48769f" opacity=".7" strokeWidth="4"/>
      <path d="M171 213l33 -17 82 -4 36 13 -71 30Z" fill="#1c466d" opacity=".28"/>
      {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${255+5*i} ${263+5*i})`}>
        <path d="M0 0L22 -11 27 -8.5 5 2.5Z" fill="#ffebce"/>
        <path d="M0 0L5 2.5V10L0 7.5Z" fill="#ee9786"/>
        <path d="M5 2.5L27 -8.5V-6L5 5Z" fill="#a79aca"/>
      </g>)}
      <Block x={322} y={308} w={24} h={14}/>
      <Block x={129} y={260} w={18} h={14}/>
      <Block x={99} y={284} w={11} h={9}/>
      <Block x={145} y={302} w={7} h={8}/>
      <Lantern x={133} y={203}/><Lantern x={366} y={204}/>
      <g fill="none" stroke="#e6ffef" strokeWidth="2" opacity=".9">
        <path d="M204 223l38 18 32 -16M162 202l19 -9M190 218l11 5M283 232l45 -22M253 245l10 -5"/>
      </g>
      <g className="model-piece" key={game} transform="translate(250 212)">
        {pond ? <g transform="scale(2.05)" stroke="#69374f" strokeWidth=".7"><Koi/></g> :
        stars ? <g transform="scale(2.12)"><Constellation/></g> :
        <g transform="scale(1.77)" stroke="none"><Sloop/></g>}
      </g>
    </g>
    {[[79,134,3],[332,87,4],[401,164,2],[109,187,2],[398,258,5],[158,45,2],[358,134,2],[201,313,3],[92,92,4],[296,61,2]].map(([x,y,r])=>
      <Jewel key={x} x={x} y={y} r={r} color={r>3?'#ffe199':'#ccfff2'}/>)}
  </svg>;
}

import { memo } from 'react';
import './kingdom.css';

function Palace({east = false}: {east?: boolean}) {
  return <svg viewBox="0 0 340 510" className={east ? 'kingdom-east' : 'kingdom-west'}>
    <g transform={east ? 'translate(340 0) scale(-1 1)' : undefined}>
      <path d="M-20 350V130L40 160V350M52 350V173L70 182V350" fill="#805ca1"/>
      <path d="M-20 172L145 252V365H124V302Q124 277 102 269T80 280V358H60V269Q60 246 38 236T15 251V351H-20Z" fill="#624e91"/>
      <path d="M-20 172L20 152 177 231 145 252Z" fill="#f8b2bb"/>
      <path d="M145 252L177 231V354L145 365Z" fill="#a477ac"/>
      <path d="M14 145V132L77 163V176ZM75 160V104H85V165Z" fill="#624e91"/>
      <path d="M69 156L53 148V115Q53 94 39 87T25 99V135L12 129V40L69 68Z" fill="#865e9e"/>
      <path d="M69 156V68L121 42V130L110 136V99Q110 80 96 87T82 113V150Z" fill="#ec9dae"/>
      <path d="M6 48L68 79 127 49V38H6Z" fill="#f9b6b2"/>
      <path d="M6 38L68 -40V69Z" fill="#5d4989"/>
      <path d="M127 38L68 -40V69Z" fill="#ad71a7"/>
      <path d="M68 -35V-84" stroke="#ffdab6" strokeWidth="3"/>
      <path className="pennant" d="M70 -84C106 -88 111 -58 167 -69C125 -42 108 -75 70 -61Z" fill="#ef899a"/>
      <path d="M116 203L155 181 198 202 158 225Z" fill="#fec3b1"/>
      <path d="M116 203L158 225V380L116 362Z" fill="#655192"/>
      <path d="M158 225L198 202V355L158 380Z" fill="#bd83ac"/>
      <path d="M141 199V155L154 107 167 155V199L155 206Z" fill="#69528e"/>
      <path d="M177 200V162L186 133 194 162V200L186 204Z" fill="#865d98"/>
      {Array.from({length:11},(_,i)=><g key={i} transform={`translate(${170+i*8} ${230+i*9})`}>
        <path d="M0 0L28 -14 37 -9 9 5Z" fill="#ffc6b9"/>
        <path d="M0 0L9 5V120L0 115Z" fill="#745293"/>
        <path d="M9 5L37 -9V-1L9 13Z" fill="#c683ae"/>
      </g>)}
      <path d="M0 280L75 316 115 294 234 351 306 386 255 410 0 485Z" fill="#5b478b"/>
    </g>
  </svg>;
}

export const KingdomSky = memo(function KingdomSky() {
  return <div className="kingdom-sky" aria-hidden="true">
    <div className="kingdom-stars">
      {Array.from({length:64},(_,i)=><i key={i} style={{
        left: (i*47%101)+'%', top: ((i*i*11+i*13)%89)+'%', animationDelay: -i*.47+'s',
      }}/>)}
    </div>
    <svg className="kingdom-moon" viewBox="0 0 160 160">
      <circle cx="80" cy="80" r="72" fill="none" stroke="#ffe5cd" strokeWidth=".7" opacity=".36" strokeDasharray="145 12 25 9"/>
      <path d="M95 23A59 59 0 1 0 137 96A52 52 0 1 1 95 23Z" fill="#fff5d0"/>
      <path d="M107 49L110 62 119 66 110 69 107 83 104 69 95 66 104 62ZM133 25L135 32 142 34 135 36 133 43 131 36 124 34 131 32Z" fill="#fff5c1"/>
    </svg>
    <svg className="kingdom-peaks" viewBox="0 0 1440 800" preserveAspectRatio="none">
      <defs>
        <linearGradient id="distant-peaks" x2="0" y2="1">
          <stop stopColor="#9174bb"/><stop offset="1" stopColor="#ffb8ad"/>
        </linearGradient>
        <linearGradient id="near-peaks" x2="0" y2="1">
          <stop stopColor="#7559a6"/><stop offset="1" stopColor="#e99eba"/>
        </linearGradient>
      </defs>
      <path fill="url(#distant-peaks)" d="M0 198L94 282 186 222 443 458 682 318 918 451 1163 252 1228 310 1440 167V628H0Z"/>
      <path fill="#ffcebd" opacity=".42" d="M186 222L443 458 255 351ZM1163 252L918 451 1064 382Z"/>
      <path fill="url(#near-peaks)" d="M0 315L85 353 141 306 357 503 656 604 876 613 1208 433 1340 323 1440 364V700H0Z"/>
      <path fill="#866cb2" opacity=".7" d="M0 315L349 594 0 506ZM1440 283L1116 600 1440 493Z"/>
    </svg>
    <Palace/><Palace east/>
    <div className="kingdom-mist"/>
    {['far','near'].map(layer=><svg className={`kingdom-clouds ${layer}`} key={layer} viewBox="0 0 1440 240" preserveAspectRatio="none">
      <path d="M0 28H166Q202 28 212 55H398Q427 55 448 80H553Q566 80 592 102H810Q835 81 864 81H1004Q1025 58 1086 58H1222Q1248 34 1290 34H1440V240H0Z"/>
      <path d="M85 7H412L250 13ZM1440 18H1011L1310 10ZM710 49H443L525 44Z"/>
    </svg>)}
    <div className="kingdom-glints">
      {Array.from({length:18},(_,i)=><i key={i} style={{left:(i*37%97)+'%',top:(i*19%41+57)+'%',animationDelay:-i*.92+'s'}}/>)}
    </div>
  </div>;
});

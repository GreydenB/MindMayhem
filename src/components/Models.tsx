// Small silhouettes for the puzzles with moving or recolorable pieces.
export function Depot({color}: {color:string}) {
  return <>
    <path d="M-8 5L0 10 9 5 1 0Z" fill="#385471" opacity=".23"/>
    <path d="M-6 4V-4L0-9 6-4V4L0 7Z" fill="#fff1cd"/>
    <path d="M0 7V-9L6-4V4Z" fill="#ddb2ac"/>
    <path d="M-7 -4L-1 -8 7 -4 1 0Z" fill={color}/>
    <path d="M-7-4L-4-11 3-8 1 0Z" fill={color}/>
    <path d="M1 0L3-8 8-4Z" fill={color}/>
    <path d="M1 0L3-8 8-4Z" fill="#292248" opacity=".27"/>
    <path d="M-4 5V0Q-2-2 -1 1V6Z" fill="#50415c"/>
    <path d="M2 1L5-.5V2L2 3.5Z" fill={color}/>
    <path d="M-4-10V-16" stroke="#534568" strokeWidth=".6"/>
    <path d="M-4-16h6l-2 1.5 2 1.5h-6Z" fill={color}/>
  </>;
}

export function SteamTrain({ color }: {color:string}) {
  return <g strokeLinejoin="round">
    <rect x="-9" y="-5.5" width="17" height="11" rx="2" fill="#283552" stroke="#fffadf" strokeWidth=".75"/>
    <rect x="-8" y="-5" width="6" height="10" rx="1" fill={color}/>
    <rect x="-1" y="-4" width="8" height="8" rx="1.6" fill={color}/>
    <path d="M-7 -4H-3M0 -2.8H5" stroke="white" strokeWidth=".9" opacity=".55"/>
    <path d="M-8 3H-2V5H-8ZM-1 2H7V4H-1Z" fill="#22264a" opacity=".23"/>
    <circle cx="4" r="2" fill="#303246" stroke="#fff9cb" strokeWidth=".55"/>
    <path d="M8 -2L10 0 8 2Z" fill="#fff3ad"/>
    {[0,1,2].map(i=><circle key={i} className="engine-puff" cx="4" r="1.9" fill="white" style={{animationDelay:-.4*i+'s'}}/>)}
  </g>;
}

export function Bag({color}: {color:string}) {
  return <svg viewBox="0 0 48 46" width="40" aria-hidden="true">
    <path d="M16 13V7Q16 4 19 4H29Q32 4 32 7V13" fill="none" stroke="#ffda9b" strokeWidth="4"/>
    <rect x="2" y="11" width="44" height="31" rx="6" fill={color}/>
    <path d="M4 35H41V12Q46 12 46 17V36Q46 42 39 42H9Q3 42 3 36Z" opacity=".24" fill="#311956"/>
    <path d="M13 11V41M34 11V41" stroke="#33335a" strokeWidth="5" opacity=".5"/>
    <path d="M10 22H16M31 22H37" stroke="#ffe79b" strokeWidth="5"/>
  </svg>;
}

export function Carp({color, catfish}: {color:string;catfish:boolean}) {
  return <g className="carp">
    <path d="M-4 0L-10 -3Q-8 0 -10 3Z" fill={color}/>
    <path d="M3 0L-1 -5 3 -4 4 0 3 4 -1 5Z" fill={catfish ? color : '#fff5ce'}/>
    <path d="M-7 0Q1 -6 6 -2Q9 0 6 2Q1 6 -7 0" fill={catfish ? '#283855' : '#fffbe5'}/>
    <path d="M-5 0Q-2 -4 1 -2Q-1 0 1 2Q-2 4 -5 0M3-3Q7-3 7 0Q7 3 3 3Q5 0 3-3" fill={color}/>
    <path d="M-6 0Q1 6 7 1L7 0Z" fill="#453261" opacity=".17"/>
    {catfish && <path d="M6-1Q10-5 11-3M6 1Q10 5 11 3" stroke="#ffe3b7" strokeWidth=".5" fill="none"/>}
    <circle cx="5" cy="-1.6" r=".48" fill="#212137"/><circle cx="5" cy="1.6" r=".48" fill="#212137"/>
  </g>;
}

// Shared silhouettes for the distant settlements. Each origin sits on the ground.
function Cottage({ snow = false }: { snow?: boolean }) {
  return (
    <>
      <path fill="#b78376" d="M-77 0V-56L5-74H43V-5L-16 5Z" />
      <path fill="#f5d3ac" d="M-16 5V-53L13-91 43-55V1Z" />
      <path fill="#4a314f" opacity=".42" d="M-77-56L-16-58 13-91 43-55V-45L13-77-16-42-77-40Z" />
      <path fill="currentColor" d="M-85-54L-53-90 13-95-16-55Z" />
      <path
        fill={snow ? '#e5f5ff' : '#ffd1a0'}
        opacity={snow ? 1 : 0.23}
        d="M-85-54L-53-90 13-95-18-58-37-58-44-55Z"
      />
      <path fill="#533c51" d="M-85-54L-19-57 12-96 52-54 44-54 13-86-15-51-85-50Z" />
      <path fill={snow ? 'white' : '#ffbf87'} d="M-21-57L13-96 52-54 13-90-15-57Z" />
      <path fill="#fed6b8" d="M-59-72V-102H-46V-82Z" />
      <path fill="#a07673" d="M-59-72L-67-75V-102H-59Z" />
      <path fill="#804551" d="M-69-100H-44V-106H-69Z" />
      <path fill="#5e3d54" d="M-62-16V-39H-48V-15ZM-37-12V-33Q-29-45-22-33V-11ZM1-16V-40H26V-16Z" />
      <path fill="#ffb34f" d="M-59-19V-36H-55V-19ZM-53-19V-36H-50V-19ZM4-18V-37H12V-18ZM15-18V-37H23V-18Z" />
      <path fill="#ffec83" d="M4-18V-31H12V-18ZM15-18V-31H23V-18Z" />
      <path fill="#55334a" opacity=".22" d="M-77-10L-16-7 43-10V1L-16 6-77 0Z" />
    </>
  );
}
function Church({ snow }: { snow: boolean }) {
  return (
    <>
      <path fill="#bc8e7b" d="M-113 0V-77L63-96V-2L-9 10Z" />
      <path fill="#ffdfb8" d="M-9 10V-77L47-149 106-75V4Z" />
      <path fill={snow ? '#b7cce4' : '#985044'} d="M-124-77L-51-139 47-149-9-78Z" />
      <path fill="#703e46" opacity=".32" d="M-119-78L47-149-9-76Z" />
      <path fill="#723f3a" d="M-124-77L-9-80 47-151 112-76 102-70 47-129-9-66-124-71Z" />
      <path fill="#ffe1b6" d="M-19-76L47-155 113-77 108-72 47-142-12-69Z" />
      <path fill="#735157" d="M20-54V-74Q20-95 47-114Q74-95 74-74V-54ZM23 6V-18Q23-36 47-46Q71-36 71-18V6Z" />
      <path fill="#ae663a" d="M29 6V-20Q29-32 47-40Q65-32 65-18V6Z" />
      <path fill="#ffd375" d="M26-60V-77Q26-92 47-105Q68-92 68-77V-60Z" />
      <path
        d="M26-60Q26-97 47-79Q68-97 68-60M47-90V-60M35-77V-60M59-77V-60M47-40V6"
        stroke="#9f5436"
        strokeWidth="3"
        fill="none"
      />
      <circle cx="47" cy="-92" r="7" fill="#ff973b" stroke="#c5633e" strokeWidth="2" />
      <path
        fill="#ffb759"
        stroke="#704145"
        strokeWidth="4"
        d="M-95-22V-47Q-95-55-88-59Q-81-55-81-47V-21ZM-67-19V-45Q-67-54-60-57Q-53-54-53-45V-18ZM-39-16V-44Q-39-52-32-56Q-25-52-25-44V-15Z"
      />
      <path fill="#ad7c73" d="M-86-104V-163L-33-169V-115L-55-105Z" />
      <path fill="#ffdbb1" d="M-55-105V-163L-26-169V-125Z" />
      <path fill="#693d3c" d="M-94-157L-56-237-19-160-55-155Z" />
      <path fill={snow ? '#e6f7ff' : '#cf7151'} d="M-55-155L-56-237-19-160Z" />
      <path
        fill="#ffd27b"
        d="M-58-231V-255H-54V-231ZM-65-249H-47V-245H-65ZM44-153V-174H49V-153ZM39-169H54V-165H39Z"
      />
      <path
        fill="#ffbd55"
        stroke="#664045"
        strokeWidth="3"
        d="M-79-126V-140L-72-149-65-140V-126ZM-49-126V-140L-41-149-33-140V-126Z"
      />
      <path fill="#ffe0b5" d="M-16 9V-71L-8-88 0-70V9ZM95 5V-71L103-88 111-70V5Z" />
      <path fill="#c99c85" d="M16 1H79L91 12H4Z" />
      <path stroke="#ffe6c3" strokeWidth="2" d="M13 4H81M9 8H86" />
    </>
  );
}
function Tower() {
  return (
    <>
      <path fill="#b78b7e" d="M-30 0V-133H29V-7Z" />
      <path fill="#ffe0b9" d="M0 0V-133H31V-5Z" />
      <path fill="#805d65" d="M-30-103L30-108V-133H-30Z" />
      <path fill="#f1be97" d="M-35-137H35V-119L0-113-35-119Z" />
      <path fill="#38365c" d="M-40-133L0-222 40-133 0-127Z" />
      <path fill="#6b6794" d="M0-222L40-133 0-127Z" />
      <path stroke="#ffcb80" strokeWidth="2" d="M0-222V-248" />
      <path fill="#de5d57" d="M0-248L30-239 0-233Z" />
      <path
        fill="#ffc95c"
        stroke="#77535a"
        strokeWidth="3"
        d="M-20-80V-93L-15-98-10-93V-80ZM10-81V-94L16-99 22-94V-81ZM10-38V-51L16-56 22-51V-38Z"
      />
    </>
  );
}
function Lighthouse({ light }: { light: string }) {
  return (
    <>
      <path fill="#fde0bb" d="M-35 0L-16-151H16L35 0Z" />
      <path fill="#946d74" d="M-35 0L-16-151H0L-4 0Z" />
      <path fill="#bf4f49" d="M-24-88L-20-119H20L24-88ZM-32-28L-28-59H28L32-28Z" />
      <path fill="#6c3854" d="M-24-88L-20-119H0L-2-88ZM-32-28L-28-59H-2L-3-28Z" />
      <path fill="#373353" d="M-30-153H30L21-142H-21ZM-23-181L0-208 23-181ZM0-109V-122H8V-109Z" />
      <path
        fill="#ffec88"
        stroke="#6b493c"
        strokeWidth="4"
        d="M-18-181H18V-153H-18ZM-7-181V-153M7-181V-153"
      />
      <circle cy="-167" r="84" fill={light} />
    </>
  );
}
function Bridge() {
  return (
    <>
      <path
        fill="#705666"
        d="M0 2V-74Q169-95 368-79V-3L344 6Q349-61 298-55Q253-49 256 4L227 9Q222-59 175-53Q127-51 131 7L99 10Q96-47 48-44Q16-36 20 3Z"
      />
      <path
        fill="#c19788"
        d="M0 1V-69Q168-90 366-74V-5L353 5Q351-53 311-54Q266-53 267 7L226 9Q226-54 181-55Q141-55 141 9L98 10Q98-47 61-47Q24-47 24 4Z"
      />
      <path stroke="#ffd8ad" strokeWidth="7" fill="none" d="M-1-73Q175-95 372-77" />
      <path
        stroke="#eac3a0"
        strokeWidth="9"
        fill="none"
        d="M20-7C22-66 99-69 102-4M137-6C137-75 229-80 231-5M263-8C264-72 350-75 358-9"
      />
      <path fill="#9e796e" d="M-9-83H14V2L-9-8ZM350-86H373V-5H350Z" />
      <path fill="#ffe0b4" d="M-13-88H18V-80H-13ZM345-91H377V-83H345Z" />
    </>
  );
}
export function Village({ id, snow }: { id: string; snow: boolean }) {
  const light = 'url(#' + id + 'light)';
  return (
    <defs>
      <radialGradient id={id + 'light'}>
        <stop stopColor="#ffffc1" />
        <stop offset=".26" stopColor="#ffb335" stopOpacity=".6" />
        <stop offset="1" stopColor="#ff8d40" stopOpacity="0" />
      </radialGradient>
      <g id={id + 'fir'}>
        <path fill="#573d45" d="M-4-39H4V0H-4Z" />
        <path
          fill="currentColor"
          d="M0-115L-21-62-14-65-30-29-21-31-36-10 0-14 33-9 21-31 30-29 13-66 20-62Z"
        />
        <path fill="#121c39" opacity=".44" d="M0-115L-21-62-14-65-30-29-21-31-36-10 0-14Z" />
        <path fill="#dffba1" opacity=".15" d="M0-115L17-65 9-68 24-32 8-39 30-12 0-22Z" />
        {snow && <path fill="#daefff" d="M0-115L-21-62-1-75 20-62ZM-15-62L-30-29 0-45 30-29 15-62 1-55Z" />}
      </g>
      <g id={id + 'stone'}>
        <path fill="currentColor" d="M-46 0L-25-27 6-34 36-19 49 0Z" />
        <path fill="#ffebd4" opacity=".34" d="M-25-27L6-34 36-19 10-13Z" />
        <path fill="#151733" opacity=".32" d="M-46 0L-25-27 10-13-4 0Z" />
        <path fill={snow ? '#d7faff' : '#ffe2bf'} opacity={snow ? 1 : 0.46} d="M-25-27L6-34 10-13Z" />
      </g>
      <g id={id + 'bush'}>
        <path fill="currentColor" d="M-35-4L-31-19-20-22-16-31 6-41 18-32 21-21 32-17 37-6 27 0-20 1Z" />
        <path fill="#ffe99b" opacity=".32" d="M6-41L18-32 1-27-16-31ZM1-27L21-21 11-12ZM32-17L37-6 20-3Z" />
        <path fill="#16253d" opacity=".34" d="M-35-4L-31-19-11-11-16-31 1-27-3-12 11-12 27 0-20 1Z" />
      </g>
      <g id={id + 'oak'}>
        <path d="M-100 0L-45 -11 50 -4 33 6 -40 9Z" fill="#1d2232" opacity=".26" />
        <path
          fill="#6a3d47"
          d="M-28 0L-12-10-5-46-20-73-58-88-26-89-42-124-11-84 1-72 13-126 14-89 56-118 41-88 10-62 5-39 14-7 29 0Z"
        />
        <path fill="#a2644a" d="M0-53L25-88 10-62 5-39 14-7 29 0 6-4Z" />
        <use href={'#' + id + 'bush'} transform="translate(-39 -87) scale(1.36)" />
        <use href={'#' + id + 'bush'} transform="translate(41 -92) scale(1.21)" />
        <use href={'#' + id + 'bush'} transform="translate(-2 -108) scale(1.55)" />
        <use href={'#' + id + 'bush'} transform="translate(6 -79) scale(1.1)" />
      </g>
      <g id={id + 'lamp'}>
        <path fill="#603c47" d="M-3 0V-67H22V-53H18V-63H3V0Z" />
        <path fill="#ffe898" stroke="#663d3f" strokeWidth="3" d="M11-53H29L26-36H14Z" />
        <circle className="wick" cx="20" cy="-45" r="34" fill={light} />
      </g>
      <g id={id + 'house'}>
        <path d="M-130 0L-55 -15 43 1 -37 11Z" fill="#171b38" opacity=".29" />
        <Cottage snow={snow} />
        <circle cx="13" cy="-27" r="32" fill={light} opacity=".47" />
      </g>
      <g id={id + 'church'}>
        <path d="M-161 0L-71 -19 113 0 48 17 -60 13Z" fill="#281c38" opacity=".32" />
        <Church snow={snow} />
        <circle cx="48" cy="-73" r="52" fill={light} opacity=".52" />
        <circle cx="-52" cy="-135" r="30" fill={light} opacity=".31" />
      </g>
      <g id={id + 'tower'}>
        <Tower />
      </g>
      <g id={id + 'beacon'}>
        <Lighthouse light={light} />
      </g>
      <g id={id + 'bridge'}>
        <Bridge />
      </g>
      <g id={id + 'castle'}>
        <path d="M-144 0L-86 -11 115 -5 100 9 -29 11Z" fill="#281c38" opacity=".42" />
        <use href={'#' + id + 'tower'} transform="translate(10 -16) scale(1.16)" />
        <use href={'#' + id + 'house'} transform="translate(4 -6) scale(1.4)" color="#494374" />
        <path fill="#c39484" d="M-99 0V-86H102V0Z" />
        <path fill="#674657" d="M-24 0V-42Q0-72 24-42V0Z" />
        <path stroke="#f6c49e" strokeWidth="14" strokeDasharray="18 9" d="M-100-89H102" />
        <use href={'#' + id + 'tower'} x="-89" />
        <use href={'#' + id + 'tower'} x="87" transform="translate(15 0) scale(.8)" />
      </g>
    </defs>
  );
}

import { memo, useId } from 'react';
import { MiniatureIcon, TierBadge, toneFor } from './Portal';
import { StainedGlass } from './StainedGlass';
import { Panorama } from './Landscape';

export const Nightfall = memo(function Nightfall() {
  return (
    <div className="nightfall" aria-hidden="true">
      <Panorama game="checkmate" />
    </div>
  );
});

function Lantern({ light }: { light: string }) {
  return (
    <g>
      <path fill="none" stroke="#442d39" strokeWidth="4" d="M180 90L168 85Q158 82 158 92V105" />
      <path
        fill="#4b2b31"
        d="M154 100H162V106L178 120 173 122 169 148 158 162 147 148 143 122 138 120 154 106Z"
      />
      <path fill="#ad5722" d="M154 107L138 120 156 115 178 120 162 107Z" />
      <path fill="#fff9ad" d="M146 123L155 121 157 145 150 144ZM159 121L170 123 166 144 160 145Z" />
      <circle className="wick" cx="158" cy="133" r="69" fill={light} />
    </g>
  );
}

function PotteryShop({ light }: { light: string }) {
  return (
    <g>
      <path fill="#89605a" d="M451 9H501L509 102H451Z" />
      <path fill="#bd8470" d="M451 9H483V87H451Z" />
      <path fill="#da9c7d" d="M446 9H491V22H446Z" />
      <path fill="#694957" d="M491 9L507 19V31L491 22Z" />
      <path fill="#bc8260" d="M77 310V97L300-19 532 113V310Z" />
      <path fill="#674349" d="M517 118L564 132V302H517Z" />
      <path fill="#9e6956" d="M78 131L164 82 134 135 107 199 77 220ZM467 70L525 126V195Z" />
      <path fill="#543442" d="M46 115L300-32 596 126 594 146 300-2 48 135Z" />
      <path fill="#664e62" d="M46 115L300-40 596 126 569 133 301-20 69 122Z" />
      <path fill="#a06e69" d="M48 115L215 14 140 85 69 122ZM428 32L541 95 521 106Z" />
      <path fill="#7c4938" d="M67 122H85V157H76ZM526 105L539 115 526 179 514 168Z" />
      <g transform="translate(-20 0)">
        <path fill="#5c3830" d="M106 260V167L125 139H154L175 167V260Z" />
        <path fill="#a45e30" d="M106 197H177V205H106Z" />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? 'translate(-28 18) scale(1.2)' : undefined}>
            <path fill="#b16840" d="M130 197Q108 179 131 168L128 160H151L148 168Q172 178 150 197Z" />
            <path fill="#ecab69" d="M130 197L124 178 131 168H147L154 178 149 187Z" />
            <path fill="#ffd99d" d="M124 178L131 168H147L139 178ZM126 161V157H153V161Z" />
          </g>
        ))}
      </g>
      <path fill="#d89a71" d="M75 259H185V309H75Z" />
      <g transform="translate(10 0)">
        <path fill="#d89a71" d="M441 253V192L461 153 464 110H497L499 157 526 188V253Z" />
        <path fill="#a96543" d="M441 222V192L475 153 499 157 526 188 478 169Z" />
        <path fill="#69342a" d="M442 254V206Q442 191 477 171Q513 191 513 209V254Z" />
        <path
          fill="#fa7320"
          d="M461 248Q446 227 462 215Q460 226 469 224Q458 202 481 187Q474 202 487 208T495 230L503 219Q505 237 493 248Z"
        />
        <path fill="#fff58a" d="M468 248Q457 237 471 223Q472 236 479 231L481 211Q506 240 486 248Z" />
        <path fill="#532327" d="M452 245L499 242V251H452ZM444 251H525V261H444Z" />
        <circle cx="476" cy="228" r="99" fill={light} className="wick" />
      </g>
    </g>
  );
}
function Loggia({
  night,
  roof,
  wood,
  light,
}: {
  night: boolean;
  roof: boolean;
  wood: boolean;
  light: string;
}) {
  return (
    <>
      {roof && (
        <>
          <path fill="#754850" d="M132 52L300-20 469 50 446 105V144H144V111Z" />
          <path fill="#513342" d="M150 45L300-20 453 44 447 85 386 49 355 103 159 92Z" />
          <path fill="#654048" d="M116 59L145 47 171 111 144 139ZM426 103L460 47 482 59 442 138Z" />
          <path fill="#463345" d="M101 51L300-49 497 44 489 64 304-12 108 70Z" />
          <path fill="#514769" d="M101 51L213-23H417L497 44 477 51 303-21 124 58Z" />
          <path fill="#77709a" d="M102 51L220-20 169 39ZM416-23L497 44 453 23Z" />
        </>
      )}
      {[-1, 1].map((side) => (
        <g key={side} transform={side === -1 ? 'translate(600 0) scale(-1 1)' : undefined}>
          <path fill="#675270" d="M158 286V119L211 28 300-36 301 285Z" />
          <g transform={wood ? 'translate(28 0)' : undefined}>
            <path fill="#463a51" d="M136 287V130L190 83V287Z" />
            <path fill="#986862" d="M131 285V147H169V285Z" />
            <path fill="#d89770" d="M148 285V144H178V285Z" />
            <path fill="#895953" d="M124 149V135L150 131 180 134V148Z" />
            <path fill="#f4b27e" d="M124 135L149 130 180 134 175 142H124Z" />
          </g>
          <path fill="#573e49" d="M166 267V143Q166 64 300-16L301 261Z" />
          <path fill="#93635c" d="M169 257V140Q169 61 300-8V268Z" />
          <path fill="#f3b57c" d="M169 144Q166 65 300-8V9Q195 71 191 147Z" />
          <path
            fill="#d68a63"
            d="M171 122L196 118 189 151H169ZM195 66L213 79 244 49 229 37ZM266 12L277 25 300 9V-8Z"
          />
          <path fill="#b27054" d="M170 257V140H191V257Z" />
          <path fill="#d18a60" d="M170 257V212H191V257ZM171 192V152H190V192Z" />
          <path fill="#423046" d="M188 259V149Q188 68 300 7V259Z" />
          <path fill="#ffce8f" d="M165 142L192 145 194 155H165Z" />
          <path
            fill="#fff1b4"
            opacity=".42"
            d="M170 153L181 154V252L170 216ZM170 142Q163 67 300-8Q177 60 175 143Z"
          />
          <path fill="#512d40" opacity=".39" d="M170 224L190 201V246H170ZM216 77L200 115 187 123Z" />
          {night && <path fill="#514d92" opacity=".38" d="M129 285V140L180 61 299-25V259Z" />}
        </g>
      ))}
      <path opacity=".29" fill="#272044" d="M300-8Q431 61 431 140V263H404V150Q399 80 300 9Z" />
      {!wood && (
        <>
          <Lantern light={light} />
          {night && (
            <g transform="translate(600 0) scale(-1 1)">
              <Lantern light={light} />
            </g>
          )}
        </>
      )}
    </>
  );
}

function Display({ wood, sea }: { wood: boolean; sea: boolean }) {
  return (
    <>
      <path fill="#786076" d="M19 310L140 251H461L610 310Z" />
      <path fill="#c18377" d="M19 310L140 251H461L550 292 307 310Z" />
      <path fill="#f1b982" d="M75 310L174 251H260L207 290ZM333 310L401 258 454 310Z" />
      <path fill="#574059" opacity=".71" d="M15 310L212 261 590 310Z" />
      {wood ? (
        <g>
          <path fill="#633428" d="M185 310L197 260H235V310ZM360 310V264H399L412 310Z" />
          <path fill="#b26434" d="M196 310L204 263H223L218 310ZM362 310V264H380L387 310Z" />
          <path fill="#683122" d="M156 259L200 240H413L446 259V276H156Z" />
          <path fill="#e58e49" d="M156 259L200 240H413L446 259Z" />
          <path fill="#a45225" d="M156 262H413V273H156Z" />
          <path fill="#ffdbac" d="M165 298L177 258 218 241H244L211 259 202 306Z" />
          <path fill="#c78165" d="M165 298L177 258 191 258 185 301ZM190 303L203 260 202 306Z" />
        </g>
      ) : (
        <>
          <path fill="#6e4d5b" d="M115 310V298L148 266H456L486 291V310Z" />
          <path fill="#c88d75" d="M115 298L148 266H456L486 291 409 300H175Z" />
          <path fill="#f6bc84" d="M146 271L230 256H368L450 271 376 280H190Z" />
          <path fill="#815258" d="M161 266L185 250H420L445 266V282L390 291H206L161 282Z" />
          <path fill="#a86f60" d="M205 271H390V291H205Z" />
          <path fill="#ffd292" d="M161 266L195 247H415L445 266 390 273H205Z" />
          <path fill="#ecaa76" d="M225 264L241 244H359L378 264 354 269H247Z" />
          {sea && <path fill="#a26c62" d="M215 272L235 246H365L385 272 333 280H260Z" />}
        </>
      )}
      <ellipse fill="#5b303d" opacity=".35" cx="300" cy="252" rx="81" ry="10" />
      <ellipse fill="#472035" opacity=".43" cx="300" cy="252" rx="55" ry="8" />
    </>
  );
}
function Foliage() {
  return (
    <g>
      <path fill="#364e49" d="M24 303L3 282 15 249 48 235 77 253 85 274 103 240 136 256 136 309Z" />
      <path fill="#64824b" d="M0 289L15 249 48 235 28 275ZM85 274L103 240 136 256 116 270Z" />
      <path fill="#2f4031" d="M0 310L13 247 47 280 42 224 83 263 89 238 125 279 152 310Z" />
      <path fill="#546039" d="M0 310L13 247 47 280 14 270ZM61 297L42 224 83 263ZM95 305L89 238 125 279Z" />
      <path fill="#888644" d="M13 247L47 280 14 270ZM42 224L83 263 61 253ZM89 238L125 279 101 270Z" />
      <path fill="#4e4456" d="M0 310L36 279 76 285 99 310Z" />
      <path fill="#8f7281" d="M0 310L36 279 60 296 76 285 99 310Z" />
      <path fill="#d59785" d="M36 279L60 296 76 285Z" />
    </g>
  );
}
export const FeatureModel = memo(function FeatureModel({ game, tier }: { game: string; tier: number }) {
  const id = useId(),
    tone = toneFor(game);
  const kiln = game === 'kiln';
  const wood =
    kiln ||
    ['polar-drift', 'sous-chef', 'stray-dispatch', 'steam-and-pour', 'plot-line', 'roll-call'].includes(game);
  const night = tone === 6 || game === 'pack-and-fold';
  const sea = ['windward', 'stormwatch', 'vanguard', 'pirates-journey', 'breaker-box'].includes(game);
  const light = 'url(#' + id + 'light)';
  return (
    <div className="feature-model" aria-hidden="true">
      <Panorama game={game} banner />
      <svg className="loggia" viewBox="0 0 600 310" focusable="false">
        <defs>
          <clipPath id={id}>
            <path d="M202 259V148Q202 78 300 18Q398 78 398 148V259Z" />
          </clipPath>
          <radialGradient id={id + 'light'}>
            <stop stopColor="#fff797" />
            <stop offset=".23" stopColor="#ffb821" stopOpacity=".8" />
            <stop offset="1" stopColor="#ff7622" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + 'bounce'} x2="0" y2="1">
            <stop stopColor="#ffdcaf" stopOpacity=".23" />
            <stop offset=".4" stopColor={night ? '#3659ab' : '#253255'} stopOpacity=".17" />
            <stop offset="1" stopColor={night ? '#6c41aa' : '#fcb170'} stopOpacity=".16" />
          </linearGradient>
          <radialGradient id={id + 'halo'}>
            <stop stopColor="#fffad1" stopOpacity=".55" />
            <stop offset="1" stopColor="#fff4b4" stopOpacity="0" />
          </radialGradient>
        </defs>
        {kiln && <PotteryShop light={light} />}
        <Loggia night={night} roof={sea || (!kiln && wood)} wood={kiln} light={light} />
        <path
          fill={'url(#' + id + 'bounce)'}
          d="M130 253V135L165 113Q190 30 300 0Q410 30 435 113L470 135V253Z"
        />
        <g clipPath={`url(#${id})`}>
          <g transform="translate(165 -14) scale(1.5)">
            <StainedGlass game={game} tone={tone} large />
          </g>
          <ellipse cx="300" cy="196" rx="113" ry="121" fill={'url(#' + id + 'halo)'} />
        </g>
        {sea && (
          <>
            <path fill="#694b5a" d="M28 309V217L177 212V296L416 247 550 260V310Z" />
            <path fill="#a57666" d="M41 309V231L166 217V286Z" />
            <path fill="#ffbe8b" d="M44 231V224L165 211V217Z" />
            <path fill="#9d7164" d="M21 310V204H75V310Z" />
            <path fill="#67475a" d="M56 310V204H75V310Z" />
            <path fill="#d59370" d="M16 202L39 194 79 201V218H16Z" />
            <path fill="#ffe2ad" d="M16 202L39 194 79 201Z" />
          </>
        )}
        <Display wood={wood} sea={sea} />
        <g
          className="model-piece"
          key={game}
          transform={`translate(300 ${game === 'pack-and-fold' ? 240 : 251}) scale(${kiln ? 1.84 : 1.59})`}
          stroke="#242447"
          strokeWidth="1.35"
          strokeLinejoin="round"
        >
          <MiniatureIcon game={game} />
        </g>
        <g transform="translate(300 289) scale(1.03)">
          <TierBadge tier={tier} rim="#ffdb96" />
        </g>
        <g transform={kiln ? 'translate(0 46) scale(.86)' : 'translate(14 65) scale(.8)'}>
          <Foliage />
        </g>
        <g transform="translate(600 31) scale(-.92 .92)">
          <Foliage />
        </g>
      </svg>
    </div>
  );
});

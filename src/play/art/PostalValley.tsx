import { memo } from 'react';

const copses = [
  [14, 95], [41, 151], [20, 227], [114, 17], [168, 33], [299, 22],
  [372, 41], [464, 38], [484, 126], [461, 183], [485, 250], [356, 151],
  [191, 137], [148, 209], [197, 271], [307, 191], [393, 258], [34, 373],
  [137, 389], [20, 449], [83, 489], [185, 466], [308, 484], [461, 476],
  [481, 396], [351, 369], [296, 404], [491, 354],
];

function Pines({ amber }: { amber: boolean }) {
  return [-10, 10, 0].map((dx, j) => (
    <g key={dx} transform={`translate(${dx} ${j * 5}) scale(${j === 2 ? 1 : 0.7})`}>
      <path fill="#21475e44" d="M-6 0 15 -6 22 1 5 6Z" />
      <path stroke="#805348" strokeWidth="4" d="M0 0V-8" />
      <path fill={amber ? '#b16442' : '#22585b'} d="M-11 -6 0 -34 11 -6 0 -2Z" />
      <path fill={amber ? '#e79041' : '#3b9571'} d="M-11 -6 0 -34V-2Z" />
      <path fill={amber ? '#ffcd62' : '#82c985'} d="M-7 -17 0 -34V-14Z" />
      <path fill={amber ? '#d88338' : '#19665b'} d="M0 -34 7 -17 0 -14Z" />
    </g>
  ));
}

export const PostalValley = memo(function PostalValley({ east }: { east?: boolean }) {
  return (
    <svg className="valley" viewBox="0 0 500 500" aria-hidden="true">
      <path fill="#77b792" d="M0 0H500V500H0Z" />
      <path fill="#8cc589" d="M0 0H345L220 153 0 184ZM125 500 230 340 500 362V500Z" />
      <path fill="#659f79" d="M0 183 220 153 88 260 0 280ZM500 0 344 54 425 246 500 282ZM0 360 162 399 124 500H0Z" />
      <path fill="#9bcf8c" d="M82 241 225 154 354 212 294 287 189 296ZM309 55 172 123 209 60ZM130 457 215 370 348 405Z" />
      <path fill="#417e70" d="M0 270 40 274 105 304 162 302 202 291 281 296 345 263 386 281 449 300 500 278V337L450 353 346 334 297 337 259 325 188 330 127 359 0 314Z" />
      <path fill="#e9cd8f" d="M0 272 92 305 162 308 207 293 287 300 349 272 434 304 500 285V332L450 347 332 322 260 334 184 323 127 352 0 311Z" />
      <path fill="#40bcc0" d="M0 277 92 310 162 312 207 298 287 304 349 277 434 309 500 290V326L450 342 332 317 260 328 184 318 127 346 0 306Z" />
      <path fill="#2496a8" d="M0 277 92 310 162 312 109 327ZM210 299 287 304 349 277 370 306 318 312ZM450 323 500 290V326Z" />
      <path stroke="#c9fff1" strokeWidth="2" d="M15 296l22 7m76 22 17 1m-8 6h14m72 -23h11m66 6h12m43 -21 18 4m-4 9 18 3m79 22 17 -5" />
      {[[0, 0, 1], [500, 0, -1], [500, 500, -1], [0, 500, 1]].map(([left, top, flip], i) => (
        <g key={i} transform={`translate(${left} ${top}) scale(${flip} ${top ? -1 : 1})`}>
          <path fill="#437669" d="M0 0H145L93 30 49 27 0 100Z" />
          <path fill="#416675" d="M0 64V0H65L43 26 25 44Z" />
          <path fill="#85a7a1" d="M0 60 18 13 39 31 27 48Z" />
          <path fill="#b7d2be" d="M0 60 18 13 13 44Z" />
        </g>
      ))}
      {copses.map(([left, top], i) => (
        <g key={i} transform={`translate(${left} ${top}) scale(${0.75 + (i % 4) * 0.14})`}>
          <Pines amber={i % 5 === 0} />
        </g>
      ))}
      {[75, 250, 425, ...(east === undefined ? [] : [east ? 311 : 364])].map((left, i) => (
        <g key={i} transform={`translate(${left} 311) rotate(${i < 3 ? 0 : east ? -45 : 45})`}>
          <path fill="#985447" stroke="#754846" strokeWidth="3" d="M-17 -28H17V28H-17Z" />
          <path stroke="#ffce83" strokeDasharray="6 2" strokeWidth="26" d="M0 -28V28" />
        </g>
      ))}
    </svg>
  );
});

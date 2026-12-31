import type { Day } from '../play/daily';

type Stats = NonNullable<Day['comparison']>;

export function GlobalResult({ stats, total }: { stats: Stats; total: number }) {
  const { count, rank, tied, mean, deviation } = stats;
  const below = count - rank + 1 - tied;
  return (
    <section className="global-result" aria-labelledby="placement-heading">
      <div className="standing-heading">
        <h2 id="placement-heading">Global placement</h2>
        <strong>{tied > 1 ? 'Tied ' : ''}#{rank.toLocaleString()} of {count.toLocaleString()}</strong>
      </div>
      {count === 1 ? (
        <p>You’re the first to finish today. Check back as more players complete all five games.</p>
      ) : deviation === 0 ? (
        <p>All {count.toLocaleString()} finishers scored {total}. The curve will appear when scores differ.</p>
      ) : (
        <>
          <p>{below.toLocaleString()} scored lower · {(tied - 1).toLocaleString()} tied with you · {(rank - 1).toLocaleString()} scored higher</p>
          <Curve {...{ mean, deviation, total }} />
          <div className="curve-key">
            <span>You <b>{total}</b></span>
            <span>Global average <b>{mean.toFixed(1)}</b></span>
          </div>
          <p className="curve-note">The bell curve estimates today’s score distribution. Your rank uses actual results from everyone who finished.</p>
        </>
      )}
    </section>
  );
}

function Curve({ total, mean, deviation }: Pick<Stats, 'mean' | 'deviation'> & { total: number }) {
  // Keep the player's score in frame, including scores far from the average.
  const low = Math.max(0, Math.floor(Math.min(mean - 3.2 * deviation, total - deviation / 3)));
  const high = Math.min(500, Math.ceil(Math.max(mean + 3.2 * deviation, total + deviation / 3)));
  const x = (score: number) => 16 + 528 * (score - low) / (high - low);
  const y = (score: number) => 149 - 124 * Math.exp(-0.5 * ((score - mean) / deviation) ** 2);
  const points = Array.from({ length: 201 }, (_, i) => {
    const score = low + (high - low) * i / 200;
    return x(score).toFixed(2) + ' ' + y(score).toFixed(2);
  });
  const line = 'M' + points.join('L');
  return (
    <svg viewBox="0 0 560 186" role="img" aria-label={'Your score ' + total + ' compared with the global average of ' + mean.toFixed(1)}>
      <defs>
        <linearGradient id="score-fill" x2="0" y2="1">
          <stop stopColor="#71e2d5" stopOpacity=".45" />
          <stop offset="1" stopColor="#71e2d5" stopOpacity=".04" />
        </linearGradient>
      </defs>
      <path d={line + 'L544 149H16Z'} fill="url(#score-fill)" />
      <path d="M16 149H544" stroke="#a6cbde" strokeOpacity=".5" />
      <path d={line} fill="none" stroke="#8be9d6" strokeWidth="3" />
      <path d={'M' + x(mean) + ' 25V149'} stroke="#8be9d6" strokeWidth="2" strokeDasharray="5 5" />
      <path d={'M' + x(total) + ' 13V149'} stroke="#ffcf82" strokeWidth="3" />
      <circle cx={x(total)} cy={y(total)} r="7" fill="#ffcf82" stroke="#182841" strokeWidth="3" />
      <g fill="#bbccde" fontSize="18">
        <text x="16" y="174">{low}</text>
        <text x="280" y="174" textAnchor="middle">Daily points</text>
        <text x="544" y="174" textAnchor="end">{high}</text>
      </g>
    </svg>
  );
}

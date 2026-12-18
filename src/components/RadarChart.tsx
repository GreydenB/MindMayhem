import { CATEGORIES } from '../engine/categories';
import type { CognitiveCategory, FcrProfile } from '../types/game';

interface RadarChartProps {
  categories: FcrProfile['categories'];
  selected?: CognitiveCategory;
  compact?: boolean;
}

const axes = CATEGORIES.map((category, i) => {
  const angle = (i * Math.PI * 2) / CATEGORIES.length - Math.PI / 2;
  return { ...category, x: Math.cos(angle) * 100, y: Math.sin(angle) * 100 };
});
const rings = [0.25, 0.5, 0.75, 1].map((scale) =>
  axes.map(({ x, y }) => `${x * scale},${y * scale}`).join(' '),
);

export function RadarChart({ categories, selected, compact = false }: RadarChartProps) {
  const scores = axes.map((axis) => {
    const score = categories[axis.id].fcr;
    const ratio = (score ?? 0) / 1000;
    return { ...axis, score, cx: axis.x * ratio, cy: axis.y * ratio };
  });
  const description = scores.map(({ name, score }) => name + ' ' + (score ?? 'unplayed')).join(', ');

  return (
    <svg
      className="fcr-radar"
      viewBox={compact ? '-112 -112 224 224' : '-181 -149 362 298'}
      role="img"
      aria-label={'Category FCR out of 1,000. ' + description}
      textAnchor="middle"
      strokeLinejoin="round"
    >
      <title>{description}</title>
      {rings.map((points, i) => (
        <polygon
          key={i}
          points={points}
          fill="none"
          stroke={i === rings.length - 1 ? '#b1e5f491' : '#b1e5f43b'}
          strokeWidth={compact ? 2.4 : 1.2}
        />
      ))}
      {scores.map(({ id, x, y, color, shortName, score }) => {
        const active = selected === id;
        const lx = Math.abs(x) < 1 ? 0 : Math.sign(x) * 118;
        const ly = Math.abs(x) < 1 ? Math.sign(y) * 126 : Math.sign(y) * 82;
        return (
          <g key={id}>
            <line x2={x} y2={y} stroke={active ? color : '#b1e5f44d'} strokeWidth={active || compact ? 2.5 : 1} />
            {!compact && (
              <g transform={`translate(${lx} ${ly})`}>
                <text y="-3" fill={active ? color : 'var(--text)'} fontSize="13.5" fontWeight="550">
                  {shortName}
                </text>
                <text y="14" fill={score === null ? 'var(--text-muted)' : color} fontSize="16" fontWeight="700">
                  {score ?? '—'}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {scores.some(({ score }) => score !== null) && (
        <polygon
          points={scores.map(({ cx, cy }) => `${cx},${cy}`).join(' ')}
          fill="var(--primary)"
          fillOpacity=".21"
          stroke="var(--primary)"
          strokeWidth={compact ? 5 : 2.5}
        />
      )}
      {scores.map(({ id, color, cx, cy, score }) => {
        if (score === null) return null;
        return (
          <circle
            key={id}
            cx={cx}
            cy={cy}
            r={compact ? 8 : selected === id ? 7 : 5}
            fill={color}
            stroke={selected === id ? 'white' : '#142940'}
            strokeWidth={compact ? 3 : 2}
          />
        );
      })}
    </svg>
  );
}

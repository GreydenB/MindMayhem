import React from 'react';
import { CATEGORIES } from '../engine/categories';
import { CategoryScoreSummary, CognitiveCategory } from '../types/game';

interface RadarChartProps {
  categories: Record<CognitiveCategory, CategoryScoreSummary>;
}

export const RadarChart: React.FC<RadarChartProps> = ({ categories }) => {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 90;
  const n = CATEGORIES.length;

  const angleAt = (idx: number) => -Math.PI / 2 + (idx * 2 * Math.PI) / n;
  const rings = [0.25, 0.5, 0.75, 1];

  const dataPoints = CATEGORIES.map((cat, i) => {
    const cpi = categories[cat.id]?.cpi;
    const norm = cpi === null ? 0.1 : Math.max(0.14, Math.min(1, cpi / 2000));
    const r = norm * maxR;
    const a = angleAt(i);
    return {
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r,
      color: cat.color,
      hasData: cpi !== null,
    };
  });

  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      style={{ width: '100%', maxWidth: 274, height: 'auto', display: 'block', margin: '0 auto' }}
      aria-label="Cognitive Category Radar"
    >
      {rings.map((ratio) => {
        const pts = CATEGORIES.map((_, i) => {
          const a = angleAt(i);
          return `${(cx + Math.cos(a) * maxR * ratio).toFixed(1)},${(
            cy +
            Math.sin(a) * maxR * ratio
          ).toFixed(1)}`;
        }).join(' ');
        return (
          <polygon
            key={ratio}
            points={pts}
            fill="none"
            stroke="rgba(155, 159, 168, 0.16)"
            strokeWidth={1}
          />
        );
      })}

      {CATEGORIES.map((cat, i) => {
        const a = angleAt(i);
        const x2 = cx + Math.cos(a) * maxR;
        const y2 = cy + Math.sin(a) * maxR;
        const lx = cx + Math.cos(a) * (maxR + 26);
        const ly = cy + Math.sin(a) * (maxR + 22);
        const cpi = categories[cat.id]?.cpi;
        return (
          <g key={cat.id}>
            <line
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              stroke="rgba(155, 159, 168, 0.18)"
              strokeWidth={1}
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fontWeight={700}
              fill={cat.phase === 'upcoming' ? '#666b76' : '#d5d4ce'}
            >
              {cat.shortName}
            </text>
            {cpi !== null && (
              <text
                x={lx}
                y={ly + 12}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="9.5"
                fontWeight={700}
                fill={cat.color}
              >
                {cpi}
              </text>
            )}
          </g>
        );
      })}

      <polygon
        points={polygonStr}
        fill="rgba(212, 163, 89, 0.2)"
        stroke="#d4a359"
        strokeWidth={1.8}
      />

      {dataPoints.map((p, idx) => (
        <rect
          key={idx}
          x={p.x - (p.hasData ? 3.5 : 2)}
          y={p.y - (p.hasData ? 3.5 : 2)}
          width={p.hasData ? 7 : 4}
          height={p.hasData ? 7 : 4}
          fill={p.hasData ? p.color : '#525866'}
          stroke="#181b22"
          strokeWidth={1.2}
        />
      ))}
    </svg>
  );
};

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
  const maxR = 79;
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
            stroke="rgba(148, 163, 184, 0.2)"
            strokeWidth={1}
          />
        );
      })}

      {CATEGORIES.map((cat, i) => {
        const a = angleAt(i);
        const x2 = cx + Math.cos(a) * maxR;
        const y2 = cy + Math.sin(a) * maxR;
        const lx = Math.max(47, cx + Math.cos(a) * (maxR + 26));
        const ly = cy + Math.sin(a) * (maxR + 22) - (i === 1 || i === 4 ? 28 : 0);
        const cpi = categories[cat.id]?.cpi;
        return (
          <g key={cat.id}>
            <line
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth={1}
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fontWeight={700}
              fill="#e2e8f0"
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
                fontWeight={800}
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
        fill="rgba(130, 240, 210, 0.2)"
        stroke="#90eed7"
        strokeWidth={2}
      />

      {dataPoints.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={p.hasData ? 4 : 2.5}
          fill={p.hasData ? p.color : '#8b9bb1'}
          stroke="#151d2e"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
};

import React from 'react';
import type { KundaliChart } from '@surya/panchang-core';

interface Props {
  chart: KundaliChart;
  style: 'north' | 'south';
  division: 'D1' | 'D9' | 'D3' | 'D20' | 'D30';
}

const DIVISION_LABELS: Record<Props['division'], string> = {
  D1: 'Rashi (D1)',
  D9: 'Navamsha (D9)',
  D3: 'Drekkana (D3)',
  D20: 'Vimshamsha (D20)',
  D30: 'Trimshamsha (D30)',
};

export const KundaliSvg: React.FC<Props> = ({ chart, style, division }) => {
  const getRashi = (obj: { rashiIndex: number; d9RashiIndex: number; d3RashiIndex: number; d20RashiIndex: number; d30RashiIndex: number }) =>
    division === 'D1'
      ? obj.rashiIndex
      : division === 'D9'
      ? obj.d9RashiIndex
      : division === 'D3'
      ? obj.d3RashiIndex
      : division === 'D20'
      ? obj.d20RashiIndex
      : obj.d30RashiIndex;

  const lagnaRashi = getRashi(chart.lagna);

  // Group planet labels by house (1..12) for North or by rashiIndex (0..11) for South
  const byHouse: Record<number, string[]> = {};
  const byRashi: Record<number, string[]> = {};
  for (let i = 1; i <= 12; i++) byHouse[i] = [];
  for (let i = 0; i < 12; i++) byRashi[i] = [];

  for (const g of chart.grahas) {
    const r = getRashi(g);
    const h = ((r - lagnaRashi + 12) % 12) + 1;
    const lbl = g.isRetrograde && g.id !== 'Rahu' && g.id !== 'Ketu' ? `${g.short}*` : g.short;
    byHouse[h].push(lbl);
    byRashi[r].push(lbl);
  }
  byRashi[lagnaRashi].unshift('As');

  if (style === 'south') {
    // Standard South Indian 4x4 grid positions for Rashi 0 (Mesha) .. 11 (Meena)
    const cells: { rashi: number; col: number; row: number; name: string }[] = [
      { rashi: 11, col: 0, row: 0, name: 'Meena' },
      { rashi: 0, col: 1, row: 0, name: 'Mesha' },
      { rashi: 1, col: 2, row: 0, name: 'Vrish' },
      { rashi: 2, col: 3, row: 0, name: 'Mith' },
      { rashi: 10, col: 0, row: 1, name: 'Kumbh' },
      { rashi: 3, col: 3, row: 1, name: 'Karka' },
      { rashi: 9, col: 0, row: 2, name: 'Makar' },
      { rashi: 4, col: 3, row: 2, name: 'Simha' },
      { rashi: 8, col: 0, row: 3, name: 'Dhanu' },
      { rashi: 7, col: 1, row: 3, name: 'Vrishc' },
      { rashi: 6, col: 2, row: 3, name: 'Tula' },
      { rashi: 5, col: 3, row: 3, name: 'Kanya' },
    ];
    return (
      <svg viewBox="0 0 360 360" className="w-full max-w-[360px] mx-auto" aria-label="South Indian Birth Chart">
        <rect x="6" y="6" width="348" height="348" rx="12" fill="var(--bg-subtle)" stroke="var(--accent)" strokeWidth="2" />
        {cells.map((c) => {
          const x = 6 + c.col * 87;
          const y = 6 + c.row * 87;
          const planets = byRashi[c.rashi];
          const isAsc = c.rashi === lagnaRashi;
          return (
            <g key={c.rashi}>
              <rect
                x={x}
                y={y}
                width="87"
                height="87"
                fill={isAsc ? 'var(--accent-soft)' : 'transparent'}
                stroke="var(--card-border)"
                strokeWidth="1.2"
              />
              <text x={x + 6} y={y + 16} fontSize="9.5" fill="var(--ink-muted)" fontWeight="600">
                {c.name}
              </text>
              <text x={x + 43.5} y={y + 44} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)">
                {planets.slice(0, 3).join(' ')}
              </text>
              {planets.length > 3 && (
                <text x={x + 43.5} y={y + 62} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ink)">
                  {planets.slice(3).join(' ')}
                </text>
              )}
            </g>
          );
        })}
        <text x="180" y="172" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--accent)">
          {DIVISION_LABELS[division]}
        </text>
        <text x="180" y="196" textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
          South Indian Style
        </text>
      </svg>
    );
  }

  // North Indian diamond chart house text centers (houses 1..12)
  const housePos: Record<number, { x: number; y: number; rx: number; ry: number }> = {
    1: { x: 180, y: 100, rx: 180, ry: 146 },
    2: { x: 95, y: 50, rx: 95, ry: 76 },
    3: { x: 46, y: 98, rx: 72, ry: 98 },
    4: { x: 100, y: 180, rx: 146, ry: 180 },
    5: { x: 46, y: 264, rx: 72, ry: 264 },
    6: { x: 95, y: 312, rx: 95, ry: 288 },
    7: { x: 180, y: 262, rx: 180, ry: 218 },
    8: { x: 265, y: 312, rx: 265, ry: 288 },
    9: { x: 314, y: 264, rx: 288, ry: 264 },
    10: { x: 260, y: 180, rx: 214, ry: 180 },
    11: { x: 314, y: 98, rx: 288, ry: 98 },
    12: { x: 265, y: 50, rx: 265, ry: 76 },
  };

  return (
    <svg viewBox="0 0 360 360" className="w-full max-w-[360px] mx-auto" aria-label="North Indian Birth Chart">
      <rect x="6" y="6" width="348" height="348" rx="12" fill="var(--bg-subtle)" stroke="var(--accent)" strokeWidth="2" />
      {/* Diagonals */}
      <line x1="6" y1="6" x2="354" y2="354" stroke="var(--card-border)" strokeWidth="1.5" />
      <line x1="354" y1="6" x2="6" y2="354" stroke="var(--card-border)" strokeWidth="1.5" />
      {/* Inner diamond */}
      <polygon points="180,6 354,180 180,354 6,180" fill="none" stroke="var(--accent)" strokeWidth="1.5" />

      {Object.entries(housePos).map(([hStr, pos]) => {
        const h = Number(hStr);
        const rashiNum = ((lagnaRashi + h - 1) % 12) + 1;
        const planets = byHouse[h];
        return (
          <g key={h}>
            <text x={pos.rx} y={pos.ry} textAnchor="middle" fontSize="10" fill="var(--gold)" fontWeight="700">
              {rashiNum}
            </text>
            <text x={pos.x} y={pos.y} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ink)">
              {h === 1 ? `As ${planets.join(' ')}`.trim() : planets.slice(0, 3).join(' ')}
            </text>
            {planets.length > 3 && (
              <text x={pos.x} y={pos.y + 15} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--ink)">
                {planets.slice(3).join(' ')}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

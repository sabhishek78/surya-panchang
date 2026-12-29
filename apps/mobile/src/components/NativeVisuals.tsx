import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import type { KundaliChart, PanchangDay } from '@surya/panchang-core';
import type { Palette } from '../theme';

export const MoonOrbNative: React.FC<{ elongation: number; size?: number }> = ({
  elongation,
  size = 64,
}) => {
  const r = 42;
  const cx = 50;
  const cy = 50;
  const rad = (elongation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const waxing = elongation <= 180;
  const rx = Math.abs(cos) * r;
  const sweepTerminator = cos > 0 ? 0 : 1;

  const litPath = waxing
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${1 - sweepTerminator} ${cx} ${cy - r} Z`;

  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={cx} cy={cy} r={r} fill="#252C3E" />
      <Path d={litPath} fill="#F4D58D" />
    </Svg>
  );
};

export const DayTimelineNative: React.FC<{
  day: PanchangDay;
  now: Date;
  palette: Palette;
  width?: number;
}> = ({ day, now, palette, width = 320 }) => {
  const h = 38;
  const srMs = day.sunrise.getTime();
  const nsrMs = day.nextSunrise.getTime();
  const span = Math.max(1, nsrMs - srMs);
  const toX = (d: Date) => Math.max(0, Math.min(width, ((d.getTime() - srMs) / span) * width));
  const sunsetX = toX(day.sunset);
  const nowX = ((now.getTime() - srMs) / span) * width;
  const ids = new Set(['abhijit-muhurta', 'amrit-kaal', 'rahu-kaal', 'yamaganda', 'gulika-kaal', 'godhuli-muhurta', 'nishita-kaal']);
  const wins = day.muhurats.filter((m) => ids.has(m.id) && m.endTime.getTime() > srMs && m.startTime.getTime() < nsrMs);

  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${width} ${h}`}>
      <Rect x={0} y={6} width={sunsetX} height={26} rx={8} fill="#F59E0B" fillOpacity={0.22} />
      <Rect x={sunsetX} y={6} width={Math.max(0, width - sunsetX)} height={26} rx={8} fill="#1E293B" fillOpacity={0.35} />
      {wins.map((w) => {
        const x1 = toX(w.startTime);
        const x2 = toX(w.endTime);
        const fill = w.kind === 'auspicious' ? palette.good : w.kind === 'inauspicious' ? palette.bad : palette.gold;
        return <Rect key={w.id} x={x1} y={10} width={Math.max(4, x2 - x1)} height={18} rx={4} fill={fill} fillOpacity={0.82} />;
      })}
      {nowX >= 0 && nowX <= width && (
        <>
          <Line x1={nowX} y1={2} x2={nowX} y2={36} stroke={palette.accent} strokeWidth={2.5} />
          <Circle cx={nowX} cy={4} r={3.5} fill={palette.accent} />
        </>
      )}
    </Svg>
  );
};

export const KundaliChartNative: React.FC<{
  chart: KundaliChart;
  styleMode: 'north' | 'south';
  division: 'D1' | 'D9';
  palette: Palette;
  size?: number;
}> = ({ chart, styleMode, division, palette, size = 300 }) => {
  const lagnaRashi = division === 'D1' ? chart.lagna.rashiIndex : chart.lagna.d9RashiIndex;
  const byHouse: Record<number, string[]> = {};
  const byRashi: Record<number, string[]> = {};
  for (let i = 1; i <= 12; i++) byHouse[i] = [];
  for (let i = 0; i < 12; i++) byRashi[i] = [];
  for (const g of chart.grahas) {
    const r = division === 'D1' ? g.rashiIndex : g.d9RashiIndex;
    const h = ((r - lagnaRashi + 12) % 12) + 1;
    byHouse[h].push(g.short);
    byRashi[r].push(g.short);
  }
  byRashi[lagnaRashi].unshift('As');

  if (styleMode === 'south') {
    const cells = [
      { rashi: 11, col: 0, row: 0, n: 'Meen' }, { rashi: 0, col: 1, row: 0, n: 'Mesh' },
      { rashi: 1, col: 2, row: 0, n: 'Vris' }, { rashi: 2, col: 3, row: 0, n: 'Mith' },
      { rashi: 10, col: 0, row: 1, n: 'Kumb' }, { rashi: 3, col: 3, row: 1, n: 'Kark' },
      { rashi: 9, col: 0, row: 2, n: 'Maka' }, { rashi: 4, col: 3, row: 2, n: 'Simh' },
      { rashi: 8, col: 0, row: 3, n: 'Dhan' }, { rashi: 7, col: 1, row: 3, n: 'Vrsc' },
      { rashi: 6, col: 2, row: 3, n: 'Tula' }, { rashi: 5, col: 3, row: 3, n: 'Kany' },
    ];
    return (
      <Svg width={size} height={size} viewBox="0 0 320 320">
        <Rect x={4} y={4} width={312} height={312} rx={10} fill={palette.bgSubtle} stroke={palette.accent} strokeWidth={2} />
        {cells.map((c) => {
          const x = 4 + c.col * 78;
          const y = 4 + c.row * 78;
          return (
            <React.Fragment key={c.rashi}>
              <Rect x={x} y={y} width={78} height={78} fill={c.rashi === lagnaRashi ? palette.accentSoft : 'transparent'} stroke={palette.border} strokeWidth={1} />
              <SvgText x={x + 5} y={y + 14} fontSize={9} fill={palette.muted} fontWeight="600">{c.n}</SvgText>
              <SvgText x={x + 39} y={y + 44} textAnchor="middle" fontSize={12} fill={palette.ink} fontWeight="700">{byRashi[c.rashi].slice(0, 3).join(' ')}</SvgText>
            </React.Fragment>
          );
        })}
        <SvgText x={160} y={160} textAnchor="middle" fontSize={14} fontWeight="700" fill={palette.accent}>
          {division === 'D1' ? 'D1 Rashi' : 'D9 Navamsha'}
        </SvgText>
      </Svg>
    );
  }

  const housePos: Record<number, { x: number; y: number; rx: number; ry: number }> = {
    1: { x: 160, y: 92, rx: 160, ry: 132 }, 2: { x: 85, y: 46, rx: 85, ry: 68 },
    3: { x: 42, y: 88, rx: 66, ry: 88 }, 4: { x: 90, y: 162, rx: 132, ry: 162 },
    5: { x: 42, y: 235, rx: 66, ry: 235 }, 6: { x: 85, y: 278, rx: 85, ry: 256 },
    7: { x: 160, y: 232, rx: 160, ry: 194 }, 8: { x: 235, y: 278, rx: 235, ry: 256 },
    9: { x: 278, y: 235, rx: 254, ry: 235 }, 10: { x: 232, y: 162, rx: 190, ry: 162 },
    11: { x: 278, y: 88, rx: 254, ry: 88 }, 12: { x: 235, y: 46, rx: 235, ry: 68 },
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 320 320">
      <Rect x={4} y={4} width={312} height={312} rx={10} fill={palette.bgSubtle} stroke={palette.accent} strokeWidth={2} />
      <Line x1={4} y1={4} x2={316} y2={316} stroke={palette.border} strokeWidth={1.2} />
      <Line x1={316} y1={4} x2={4} y2={316} stroke={palette.border} strokeWidth={1.2} />
      <Polygon points="160,4 316,160 160,316 4,160" fill="none" stroke={palette.accent} strokeWidth={1.4} />
      {Object.entries(housePos).map(([hStr, p]) => {
        const h = Number(hStr);
        const rNum = ((lagnaRashi + h - 1) % 12) + 1;
        const txt = h === 1 ? `As ${byHouse[h].join(' ')}`.trim() : byHouse[h].slice(0, 3).join(' ');
        return (
          <React.Fragment key={h}>
            <SvgText x={p.rx} y={p.ry} textAnchor="middle" fontSize={9} fill={palette.gold} fontWeight="700">{rNum}</SvgText>
            <SvgText x={p.x} y={p.y} textAnchor="middle" fontSize={11.5} fill={palette.ink} fontWeight="700">{txt}</SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
};

export const TabIcon: React.FC<{ name: 'today' | 'calendar' | 'festivals' | 'kundali' | 'family'; color: string; size?: number }> = ({
  name,
  color,
  size = 20,
}) => {
  if (name === 'today') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth="2" />
        <Line x1="12" y1="2.5" x2="12" y2="5" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="12" y1="19" x2="12" y2="21.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="2.5" y1="12" x2="5" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="19" y1="12" x2="21.5" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </Svg>
    );
  }
  if (name === 'calendar') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="5" width="18" height="16" rx="3" stroke={color} strokeWidth="2" />
        <Line x1="3" y1="10" x2="21" y2="10" stroke={color} strokeWidth="2" />
        <Line x1="8" y1="3" x2="8" y2="6.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <Line x1="16" y1="3" x2="16" y2="6.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </Svg>
    );
  }
  if (name === 'festivals') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Polygon points="12,3 14.8,9 21,9.8 16.4,14.2 17.6,20.5 12,17.3 6.4,20.5 7.6,14.2 3,9.8 9.2,9" stroke={color} strokeWidth="1.9" strokeLinejoin="round" />
      </Svg>
    );
  }
  if (name === 'kundali') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="1.9" />
        <Polygon points="12,3 21,12 12,21 3,12" stroke={color} strokeWidth="1.6" />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.5" r="3.5" stroke={color} strokeWidth="2" />
      <Path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
};

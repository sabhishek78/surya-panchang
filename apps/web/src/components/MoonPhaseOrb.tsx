import React from 'react';

interface Props {
  elongation: number; // 0..360 (moon - sun)
  size?: number;
}

export const MoonPhaseOrb: React.FC<Props> = ({ elongation, size = 76 }) => {
  const r = 42;
  const cx = 50;
  const cy = 50;
  const rad = (elongation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const waxing = elongation <= 180;
  // rx of inner terminator ellipse
  const rx = Math.abs(cos) * r;
  const sweepTerminator = cos > 0 ? 0 : 1;

  // Crescent / Gibbous SVG path for illuminated portion
  const litPath = waxing
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${sweepTerminator} ${cx} ${cy - r} Z`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${1 - sweepTerminator} ${cx} ${cy - r} Z`;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Lunar phase">
      <defs>
        <radialGradient id="moonLitGrad" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFF7DF" />
          <stop offset="65%" stopColor="#F4D58D" />
          <stop offset="100%" stopColor="#D4A44B" />
        </radialGradient>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={49} fill="url(#moonGlow)" />
      <circle cx={cx} cy={cy} r={r} fill="#252C3E" stroke="#6E5849" strokeWidth="1" strokeOpacity="0.35" />
      <path d={litPath} fill="url(#moonLitGrad)" />
    </svg>
  );
};

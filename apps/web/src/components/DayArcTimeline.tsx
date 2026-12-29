import React, { useState } from 'react';
import type { MuhuratWindow, PanchangDay } from '@surya/panchang-core';
import { fmtTime } from '../utils/format';

interface Props {
  day: PanchangDay;
  now: Date;
}

export const DayArcTimeline: React.FC<Props> = ({ day, now }) => {
  const tz = day.location.ianaTimezone;
  const startMs = day.sunrise.getTime();
  const endMs = day.nextSunrise.getTime();
  const totalMs = Math.max(1, endMs - startMs);

  const [selected, setSelected] = useState<MuhuratWindow | null>(null);

  const toPct = (date: Date) => Math.max(0, Math.min(100, ((date.getTime() - startMs) / totalMs) * 100));
  const sunsetPct = toPct(day.sunset);
  const nowPct = ((now.getTime() - startMs) / totalMs) * 100;
  const showNow = nowPct >= 0 && nowPct <= 100;

  const visibleWindows = day.muhurats.filter(
    (m) => m.endTime.getTime() > startMs && m.startTime.getTime() < endMs
  );

  const primaryRowIds = new Set(['abhijit-muhurta', 'amrit-kaal', 'varjyam', 'rahu-kaal', 'yamaganda', 'gulika-kaal', 'godhuli-muhurta', 'nishita-kaal']);
  const highlightWindows = visibleWindows.filter((m) => primaryRowIds.has(m.id));

  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">24-Hour Muhurat Timeline</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
            Sunrise ({fmtTime(day.sunrise, tz)}) to Next Sunrise ({fmtTime(day.nextSunrise, tz)}) · Tap any window for guidance
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--good)' }} /> Auspicious
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--bad)' }} /> Caution
          </span>
        </div>
      </div>

      {/* Horizontal visual bar */}
      <div className="relative pt-7 pb-6 select-none">
        {/* Sun/Moon phase background strip */}
        <div
          className="relative h-12 rounded-2xl overflow-hidden border"
          style={{ borderColor: 'var(--card-border)' }}
        >
          {/* Daytime */}
          <div
            className="absolute inset-y-0 left-0"
            style={{
              width: `${sunsetPct}%`,
              background: 'linear-gradient(90deg, rgba(251,191,36,0.22), rgba(245,158,11,0.14), rgba(234,88,12,0.2))',
            }}
          />
          {/* Nighttime */}
          <div
            className="absolute inset-y-0 right-0"
            style={{
              width: `${100 - sunsetPct}%`,
              background: 'linear-gradient(90deg, rgba(30,41,59,0.22), rgba(15,23,42,0.34), rgba(30,41,59,0.18))',
            }}
          />

          {/* Overlay Muhurat bands */}
          {highlightWindows.map((win) => {
            const left = toPct(win.startTime);
            const right = toPct(win.endTime);
            const width = Math.max(1.2, right - left);
            const isSelected = selected?.id === win.id;
            const bg =
              win.kind === 'auspicious'
                ? 'var(--good)'
                : win.kind === 'inauspicious'
                ? 'var(--bad)'
                : 'var(--gold)';
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => setSelected(isSelected ? null : win)}
                onMouseEnter={() => setSelected(win)}
                title={`${win.name}: ${fmtTime(win.startTime, tz)} – ${fmtTime(win.endTime, tz)}`}
                className="absolute top-1.5 bottom-1.5 rounded-lg transition-transform hover:scale-y-110 focus:outline-none cursor-pointer"
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  background: bg,
                  opacity: isSelected ? 0.95 : 0.72,
                  boxShadow: isSelected ? '0 0 0 2px var(--card)' : undefined,
                }}
              />
            );
          })}
        </div>

        {/* Live "Now" marker */}
        {showNow && (
          <div
            className="absolute top-1 bottom-2 w-0.5 pointer-events-none"
            style={{ left: `${nowPct}%`, background: 'var(--accent)' }}
          >
            <div
              className="w-3 h-3 rounded-full -ml-[5px] -mt-0.5 animate-pulse-soft"
              style={{ background: 'var(--accent)' }}
            />
            <span
              className="absolute -top-5 -translate-x-1/2 text-[10px] font-bold px-1.5 py-0.5 rounded-full whitespace-nowrap"
              style={{ background: 'var(--accent)', color: '#fff' }}
            >
              NOW
            </span>
          </div>
        )}

        {/* Axis labels */}
        <div className="flex justify-between text-[11px] font-medium mt-2" style={{ color: 'var(--ink-muted)' }}>
          <span>Sunrise · {fmtTime(day.sunrise, tz)}</span>
          <span style={{ position: 'absolute', left: `${sunsetPct}%`, transform: 'translateX(-50%)' }}>
            Sunset · {fmtTime(day.sunset, tz)}
          </span>
          <span>Next Sunrise · {fmtTime(day.nextSunrise, tz)}</span>
        </div>
      </div>

      {/* Selected Window Detail */}
      {selected && (
        <div
          className="rounded-xl p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2 text-sm border"
          style={{
            background:
              selected.kind === 'auspicious'
                ? 'var(--good-soft)'
                : selected.kind === 'inauspicious'
                ? 'var(--bad-soft)'
                : 'var(--gold-soft)',
            borderColor: 'var(--card-border)',
          }}
        >
          <div>
            <span className="font-semibold">{selected.name}</span>{' '}
            <span className="font-devanagari opacity-80">({selected.sanskrit})</span>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {selected.description}
            </p>
          </div>
          <span className="font-mono font-semibold text-xs sm:text-sm">
            {fmtTime(selected.startTime, tz)} – {fmtTime(selected.endTime, tz)}
          </span>
        </div>
      )}

      {/* Compact Chips Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {visibleWindows.map((w) => {
          const dotColor =
            w.kind === 'auspicious' ? 'var(--good)' : w.kind === 'inauspicious' ? 'var(--bad)' : 'var(--gold)';
          const active = now.getTime() >= w.startTime.getTime() && now.getTime() < w.endTime.getTime();
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelected(w)}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors hover:opacity-90 cursor-pointer"
              style={{
                background: active
                  ? w.kind === 'auspicious'
                    ? 'var(--good-soft)'
                    : 'var(--bad-soft)'
                  : 'var(--bg-subtle)',
                borderColor: active ? dotColor : 'var(--card-border)',
              }}
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5 text-sm font-semibold truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: dotColor }} />
                  {w.name}
                  {active && (
                    <span className="text-[10px] uppercase tracking-wider px-1.5 rounded" style={{ background: dotColor, color: '#fff' }}>
                      Live
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-devanagari" style={{ color: 'var(--ink-muted)' }}>
                  {w.sanskrit}
                </div>
              </div>
              <span className="text-xs font-mono whitespace-nowrap" style={{ color: 'var(--ink)' }}>
                {fmtTime(w.startTime, tz)} – {fmtTime(w.endTime, tz)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

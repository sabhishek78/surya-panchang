import React, { useMemo } from 'react';
import {
  computePanchangDay,
  getCityById,
  getDateKeyInTimezone,
  getFestivalsForDate,
  getUpcomingFestivals,
  type CalendarSystem,
  type Sampradaya,
} from '@surya/panchang-core';
import { ExternalLink, Sparkles, Sunrise, Sunset } from 'lucide-react';
import { MoonPhaseOrb } from './MoonPhaseOrb';
import { fmtPrettyDate, fmtShortDate, fmtTime } from '../utils/format';
import { MONETIZATION } from '../config/monetization';

/**
 * Standalone, frameless embeddable widget for Hindu temple & community websites.
 * Activated via URL query params:
 *   ?embed=widget&city=new-york&temple=Sri%20Venkateswara%20Temple&theme=parchment&system=amanta&sampradaya=vaishnava
 */
export const TempleEmbedWidget: React.FC = () => {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const cityId = params.get('city') || 'varanasi';
  const templeName = params.get('temple')?.trim() || '';
  const theme = params.get('theme') === 'night' ? 'night' : 'parchment';
  const location = useMemo(() => getCityById(cityId), [cityId]);

  const calendarSystem: CalendarSystem =
    params.get('system') === 'amanta'
      ? 'amanta'
      : params.get('system') === 'purnimanta'
      ? 'purnimanta'
      : location.defaultCalendarSystem;
  const sampradaya: Sampradaya =
    params.get('sampradaya') === 'vaishnava' ? 'vaishnava' : 'smarta';

  const now = useMemo(() => new Date(), []);
  const dateKey = useMemo(
    () => getDateKeyInTimezone(now, location.ianaTimezone),
    [now, location.ianaTimezone]
  );

  const options = useMemo(
    () => ({ calendarSystem, sampradaya, ayanamsa: 'lahiri' as const }),
    [calendarSystem, sampradaya]
  );

  const day = useMemo(() => {
    const d = computePanchangDay(dateKey, location, options, false);
    d.festivals = getFestivalsForDate(dateKey, location, options);
    return d;
  }, [dateKey, location, options]);

  const upcoming = useMemo(
    () => getUpcomingFestivals(now, location, options, 2),
    [now, location, options]
  );

  const tz = location.ianaTimezone;
  const abhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');
  const rahu = day.muhurats.find((m) => m.id === 'rahu-kaal');
  const nextFest = upcoming.find((f) => f.dateKey > dateKey) ?? upcoming[0];

  const isNight = theme === 'night';
  const bg = isNight ? '#0F172A' : '#FFFDF8';
  const sub = isNight ? '#1E293B' : '#F6EFE3';
  const border = isNight ? '#334155' : '#E5D5BC';
  const ink = isNight ? '#F8FAFC' : '#241914';
  const muted = isNight ? '#94A3B8' : '#6E5849';
  const accent = isNight ? '#F59E0B' : '#C2410C';
  const good = isNight ? '#4ADE80' : '#15803D';
  const bad = isNight ? '#F87171' : '#B91C1C';

  const fullUrl = `${MONETIZATION.siteUrl}/?city=${encodeURIComponent(location.id)}&view=today`;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-2"
      style={{ background: isNight ? '#0B0F1A' : '#FAF6EE' }}
    >
      <div
        className="w-full max-w-[460px] rounded-2xl border p-4 shadow-sm space-y-3"
        style={{ background: bg, borderColor: border, color: ink }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b" style={{ borderColor: border }}>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider truncate" style={{ color: accent }}>
              {templeName || `${location.name} Panchang`}
            </div>
            <div className="text-xs font-medium mt-0.5" style={{ color: muted }}>
              {location.name}, {location.country} · {fmtPrettyDate(dateKey)}
            </div>
          </div>
          <MoonPhaseOrb elongation={day.moonElongation} size={46} />
        </div>

        {/* Core Tithi & Nakshatra */}
        <div>
          <div className="text-xl font-bold leading-tight">{day.tithi.name}</div>
          <div className="text-xs mt-0.5" style={{ color: muted }}>
            {day.lunarMonth.name} · {day.paksha} Paksha · Ends {fmtTime(day.tithi.endTime, tz)}
          </div>
          <div className="text-xs mt-1 font-medium">
            Nakshatra: <strong>{day.nakshatra.name}</strong>{' '}
            <span style={{ color: muted }}>(until {fmtTime(day.nakshatra.endTime, tz)})</span>
          </div>
        </div>

        {/* Compact Timings Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl p-2 border flex items-center gap-1.5" style={{ background: sub, borderColor: border }}>
            <Sunrise className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
            <div>
              <div className="text-[10px] font-semibold uppercase" style={{ color: muted }}>Sunrise</div>
              <div className="font-bold">{fmtTime(day.sunrise, tz)}</div>
            </div>
          </div>
          <div className="rounded-xl p-2 border flex items-center gap-1.5" style={{ background: sub, borderColor: border }}>
            <Sunset className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
            <div>
              <div className="text-[10px] font-semibold uppercase" style={{ color: muted }}>Sunset</div>
              <div className="font-bold">{fmtTime(day.sunset, tz)}</div>
            </div>
          </div>
          {abhijit && (
            <div className="rounded-xl p-2 border" style={{ background: sub, borderColor: border }}>
              <div className="text-[10px] font-semibold uppercase" style={{ color: good }}>Abhijit</div>
              <div className="font-mono font-semibold text-[11px]">
                {fmtTime(abhijit.startTime, tz)}–{fmtTime(abhijit.endTime, tz)}
              </div>
            </div>
          )}
          {rahu && (
            <div className="rounded-xl p-2 border" style={{ background: sub, borderColor: border }}>
              <div className="text-[10px] font-semibold uppercase" style={{ color: bad }}>Rahu Kaal</div>
              <div className="font-mono font-semibold text-[11px]">
                {fmtTime(rahu.startTime, tz)}–{fmtTime(rahu.endTime, tz)}
              </div>
            </div>
          )}
        </div>

        {/* Today's Festival or Next Upcoming */}
        {day.festivals.length > 0 ? (
          <div
            className="rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5"
            style={{ background: isNight ? 'rgba(245,158,11,0.16)' : '#FDECE4', color: accent }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              Today: {day.festivals[0].name}
              {day.festivals[0].paranaWindow
                ? ` · Parana ${fmtTime(day.festivals[0].paranaWindow.start, tz)}–${fmtTime(day.festivals[0].paranaWindow.end, tz)}`
                : ''}
            </span>
          </div>
        ) : (
          nextFest && (
            <div className="text-[11px] flex items-center justify-between gap-2 px-1" style={{ color: muted }}>
              <span className="truncate">
                Next: <strong style={{ color: ink }}>{nextFest.name}</strong>
              </span>
              <span className="font-semibold shrink-0">{fmtShortDate(nextFest.dateKey)}</span>
            </div>
          )
        )}

        {/* Footer Backlink */}
        <div className="pt-2 border-t flex items-center justify-between text-[10px]" style={{ borderColor: border, color: muted }}>
          <span>{calendarSystem === 'purnimanta' ? 'Purnimanta' : 'Amanta'} · {sampradaya === 'vaishnava' ? 'Vaishnava' : 'Smarta'}</span>
          <a
            href={fullUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold inline-flex items-center gap-1 hover:underline"
            style={{ color: accent }}
          >
            Powered by Surya Panchang <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
};

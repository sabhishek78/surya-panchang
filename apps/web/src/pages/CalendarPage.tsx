import React, { useMemo, useState } from 'react';
import { computeYearFestivals, getMonthDays } from '@surya/panchang-core';
import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fmtTime } from '../utils/format';

export const CalendarPage: React.FC = () => {
  const { location, options, dateKey, setDateKey, setView, calendarSystem, setCalendarSystem } = useApp();
  const [year, setYear] = useState(() => Number(dateKey.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(dateKey.slice(5, 7))); // 1..12

  const days = useMemo(() => getMonthDays(year, month, location, options), [year, month, location, options]);
  const festivalsByDay = useMemo(() => {
    const map = new Map<string, ReturnType<typeof computeYearFestivals>>();
    for (const f of computeYearFestivals(year, location, options)) {
      const list = map.get(f.dateKey) ?? [];
      list.push(f);
      map.set(f.dateKey, list);
    }
    return map;
  }, [year, location, options]);

  const firstWeekday = days[0]?.weekdayIndex ?? 0;
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 1))
  );

  const stepMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setYear(y);
    setMonth(m);
  };

  const monthSpan =
    days.length > 0
      ? days[0].lunarMonth.name === days[days.length - 1].lunarMonth.name
        ? days[0].lunarMonth.name
        : `${days[0].lunarMonth.name} – ${days[days.length - 1].lunarMonth.name}`
      : '';

  return (
    <div className="space-y-5">
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => stepMonth(-1)} className="p-2 rounded-xl border cursor-pointer" style={{ borderColor: 'var(--card-border)' }}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-display text-3xl font-bold leading-none">{monthName}</h1>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-muted)' }}>
                {monthSpan} · {location.name} · Vikram Samvat {days[0]?.vikramSamvat}
              </p>
            </div>
            <button type="button" onClick={() => stepMonth(1)} className="p-2 rounded-xl border cursor-pointer" style={{ borderColor: 'var(--card-border)' }}>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 no-print">
            <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              {(['purnimanta', 'amanta'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCalendarSystem(s)}
                  className="px-3 py-1 rounded-lg font-semibold capitalize cursor-pointer"
                  style={{
                    background: calendarSystem === s ? 'var(--card)' : 'transparent',
                    color: calendarSystem === s ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: 'var(--card-border)' }}
            >
              <Printer className="w-3.5 h-3.5" /> Print Wall Calendar
            </button>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-[82px] sm:min-h-[108px] rounded-xl opacity-30" style={{ background: 'var(--bg-subtle)' }} />
          ))}
          {days.map((d) => {
            const dayNum = Number(d.dateKey.slice(8, 10));
            const fests = festivalsByDay.get(d.dateKey) ?? [];
            const isSelected = d.dateKey === dateKey;
            const isPurnima = d.tithi.index === 14;
            const isAmavasya = d.tithi.index === 29;
            const isEkadashi = d.tithi.index === 10 || d.tithi.index === 25;

            return (
              <button
                key={d.dateKey}
                type="button"
                onClick={() => {
                  setDateKey(d.dateKey);
                  setView('today');
                }}
                className="min-h-[82px] sm:min-h-[108px] p-2 rounded-xl border text-left flex flex-col justify-between transition-all hover:scale-[1.01] cursor-pointer"
                style={{
                  background: isSelected ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  borderColor: isSelected
                    ? 'var(--accent)'
                    : fests.some((f) => f.category === 'major')
                    ? 'var(--gold)'
                    : 'var(--card-border)',
                }}
              >
                <div className="flex items-start justify-between w-full">
                  <span className="text-sm sm:text-base font-bold leading-none">{dayNum}</span>
                  <span className="text-xs leading-none" title={d.tithi.name}>
                    {isPurnima ? '🌕' : isAmavasya ? '🌑' : isEkadashi ? '✦' : ''}
                  </span>
                </div>
                <div className="space-y-0.5 mt-1 w-full">
                  <div className="text-[10px] sm:text-[11px] font-medium truncate" style={{ color: 'var(--ink-muted)' }}>
                    {d.tithi.name.replace('Shukla ', 'Sh ').replace('Krishna ', 'Kr ')}
                  </div>
                  <div className="hidden sm:block text-[10px] opacity-65 truncate">
                    {fmtTime(d.sunrise, location.ianaTimezone)}
                  </div>
                  {fests.slice(0, 1).map((f) => (
                    <div
                      key={f.id}
                      className="text-[10px] font-semibold truncate px-1.5 py-0.5 rounded"
                      style={{
                        background: f.category === 'major' ? 'var(--accent)' : 'var(--gold-soft)',
                        color: f.category === 'major' ? '#fff' : 'var(--gold)',
                      }}
                    >
                      {f.name}
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

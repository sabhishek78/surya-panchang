import React, { useMemo, useState } from 'react';
import {
  computeYearEclipses,
  computeYearFestivals,
  generateFestivalsIcs,
  type FestivalEvent,
} from '@surya/panchang-core';
import { CalendarPlus, Moon, Search, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { downloadTextFile, fmtShortDate, fmtTime } from '../utils/format';

type TabFilter = 'all' | FestivalEvent['category'] | 'eclipses';

export const FestivalsPage: React.FC = () => {
  const { location, options, sampradaya, setSampradaya, setDateKey, setView } = useApp();
  const [year, setYear] = useState(2026);
  const [category, setCategory] = useState<TabFilter>('all');
  const [query, setQuery] = useState('');

  const allEvents = useMemo(() => computeYearFestivals(year, location, options), [year, location, options]);
  const eclipses = useMemo(() => computeYearEclipses(year, location), [year, location]);

  const filtered = useMemo(() => {
    if (category === 'eclipses') return [];
    return allEvents.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [allEvents, category, query]);

  const handleExport = () => {
    const ics = generateFestivalsIcs(filtered.length ? filtered : allEvents, location, `Surya Panchang ${year}`);
    downloadTextFile(`surya-panchang-festivals-${location.id}-${year}.ics`, ics, 'text/calendar;charset=utf-8');
  };

  const tabs: { id: TabFilter; label: string }[] = [
    { id: 'all', label: `All (${allEvents.length})` },
    { id: 'major', label: 'Major Festivals' },
    { id: 'ekadashi', label: 'Ekadashi & Parana' },
    { id: 'vrat', label: 'Pradosh & Sankashti' },
    { id: 'sankranti', label: 'Sankranti' },
    { id: 'lunar', label: 'Purnima & Amavasya' },
    { id: 'eclipses', label: `Eclipses (${eclipses.length})` },
  ];

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Festivals, Vrats &amp; Eclipses ({year})</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Dynamically calculated for <strong>{location.name}</strong> with Shastric rules, Parana &amp; Grahan Sutak times
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border text-xs font-semibold"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            >
              {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              {(['smarta', 'vaishnava'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSampradaya(s)}
                  className="px-2.5 py-1 rounded-lg font-semibold capitalize cursor-pointer"
                  style={{
                    background: sampradaya === s ? 'var(--card)' : 'transparent',
                    color: sampradaya === s ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Export .ics
            </button>
          </div>
        </div>

        {/* Search & Filter Pills */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              placeholder="Search Diwali, Ekadashi..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={category === 'eclipses'}
              className="w-full pl-9 pr-3 py-2 rounded-xl border text-sm disabled:opacity-50"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCategory(t.id)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer"
                style={{
                  background: category === t.id ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                  borderColor: category === t.id ? 'var(--accent)' : 'var(--card-border)',
                  color: category === t.id ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {category === 'eclipses' ? (
          <div className="space-y-3">
            {eclipses.map((ec) => (
              <div
                key={ec.id}
                className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  background: 'var(--bg-subtle)',
                  borderColor: ec.visibleLocally ? 'var(--accent)' : 'var(--card-border)',
                }}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {ec.kind === 'solar' ? (
                      <Sun className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    ) : (
                      <Moon className="w-4 h-4" style={{ color: 'var(--gold)' }} />
                    )}
                    <span className="font-bold text-base">{ec.name}</span>
                    <span className="font-devanagari text-xs opacity-75">{ec.sanskrit}</span>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: ec.visibleLocally ? 'var(--accent-soft)' : 'var(--card)',
                        color: ec.visibleLocally ? 'var(--accent)' : 'var(--ink-muted)',
                      }}
                    >
                      {ec.visibleLocally ? `Visible in ${location.name}` : 'Not visible locally'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
                    {ec.visibilityNote}
                  </p>
                  <div className="text-xs font-mono">
                    Start: <strong>{fmtTime(ec.startTime, location.ianaTimezone)}</strong> · Peak:{' '}
                    <strong>{fmtTime(ec.peakTime, location.ianaTimezone)}</strong> · End:{' '}
                    <strong>{fmtTime(ec.endTime, location.ianaTimezone)}</strong> · {ec.obscurationPct}% max
                  </div>
                  {ec.sutakStart && ec.sutakEnd && (
                    <div className="text-xs font-semibold" style={{ color: 'var(--bad)' }}>
                      Sutak Kaal: {fmtTime(ec.sutakStart, location.ianaTimezone)} –{' '}
                      {fmtTime(ec.sutakEnd, location.ianaTimezone)}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <span className="text-sm font-bold whitespace-nowrap">{fmtShortDate(ec.dateKey)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDateKey(ec.dateKey);
                      setView('today');
                    }}
                    className="text-xs font-semibold underline cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    Open Panchang →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((ev) => (
              <div
                key={`${ev.id}-${ev.dateKey}`}
                className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base">{ev.name}</span>
                    <span className="font-devanagari text-xs opacity-75">{ev.sanskrit}</span>
                    {ev.sampradayaNote && (
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}
                      >
                        {ev.sampradayaNote}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>{ev.description}</p>
                  <div className="text-[11px] opacity-80">
                    <strong>Nirnaya:</strong> {ev.nirnayaNote}
                  </div>
                  {ev.moonriseTime && (
                    <div className="text-xs font-semibold pt-0.5" style={{ color: 'var(--gold)' }}>
                      Moonrise ({location.name}): {fmtTime(ev.moonriseTime, location.ianaTimezone)}
                    </div>
                  )}
                  {ev.paranaWindow && (
                    <div className="text-xs font-semibold pt-0.5" style={{ color: 'var(--good)' }}>
                      Parana (Break-fast): {fmtTime(ev.paranaWindow.start, location.ianaTimezone)} –{' '}
                      {fmtTime(ev.paranaWindow.end, location.ianaTimezone)} (next day)
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <span className="text-sm font-bold whitespace-nowrap">{fmtShortDate(ev.dateKey)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDateKey(ev.dateKey);
                      setView('today');
                    }}
                    className="text-xs font-semibold underline cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    Open Panchang →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

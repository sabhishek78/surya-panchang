import React, { useMemo, useState } from 'react';
import {
  findMuhurats,
  MUHURAT_INTENT_LABELS,
  type MuhuratIntent,
} from '@surya/panchang-core';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fmtShortDate, fmtTime } from '../utils/format';

export const MuhuratPage: React.FC = () => {
  const { location, options, dateKey, activeProfile, setDateKey, setView } = useApp();
  const [intent, setIntent] = useState<MuhuratIntent>('griha-pravesh');
  const [daysAhead, setDaysAhead] = useState(60);
  const [usePersonal, setUsePersonal] = useState(true);

  const suggestions = useMemo(
    () =>
      findMuhurats(
        intent,
        dateKey,
        daysAhead,
        location,
        options,
        usePersonal && activeProfile ? activeProfile : undefined
      ),
    [intent, dateKey, daysAhead, location, options, usePersonal, activeProfile]
  );

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <Compass className="w-6 h-6" style={{ color: 'var(--accent)' }} />
              Shubh Muhurat Finder
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Filter upcoming dates in <strong>{location.name}</strong> by intent and optional personal Tarabala/Chandrabala
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {MUHURAT_INTENT_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIntent(item.id)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer"
              style={{
                background: intent === item.id ? 'var(--accent)' : 'var(--bg-subtle)',
                borderColor: intent === item.id ? 'var(--accent)' : 'var(--card-border)',
                color: intent === item.id ? '#fff' : 'var(--ink)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-5 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span style={{ color: 'var(--ink-muted)' }}>Horizon:</span>
            <select
              value={daysAhead}
              onChange={(e) => setDaysAhead(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border font-semibold"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            >
              <option value={30}>Next 30 days</option>
              <option value={60}>Next 60 days</option>
              <option value={90}>Next 90 days</option>
              <option value={180}>Next 180 days</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={usePersonal && Boolean(activeProfile)}
              disabled={!activeProfile}
              onChange={(e) => setUsePersonal(e.target.checked)}
            />
            <span>
              Filter for my Nakshatra{' '}
              {activeProfile ? `(${activeProfile.name})` : '(add profile in Family tab)'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {suggestions.map((s) => (
            <div
              key={s.dateKey}
              className="rounded-2xl border p-4 space-y-2"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-base">{fmtShortDate(s.dateKey)}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {s.tithiName} · {s.nakshatraName}
                  </div>
                </div>
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: s.score >= 85 ? 'var(--good-soft)' : 'var(--gold-soft)',
                    color: s.score >= 85 ? 'var(--good)' : 'var(--gold)',
                  }}
                >
                  {s.score}/100
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className="px-2 py-0.5 rounded-full font-bold"
                  style={{
                    background: s.panchakaMod9.safe ? 'var(--good-soft)' : 'var(--bad-soft)',
                    color: s.panchakaMod9.safe ? 'var(--good)' : 'var(--bad)',
                  }}
                >
                  {s.panchakaMod9.name} (mod 9 = {s.panchakaMod9.remainder})
                </span>
                {s.disqualificationNote && (
                  <span className="px-2 py-0.5 rounded-full font-bold" style={{ background: 'var(--bad-soft)', color: 'var(--bad)' }}>
                    Classical Hold
                  </span>
                )}
              </div>

              <div className="text-xs font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                Best window: {s.bestWindow.label} ({fmtTime(s.bestWindow.startTime, location.ianaTimezone)} –{' '}
                {fmtTime(s.bestWindow.endTime, location.ianaTimezone)})
              </div>

              <ul className="text-xs space-y-0.5" style={{ color: 'var(--ink-muted)' }}>
                {s.reasons.map((r) => (
                  <li key={r}>✓ {r}</li>
                ))}
                {s.cautions.map((c) => (
                  <li key={c} style={{ color: 'var(--bad)' }}>△ {c}</li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  setDateKey(s.dateKey);
                  setView('today');
                }}
                className="text-xs font-semibold underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                View full day timeline →
              </button>
            </div>
          ))}
        </div>

        {(intent === 'vivah' || intent === 'griha-pravesh') && (
          <div
            className="mt-4 p-3.5 rounded-xl border text-xs"
            style={{ background: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
          >
            <strong>Classical Note:</strong> Dates automatically check <em>Guru/Shukra Asta</em> (combustion),{' '}
            <em>Kharmas / Adhika Masa</em>, <em>Chaturmasa</em> (for Vivah), <em>Bhadra on Prithvi Loka</em>, and{' '}
            <em>Panchaka Rahita (mod 9)</em>. For final wedding or housewarming timing, always confirm{' '}
            <em>Lagna Shuddhi</em> (clean Ascendant &amp; unoccupied 8th house) with a qualified <em>Daivajna</em>.
          </div>
        )}
      </section>
    </div>
  );
};

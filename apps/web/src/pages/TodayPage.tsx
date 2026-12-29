import React, { useMemo, useState } from 'react';
import {
  addDaysToDateKey,
  computePersonalGuidance,
  getVedicTime,
  GLOBAL_CITIES,
} from '@surya/panchang-core';
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Globe2,
  Share2,
  Sparkles,
  Sunrise,
  Sunset,
  Moon,
  ScrollText,
  Info,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MoonPhaseOrb } from '../components/MoonPhaseOrb';
import { DayArcTimeline } from '../components/DayArcTimeline';
import { downloadShareablePanchangCard, fmtDurationFromNow, fmtPrettyDate, fmtTime } from '../utils/format';

export const TodayPage: React.FC = () => {
  const {
    panchangDay: day,
    secondaryPanchangDay: secDay,
    secondaryLocation,
    setSecondaryCityId,
    setDateKey,
    jumpToToday,
    now,
    activeProfile,
    setView,
    openOnboarding,
    isFirstVisit,
    dismissWelcome,
    detectGpsLocation,
    todayEclipse,
  } = useApp();

  const tz = day.location.ianaTimezone;
  const [slotTab, setSlotTab] = useState<'choghadiya' | 'hora'>('choghadiya');
  const [expandedLimb, setExpandedLimb] = useState<string | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);

  const vedicTime = useMemo(() => getVedicTime(now, day.sunrise), [now, day.sunrise]);
  const personal = useMemo(
    () => (activeProfile ? computePersonalGuidance(day, activeProfile) : null),
    [day, activeProfile]
  );

  // Current live window status pill
  const activeMuhurat = day.muhurats.find(
    (m) => now.getTime() >= m.startTime.getTime() && now.getTime() < m.endTime.getTime()
  );
  const nextRahu = day.muhurats.find((m) => m.id === 'rahu-kaal');
  const nextAbhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');

  const tithiProgressPct = Math.max(
    0,
    Math.min(
      100,
      ((now.getTime() - day.tithi.startTime.getTime()) /
        Math.max(1, day.tithi.endTime.getTime() - day.tithi.startTime.getTime())) *
        100
    )
  );

  const limbs = [
    { id: 'tithi', label: 'Tithi', el: day.tithi, next: day.nextTithi },
    { id: 'nakshatra', label: 'Nakshatra', el: day.nakshatra, next: day.nextNakshatra },
    { id: 'yoga', label: 'Yoga', el: day.yoga, next: day.nextYoga },
    { id: 'karana', label: 'Karana', el: day.karana, next: day.nextKarana },
  ];

  return (
    <div className="space-y-6">
      {/* First-Visit Non-Intrusive Welcome Strip */}
      {isFirstVisit && (
        <div
          className="surface-card p-4 flex flex-wrap items-center justify-between gap-3 border"
          style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
        >
          <div className="text-xs sm:text-sm">
            <strong>Welcome to Surya Panchang!</strong> Set your exact city &amp; tradition for accurate local Tithi, Ekadashi Parana, and Rahu Kaal.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={gpsBusy}
              onClick={async () => {
                setGpsBusy(true);
                try {
                  await detectGpsLocation();
                  dismissWelcome();
                } catch {
                  openOnboarding();
                } finally {
                  setGpsBusy(false);
                }
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              style={{ background: 'var(--accent)' }}
            >
              <Crosshair className="w-3.5 h-3.5" />
              {gpsBusy ? 'Locating…' : 'Use GPS'}
            </button>
            <button
              type="button"
              onClick={openOnboarding}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer"
              style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}
            >
              Quick Setup
            </button>
            <button type="button" onClick={dismissWelcome} className="p-1 opacity-70 hover:opacity-100 cursor-pointer" aria-label="Dismiss welcome">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Eclipse (Grahan) Alert Banner */}
      {todayEclipse && (
        <div
          className="surface-card p-4 border flex flex-wrap items-center justify-between gap-3"
          style={{
            background: todayEclipse.visibleLocally ? 'var(--bad-soft)' : 'var(--gold-soft)',
            borderColor: todayEclipse.visibleLocally ? 'var(--bad)' : 'var(--gold)',
          }}
        >
          <div className="text-xs sm:text-sm space-y-0.5">
            <div className="font-bold">
              {todayEclipse.kind === 'solar' ? '☀' : '☾'} {todayEclipse.name}
            </div>
            <div style={{ color: 'var(--ink-muted)' }}>{todayEclipse.visibilityNote}</div>
            <div className="font-mono text-xs">
              Peak: <strong>{fmtTime(todayEclipse.peakTime, tz)}</strong>
              {todayEclipse.sutakStart && todayEclipse.sutakEnd && (
                <> · Sutak: <strong>{fmtTime(todayEclipse.sutakStart, tz)} – {fmtTime(todayEclipse.sutakEnd, tz)}</strong></>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setView('festivals')}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
            style={{ color: 'var(--accent)' }}
          >
            All Eclipses →
          </button>
        </div>
      )}

      {/* Date Stepper Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDateKey(addDaysToDateKey(day.dateKey, -1))}
            className="surface-card p-2.5 hover:opacity-80 cursor-pointer"
            aria-label="Previous day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="date"
            value={day.dateKey}
            onChange={(e) => e.target.value && setDateKey(e.target.value)}
            className="surface-card px-3.5 py-2 text-sm font-semibold cursor-pointer"
            style={{ color: 'var(--ink)' }}
          />
          <button
            type="button"
            onClick={() => setDateKey(addDaysToDateKey(day.dateKey, 1))}
            className="surface-card p-2.5 hover:opacity-80 cursor-pointer"
            aria-label="Next day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={jumpToToday}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer"
            style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('family')}
            className="surface-card px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
          >
            <ScrollText className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Today&apos;s Sankalpa
          </button>
          <button
            type="button"
            onClick={() => downloadShareablePanchangCard(day)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 text-white cursor-pointer hover:opacity-95"
            style={{ background: 'var(--accent)' }}
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Card
          </button>
        </div>
      </div>

      {/* HERO RIGHT-NOW CARD */}
      <section className="surface-card p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full pointer-events-none opacity-25 blur-3xl"
          style={{ background: 'var(--gold)' }}
        />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="shrink-0">
              <MoonPhaseOrb elongation={day.moonElongation} size={88} />
              <div className="text-[11px] text-center mt-1 font-medium" style={{ color: 'var(--ink-muted)' }}>
                {Math.round(day.moonIllumination * 100)}% lit
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                  style={{
                    background: activeMuhurat
                      ? activeMuhurat.kind === 'auspicious'
                        ? 'var(--good-soft)'
                        : 'var(--bad-soft)'
                      : 'var(--gold-soft)',
                    color: activeMuhurat
                      ? activeMuhurat.kind === 'auspicious'
                        ? 'var(--good)'
                        : 'var(--bad)'
                      : 'var(--gold)',
                  }}
                >
                  {activeMuhurat
                    ? `${activeMuhurat.name} Active`
                    : nextRahu && nextRahu.startTime > now
                    ? `Rahu Kaal ${fmtDurationFromNow(nextRahu.startTime, now)}`
                    : nextAbhijit && nextAbhijit.startTime > now
                    ? `Abhijit ${fmtDurationFromNow(nextAbhijit.startTime, now)}`
                    : day.moonPhaseName}
                </span>
                <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                  {day.location.name} · {day.options.calendarSystem === 'purnimanta' ? 'Purnimanta' : 'Amanta'}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight">
                {day.tithi.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                <span className="font-devanagari font-semibold" style={{ color: 'var(--accent)' }}>
                  {day.tithi.sanskrit}
                </span>
                <span>·</span>
                <span>{day.lunarMonth.name} {day.paksha} Paksha</span>
                <span>·</span>
                <span>Vikram Samvat {day.vikramSamvat}</span>
                <span>·</span>
                <span className="font-medium">{fmtPrettyDate(day.dateKey)}</span>
              </div>

              {/* Tithi progress bar */}
              <div className="mt-4 max-w-md">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: 'var(--ink-muted)' }}>
                    {day.nakshatra.name} Nakshatra · {day.vara.name}
                  </span>
                  <span className="font-semibold">
                    Ends {fmtTime(day.tithi.endTime, tz)}{day.tithi.isNextDayEnd ? ' (+1d)' : ''}
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-subtle)' }}>
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${tithiProgressPct}%`, background: 'var(--accent)' }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sun/Moon & Vedic Time metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2.5 min-w-[240px]">
            <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                <Sunrise className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} /> SUNRISE
              </div>
              <div className="text-base font-bold mt-0.5">{fmtTime(day.sunrise, tz)}</div>
            </div>
            <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                <Sunset className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> SUNSET
              </div>
              <div className="text-base font-bold mt-0.5">{fmtTime(day.sunset, tz)}</div>
            </div>
            <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                <Moon className="w-3.5 h-3.5" /> MOONRISE
              </div>
              <div className="text-sm font-bold mt-0.5">{fmtTime(day.moonrise, tz)}</div>
            </div>
            <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>VEDIC TIME</div>
              <div className="text-sm font-mono font-bold mt-0.5" style={{ color: 'var(--accent)' }}>
                {vedicTime.ghati} Gh {vedicTime.pala} Pa
              </div>
            </div>
          </div>
        </div>

        {/* Today's Festivals & Special Yogas badges */}
        {(day.festivals.length > 0 || day.specialYogas.length > 0) && (
          <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t" style={{ borderColor: 'var(--card-border)' }}>
            {day.festivals.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {f.name}
              </span>
            ))}
            {day.specialYogas.map((y) => (
              <span
                key={y.id}
                title={y.description}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
                style={{
                  background: y.kind === 'auspicious' ? 'var(--good-soft)' : 'var(--bad-soft)',
                  color: y.kind === 'auspicious' ? 'var(--good)' : 'var(--bad)',
                }}
              >
                {y.kind === 'auspicious' ? '✦' : '△'} {y.name}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Personal Guidance + NRI Dual-City Comparison Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Personal "For Me" Card */}
        <section className="surface-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-2xl font-bold">Personal Guidance</h2>
            {personal ? (
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-full"
                style={{
                  background:
                    personal.overallScore >= 75
                      ? 'var(--good-soft)'
                      : personal.overallScore <= 45
                      ? 'var(--bad-soft)'
                      : 'var(--gold-soft)',
                  color:
                    personal.overallScore >= 75
                      ? 'var(--good)'
                      : personal.overallScore <= 45
                      ? 'var(--bad)'
                      : 'var(--gold)',
                }}
              >
                Score {personal.overallScore}/100 · {personal.profile.name}
              </span>
            ) : (
              <button
                type="button"
                onClick={openOnboarding}
                className="text-xs font-semibold underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                Set Janma Nakshatra →
              </button>
            )}
          </div>
          {personal ? (
            <div className="space-y-3 text-sm">
              <p style={{ color: 'var(--ink-muted)' }}>{personal.overallSummary}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] font-semibold uppercase" style={{ color: 'var(--ink-muted)' }}>Tarabala</div>
                  <div className="font-bold mt-0.5">{personal.tarabala.name} Tara</div>
                  <div className="text-[11px] mt-1" style={{ color: 'var(--ink-muted)' }}>{personal.tarabala.advice}</div>
                </div>
                <div className="rounded-xl p-3 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] font-semibold uppercase" style={{ color: 'var(--ink-muted)' }}>Chandrabala</div>
                  <div className="font-bold mt-0.5">House {personal.chandrabala.house}</div>
                  <div className="text-[11px] mt-1" style={{ color: 'var(--ink-muted)' }}>{personal.chandrabala.advice}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm space-y-2" style={{ color: 'var(--ink-muted)' }}>
              <p>
                Generic panchang apps show everyone the same day. Add your Janma Nakshatra & Rashi to unlock live{' '}
                <strong>Tarabala</strong>, <strong>Chandrabala</strong>, and personalized Muhurat filtering.
              </p>
              <button
                type="button"
                onClick={() => setView('family')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                Add Family Profile
              </button>
            </div>
          )}
        </section>

        {/* NRI Dual-City Comparison */}
        <section className="surface-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-2xl font-bold flex items-center gap-2">
              <Globe2 className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              Dual-City NRI View
            </h2>
            <select
              value={secondaryLocation?.id ?? ''}
              onChange={(e) => setSecondaryCityId(e.target.value || null)}
              className="text-xs px-2.5 py-1.5 rounded-lg border"
              style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
            >
              <option value="">Off</option>
              {GLOBAL_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  Compare: {c.name} ({c.country})
                </option>
              ))}
            </select>
          </div>
          {secDay && secondaryLocation ? (
            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              {[day, secDay].map((d) => (
                <div
                  key={d.location.id}
                  className="rounded-xl p-3 border"
                  style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}
                >
                  <div className="font-bold text-sm">{d.location.name}</div>
                  <div className="text-[11px] mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                    Sunrise {fmtTime(d.sunrise, d.location.ianaTimezone)}
                  </div>
                  <div className="font-semibold">{d.tithi.name}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {d.nakshatra.name}
                  </div>
                  {d.festivals.length > 0 && (
                    <div className="mt-1.5 text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                      ✦ {d.festivals[0].name}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>
              Select a second city above (e.g., parents’ city in India) to compare Tithi & Festival dates side-by-side.
            </p>
          )}
        </section>
      </div>

      {/* Signature 24h Day-Arc Muhurat Timeline */}
      <DayArcTimeline day={day} now={now} />

      {/* Traditional Insights: Shivavasa, Agnivasa, Disha Shoola, Panchaka mod 9 */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="font-display text-2xl font-bold">Traditional Insights</h2>
          <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Sunrise school: {day.options.sunriseMode === 'disc-center' ? 'Disc Center (Madhya Bimba)' : 'Upper Limb (Refracted)'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <div className="uppercase font-bold tracking-wider" style={{ color: day.shivavasa.status === 'auspicious' ? 'var(--good)' : 'var(--gold)' }}>
              Shivavasa (Rudrabhisheka)
            </div>
            <div className="text-sm font-bold">{day.shivavasa.location} <span className="font-devanagari font-normal opacity-75">{day.shivavasa.sanskrit}</span></div>
            <div style={{ color: 'var(--ink-muted)' }}>{day.shivavasa.note}</div>
          </div>

          <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <div className="uppercase font-bold tracking-wider" style={{ color: day.agnivasa.status === 'auspicious' ? 'var(--good)' : 'var(--gold)' }}>
              Agnivasa (Homa)
            </div>
            <div className="text-sm font-bold">{day.agnivasa.location} <span className="font-devanagari font-normal opacity-75">{day.agnivasa.sanskrit}</span></div>
            <div style={{ color: 'var(--ink-muted)' }}>{day.agnivasa.note}</div>
          </div>

          <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <div className="uppercase font-bold tracking-wider" style={{ color: 'var(--accent)' }}>
              Disha Shoola (Travel)
            </div>
            <div className="text-sm font-bold">{day.dishaShoola.direction} <span className="font-devanagari font-normal opacity-75">{day.dishaShoola.sanskrit}</span></div>
            <div style={{ color: 'var(--ink-muted)' }}>{day.dishaShoola.parihara}</div>
          </div>

          <div className="p-3.5 rounded-xl border space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <div className="uppercase font-bold tracking-wider" style={{ color: day.panchakaMod9.status === 'safe' ? 'var(--good)' : 'var(--bad)' }}>
              Panchaka Rahita (mod 9)
            </div>
            <div className="text-sm font-bold">{day.panchakaMod9.name}</div>
            <div style={{ color: 'var(--ink-muted)' }}>{day.panchakaMod9.note}</div>
          </div>
        </div>
      </section>

      {/* Five Limbs (Panchangam) Grid with plain-language explainers */}
      <section className="surface-card p-5 sm:p-6">
        <h2 className="font-display text-2xl font-bold mb-1">Panchang Elements (Five Limbs)</h2>
        <p className="text-xs sm:text-sm mb-4" style={{ color: 'var(--ink-muted)' }}>
          Calculated at local sunrise using Lahiri Chitrapaksha Ayanamsa ({day.ayanamsaDeg.toFixed(3)}°) · Click any card to learn its meaning
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {limbs.map(({ id, label, el, next }) => {
            const open = expandedLimb === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setExpandedLimb(open ? null : id)}
                className="text-left p-4 rounded-2xl border transition-colors cursor-pointer"
                style={{ background: 'var(--bg-subtle)', borderColor: open ? 'var(--accent)' : 'var(--card-border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                      {label} #{el.number}
                    </div>
                    <div className="text-lg font-bold mt-0.5">
                      {el.name}{' '}
                      <span className="font-devanagari text-sm font-medium opacity-75">{el.sanskrit}</span>
                    </div>
                  </div>
                  <Info className="w-4 h-4 shrink-0 mt-1 opacity-50" />
                </div>
                <div className="text-xs font-mono mt-1.5" style={{ color: 'var(--ink-muted)' }}>
                  Ends {fmtTime(el.endTime, tz)}{el.isNextDayEnd ? ' (+1d)' : ''} · Next: <strong>{next.name}</strong>
                </div>
                {open && (
                  <div className="mt-3 pt-2.5 border-t text-xs space-y-1" style={{ borderColor: 'var(--card-border)' }}>
                    <div><strong>Deity / Lord:</strong> {el.deityOrLord}</div>
                    <div style={{ color: 'var(--ink-muted)' }}>{el.meaning}</div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Era & Cosmic Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-4 border-t text-xs" style={{ borderColor: 'var(--card-border)' }}>
          <div>
            <span style={{ color: 'var(--ink-muted)' }}>Samvatsara</span>
            <div className="font-semibold">{day.samvatsara.name} ({day.shakaSamvat})</div>
          </div>
          <div>
            <span style={{ color: 'var(--ink-muted)' }}>Ayana & Ritu</span>
            <div className="font-semibold">{day.ayana.name} · {day.ritu.name}</div>
          </div>
          <div>
            <span style={{ color: 'var(--ink-muted)' }}>Sun / Moon Rashi</span>
            <div className="font-semibold">{day.sunRashi.name.split(' ')[0]} / {day.moonRashi.name.split(' ')[0]}</div>
          </div>
          <div>
            <span style={{ color: 'var(--ink-muted)' }}>Regional Solar</span>
            <div className="font-semibold">{day.lunarMonth.regionalMonthLabel}</div>
          </div>
        </div>
      </section>

      {/* Choghadiya & 24-Hour Hora */}
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-2xl font-bold">Choghadiya & Planetary Hora</h2>
          <div className="inline-flex rounded-xl p-1 border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <button
              type="button"
              onClick={() => setSlotTab('choghadiya')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              style={{
                background: slotTab === 'choghadiya' ? 'var(--card)' : 'transparent',
                color: slotTab === 'choghadiya' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              Choghadiya (16)
            </button>
            <button
              type="button"
              onClick={() => setSlotTab('hora')}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
              style={{
                background: slotTab === 'hora' ? 'var(--card)' : 'transparent',
                color: slotTab === 'hora' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              Planetary Hora (24)
            </button>
          </div>
        </div>

        {slotTab === 'choghadiya' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(['day', 'night'] as const).map((period) => (
              <div key={period}>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--ink-muted)' }}>
                  {period === 'day' ? 'Daytime Choghadiya' : 'Nighttime Choghadiya'}
                </h3>
                <div className="space-y-2">
                  {day.choghadiya
                    .filter((s) => s.period === period)
                    .map((slot) => {
                      const active = now >= slot.startTime && now < slot.endTime;
                      const color =
                        slot.quality === 'best' || slot.quality === 'good'
                          ? 'var(--good)'
                          : slot.quality === 'avoid'
                          ? 'var(--bad)'
                          : 'var(--gold)';
                      return (
                        <div
                          key={slot.index}
                          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm"
                          style={{
                            background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                            borderColor: active ? 'var(--accent)' : 'var(--card-border)',
                          }}
                        >
                          <div>
                            <span className="font-semibold">{slot.name}</span>{' '}
                            <span className="text-[11px] font-medium px-1.5 py-0.5 rounded" style={{ color, background: 'var(--card)' }}>
                              {slot.quality}
                            </span>
                            <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{slot.note}</div>
                          </div>
                          <span className="text-xs font-mono whitespace-nowrap ml-2">
                            {fmtTime(slot.startTime, tz)} – {fmtTime(slot.endTime, tz)}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {day.horas.map((h) => {
              const active = now >= h.startTime && now < h.endTime;
              return (
                <div
                  key={h.index}
                  className="px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2"
                  style={{
                    background: active ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                    borderColor: active ? 'var(--accent)' : 'var(--card-border)',
                  }}
                >
                  <div>
                    <div className="font-bold text-sm">
                      {h.planet} <span className="font-devanagari opacity-70">{h.sanskrit}</span>
                      <span className="ml-1.5 text-[10px] uppercase opacity-60">{h.period}</span>
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>{h.favorableFor}</div>
                  </div>
                  <span className="font-mono whitespace-nowrap">{fmtTime(h.startTime, tz)}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

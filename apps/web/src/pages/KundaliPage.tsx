import React, { useMemo, useState } from 'react';
import {
  computeAshtakoota,
  computeKundali,
  getCityById,
  GLOBAL_CITIES,
} from '@surya/panchang-core';
import { useApp } from '../context/AppContext';
import { KundaliSvg } from '../components/KundaliSvg';

function fmtYearMonth(d: Date): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(d);
}

export const KundaliPage: React.FC = () => {
  const { location } = useApp();
  const [subTab, setSubTab] = useState<'chart' | 'milan'>('chart');
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [division, setDivision] = useState<'D1' | 'D9'>('D1');
  const [expandedDasha, setExpandedDasha] = useState<string | null>(null);

  // Person A inputs
  const [aDate, setADate] = useState('1995-05-14');
  const [aTime, setATime] = useState('09:30');
  const [aCityId, setACityId] = useState(location.id);

  // Person B inputs (for Matchmaking)
  const [bDate, setBDate] = useState('1996-11-22');
  const [bTime, setBTime] = useState('14:15');
  const [bCityId, setBCityId] = useState('mumbai');

  const safeADate = /^\d{4}-\d{2}-\d{2}$/.test(aDate) ? aDate : '1995-05-14';
  const safeATime = /^\d{2}:\d{2}$/.test(aTime) ? aTime : '09:30';
  const safeBDate = /^\d{4}-\d{2}-\d{2}$/.test(bDate) ? bDate : '1996-11-22';
  const safeBTime = /^\d{2}:\d{2}$/.test(bTime) ? bTime : '14:15';

  const chartA = useMemo(
    () => computeKundali(safeADate, safeATime, getCityById(aCityId), 'lahiri'),
    [safeADate, safeATime, aCityId]
  );

  const chartB = useMemo(
    () => computeKundali(safeBDate, safeBTime, getCityById(bCityId), 'lahiri'),
    [safeBDate, safeBTime, bCityId]
  );

  const milan = useMemo(
    () =>
      computeAshtakoota(
        { moonRashiIndex: chartA.moonRashiIndex, nakshatraIndex: chartA.janmaNakshatraIndex },
        { moonRashiIndex: chartB.moonRashiIndex, nakshatraIndex: chartB.janmaNakshatraIndex }
      ),
    [chartA, chartB]
  );

  return (
    <div className="space-y-5">
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-3xl font-bold">Vedic Kundali & Ashtakoota</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              100% offline ephemeris · D1 Lagna, D9 Navamsha, 120-yr Vimshottari Dasha & Gochar transits
            </p>
          </div>

          <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            <button
              type="button"
              onClick={() => setSubTab('chart')}
              className="px-3.5 py-1.5 rounded-lg font-semibold cursor-pointer"
              style={{
                background: subTab === 'chart' ? 'var(--card)' : 'transparent',
                color: subTab === 'chart' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              Birth Chart & Dasha
            </button>
            <button
              type="button"
              onClick={() => setSubTab('milan')}
              className="px-3.5 py-1.5 rounded-lg font-semibold cursor-pointer"
              style={{
                background: subTab === 'milan' ? 'var(--card)' : 'transparent',
                color: subTab === 'milan' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              Kundali Milan (36 Guna)
            </button>
          </div>
        </div>

        {subTab === 'chart' ? (
          <div className="space-y-6">
            {/* Birth Details Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Birth Date</label>
                <input
                  type="date"
                  value={aDate}
                  onChange={(e) => e.target.value && setADate(e.target.value)}
                  className="w-full p-2 rounded-lg border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Birth Time (24h)</label>
                <input
                  type="time"
                  value={aTime}
                  onChange={(e) => e.target.value && setATime(e.target.value)}
                  className="w-full p-2 rounded-lg border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Birth City</label>
                <select
                  value={aCityId}
                  onChange={(e) => setACityId(e.target.value)}
                  className="w-full p-2 rounded-lg border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                >
                  {GLOBAL_CITIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}, {c.country}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chart & Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="inline-flex rounded-lg p-0.5 border text-xs" style={{ borderColor: 'var(--card-border)' }}>
                    {(['north', 'south'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setChartStyle(st)}
                        className="px-3 py-1 rounded-md font-semibold capitalize cursor-pointer"
                        style={{
                          background: chartStyle === st ? 'var(--accent-soft)' : 'transparent',
                          color: chartStyle === st ? 'var(--accent)' : 'var(--ink-muted)',
                        }}
                      >
                        {st} Indian
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex rounded-lg p-0.5 border text-xs" style={{ borderColor: 'var(--card-border)' }}>
                    {(['D1', 'D9'] as const).map((dv) => (
                      <button
                        key={dv}
                        type="button"
                        onClick={() => setDivision(dv)}
                        className="px-3 py-1 rounded-md font-semibold cursor-pointer"
                        style={{
                          background: division === dv ? 'var(--accent-soft)' : 'transparent',
                          color: division === dv ? 'var(--accent)' : 'var(--ink-muted)',
                        }}
                      >
                        {dv === 'D1' ? 'D1 Lagna' : 'D9 Navamsha'}
                      </button>
                    ))}
                  </div>
                </div>
                <KundaliSvg chart={chartA} style={chartStyle} division={division} />
              </div>

              {/* Graha Positions Table */}
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Lagna</div>
                    <div className="font-bold text-sm">{chartA.lagna.rashiName}</div>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Moon Rashi</div>
                    <div className="font-bold text-sm">{chartA.moonRashiName}</div>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Nakshatra</div>
                    <div className="font-bold text-sm">{chartA.janmaNakshatraName} ({chartA.janmaPada})</div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--card-border)' }}>
                  <table className="w-full text-xs text-left">
                    <thead style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>
                      <tr>
                        <th className="py-2 px-3">Graha</th>
                        <th className="py-2 px-2">Sign</th>
                        <th className="py-2 px-2">Deg</th>
                        <th className="py-2 px-2">Nakshatra (P)</th>
                        <th className="py-2 px-2">H</th>
                        <th className="py-2 px-2">D9</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chartA.grahas.map((g) => (
                        <tr key={g.id} className="border-t" style={{ borderColor: 'var(--card-border)' }}>
                          <td className="py-2 px-3 font-semibold">
                            {g.name} {g.isRetrograde && g.id !== 'Rahu' && g.id !== 'Ketu' ? '(R)' : ''}
                          </td>
                          <td className="py-2 px-2">{g.rashiName}</td>
                          <td className="py-2 px-2 font-mono">{g.degreeInSign.toFixed(1)}°</td>
                          <td className="py-2 px-2">{g.nakshatraName} ({g.pada})</td>
                          <td className="py-2 px-2 font-mono">{g.house}</td>
                          <td className="py-2 px-2">{g.d9RashiName}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Sade Sati & Live Gochar Transits */}
            <div className="p-4 rounded-2xl border space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">Live Gochar (Transits from Natal Moon)</h2>
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: chartA.sadeSatiStatus.active ? 'var(--gold-soft)' : 'var(--good-soft)',
                    color: chartA.sadeSatiStatus.active ? 'var(--gold)' : 'var(--good)',
                  }}
                >
                  Sade Sati: {chartA.sadeSatiStatus.phase}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>{chartA.sadeSatiStatus.note}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {chartA.transits.map((t) => (
                  <div key={t.planet} className="p-2.5 rounded-xl border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                    <div className="font-bold">
                      {t.planet} in {t.transitRashi} · H{t.houseFromMoon}
                    </div>
                    <div style={{ color: 'var(--ink-muted)' }}>{t.note}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vimshottari Dasha */}
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-bold">120-Year Vimshottari Dasha</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {chartA.dashas.map((d) => {
                  const isCurrent = Date.now() >= d.startDate.getTime() && Date.now() < d.endDate.getTime();
                  const isOpen = expandedDasha === d.lord;
                  return (
                    <button
                      key={d.lord}
                      type="button"
                      onClick={() => setExpandedDasha(isOpen ? null : d.lord)}
                      className="text-left p-3.5 rounded-xl border cursor-pointer"
                      style={{
                        background: isCurrent ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        borderColor: isCurrent ? 'var(--accent)' : 'var(--card-border)',
                      }}
                    >
                      <div className="flex items-center justify-between text-sm font-bold">
                        <span>{d.lord} Mahadasha {isCurrent && '· Active'}</span>
                        <span className="text-xs opacity-70">{d.years.toFixed(1)}y</span>
                      </div>
                      <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {fmtYearMonth(d.startDate)} – {fmtYearMonth(d.endDate)}
                      </div>
                      {isOpen && (
                        <div className="mt-2.5 pt-2 border-t space-y-1 text-[11px]" style={{ borderColor: 'var(--card-border)' }}>
                          {d.antardashas.map((ad) => (
                            <div key={`${d.lord}-${ad.lord}`} className="flex justify-between">
                              <span>{d.lord}/{ad.lord}</span>
                              <span className="font-mono opacity-80">{fmtYearMonth(ad.startDate)}–{fmtYearMonth(ad.endDate)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                <div className="font-bold text-sm">Person A</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={aDate} onChange={(e) => e.target.value && setADate(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                  <input type="time" value={aTime} onChange={(e) => e.target.value && setATime(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                </div>
                <select value={aCityId} onChange={(e) => setACityId(e.target.value)} className="w-full p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                  {GLOBAL_CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Moon: <strong>{chartA.moonRashiName}</strong> · {chartA.janmaNakshatraName}
                </div>
              </div>

              <div className="p-4 rounded-2xl border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                <div className="font-bold text-sm">Person B</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={bDate} onChange={(e) => e.target.value && setBDate(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                  <input type="time" value={bTime} onChange={(e) => e.target.value && setBTime(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                </div>
                <select value={bCityId} onChange={(e) => setBCityId(e.target.value)} className="w-full p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                  {GLOBAL_CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Moon: <strong>{chartB.moonRashiName}</strong> · {chartB.janmaNakshatraName}
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl border text-center" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
              <div className="font-display text-5xl font-bold" style={{ color: 'var(--accent)' }}>
                {milan.totalScore} / {milan.maxScore}
              </div>
              <div className="font-bold text-lg mt-1">{milan.verdict}</div>
              <p className="text-xs sm:text-sm max-w-xl mx-auto mt-1" style={{ color: 'var(--ink-muted)' }}>
                {milan.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {milan.kootas.map((k) => (
                <div key={k.name} className="p-3.5 rounded-xl border text-xs space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="flex justify-between font-bold text-sm">
                    <span>{k.name}</span>
                    <span style={{ color: k.points >= k.maxPoints * 0.6 ? 'var(--good)' : 'var(--gold)' }}>
                      {k.points}/{k.maxPoints}
                    </span>
                  </div>
                  <div className="opacity-75">{k.aValue} ↔ {k.bValue}</div>
                  <div style={{ color: 'var(--ink-muted)' }}>{k.note}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

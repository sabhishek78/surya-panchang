import React, { useMemo, useState } from 'react';
import {
  computeAshtakoota,
  computeKundali,
  computePrashnaNow,
  computePratyantardashas,
  getCityById,
  GLOBAL_CITIES,
  RASHI_META,
  type DashaAntardasha,
  type NodeMode,
} from '@surya/panchang-core';
import { useApp } from '../context/AppContext';
import { KundaliSvg } from '../components/KundaliSvg';

type DivisionKey = 'D1' | 'D9' | 'D3' | 'D20' | 'D30';

const AMSA_DOMAIN_NOTES: Record<DivisionKey, string> = {
  D1: 'Base Rashi chart — primary foundation of life events. Never abandon D1 for endless divisionals.',
  D9: 'Navamsha (D9) reveals planetary refinement, colour, and inner strength — never read as an independent 12-house replacement for D1.',
  D3: 'Drekkana (D3) classically indicates physical constitution, vitality, and co-borns.',
  D20: 'Vimshamsha (D20) focuses strictly on spirituality, devotion, and Guru grace (inspect D20 9th lord).',
  D30: 'Trimshamsha (D30) reflects character, habits, resilience, and inner nature.',
};

function fmtYearMonth(d: Date): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(d);
}

function fmtShortDay(d: Date): string {
  return new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: '2-digit' }).format(d);
}

export const KundaliPage: React.FC = () => {
  const { location, now } = useApp();
  const [subTab, setSubTab] = useState<'chart' | 'milan' | 'prashna'>('chart');
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [division, setDivision] = useState<DivisionKey>('D1');
  const [nodeMode, setNodeMode] = useState<NodeMode>('mean');
  const [expandedDasha, setExpandedDasha] = useState<string | null>(null);
  const [selectedAd, setSelectedAd] = useState<{ mdLord: string; ad: DashaAntardasha } | null>(null);

  // Person A inputs
  const [aDate, setADate] = useState('1995-05-14');
  const [aTime, setATime] = useState('09:30');
  const [aCityId, setACityId] = useState(location.id);

  // Person B inputs (for Matchmaking)
  const [bDate, setBDate] = useState('1996-11-22');
  const [bTime, setBTime] = useState('14:15');
  const [bCityId, setBCityId] = useState('mumbai');

  // Prashna inputs
  const [arudhaNum, setArudhaNum] = useState<string>('1');
  const [prashnaSeedTime, setPrashnaSeedTime] = useState<Date>(() => now);

  const safeADate = /^\d{4}-\d{2}-\d{2}$/.test(aDate) ? aDate : '1995-05-14';
  const safeATime = /^\d{2}:\d{2}$/.test(aTime) ? aTime : '09:30';
  const safeBDate = /^\d{4}-\d{2}-\d{2}$/.test(bDate) ? bDate : '1996-11-22';
  const safeBTime = /^\d{2}:\d{2}$/.test(bTime) ? bTime : '14:15';

  const chartA = useMemo(
    () => computeKundali(safeADate, safeATime, getCityById(aCityId), 'lahiri', nodeMode),
    [safeADate, safeATime, aCityId, nodeMode]
  );

  const chartB = useMemo(
    () => computeKundali(safeBDate, safeBTime, getCityById(bCityId), 'lahiri', nodeMode),
    [safeBDate, safeBTime, bCityId, nodeMode]
  );

  const milan = useMemo(
    () =>
      computeAshtakoota(
        { moonRashiIndex: chartA.moonRashiIndex, nakshatraIndex: chartA.janmaNakshatraIndex, pada: chartA.janmaPada },
        { moonRashiIndex: chartB.moonRashiIndex, nakshatraIndex: chartB.janmaNakshatraIndex, pada: chartB.janmaPada }
      ),
    [chartA, chartB]
  );

  const prashnaData = useMemo(() => {
    const num = Number(arudhaNum);
    return computePrashnaNow(
      location,
      prashnaSeedTime,
      num >= 1 && num <= 12 ? Math.floor(num) : undefined,
      nodeMode
    );
  }, [location, prashnaSeedTime, arudhaNum, nodeMode]);

  const savTotal = useMemo(() => chartA.savByRashi.reduce((a, b) => a + b, 0), [chartA.savByRashi]);

  return (
    <div className="space-y-5">
      <div className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h1 className="font-display text-3xl font-bold">Vedic Kundali, Milan &amp; Prashna</h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Classical D1/D9/D3/D20/D30 · Dignities, SAV (337), Gochar Vedha, Pratyantardasha &amp; 14×14 Ashtakoota
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              {(['mean', 'true'] as const).map((nm) => (
                <button
                  key={nm}
                  type="button"
                  onClick={() => setNodeMode(nm)}
                  className="px-2.5 py-1 rounded-lg font-semibold capitalize cursor-pointer"
                  style={{
                    background: nodeMode === nm ? 'var(--card)' : 'transparent',
                    color: nodeMode === nm ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  {nm} Rahu
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              {([
                ['chart', 'Birth Chart'],
                ['milan', 'Milan (36)'],
                ['prashna', 'Prashna'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className="px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                  style={{
                    background: subTab === id ? 'var(--card)' : 'transparent',
                    color: subTab === id ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {subTab === 'chart' && (
          <div className="space-y-6">
            {/* Birth Details Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Birth Date</label>
                <input
                  type="date"
                  value={aDate}
                  onChange={(e) => setADate(e.target.value)}
                  className="w-full p-2 rounded-lg border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Birth Time (24h)</label>
                <input
                  type="time"
                  value={aTime}
                  onChange={(e) => setATime(e.target.value)}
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg p-0.5 border text-xs" style={{ borderColor: 'var(--card-border)' }}>
                    {(['north', 'south'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setChartStyle(st)}
                        className="px-2.5 py-1 rounded-md font-semibold capitalize cursor-pointer"
                        style={{
                          background: chartStyle === st ? 'var(--accent-soft)' : 'transparent',
                          color: chartStyle === st ? 'var(--accent)' : 'var(--ink-muted)',
                        }}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex flex-wrap rounded-lg p-0.5 border text-xs" style={{ borderColor: 'var(--card-border)' }}>
                    {(['D1', 'D9', 'D3', 'D20', 'D30'] as const).map((dv) => (
                      <button
                        key={dv}
                        type="button"
                        onClick={() => setDivision(dv)}
                        className="px-2.5 py-1 rounded-md font-semibold cursor-pointer"
                        style={{
                          background: division === dv ? 'var(--accent-soft)' : 'transparent',
                          color: division === dv ? 'var(--accent)' : 'var(--ink-muted)',
                        }}
                      >
                        {dv}
                      </button>
                    ))}
                  </div>
                </div>
                <KundaliSvg chart={chartA} style={chartStyle} division={division} />
                <p className="text-[11px] text-center px-2" style={{ color: 'var(--ink-muted)' }}>
                  {AMSA_DOMAIN_NOTES[division]}
                </p>
              </div>

              {/* Graha Positions Table with Dignity, Avastha, Combustion, Vargottama */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Lagna</div>
                    <div className="font-bold text-sm">{chartA.lagna.rashiName}</div>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Moon</div>
                    <div className="font-bold text-sm">{chartA.moonRashiName}</div>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Gulika</div>
                    <div className="font-bold text-sm">{chartA.gulika.rashiName} (H{chartA.gulika.house})</div>
                  </div>
                  <div className="p-2.5 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                    <div style={{ color: 'var(--ink-muted)' }}>Trisphuta</div>
                    <div className="font-bold text-sm">{chartA.trisphuta.rashiName}</div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--card-border)' }}>
                  <table className="w-full text-[11px] sm:text-xs text-left">
                    <thead style={{ background: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}>
                      <tr>
                        <th className="py-2 px-2.5">Graha</th>
                        <th className="py-2 px-2">Sign / Deg</th>
                        <th className="py-2 px-2">Nak (P)</th>
                        <th className="py-2 px-1.5">H</th>
                        <th className="py-2 px-2">Dignity &amp; State</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chartA.grahas.map((g) => (
                        <tr key={g.id} className="border-t" style={{ borderColor: 'var(--card-border)' }}>
                          <td className="py-2 px-2.5 font-semibold whitespace-nowrap">
                            {g.name}
                            {g.isRetrograde && g.id !== 'Rahu' && g.id !== 'Ketu' ? ' (R)' : ''}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap font-mono">
                            {g.rashiName} {g.degreeInSign.toFixed(1)}°
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap">
                            {g.nakshatraName} ({g.pada})
                          </td>
                          <td className="py-2 px-1.5 font-mono">{g.house}</td>
                          <td className="py-2 px-2">
                            <div className="flex flex-wrap gap-1">
                              <span
                                className="px-1.5 py-0.5 rounded font-semibold text-[10px]"
                                style={{
                                  background:
                                    g.dignity === 'Exalted' || g.dignity === 'Own Sign' || g.dignity === 'Moolatrikona'
                                      ? 'var(--good-soft)'
                                      : g.dignity === 'Debilitated' || g.dignity === 'Enemy'
                                      ? 'var(--bad-soft)'
                                      : 'var(--bg-subtle)',
                                  color:
                                    g.dignity === 'Exalted' || g.dignity === 'Own Sign' || g.dignity === 'Moolatrikona'
                                      ? 'var(--good)'
                                      : g.dignity === 'Debilitated' || g.dignity === 'Enemy'
                                      ? 'var(--bad)'
                                      : 'var(--ink-muted)',
                                }}
                              >
                                {g.dignity}
                              </span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] opacity-80" style={{ background: 'var(--bg-subtle)' }}>
                                {g.avastha}
                              </span>
                              {g.isVargottama && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                                  Vargottama
                                </span>
                              )}
                              {g.isCombust && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }} title="Combustion impairs laukika expression only, not alaukika grace, and never cancels another dosha.">
                                  Asta
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Sarvashtakavarga (SAV) 12-Sign Strip */}
            <div className="p-4 rounded-2xl border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">Sarvashtakavarga (SAV) Bindus</h2>
                <span className="text-xs font-mono font-bold" style={{ color: 'var(--accent)' }}>
                  Total = {savTotal} / 337
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5 text-center">
                {chartA.savByRashi.map((val, idx) => (
                  <div
                    key={RASHI_META[idx].short}
                    className="p-2 rounded-xl border text-xs"
                    style={{
                      background: val >= 30 ? 'var(--good-soft)' : val <= 24 ? 'var(--bad-soft)' : 'var(--card)',
                      borderColor: 'var(--card-border)',
                    }}
                  >
                    <div className="text-[10px] opacity-75">{RASHI_META[idx].short.slice(0, 4)}</div>
                    <div className="font-bold text-sm font-mono">{val}</div>
                  </div>
                ))}
              </div>
              <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                Signs with ≥30 bindus carry strong supportive transit capacity; ≤24 bindus call for steady pacing.
              </p>
            </div>

            {/* Sade Sati & Live Gochar Transits with Vedha */}
            <div className="p-4 rounded-2xl border space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">Live Gochar &amp; Phaladipika Vedha</h2>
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
                  <div key={t.planet} className="p-3 rounded-xl border text-xs space-y-1" style={{ background: 'var(--card)', borderColor: 'var(--card-border)' }}>
                    <div className="flex items-center justify-between gap-1 font-bold">
                      <span>{t.planet} in {t.transitRashi} · H{t.houseFromMoon}</span>
                      {t.savBindus !== undefined && (
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-subtle)' }}>
                          SAV {t.savBindus}
                        </span>
                      )}
                    </div>
                    {t.vedhaBlocked && (
                      <div className="text-[10px] font-bold" style={{ color: 'var(--gold)' }}>
                        △ Vedha obstructed by {t.vedhaBy}
                      </div>
                    )}
                    <div style={{ color: 'var(--ink-muted)' }}>{t.note}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Vimshottari Dasha with expandable Antardasha -> Pratyantardasha */}
            <div className="space-y-2.5">
              <h2 className="font-display text-2xl font-bold">120-Year Vimshottari Dasha</h2>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                Tap any Mahadasha to view Antardashas, then tap any Antardasha to inspect 3rd-level Pratyantardashas.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {chartA.dashas.map((d) => {
                  const isCurrent = Date.now() >= d.startDate.getTime() && Date.now() < d.endDate.getTime();
                  const isOpen = expandedDasha === d.lord;
                  return (
                    <div
                      key={d.lord}
                      className="p-3.5 rounded-xl border"
                      style={{
                        background: isCurrent ? 'var(--accent-soft)' : 'var(--bg-subtle)',
                        borderColor: isCurrent ? 'var(--accent)' : 'var(--card-border)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedDasha(isOpen ? null : d.lord)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-sm font-bold">
                          <span>{d.lord} Mahadasha {isCurrent && '· Active'}</span>
                          <span className="text-xs opacity-70">{d.years.toFixed(1)}y</span>
                        </div>
                        <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                          {fmtYearMonth(d.startDate)} – {fmtYearMonth(d.endDate)}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="mt-2.5 pt-2 border-t space-y-1 text-[11px]" style={{ borderColor: 'var(--card-border)' }}>
                          {d.antardashas.map((ad) => {
                            const adKey = `${d.lord}/${ad.lord}`;
                            const adOpen = selectedAd?.mdLord === d.lord && selectedAd.ad.lord === ad.lord;
                            return (
                              <div key={adKey}>
                                <button
                                  type="button"
                                  onClick={() => setSelectedAd(adOpen ? null : { mdLord: d.lord, ad })}
                                  className="w-full flex justify-between py-0.5 px-1 rounded hover:opacity-80 cursor-pointer font-medium"
                                  style={{ background: adOpen ? 'var(--card)' : 'transparent' }}
                                >
                                  <span>{adKey}</span>
                                  <span className="font-mono opacity-80">{fmtYearMonth(ad.startDate)}–{fmtYearMonth(ad.endDate)}</span>
                                </button>
                                {adOpen && (
                                  <div className="pl-3 mt-1 mb-1.5 space-y-0.5 text-[10px] border-l-2" style={{ borderColor: 'var(--accent)' }}>
                                    {computePratyantardashas(ad).map((pd) => (
                                      <div key={`${adKey}/${pd.lord}`} className="flex justify-between opacity-85">
                                        <span>{adKey}/{pd.lord}</span>
                                        <span className="font-mono">{fmtShortDay(pd.startDate)}–{fmtShortDay(pd.endDate)}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {subTab === 'milan' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                <div className="font-bold text-sm">Person A</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={aDate} onChange={(e) => setADate(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                  <input type="time" value={aTime} onChange={(e) => setATime(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                </div>
                <select value={aCityId} onChange={(e) => setACityId(e.target.value)} className="w-full p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                  {GLOBAL_CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Moon: <strong>{chartA.moonRashiName}</strong> · {chartA.janmaNakshatraName} (P{chartA.janmaPada})
                </div>
              </div>

              <div className="p-4 rounded-2xl border space-y-2.5" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                <div className="font-bold text-sm">Person B</div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={bDate} onChange={(e) => setBDate(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                  <input type="time" value={bTime} onChange={(e) => setBTime(e.target.value)} className="p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }} />
                </div>
                <select value={bCityId} onChange={(e) => setBCityId(e.target.value)} className="w-full p-2 rounded-lg border text-xs" style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}>
                  {GLOBAL_CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Moon: <strong>{chartB.moonRashiName}</strong> · {chartB.janmaNakshatraName} (P{chartB.janmaPada})
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl border text-center space-y-1.5" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
              <div className="font-display text-5xl font-bold" style={{ color: 'var(--accent)' }}>
                {milan.totalScore} / {milan.maxScore}
              </div>
              <div className="font-bold text-lg">{milan.verdict}</div>
              <p className="text-xs sm:text-sm max-w-xl mx-auto" style={{ color: 'var(--ink-muted)' }}>
                {milan.summary}
              </p>
              {milan.cancellations.length > 0 && (
                <div className="pt-2 space-y-1">
                  {milan.cancellations.map((c) => (
                    <div key={c} className="text-xs font-semibold" style={{ color: 'var(--good)' }}>
                      ✓ {c}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {milan.kootas.map((k) => (
                <div key={k.name} className="p-3.5 rounded-xl border text-xs space-y-1" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="flex justify-between font-bold text-sm">
                    <span>{k.name}</span>
                    <span style={{ color: k.points >= k.maxPoints * 0.6 ? 'var(--good)' : k.points === 0 ? 'var(--bad)' : 'var(--gold)' }}>
                      {k.points}/{k.maxPoints}
                    </span>
                  </div>
                  <div className="opacity-75">{k.aValue} ↔ {k.bValue}</div>
                  <div style={{ color: 'var(--ink-muted)' }}>{k.note}</div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-xl border text-xs" style={{ background: 'var(--gold-soft)', borderColor: 'var(--gold)' }}>
              <strong>Classical Scope Note:</strong> {milan.scopeNote}
            </div>
          </div>
        )}

        {subTab === 'prashna' && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl border text-xs sm:text-sm space-y-1" style={{ background: 'var(--gold-soft)', borderColor: 'var(--gold)' }}>
              <strong>Classical <em>Sarasamudra</em> Guideline:</strong> Never choose a muhurta to cast a Prashna. Cast once for a single sincere, root-cause question with a calm mind.
            </div>

            <div className="flex flex-wrap items-end gap-3 p-4 rounded-2xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                  Arudha Number (1–12)
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={arudhaNum}
                  onChange={(e) => setArudhaNum(e.target.value)}
                  className="w-28 p-2 rounded-lg border text-sm font-mono"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>
              <button
                type="button"
                onClick={() => setPrashnaSeedTime(new Date())}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent)' }}
              >
                Cast Fresh Moment ({location.name})
              </button>
              <div className="text-xs ml-auto" style={{ color: 'var(--ink-muted)' }}>
                Cast at: <strong className="font-mono">{prashnaSeedTime.toLocaleTimeString()}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <KundaliSvg chart={prashnaData.chart} style={chartStyle} division="D1" />
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-4 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>Udaya Lagna (Chara)</div>
                  <div className="text-xl font-bold mt-1">{prashnaData.chart.lagna.rashiName}</div>
                  <div className="text-xs font-mono opacity-70">{prashnaData.chart.lagna.degreeInSign.toFixed(1)}°</div>
                </div>
                <div className="p-4 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>Arudha Rashi (Sthira)</div>
                  <div className="text-xl font-bold mt-1">{prashnaData.arudhaRashiName ?? '—'}</div>
                  <div className="text-xs opacity-70">From number {arudhaNum}</div>
                </div>
                <div className="p-4 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>Gulika / Mandi</div>
                  <div className="text-xl font-bold mt-1">{prashnaData.chart.gulika.rashiName}</div>
                  <div className="text-xs opacity-70">House {prashnaData.chart.gulika.house} from Udaya</div>
                </div>
                <div className="p-4 rounded-xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
                  <div className="text-[11px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>Trisphuta</div>
                  <div className="text-xl font-bold mt-1">{prashnaData.chart.trisphuta.rashiName}</div>
                  <div className="text-xs opacity-70">Lagna + Moon + Gulika</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

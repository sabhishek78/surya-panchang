import React, { useMemo, useState } from 'react';
import {
  computeYearFestivals,
  generateFestivalsIcs,
  GLOBAL_CITIES,
  type CalendarSystem,
  type Sampradaya,
} from '@surya/panchang-core';
import {
  Building2,
  CalendarPlus,
  Check,
  Code2,
  Copy,
  ExternalLink,
  HeartHandshake,
  Printer,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MONETIZATION } from '../config/monetization';
import { downloadTextFile } from '../utils/format';
import { openBrandedAnnualCalendarPrint } from '../utils/printCalendar';

export const TempleStudioPage: React.FC = () => {
  const { location, calendarSystem, sampradaya, options, profiles } = useApp();
  const [tab, setTab] = useState<'widget' | 'pdf' | 'plans'>('widget');

  // Widget generator state
  const [templeName, setTempleName] = useState('Sri Venkateswara Temple');
  const [widgetCityId, setWidgetCityId] = useState(location.id);
  const [widgetTheme, setWidgetTheme] = useState<'parchment' | 'night'>('parchment');
  const [widgetSystem, setWidgetSystem] = useState<CalendarSystem>(calendarSystem);
  const [widgetSampradaya, setWidgetSampradaya] = useState<Sampradaya>(sampradaya);
  const [copiedCode, setCopiedCode] = useState(false);

  // Branded PDF calendar state
  const [calTitle, setCalTitle] = useState('Sri Venkateswara Temple');
  const [calSubtitle, setCalSubtitle] = useState(`Annual Community Panchang & Festival Guide`);
  const [calYear, setCalYear] = useState(2026);
  const [calCityId, setCalCityId] = useState(location.id);
  const [includeFamily, setIncludeFamily] = useState(true);

  const widgetUrl = useMemo(() => {
    const p = new URLSearchParams({
      embed: 'widget',
      city: widgetCityId,
      theme: widgetTheme,
      system: widgetSystem,
      sampradaya: widgetSampradaya,
    });
    if (templeName.trim()) p.set('temple', templeName.trim());
    return `${MONETIZATION.siteUrl}/?${p.toString()}`;
  }, [widgetCityId, widgetTheme, widgetSystem, widgetSampradaya, templeName]);

  const localPreviewUrl = useMemo(() => {
    const p = new URLSearchParams({
      embed: 'widget',
      city: widgetCityId,
      theme: widgetTheme,
      system: widgetSystem,
      sampradaya: widgetSampradaya,
    });
    if (templeName.trim()) p.set('temple', templeName.trim());
    return `${window.location.pathname}?${p.toString()}`;
  }, [widgetCityId, widgetTheme, widgetSystem, widgetSampradaya, templeName]);

  const iframeSnippet = `<iframe src="${widgetUrl}" width="100%" height="360" style="max-width:460px;border:0;border-radius:16px;overflow:hidden;" loading="lazy" title="${templeName || 'Daily Panchang'}"></iframe>`;

  const handleCopyIframe = () => {
    navigator.clipboard?.writeText(iframeSnippet);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const handleGeneratePdf = () => {
    const targetCity = GLOBAL_CITIES.find((c) => c.id === calCityId) ?? location;
    openBrandedAnnualCalendarPrint({
      title: calTitle.trim() || `${targetCity.name} Panchang`,
      subtitle: calSubtitle.trim(),
      year: calYear,
      location: targetCity,
      options: {
        ...options,
        calendarSystem: widgetSystem,
        sampradaya: widgetSampradaya,
      },
      familyProfiles: includeFamily ? profiles : [],
    });
  };

  const handleExportYearIcs = () => {
    const targetCity = GLOBAL_CITIES.find((c) => c.id === calCityId) ?? location;
    const events = computeYearFestivals(calYear, targetCity, {
      ...options,
      calendarSystem: widgetSystem,
      sampradaya: widgetSampradaya,
    });
    const ics = generateFestivalsIcs(events, targetCity, `${calTitle || targetCity.name} ${calYear}`);
    downloadTextFile(`panchang-${targetCity.id}-${calYear}.ics`, ics, 'text/calendar;charset=utf-8');
  };

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Temples, Communities &amp; Printable Calendars
            </div>
            <h1 className="font-display text-3xl font-bold flex items-center gap-2">
              <Building2 className="w-6 h-6" style={{ color: 'var(--accent)' }} />
              Temple &amp; Calendar Studio
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
              Embed a live ad-free Panchang on any temple site, print a branded 12-month PDF wall calendar, or explore Pro &amp; Temple licensing.
            </p>
          </div>

          <div className="inline-flex flex-wrap rounded-xl p-1 border text-xs" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
            {([
              ['widget', 'Embed Widget'],
              ['pdf', 'Branded PDF Calendar'],
              ['plans', 'Pro & Temple Plans'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="px-3 py-1.5 rounded-lg font-semibold cursor-pointer"
                style={{
                  background: tab === id ? 'var(--card)' : 'transparent',
                  color: tab === id ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === 'widget' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-3 p-4 rounded-2xl border" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <h2 className="font-display text-2xl font-bold">Customize Widget</h2>
              <div>
                <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                  Temple / Organization Name
                </label>
                <input
                  type="text"
                  value={templeName}
                  onChange={(e) => setTempleName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-sm"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>City</label>
                  <select
                    value={widgetCityId}
                    onChange={(e) => setWidgetCityId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    {GLOBAL_CITIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}, {c.country}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Theme</label>
                  <select
                    value={widgetTheme}
                    onChange={(e) => setWidgetTheme(e.target.value as 'parchment' | 'night')}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    <option value="parchment">Warm Parchment (Light)</option>
                    <option value="night">Celestial Night (Dark)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Calendar System</label>
                  <select
                    value={widgetSystem}
                    onChange={(e) => setWidgetSystem(e.target.value as CalendarSystem)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    <option value="purnimanta">Purnimanta (North India)</option>
                    <option value="amanta">Amanta (South / West India)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>Ekadashi Rule</label>
                  <select
                    value={widgetSampradaya}
                    onChange={(e) => setWidgetSampradaya(e.target.value as Sampradaya)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    <option value="smarta">Smarta</option>
                    <option value="vaishnava">Vaishnava</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--ink-muted)' }}>
                  <Code2 className="w-3.5 h-3.5" /> Embed Code (Paste into WordPress, Wix, Squarespace, HTML)
                </div>
                <textarea
                  readOnly
                  rows={3}
                  value={iframeSnippet}
                  className="w-full p-2.5 rounded-xl border text-xs font-mono"
                  style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyIframe}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedCode ? 'Copied!' : 'Copy Embed Code'}
                </button>
                <a
                  href={localPreviewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  Open Standalone <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Live Preview
              </div>
              <iframe
                key={localPreviewUrl}
                src={localPreviewUrl}
                title="Temple Panchang Widget Preview"
                className="w-full max-w-[480px] h-[360px] rounded-2xl border"
                style={{ borderColor: 'var(--card-border)' }}
              />
            </div>
          </div>
        )}

        {tab === 'pdf' && (
          <div className="max-w-2xl space-y-4">
            <div className="p-4 rounded-2xl border space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <h2 className="font-display text-2xl font-bold">Generate 12-Month Printable Calendar PDF</h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
                Includes a branded cover page with Major Festivals, Eclipses &amp; Sutak Kaal, a full Ekadashi &amp; Parana table, plus 12 landscape monthly wall-calendar pages ready for <strong>Save as PDF</strong> or print.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Temple or Family Title
                  </label>
                  <input
                    type="text"
                    value={calTitle}
                    onChange={(e) => setCalTitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Year
                  </label>
                  <select
                    value={calYear}
                    onChange={(e) => setCalYear(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                    Subtitle / Website / Address
                  </label>
                  <input
                    type="text"
                    value={calSubtitle}
                    onChange={(e) => setCalSubtitle(e.target.value)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase block mb-1" style={{ color: 'var(--ink-muted)' }}>
                    City
                  </label>
                  <select
                    value={calCityId}
                    onChange={(e) => setCalCityId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border text-sm"
                    style={{ background: 'var(--card)', borderColor: 'var(--card-border)', color: 'var(--ink)' }}
                  >
                    {GLOBAL_CITIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}, {c.country}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeFamily}
                  onChange={(e) => setIncludeFamily(e.target.checked)}
                />
                Include saved Family Janma Tithis &amp; Shraddha dates ({profiles.length} profiles)
              </label>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleGeneratePdf}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  <Printer className="w-4 h-4" /> Open Printable Calendar (Save as PDF)
                </button>
                <button
                  type="button"
                  onClick={handleExportYearIcs}
                  className="px-4 py-2.5 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <CalendarPlus className="w-4 h-4" /> Export {calYear} .ics
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'plans' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--good)' }}>Forever Free</div>
              <div className="font-display text-3xl font-bold">$0</div>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>Daily Panchang stays ad-free and calm for everyone.</p>
              <ul className="text-xs space-y-1.5" style={{ color: 'var(--ink-muted)' }}>
                <li>✓ Offline daily Panchang &amp; 24h timeline</li>
                <li>✓ 140+ cities, GPS &amp; Dual-City NRI</li>
                <li>✓ Festivals, Ekadashi Parana &amp; Eclipses</li>
                <li>✓ Live Tatkalika Sankalpa + audio controls</li>
                <li>✓ D1/D9/D3/D20/D30 Kundali &amp; Ashtakoota</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl border-2 space-y-3" style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}>
              <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                <Sparkles className="w-3.5 h-3.5" /> Surya Pro
              </div>
              <div className="font-display text-3xl font-bold">
                {MONETIZATION.pricing.proIndiaAnnual}
                <div className="text-sm font-sans font-semibold opacity-75">{MONETIZATION.pricing.proGlobalAnnual}</div>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>For families and serious Jyotisha learners.</p>
              <ul className="text-xs space-y-1.5">
                <li>✓ Unlimited Family Janma Tithi &amp; Shraddha alerts</li>
                <li>✓ Auto-syncing Google/Apple calendar feeds</li>
                <li>✓ Cloud backup across Web &amp; Mobile app</li>
                <li>✓ Printable custom family PDF calendars</li>
                <li>✓ Priority Panchang calculation support</li>
              </ul>
              <a
                href={MONETIZATION.links.proGlobalCheckout}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                style={{ background: 'var(--accent)' }}
              >
                Join Pro Early Access
              </a>
            </div>

            <div className="p-5 rounded-2xl border space-y-3" style={{ background: 'var(--bg-subtle)', borderColor: 'var(--card-border)' }}>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--gold)' }}>Temples &amp; Institutions</div>
              <div className="font-display text-3xl font-bold">
                {MONETIZATION.pricing.templeGlobalAnnual}
                <div className="text-sm font-sans font-semibold opacity-75">{MONETIZATION.pricing.templeIndiaAnnual}</div>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>White-label Panchang for temples &amp; community centers.</p>
              <ul className="text-xs space-y-1.5" style={{ color: 'var(--ink-muted)' }}>
                <li>✓ Branded website embed widget (no ads)</li>
                <li>✓ Print-ready 12-month temple wall PDF</li>
                <li>✓ Custom city &amp; Sampradaya calibration</li>
                <li>✓ Festival &amp; temple-event calendar .ics</li>
                <li>✓ Direct email setup &amp; annual updates</li>
              </ul>
              <div className="flex flex-col gap-2">
                <a
                  href={MONETIZATION.links.templeInquiry}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 rounded-xl text-xs font-semibold text-center border"
                  style={{ borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--card)' }}
                >
                  Request Temple License
                </a>
                <a
                  href={MONETIZATION.links.dakshina}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border"
                  style={{ borderColor: 'var(--card-border)' }}
                >
                  <HeartHandshake className="w-3.5 h-3.5" /> Support / Dakshina ({MONETIZATION.pricing.dakshinaIndia})
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

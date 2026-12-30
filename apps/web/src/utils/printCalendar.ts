import {
  computeYearEclipses,
  computeYearFestivals,
  findNextLunarAnniversaries,
  formatTimeInTz,
  getMonthDays,
  type FamilyProfile,
  type FestivalEvent,
  type Location,
  type PanchangOptions,
} from '@surya/panchang-core';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export interface BrandedCalendarParams {
  title: string;
  subtitle: string;
  year: number;
  location: Location;
  options: PanchangOptions;
  familyProfiles?: FamilyProfile[];
}

/**
 * Generates a print-ready, vector-crisp 12-month branded HTML calendar
 * (Cover + Festivals + Ekadashi Parana + Eclipses + 12 Landscape Monthly Pages)
 * suitable for browser "Save as PDF" or commercial temple/family wall-calendar printing.
 */
export function buildBrandedAnnualCalendarHtml(params: BrandedCalendarParams): string {
  const { title, subtitle, year, location, options, familyProfiles = [] } = params;
  const tz = location.ianaTimezone;

  const yearFestivals = computeYearFestivals(year, location, options);
  const eclipses = computeYearEclipses(year, location);
  const majorFestivals = yearFestivals.filter((f) => f.category === 'major');
  const ekadashis = yearFestivals.filter((f) => f.category === 'ekadashi');

  const festByDate = new Map<string, FestivalEvent[]>();
  for (const ev of yearFestivals) {
    const arr = festByDate.get(ev.dateKey) ?? [];
    arr.push(ev);
    festByDate.set(ev.dateKey, arr);
  }

  const familyByDate = new Map<string, string[]>();
  if (familyProfiles.length > 0) {
    const anns = findNextLunarAnniversaries(familyProfiles, location, new Date(`${year}-01-01T00:00:00Z`));
    for (const a of anns) {
      if (!a.dateKey.startsWith(`${year}-`)) continue;
      const arr = familyByDate.get(a.dateKey) ?? [];
      arr.push(`${a.profile.name} (${a.kind === 'shraddha' ? 'Shraddha' : 'Janma Tithi'})`);
      familyByDate.set(a.dateKey, arr);
    }
  }

  const majorRows = majorFestivals
    .map(
      (f) => `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td class="muted">${esc(f.sanskrit)}</td><td class="muted">${esc(f.nirnayaNote)}</td></tr>`
    )
    .join('\n');

  const ekRows = ekadashis
    .map(
      (f) =>
        `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td>${
          f.paranaWindow
            ? `${esc(formatTimeInTz(f.paranaWindow.start, tz))} – ${esc(formatTimeInTz(f.paranaWindow.end, tz))}`
            : '—'
        }</td><td class="muted">${esc(f.sampradayaNote || '')}</td></tr>`
    )
    .join('\n');

  const ecRows = eclipses
    .map(
      (e) =>
        `<tr><td><strong>${esc(fmtShort(e.dateKey))}</strong></td><td>${esc(e.name)}</td><td>${
          e.visibleLocally ? 'Visible locally' : 'Not visible'
        }</td><td>${
          e.sutakStart && e.sutakEnd
            ? `${esc(formatTimeInTz(e.sutakStart, tz))} – ${esc(formatTimeInTz(e.sutakEnd, tz))}`
            : 'None locally'
        }</td></tr>`
    )
    .join('\n');

  const monthPages = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const days = getMonthDays(year, m, location, options);
    const mName = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(year, idx, 1))
    );
    const span =
      days[0].lunarMonth.name === days[days.length - 1].lunarMonth.name
        ? days[0].lunarMonth.name
        : `${days[0].lunarMonth.name} – ${days[days.length - 1].lunarMonth.name}`;
    const pad = days[0].weekdayIndex;

    const cells: string[] = [];
    for (let i = 0; i < pad; i++) cells.push('<div class="cell empty"></div>');
    for (const d of days) {
      const num = Number(d.dateKey.slice(8, 10));
      const fests = festByDate.get(d.dateKey) ?? [];
      const fams = familyByDate.get(d.dateKey) ?? [];
      const icon = d.tithi.index === 14 ? '🌕' : d.tithi.index === 29 ? '🌑' : d.tithi.index === 10 || d.tithi.index === 25 ? '✦' : '';
      const shortTithi = d.tithi.name.replace('Shukla ', 'Sh ').replace('Krishna ', 'Kr ');
      const tags = [
        ...fests.slice(0, 2).map((f) => `<div class="tag ${f.category === 'major' ? 'major' : ''}">${esc(f.name)}</div>`),
        ...fams.map((lb) => `<div class="tag fam">★ ${esc(lb)}</div>`),
      ].join('');
      cells.push(`
        <div class="cell">
          <div class="cell-top"><span class="day-num">${num}</span><span class="moon">${icon}</span></div>
          <div class="tithi">${esc(shortTithi)}</div>
          <div class="sr">↑ ${esc(formatTimeInTz(d.sunrise, tz))}</div>
          ${tags}
        </div>
      `);
    }

    return `
      <section class="page">
        <div class="cal-header">
          <div>
            <div class="brand-kicker">${esc(title)}</div>
            <h2>${esc(mName)} ${year}</h2>
          </div>
          <div class="cal-meta">
            <div><strong>${esc(span)}</strong> · VS ${days[0].vikramSamvat}</div>
            <div>${esc(location.name)}, ${esc(location.country)} · ${options.calendarSystem === 'purnimanta' ? 'Purnimanta' : 'Amanta'} · ${options.sampradaya === 'vaishnava' ? 'Vaishnava' : 'Smarta'}</div>
          </div>
        </div>
        <div class="weekdays">
          <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
        </div>
        <div class="grid">${cells.join('')}</div>
        <div class="cal-footer">
          <span>${esc(subtitle || `${location.name} Annual Panchang`)}</span>
          <span>Prepared with Surya Panchang · Drik Ganita · Ad-Free</span>
        </div>
      </section>
    `;
  }).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)} — ${year} Panchang Calendar</title>
  <style>
    @page { size: landscape; margin: 0.3in; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #241914; background: #fff; }
    .toolbar { background: #FAF6EE; border-bottom: 1px solid #E5D5BC; padding: 10px 20px; display: flex; justify-content: space-between; align-items: center; }
    .toolbar button { background: #C2410C; color: #fff; border: 0; border-radius: 8px; padding: 8px 16px; font-weight: 700; cursor: pointer; }
    @media print { .toolbar { display: none !important; } }
    .page { page-break-after: always; padding: 12px 6px; min-height: 7.4in; display: flex; flex-direction: column; }
    .page:last-child { page-break-after: auto; }
    .cover { border: 3px double #C2410C; border-radius: 14px; padding: 28px 34px; background: #FFFDF8; }
    .brand-kicker { color: #C2410C; font-weight: 800; text-transform: uppercase; letter-spacing: 0.12em; font-size: 11px; }
    h1 { font-family: Georgia, serif; font-size: 38px; margin: 6px 0 4px; color: #241914; }
    h2 { font-family: Georgia, serif; font-size: 28px; margin: 2px 0 0; }
    h3 { font-family: Georgia, serif; font-size: 17px; margin: 14px 0 6px; color: #C2410C; border-bottom: 1px solid #E5D5BC; padding-bottom: 3px; }
    .sub { color: #6E5849; font-size: 14px; margin-bottom: 12px; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 8px; font-size: 11px; margin-bottom: 14px; }
    .pill { background: #FDECE4; color: #9A3412; padding: 4px 10px; border-radius: 999px; font-weight: 700; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th, td { border-bottom: 1px solid #EDE2D2; padding: 4px 6px; text-align: left; vertical-align: top; }
    th { background: #FAF6EE; color: #6E5849; font-weight: 700; text-transform: uppercase; font-size: 9px; }
    .muted { color: #6E5849; }
    .cal-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #C2410C; padding-bottom: 6px; margin-bottom: 8px; }
    .cal-meta { text-align: right; font-size: 11px; color: #6E5849; }
    .weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; font-size: 10px; font-weight: 800; color: #9A3412; text-transform: uppercase; margin-bottom: 4px; }
    .grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; flex: 1; }
    .cell { border: 1px solid #E5D5BC; border-radius: 6px; padding: 4px 5px; min-height: 92px; background: #FFFDF8; }
    .cell.empty { background: #FAF6EE; opacity: 0.4; }
    .cell-top { display: flex; justify-content: space-between; align-items: center; }
    .day-num { font-weight: 800; font-size: 13px; }
    .moon { font-size: 10px; }
    .tithi { font-size: 8.5px; color: #574336; font-weight: 600; margin-top: 1px; }
    .sr { font-size: 7.5px; color: #8A6C58; }
    .tag { font-size: 7.5px; font-weight: 700; margin-top: 2px; padding: 1px 4px; border-radius: 3px; background: #FBF1DC; color: #8A5E11; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tag.major { background: #C2410C; color: #fff; }
    .tag.fam { background: #E5F5EB; color: #166534; }
    .cal-footer { display: flex; justify-content: space-between; font-size: 9px; color: #8A6C58; margin-top: 6px; border-top: 1px solid #EDE2D2; padding-top: 4px; }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><strong>${esc(title)} (${year})</strong> — Ready to print or choose <em>Destination: Save as PDF</em> (Landscape).</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>

  <section class="page">
    <div class="cover">
      <div class="brand-kicker">Annual Vedic Panchang &amp; Wall Calendar · ${year}</div>
      <h1>${esc(title)}</h1>
      <div class="sub">${esc(subtitle || `Precision Drik Ganita Calendar for ${location.name}, ${location.country}`)}</div>
      <div class="pill-row">
        <span class="pill">${esc(location.name)}, ${esc(location.country)}</span>
        <span class="pill">${location.lat.toFixed(2)}°, ${location.lon.toFixed(2)}° · ${esc(tz)}</span>
        <span class="pill">${options.calendarSystem === 'purnimanta' ? 'Purnimanta' : 'Amanta'}</span>
        <span class="pill">${options.sampradaya === 'vaishnava' ? 'Vaishnava Ekadashi' : 'Smarta Ekadashi'}</span>
      </div>

      <h3>Major Hindu Festivals ${year}</h3>
      <table><thead><tr><th>Date</th><th>Festival</th><th>Sanskrit</th><th>Nirnaya</th></tr></thead><tbody>${majorRows}</tbody></table>

      <h3>Solar &amp; Lunar Eclipses (Grahan) ${year}</h3>
      <table><thead><tr><th>Date</th><th>Eclipse</th><th>Local Visibility</th><th>Sutak Kaal (${esc(tz)})</th></tr></thead><tbody>${ecRows}</tbody></table>
    </div>
  </section>

  <section class="page">
    <div class="cover">
      <div class="brand-kicker">${esc(title)} · Fasting Schedule</div>
      <h2>Ekadashi Vrat &amp; Parana Windows (${year})</h2>
      <div class="sub">All break-fast (Parana) windows calculated for local sunrise &amp; Hari Vasara in <strong>${esc(location.name)}</strong> (${esc(tz)}).</div>
      <table><thead><tr><th>Date</th><th>Ekadashi</th><th>Parana Window (Next Day)</th><th>Tradition Note</th></tr></thead><tbody>${ekRows}</tbody></table>
    </div>
  </section>

  ${monthPages}
</body>
</html>`;
}

export function openBrandedAnnualCalendarPrint(params: BrandedCalendarParams): void {
  const html = buildBrandedAnnualCalendarHtml(params);
  const win = window.open('', '_blank');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  } else {
    // Popup-blocker fallback: download standalone printable HTML
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `surya-panchang-${params.location.id}-${params.year}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

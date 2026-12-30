import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const core = require('../../../packages/panchang-core/dist/cjs/index.js');

const {
  computeYearEclipses,
  computeYearFestivals,
  formatTimeInTz,
  getCityById,
} = core;

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(__dirname, '../dist');
const BASE_URL = 'https://sabhishek78.github.io/surya-panchang';

const INDIA_CITY_IDS = [
  'varanasi', 'delhi', 'mumbai', 'bengaluru', 'chennai', 'hyderabad', 'kolkata',
  'pune', 'ahmedabad', 'jaipur', 'ujjain', 'indore', 'bhopal', 'surat',
  'nagpur', 'lucknow', 'patna', 'kochi', 'tirupati', 'bhubaneswar',
];
const NRI_CITY_IDS = [
  'new-york', 'san-francisco', 'chicago', 'dallas', 'seattle', 'austin',
  'atlanta', 'boston', 'houston', 'los-angeles', 'toronto', 'vancouver',
  'london', 'birmingham', 'dubai', 'singapore', 'sydney', 'melbourne',
  'auckland', 'tokyo',
];
const SEO_CITY_IDS = [...INDIA_CITY_IDS, ...NRI_CITY_IDS];
const DIWALI_CITY_IDS = ['delhi', 'mumbai', 'new-york', 'london', 'dubai', 'sydney'];
const ECLIPSE_CITY_IDS = ['varanasi', 'new-york', 'london', 'sydney'];
const YEARS = [2026, 2027];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtShort(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

function writePage(relPath, html) {
  const out = join(DIST, relPath);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html, 'utf-8');
}

function layout({ title, description, canonicalPath, heading, eyebrow, bodyHtml, ctaHref, ctaLabel, schema }) {
  const canonical = `${BASE_URL}${canonicalPath}`;
  const jsonLd = schema
    ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Surya Panchang" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:image" content="${BASE_URL}/og-card.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" type="image/svg+xml" href="${BASE_URL}/sun-icon.svg" />
  ${jsonLd}
  <style>
    :root { --bg:#FAF6EE; --card:#FFFDF8; --border:#E6D9C6; --ink:#241914; --muted:#6E5849; --accent:#C2410C; --soft:#FDECE4; --good:#15803D; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,'Segoe UI',sans-serif; background:var(--bg); color:var(--ink); line-height:1.55; }
    header { background:var(--card); border-bottom:1px solid var(--border); padding:14px 20px; }
    .hdr { max-width:960px; margin:0 auto; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
    .brand { font-family:Georgia,serif; font-weight:700; font-size:20px; color:var(--ink); text-decoration:none; }
    .nav a { color:var(--muted); text-decoration:none; font-size:13px; font-weight:600; margin-left:14px; }
    .nav a:hover { color:var(--accent); }
    main { max-width:960px; margin:0 auto; padding:28px 20px 60px; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:18px; padding:24px; margin-bottom:20px; }
    .eyebrow { color:var(--accent); font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.1em; }
    h1 { font-family:Georgia,serif; font-size:36px; margin:6px 0 8px; line-height:1.15; }
    h2 { font-family:Georgia,serif; font-size:24px; margin:0 0 12px; }
    .lead { color:var(--muted); margin:0 0 16px; font-size:15px; }
    .cta { display:inline-block; background:var(--accent); color:#fff; padding:11px 20px; border-radius:12px; font-weight:700; font-size:14px; text-decoration:none; }
    .cta:hover { opacity:0.92; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { text-align:left; padding:9px 10px; border-bottom:1px solid #EDE2D2; vertical-align:top; }
    th { background:#FAF6EE; color:var(--muted); font-size:11px; text-transform:uppercase; }
    .scroll { overflow-x:auto; }
    .chip-grid { display:flex; flex-wrap:wrap; gap:8px; }
    .chip { background:var(--soft); color:#9A3412; padding:6px 12px; border-radius:999px; font-size:12px; font-weight:600; text-decoration:none; }
    .chip:hover { text-decoration:underline; }
    .good { color:var(--good); font-weight:600; }
    footer { max-width:960px; margin:0 auto; padding:16px 20px 40px; border-top:1px solid var(--border); font-size:12px; color:var(--muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; }
    footer a { color:var(--accent); text-decoration:none; font-weight:600; }
    @media (max-width:600px) { h1 { font-size:28px; } .card { padding:18px; } }
  </style>
</head>
<body>
  <header>
    <div class="hdr">
      <a class="brand" href="${BASE_URL}/">☀ Surya Panchang</a>
      <nav class="nav">
        <a href="${BASE_URL}/">Today</a>
        <a href="${BASE_URL}/ekadashi/2026/">Ekadashi 2026</a>
        <a href="${BASE_URL}/diwali/2026/">Diwali 2026</a>
        <a href="${BASE_URL}/directory/">All Cities</a>
      </nav>
    </div>
  </header>
  <main>
    <section class="card">
      <div class="eyebrow">${esc(eyebrow)}</div>
      <h1>${esc(heading)}</h1>
      <p class="lead">${esc(description)}</p>
      <a class="cta" href="${esc(ctaHref || `${BASE_URL}/`)}">${esc(ctaLabel || 'Open Interactive Panchang →')}</a>
    </section>
    ${bodyHtml}
  </main>
  <footer>
    <span>Surya Panchang · Ad-Free Offline-First Drik Ganita Calendar</span>
    <span><a href="${BASE_URL}/directory/">Directory</a> · <a href="${BASE_URL}/?view=studio">Temple Widget &amp; PDF</a></span>
  </footer>
</body>
</html>`;
}

const sitemapUrls = [
  { loc: `${BASE_URL}/`, changefreq: 'daily', priority: '1.0' },
  { loc: `${BASE_URL}/?view=calendar`, changefreq: 'monthly', priority: '0.8' },
  { loc: `${BASE_URL}/?view=festivals`, changefreq: 'monthly', priority: '0.9' },
  { loc: `${BASE_URL}/?view=muhurat`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${BASE_URL}/?view=kundali`, changefreq: 'monthly', priority: '0.8' },
  { loc: `${BASE_URL}/?view=family`, changefreq: 'daily', priority: '0.8' },
  { loc: `${BASE_URL}/?view=studio`, changefreq: 'monthly', priority: '0.8' },
  { loc: `${BASE_URL}/directory/`, changefreq: 'weekly', priority: '0.9' },
];

const started = Date.now();
let pageCount = 0;

// 1. Generate 40 City Panchang Landing Pages
for (const cityId of SEO_CITY_IDS) {
  const city = getCityById(cityId);
  const f2026 = computeYearFestivals(2026, city);
  const f2027 = computeYearFestivals(2027, city);
  const ec2026 = computeYearEclipses(2026, city);

  const major2026Rows = f2026
    .filter((f) => f.category === 'major')
    .map((f) => `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td>${esc(f.sanskrit)}</td><td>${esc(f.nirnayaNote)}</td></tr>`)
    .join('');

  const ek2026Rows = f2026
    .filter((f) => f.category === 'ekadashi')
    .slice(0, 12)
    .map((f) => `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td class="good">${f.paranaWindow ? `${esc(formatTimeInTz(f.paranaWindow.start, city.ianaTimezone))} – ${esc(formatTimeInTz(f.paranaWindow.end, city.ianaTimezone))}` : '—'}</td></tr>`)
    .join('');

  const major2027Rows = f2027
    .filter((f) => f.category === 'major')
    .slice(0, 10)
    .map((f) => `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td>${esc(f.nirnayaNote)}</td></tr>`)
    .join('');

  const ecRows = ec2026
    .map((e) => `<tr><td><strong>${esc(fmtShort(e.dateKey))}</strong></td><td>${esc(e.name)}</td><td>${e.visibleLocally ? 'Visible locally' : 'Not visible locally'}</td><td>${e.sutakStart ? `${esc(formatTimeInTz(e.sutakStart, city.ianaTimezone))} – ${esc(formatTimeInTz(e.sutakEnd, city.ianaTimezone))}` : 'None locally'}</td></tr>`)
    .join('');

  const relPath = `panchang/${city.id}/index.html`;
  const canonicalPath = `/panchang/${city.id}/`;
  const bodyHtml = `
    <section class="card">
      <h2>Major Hindu Festivals 2026 — ${esc(city.name)}</h2>
      <div class="scroll"><table><thead><tr><th>Date</th><th>Festival</th><th>Sanskrit</th><th>Nirnaya</th></tr></thead><tbody>${major2026Rows}</tbody></table></div>
    </section>
    <section class="card">
      <h2>Ekadashi &amp; Parana Windows 2026 (${esc(city.ianaTimezone)})</h2>
      <div class="scroll"><table><thead><tr><th>Date</th><th>Ekadashi</th><th>Parana Window (Next Day)</th></tr></thead><tbody>${ek2026Rows}</tbody></table></div>
      <p style="margin-top:12px;font-size:13px;"><a href="${BASE_URL}/ekadashi/2026/">View complete 2026 Ekadashi &amp; Parana calendar →</a></p>
    </section>
    <section class="card">
      <h2>Eclipses (Grahan) &amp; Sutak 2026 — ${esc(city.name)}</h2>
      <div class="scroll"><table><thead><tr><th>Date</th><th>Eclipse</th><th>Visibility</th><th>Sutak Kaal</th></tr></thead><tbody>${ecRows}</tbody></table></div>
    </section>
    <section class="card">
      <h2>Upcoming Major Festivals 2027 — ${esc(city.name)}</h2>
      <div class="scroll"><table><thead><tr><th>Date</th><th>Festival</th><th>Nirnaya</th></tr></thead><tbody>${major2027Rows}</tbody></table></div>
    </section>
  `;

  writePage(
    relPath,
    layout({
      title: `${city.name} Panchang 2026–2027 — Festivals, Ekadashi Parana & Eclipses | Surya Panchang`,
      description: `Accurate ad-free Hindu Panchang for ${city.name}, ${city.country} (${city.ianaTimezone}): 2026 & 2027 festival dates, Ekadashi Parana windows, Rahu Kaal, Choghadiya, and Eclipses.`,
      canonicalPath,
      eyebrow: `${city.country} · ${city.regionalLabel} · ${city.lat.toFixed(2)}°, ${city.lon.toFixed(2)}°`,
      heading: `${city.name} Panchang & Festivals (2026–2027)`,
      bodyHtml,
      ctaHref: `${BASE_URL}/?city=${city.id}&view=today`,
      ctaLabel: `Open Live ${city.name} Panchang →`,
      schema: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${city.name} Panchang 2026-2027`,
        url: `${BASE_URL}${canonicalPath}`,
      },
    })
  );
  sitemapUrls.push({ loc: `${BASE_URL}${canonicalPath}`, changefreq: 'weekly', priority: '0.85' });
  pageCount += 1;
}

// 2. Annual Ekadashi, Festival, Eclipse & Multi-City Diwali Guides (2026 & 2027)
const varanasi = getCityById('varanasi');
const ny = getCityById('new-york');

for (const year of YEARS) {
  const fIn = computeYearFestivals(year, varanasi);
  const fNy = computeYearFestivals(year, ny);

  // Ekadashi Guide
  const ekRows = fIn
    .filter((f) => f.category === 'ekadashi')
    .map((f) => {
      const nyMatch = fNy.find((e) => e.id === f.id);
      return `<tr>
        <td><strong>${esc(fmtShort(f.dateKey))}</strong></td>
        <td>${esc(f.name)}</td>
        <td class="good">${f.paranaWindow ? `${esc(formatTimeInTz(f.paranaWindow.start, varanasi.ianaTimezone))} – ${esc(formatTimeInTz(f.paranaWindow.end, varanasi.ianaTimezone))}` : '—'}</td>
        <td>${nyMatch ? esc(fmtShort(nyMatch.dateKey)) : '—'}</td>
      </tr>`;
    })
    .join('');

  writePage(
    `ekadashi/${year}/index.html`,
    layout({
      title: `Ekadashi Dates & Parana Times ${year} (India & USA) | Surya Panchang`,
      description: `Complete ${year} Ekadashi vrat list with exact Dwadashi Parana break-fast windows for India (IST) and USA (EST/EDT), calculated offline via Drik Ganita.`,
      canonicalPath: `/ekadashi/${year}/`,
      eyebrow: `Annual Fasting Guide · ${year}`,
      heading: `Ekadashi Dates & Parana Windows (${year})`,
      bodyHtml: `<section class="card"><h2>All Ekadashis in ${year}</h2><div class="scroll"><table><thead><tr><th>India Date</th><th>Ekadashi</th><th>Parana Window (IST)</th><th>New York Date</th></tr></thead><tbody>${ekRows}</tbody></table></div></section>`,
      ctaHref: `${BASE_URL}/?view=festivals`,
      ctaLabel: 'Filter Smarta / Vaishnava in App →',
    })
  );
  sitemapUrls.push({ loc: `${BASE_URL}/ekadashi/${year}/`, changefreq: 'monthly', priority: '0.9' });
  pageCount += 1;

  // Festivals Guide
  const festRows = fIn
    .filter((f) => f.category === 'major')
    .map((f) => `<tr><td><strong>${esc(fmtShort(f.dateKey))}</strong></td><td>${esc(f.name)}</td><td>${esc(f.sanskrit)}</td><td>${esc(f.nirnayaNote)}</td></tr>`)
    .join('');

  writePage(
    `festivals/${year}/index.html`,
    layout({
      title: `Hindu Festivals Calendar ${year} — Dates & Shastric Nirnaya | Surya Panchang`,
      description: `Complete ${year} Hindu festival calendar including Diwali, Holi, Maha Shivaratri, Navaratri, Janmashtami, and Ganesh Chaturthi with Dharmasindhu Nirnaya.`,
      canonicalPath: `/festivals/${year}/`,
      eyebrow: `Annual Festival Calendar · ${year}`,
      heading: `Hindu Festivals Calendar ${year}`,
      bodyHtml: `<section class="card"><h2>Major Festivals ${year} (India IST)</h2><div class="scroll"><table><thead><tr><th>Date</th><th>Festival</th><th>Sanskrit</th><th>Nirnaya</th></tr></thead><tbody>${festRows}</tbody></table></div></section>`,
      ctaHref: `${BASE_URL}/?view=festivals`,
      ctaLabel: 'Export .ics Calendar →',
    })
  );
  sitemapUrls.push({ loc: `${BASE_URL}/festivals/${year}/`, changefreq: 'monthly', priority: '0.9' });
  pageCount += 1;

  // Eclipses Guide
  const ecSections = ECLIPSE_CITY_IDS.map((cid) => {
    const c = getCityById(cid);
    const list = computeYearEclipses(year, c);
    const rows = list
      .map((e) => `<tr><td><strong>${esc(fmtShort(e.dateKey))}</strong></td><td>${esc(e.name)}</td><td>${e.visibleLocally ? 'Visible locally' : 'Not visible'}</td><td>${e.sutakStart ? `${esc(formatTimeInTz(e.sutakStart, c.ianaTimezone))} – ${esc(formatTimeInTz(e.sutakEnd, c.ianaTimezone))}` : 'None locally'}</td></tr>`)
      .join('');
    return `<section class="card"><h2>${esc(c.name)}, ${esc(c.country)} (${esc(c.ianaTimezone)})</h2><div class="scroll"><table><thead><tr><th>Date</th><th>Eclipse</th><th>Visibility</th><th>Sutak Kaal</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }).join('');

  writePage(
    `eclipses/${year}/index.html`,
    layout({
      title: `Solar & Lunar Eclipses (Grahan) ${year} — Visibility & Sutak Times | Surya Panchang`,
      description: `Exact ${year} Surya Grahan and Chandra Grahan timings, local visibility, and Sutak Kaal for India, USA, UK, and Australia.`,
      canonicalPath: `/eclipses/${year}/`,
      eyebrow: `Astronomical Grahan Guide · ${year}`,
      heading: `Eclipses (Grahan) & Sutak ${year}`,
      bodyHtml: ecSections,
      ctaHref: `${BASE_URL}/?view=festivals`,
      ctaLabel: 'Check Eclipses for Your City →',
    })
  );
  sitemapUrls.push({ loc: `${BASE_URL}/eclipses/${year}/`, changefreq: 'monthly', priority: '0.85' });
  pageCount += 1;

  // Multi-City Diwali Guide
  const diwaliIds = ['dhanteras', 'diwali', 'govardhan-puja', 'bhai-dooj'];
  const diwaliRows = DIWALI_CITY_IDS.map((cid) => {
    const c = getCityById(cid);
    const f = computeYearFestivals(year, c);
    const cells = diwaliIds.map((id) => {
      const m = f.find((e) => e.id === id);
      return `<td>${m ? esc(fmtShort(m.dateKey)) : '—'}</td>`;
    }).join('');
    return `<tr><td><strong><a href="${BASE_URL}/panchang/${c.id}/" style="color:#C2410C;text-decoration:none;">${esc(c.name)}</a></strong></td>${cells}</tr>`;
  }).join('');

  writePage(
    `diwali/${year}/index.html`,
    layout({
      title: `Diwali ${year} Dates — India, USA, UK, Dubai & Australia | Surya Panchang`,
      description: `Exact ${year} Dhanteras, Diwali (Lakshmi Puja Pradosh Kaal), Govardhan Puja, and Bhai Dooj dates across Delhi, Mumbai, New York, London, Dubai, and Sydney.`,
      canonicalPath: `/diwali/${year}/`,
      eyebrow: `Multi-City NRI Guide · ${year}`,
      heading: `Diwali ${year} Dates Across the World`,
      bodyHtml: `<section class="card"><h2>City-by-City Comparison (${year})</h2><div class="scroll"><table><thead><tr><th>City</th><th>Dhanteras</th><th>Diwali (Lakshmi Puja)</th><th>Govardhan Puja</th><th>Bhai Dooj</th></tr></thead><tbody>${diwaliRows}</tbody></table></div></section>`,
      ctaHref: `${BASE_URL}/?view=today`,
      ctaLabel: 'Compare Dual Cities in App →',
    })
  );
  sitemapUrls.push({ loc: `${BASE_URL}/diwali/${year}/`, changefreq: 'monthly', priority: '0.9' });
  pageCount += 1;
}

// 3. Directory Hub Page
const indiaLinks = INDIA_CITY_IDS.map((id) => {
  const c = getCityById(id);
  return `<a class="chip" href="${BASE_URL}/panchang/${c.id}/">${esc(c.name)}</a>`;
}).join('');
const nriLinks = NRI_CITY_IDS.map((id) => {
  const c = getCityById(id);
  return `<a class="chip" href="${BASE_URL}/panchang/${c.id}/">${esc(c.name)}, ${esc(c.country)}</a>`;
}).join('');

writePage(
  'directory/index.html',
  layout({
    title: 'Global City Panchang Directory & Festival Guides | Surya Panchang',
    description: 'Browse accurate offline-first Hindu Panchang pages for 40 major Indian & NRI cities plus 2026–2027 Ekadashi, Festival, Diwali, and Eclipse guides.',
    canonicalPath: '/directory/',
    eyebrow: 'Surya Panchang Directory',
    heading: 'City Panchang & Annual Festival Guides',
    bodyHtml: `
      <section class="card">
        <h2>Annual Guides (2026–2027)</h2>
        <div class="chip-grid">
          <a class="chip" href="${BASE_URL}/ekadashi/2026/">Ekadashi &amp; Parana 2026</a>
          <a class="chip" href="${BASE_URL}/ekadashi/2027/">Ekadashi &amp; Parana 2027</a>
          <a class="chip" href="${BASE_URL}/festivals/2026/">Hindu Festivals 2026</a>
          <a class="chip" href="${BASE_URL}/festivals/2027/">Hindu Festivals 2027</a>
          <a class="chip" href="${BASE_URL}/diwali/2026/">Diwali 2026 Multi-City</a>
          <a class="chip" href="${BASE_URL}/diwali/2027/">Diwali 2027 Multi-City</a>
          <a class="chip" href="${BASE_URL}/eclipses/2026/">Eclipses &amp; Sutak 2026</a>
          <a class="chip" href="${BASE_URL}/eclipses/2027/">Eclipses &amp; Sutak 2027</a>
        </div>
      </section>
      <section class="card">
        <h2>Indian Cities (20)</h2>
        <div class="chip-grid">${indiaLinks}</div>
      </section>
      <section class="card">
        <h2>Global NRI Hubs (20)</h2>
        <div class="chip-grid">${nriLinks}</div>
      </section>
    `,
    ctaHref: `${BASE_URL}/?view=studio`,
    ctaLabel: 'Open Temple Widget & PDF Studio →',
  })
);
pageCount += 1;

// 4. Auto-generate comprehensive sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  )
  .join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemapXml, 'utf-8');

console.log(`Generated ${pageCount} SEO landing pages and sitemap.xml (${sitemapUrls.length} URLs) in ${Date.now() - started}ms`);

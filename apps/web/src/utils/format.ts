import { formatTimeInTz, type PanchangDay } from '@surya/panchang-core';

export function fmtTime(date: Date | null | undefined, tz: string): string {
  if (!date) return '—';
  return formatTimeInTz(date, tz);
}

export function fmtDurationFromNow(target: Date, now: Date): string {
  const diffMin = Math.round((target.getTime() - now.getTime()) / 60000);
  if (diffMin <= 0) return 'ended';
  const h = Math.floor(diffMin / 60);
  const m = diffMin % 60;
  if (h === 0) return `in ${m}m`;
  return `in ${h}h ${m}m`;
}

export function fmtPrettyDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function fmtShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates a crisp, shareable WhatsApp-ready Panchang PNG card using HTML5 Canvas.
 */
export function downloadShareablePanchangCard(day: PanchangDay) {
  const w = 1080;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const tz = day.location.ianaTimezone;

  // Warm illuminated parchment gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#FFF8EC');
  grad.addColorStop(1, '#F1E2CA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Inner ornamental border
  ctx.strokeStyle = '#C2410C';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, w - 96, h - 96);
  ctx.strokeStyle = '#A9771E';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(62, 62, w - 124, h - 124);

  // Header
  ctx.fillStyle = '#C2410C';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('SURYA PANCHANG', 100, 140);

  ctx.fillStyle = '#6E5849';
  ctx.font = '500 26px Inter, sans-serif';
  ctx.fillText(`${day.location.name}, ${day.location.country}`, 100, 184);

  ctx.fillStyle = '#241914';
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText(fmtPrettyDate(day.dateKey), 100, 270);

  ctx.fillStyle = '#A9771E';
  ctx.font = '600 30px Inter, sans-serif';
  ctx.fillText(`${day.lunarMonth.name} · ${day.paksha} Paksha · VS ${day.vikramSamvat}`, 100, 322);

  // Divider
  ctx.strokeStyle = '#D6C3A5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, 360);
  ctx.lineTo(w - 100, 360);
  ctx.stroke();

  const rows = [
    ['Tithi', `${day.tithi.name} (until ${fmtTime(day.tithi.endTime, tz)})`],
    ['Nakshatra', `${day.nakshatra.name} (until ${fmtTime(day.nakshatra.endTime, tz)})`],
    ['Yoga', day.yoga.name],
    ['Karana', day.karana.name],
    ['Sunrise / Sunset', `${fmtTime(day.sunrise, tz)}  ·  ${fmtTime(day.sunset, tz)}`],
  ];

  const rahu = day.muhurats.find((m) => m.id === 'rahu-kaal');
  const abhijit = day.muhurats.find((m) => m.id === 'abhijit-muhurta');
  if (abhijit) rows.push(['Abhijit Muhurta', `${fmtTime(abhijit.startTime, tz)} – ${fmtTime(abhijit.endTime, tz)}`]);
  if (rahu) rows.push(['Rahu Kaal', `${fmtTime(rahu.startTime, tz)} – ${fmtTime(rahu.endTime, tz)}`]);

  let y = 430;
  for (const [label, val] of rows) {
    ctx.fillStyle = '#6E5849';
    ctx.font = '600 24px Inter, sans-serif';
    ctx.fillText(label.toUpperCase(), 100, y);

    ctx.fillStyle = label === 'Rahu Kaal' ? '#B91C1C' : label === 'Abhijit Muhurta' ? '#15803D' : '#241914';
    ctx.font = '600 32px Inter, sans-serif';
    ctx.fillText(val, 380, y);
    y += 72;
  }

  if (day.festivals.length > 0) {
    ctx.fillStyle = '#FDECE4';
    ctx.fillRect(100, 910, w - 200, 74);
    ctx.fillStyle = '#C2410C';
    ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText(`✦ ${day.festivals[0].name}`, 128, 956);
  }

  ctx.fillStyle = '#8C7462';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('Calculated offline with Drik Ganita precision · Ad-free', 100, 1005);

  const link = document.createElement('a');
  link.download = `surya-panchang-${day.location.id}-${day.dateKey}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

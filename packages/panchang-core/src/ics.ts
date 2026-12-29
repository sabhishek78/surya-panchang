import { formatTimeInTz } from './ephemeris';
import type { FestivalEvent, Location, LunarAnniversary } from './types';

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function dateKeyToIcsAllDay(dateKey: string): string {
  return dateKey.replace(/-/g, '');
}

function nextDayIcs(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(dt.getUTCDate()).padStart(2, '0')}`;
}

export function generateFestivalsIcs(
  events: FestivalEvent[],
  location: Location,
  calendarName = 'Surya Panchang Festivals'
): string {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Surya Panchang//Offline Vedic Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(`${calendarName} (${location.name})`)}`,
    `X-WR-TIMEZONE:${location.ianaTimezone}`,
  ];

  for (const ev of events) {
    let desc = `${ev.description}\nNirnaya: ${ev.nirnayaNote}`;
    if (ev.paranaWindow) {
      desc += `\nParana Window (${location.name}): ${formatTimeInTz(ev.paranaWindow.start, location.ianaTimezone)} - ${formatTimeInTz(ev.paranaWindow.end, location.ianaTimezone)}`;
    }
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}-${ev.dateKey}-${location.id}@suryapanchang.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dateKeyToIcsAllDay(ev.dateKey)}`,
      `DTEND;VALUE=DATE:${nextDayIcs(ev.dateKey)}`,
      `SUMMARY:${escapeIcs(ev.name)}`,
      `DESCRIPTION:${escapeIcs(desc)}`,
      `CATEGORIES:${ev.category.toUpperCase()}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function generateAnniversariesIcs(
  items: LunarAnniversary[],
  location: Location
): string {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Surya Panchang//Family Lunar Anniversaries//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(`Family Vedic Dates (${location.name})`)}`,
  ];

  for (const item of items) {
    const title =
      item.kind === 'shraddha'
        ? `${item.profile.name} — Shraddha Tithi`
        : `${item.profile.name} — Vedic Birthday`;
    const desc = `${item.monthLabel} ${item.tithiLabel} (${item.profile.relation}). Computed for ${location.name}.`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:fam-${item.profile.id}-${item.dateKey}@suryapanchang.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART;VALUE=DATE:${dateKeyToIcsAllDay(item.dateKey)}`,
      `DTEND;VALUE=DATE:${nextDayIcs(item.dateKey)}`,
      `SUMMARY:${escapeIcs(title)}`,
      `DESCRIPTION:${escapeIcs(desc)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

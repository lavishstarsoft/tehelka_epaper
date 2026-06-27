import type { Db } from 'mongodb';

/** Newspaper edition dates follow India time (IST), not UTC server time. */
export const EDITION_TIMEZONE = 'Asia/Kolkata';

function getCalendarPartsInEditionTimezone(date: Date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: EDITION_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === 'year')!.value),
    month: Number(parts.find((p) => p.type === 'month')!.value),
    day: Number(parts.find((p) => p.type === 'day')!.value),
  };
}

export function getEditionDayRange(isoDate: string) {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Invalid edition date: ${isoDate}`);
  }

  const { year, month, day } = getCalendarPartsInEditionTimezone(d);
  const ymd = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return {
    startOfDay: new Date(`${ymd}T00:00:00+05:30`),
    endOfDay: new Date(`${ymd}T23:59:59.999+05:30`),
  };
}

export function formatEditionDateInTimezone(
  date: Date | string,
  style: 'long' | 'short' = 'short'
): string {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';

  if (style === 'long') {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: EDITION_TIMEZONE,
      month: 'long',
      day: '2-digit',
      year: 'numeric',
    }).formatToParts(d);
    const month = parts.find((p) => p.type === 'month')?.value || '';
    const day = parts.find((p) => p.type === 'day')?.value || '';
    const year = parts.find((p) => p.type === 'year')?.value || '';
    return `${month} ${day} ${year}`;
  }

  return new Intl.DateTimeFormat('en-GB', {
    timeZone: EDITION_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

export function categoryFilter(category: string) {
  if (!category || category === 'main') {
    return {
      $or: [
        { category: 'main' },
        { category: { $exists: false } },
        { category: null },
        { category: '' },
      ],
    };
  }
  return { category };
}

export async function findEditionByDateAndCategory(
  db: Db,
  isoDate: string,
  category: string
) {
  const { startOfDay, endOfDay } = getEditionDayRange(isoDate);
  const catFilter = categoryFilter(category);

  return db.collection('editions').findOne({
    date: { $gte: startOfDay, $lte: endOfDay },
    ...catFilter,
  });
}

export function formatExistingEdition(edition: {
  _id: unknown;
  name?: string;
  date?: Date;
  category?: string;
  status?: string;
}) {
  const rawDate = edition.date instanceof Date ? edition.date : new Date(String(edition.date || ''));

  return {
    id: String(edition._id),
    name: edition.name || '',
    date: rawDate instanceof Date && !Number.isNaN(rawDate.getTime()) ? rawDate.toISOString() : String(edition.date || ''),
    displayDate: formatEditionDateInTimezone(rawDate),
    category: edition.category || 'main',
    status: edition.status || '',
  };
}

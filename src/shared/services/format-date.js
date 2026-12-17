/**
 * Short, readable dates for issue lists.
 * Recent dates read as "hace 3 días"; older ones as "26 ago 2024".
 */
const UNITS = [
    ['year', 365 * 24 * 3600],
    ['month', 30 * 24 * 3600],
    ['day', 24 * 3600],
    ['hour', 3600],
    ['minute', 60],
];

export function relativeDate(date, locale = 'es') {
    if (!(date instanceof Date) || isNaN(date)) return '';
    const seconds = (date.getTime() - Date.now()) / 1000;
    // Past two weeks: relative. Older: absolute, so the reader can place it.
    if (Math.abs(seconds) > 14 * 24 * 3600) return shortDate(date, locale);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }
    return rtf.format(0, 'minute');
}

export function shortDate(date, locale = 'es') {
    if (!(date instanceof Date) || isNaN(date)) return '';
    return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

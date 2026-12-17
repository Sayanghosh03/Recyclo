const day = 86400000;
export function indiaDate(offsetDays = 0, now = Date.now()) {
    return new Date(Number(now) + 330 * 60000 + offsetDays * day).toISOString().slice(0, 10);
}

export function pickupDate(value, earliest = indiaDate()) {
    if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(value) || value < earliest) return null;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? date : null;
}

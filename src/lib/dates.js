// Date helpers. Listing dates are "YYYY-MM-DD" in Bengaluru time.
const today = new Date();
today.setHours(0, 0, 0, 0);

export const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const daysUntil = (s) => Math.round((parse(s) - today) / 86400000);
export const ymd = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

export const endOf = (e) => e.endDate || e.startDate;
export const isPast = (e) => daysUntil(endOf(e)) < 0;
export const isOpen = (e) => !isPast(e) && (!e.applyDeadline || daysUntil(e.applyDeadline) >= 0);
export const internOpen = (i) => !i.applyDeadline || daysUntil(i.applyDeadline) >= 0;

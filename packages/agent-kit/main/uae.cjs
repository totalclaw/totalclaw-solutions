/**
 * UAE calendar facts shared by the agents. "expected" dates depend on moon sighting and must be shown as expected.
 * Sources: The National / Khaleej Times (Ramadan and Eid 2027 forecasts), WAM and The National (Friday prayer 12:45 from 2 Jan 2026),
 * u.ae (federal hours 7:30-15:30, Friday until 12:00), FAHR circular 1/2026 (Ramadan Mon-Thu 9:00-14:30), propakistani/gulfnews (holidays 2027).
 */
const RAMADAN = [{ from: '2027-02-08', to: '2027-03-09', status: 'expected' }];
const HOLIDAYS = [
  { from: '2026-12-02', to: '2026-12-03', name: 'Eid Al Etihad (National Day)', status: 'fixed' },
  { from: '2027-01-01', to: '2027-01-01', name: "New Year's Day", status: 'fixed' },
  { from: '2027-03-09', to: '2027-03-12', name: 'Eid Al Fitr', status: 'expected' },
  { from: '2027-05-15', to: '2027-05-18', name: 'Arafat Day and Eid Al Adha', status: 'expected' },
  { from: '2027-12-02', to: '2027-12-03', name: 'Eid Al Etihad (National Day)', status: 'fixed' },
];
const DAY = 864e5;
const ts = (d) => Date.parse(`${d}T00:00:00Z`);
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const within = (d, r) => d >= r.from && d <= r.to;
const ramadan = (d) => RAMADAN.find((r) => within(d, r)) || null;
const holiday = (d) => HOLIDAYS.find((h) => within(d, h)) || null;
const weekday = (d) => new Date(ts(d)).getUTCDay(); // 0 Sunday … 5 Friday, 6 Saturday
const isWeekend = (d) => weekday(d) === 0 || weekday(d) === 6;
const isWorkday = (d) => !isWeekend(d) && !holiday(d);
/** Approximate sunset in Dubai (minutes after midnight). Good to a few minutes; used for planning only. */
function sunset(d) {
  const start = ts(`${d.slice(0, 4)}-01-01`);
  const n = Math.round((ts(d) - start) / DAY) + 1;
  const rad = Math.PI / 180, lat = 25.2 * rad, lon = 55.3;
  const b = (2 * Math.PI * (n - 81)) / 364;
  const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const decl = 23.45 * rad * Math.sin((2 * Math.PI * (284 + n)) / 365);
  const ha = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl))) / rad;
  return Math.round(720 + ha * 4 - eot - (lon - 60) * 4);
}
/** Office windows for public services, in minutes. Empty when closed. */
function officeHours(d) {
  if (!isWorkday(d)) return null;
  const fri = weekday(d) === 5;
  if (ramadan(d)) return fri ? [540, 720] : [540, 870];
  return fri ? [450, 720] : [450, 930];
}
/** Friday congregational prayer: nobody is asked to work, drive or receive in this window. */
const fridayPrayer = (d) => (weekday(d) === 5 ? [12 * 60 + 15, 13 * 60 + 30] : null);
const nextWorkday = (d) => { let x = d; for (let i = 0; i < 15 && !isWorkday(x); i++) x = iso(ts(x) + DAY); return x; };
/** Today's date in Dubai (UTC+4, no daylight saving). */
const dubaiDate = (now) => new Date(now.getTime() + 4 * 36e5).toISOString().slice(0, 10);
module.exports = { ramadan, holiday, weekday, isWeekend, isWorkday, sunset, officeHours, fridayPrayer, nextWorkday, dubaiDate, HOLIDAYS, RAMADAN, ts, iso, DAY };

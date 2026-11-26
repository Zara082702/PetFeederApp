import { CURRENCY, colors } from './theme';

const DAY = 86400000;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ---------- dates (stored as 'YYYY-MM-DD' text) ----------
export function toStr(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function startOfToday() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function todayStr() {
  return toStr(new Date());
}

// returns a Date, or null if the text is not a real date
export function parseDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return null;
  const [y, m, d] = s.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

export function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

export function daysBetween(a, b) {
  return Math.round((b - a) / DAY);
}

export function formatDate(s) {
  const d = s instanceof Date ? s : parseDate(s);
  if (!d) return '—';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export function formatShort(s) {
  const d = s instanceof Date ? s : parseDate(s);
  if (!d) return '—';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

// ---------- money ----------
export function money(n) {
  const v = Number(n) || 0;
  const [i, d] = v.toFixed(2).split('.');
  return CURRENCY + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + d;
}

// ---------- stock estimate ----------
// How long a pack lasts = pack size (kg) x 1000 / daily use (g)
export function stockInfo(item) {
  const bought = parseDate(item.boughtOn);
  const weight = parseFloat(item.weightKg);
  const use = parseFloat(item.dailyUseG);
  const today = startOfToday();

  let totalDays = null;
  let daysLeft = null;
  let runsOut = null;
  if (bought && weight > 0 && use > 0) {
    totalDays = Math.floor((weight * 1000) / use);
    runsOut = addDays(bought, totalDays);
    daysLeft = daysBetween(today, runsOut);
  }

  const exp = parseDate(item.expiresOn);
  const daysToExpiry = exp ? daysBetween(today, exp) : null;

  let status = 'ok';
  if (daysToExpiry !== null && daysToExpiry < 0) status = 'expired';
  else if (daysLeft !== null && daysLeft <= 0) status = 'out';
  else if ((daysLeft !== null && daysLeft <= 7) || (daysToExpiry !== null && daysToExpiry <= 14)) status = 'low';

  return { totalDays, daysLeft, runsOut, daysToExpiry, status };
}

export function badgeFor(info) {
  if (info.status === 'expired') return { text: 'Expired', color: colors.danger };
  if (info.status === 'out') return { text: 'Empty', color: colors.danger };
  if (info.daysLeft !== null && info.daysLeft <= 7) return { text: `${info.daysLeft}d left`, color: colors.warn };
  if (info.daysToExpiry !== null && info.daysToExpiry <= 14)
    return { text: `Expires in ${info.daysToExpiry}d`, color: colors.warn };
  if (info.daysLeft !== null) return { text: `${info.daysLeft}d left`, color: colors.ok };
  return { text: 'In stock', color: colors.ok };
}

// accepts "1,850" or "1850.50"
export function num(s) {
  return Number(String(s).replace(/,/g, '').trim());
}

// ---------- allergies ----------
// Looks for each allergy word inside the food's name, brand, ingredients and notes.
export function allergenMatches(item, allergies) {
  const hay = `${item.name || ''} ${item.brand || ''} ${item.ingredients || ''} ${item.notes || ''}`.toLowerCase();
  return (allergies || []).filter((a) => {
    const t = String(a).trim().toLowerCase();
    return t && hay.includes(t);
  });
}

// ---------- food of the day ----------
export function lastDays(n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(toStr(addDays(startOfToday(), -i)));
  return out;
}

export function dayLabel(dateStr) {
  if (dateStr === todayStr()) return 'Today';
  if (dateStr === toStr(addDays(startOfToday(), -1))) return 'Yesterday';
  return formatShort(dateStr);
}

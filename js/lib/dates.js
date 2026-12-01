/**
 * Datas são guardadas como strings ISO "AAAA-MM-DD" e horários como "HH:MM".
 * Estas funções convertem e calculam sem depender de fuso horário.
 */
import { WEEKDAYS, MONTHS } from '../config/constants.js';

const MS_PER_DAY = 864e5;
const pad2 = n => String(n).padStart(2, '0');

/** "2027-03-25" → Date local (ou null). */
export function parseDate(isoDate) {
  if (!isoDate) return null;
  const [y, m, d] = String(isoDate).split('-').map(Number);
  return y ? new Date(y, m - 1, d) : null;
}

/** Date → "AAAA-MM-DD". */
export const toISODate = date => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const todayISO = () => toISODate(new Date());

export function addDays(isoDate, days) {
  const d = parseDate(isoDate);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Diferença em dias inteiros de `from` até `to`. */
export const diffDays = (from, to) => Math.round((parseDate(to) - parseDate(from)) / MS_PER_DAY);

/** Lista de datas ISO de `start` a `end`, inclusive. */
export function dateRange(start, end) {
  const days = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return days;
}

export const weekdayOf = isoDate => parseDate(isoDate)?.getDay();

/** "qui, 25 mar" */
export function formatDateLong(isoDate) {
  const d = parseDate(isoDate);
  return d ? `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}` : '—';
}

/** "26 mar" */
export function formatDayMonth(isoDate) {
  const d = parseDate(isoDate);
  return d ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : '';
}

/** "25/03" */
export function formatDateShort(isoDate) {
  const d = parseDate(isoDate);
  return d ? `${d.getDate()}/${pad2(d.getMonth() + 1)}` : '';
}

/** "09:30" → 570 */
export function timeToMinutes(time) {
  const [h, m] = String(time || '0:0').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** 570 → "09:30" (volta ao início após 24h). */
export function minutesToTime(minutes) {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
}

/** Horário de término a partir do início e da duração em minutos. */
export const endTime = (start, durationMin) => minutesToTime(timeToMinutes(start) + (+durationMin || 0));

/** Arredonda minutos para cima no múltiplo de 5 mais próximo. */
export const roundUpTo5 = minutes => Math.ceil(minutes / 5) * 5;

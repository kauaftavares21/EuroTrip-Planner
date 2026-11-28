/** Formatação de números, dinheiro, durações e distâncias para exibição (pt-BR). */

export const intFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const decimalFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const CURRENCY_PREFIX = { BRL: 'R$ ', EUR: '€ ' };

/** Valor em reais arredondado: "R$ 1.234". */
export const formatBRL = value => 'R$ ' + intFormat.format(Math.round(value || 0));

/** Valor na moeda original com centavos: "€ 12,50", "CHF 8,00". */
export const formatMoney = (value, currency) =>
  (CURRENCY_PREFIX[currency] ?? (currency || '') + ' ') + decimalFormat.format(+value || 0);

/** Minutos → "2h30", "1h", "45 min". */
export function formatDuration(minutes) {
  const m = +minutes || 0;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return h ? `${h}h${rest ? String(rest).padStart(2, '0') : ''}` : `${rest} min`;
}

/** Quilômetros → "850 m" ou "2,40 km". */
export const formatDistance = km => (km < 1 ? Math.round(km * 1000) + ' m' : decimalFormat.format(km) + ' km');

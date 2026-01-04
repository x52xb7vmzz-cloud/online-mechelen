export function formatMoney(cents, lang = 'nl') {
  const locale = lang === 'fr' ? 'fr-BE' : 'nl-BE';
  const value = Number(cents || 0) / 100;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR'
  }).format(value);
}

export function formatDate(value, lang = 'nl') {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  const locale = lang === 'fr' ? 'fr-BE' : 'nl-BE';
  return date.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
}

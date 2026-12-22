/** Único ponto de idioma de números e datas. */
export const APP_LOCALE = 'pt-BR';

const number = new Intl.NumberFormat(APP_LOCALE);
const date = new Intl.DateTimeFormat(APP_LOCALE, { dateStyle: 'short' });
const dateTime = new Intl.DateTimeFormat(APP_LOCALE, { dateStyle: 'short', timeStyle: 'short' });

export const formatNumber = (v: number) => number.format(v);
export const formatDate = (v: Date) => date.format(v);
export const formatDateTime = (v: Date) => dateTime.format(v);

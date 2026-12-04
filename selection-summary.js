const pluralRules = new Intl.PluralRules('ru');
const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const serviceForms = { one: 'услуга', few: 'услуги', many: 'услуг', other: 'услуги' };
const minuteForms = { one: 'минута', few: 'минуты', many: 'минут', other: 'минуты' };
const rubleForms = { one: 'рубль', few: 'рубля', many: 'рублей', other: 'рубля' };

export function formatRussianQuantity(value, forms) {
  return `${numberFormat.format(value)} ${forms[pluralRules.select(value)]}`;
}

export function formatSelectionSummary(services) {
  const count = services.length;
  const totalPrice = services.reduce((sum, service) => sum + Math.round(service.price * 100), 0) / 100;
  const totalMinutes = services.reduce((sum, service) => sum + service.minutes, 0);
  return {
    count,
    totalPrice,
    totalMinutes,
    price: formatRussianQuantity(totalPrice, rubleForms),
    description: `${formatRussianQuantity(count, serviceForms)} · ${formatRussianQuantity(totalMinutes, minuteForms)}`,
  };
}

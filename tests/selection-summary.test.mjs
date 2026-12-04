import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRussianQuantity, formatSelectionSummary } from '../selection-summary.js';

const forms = { one: 'услуга', few: 'услуги', many: 'услуг', other: 'услуги' };

test('Russian service counts include teen exceptions and compound numbers', () => {
  const examples = [
    [0, 'услуг'], [1, 'услуга'], [2, 'услуги'], [3, 'услуги'], [4, 'услуги'],
    [5, 'услуг'], [6, 'услуг'], [7, 'услуг'], [8, 'услуг'], [9, 'услуг'], [10, 'услуг'],
    [11, 'услуг'], [12, 'услуг'], [13, 'услуг'], [14, 'услуг'], [15, 'услуг'],
    [20, 'услуг'], [21, 'услуга'], [22, 'услуги'], [23, 'услуги'], [24, 'услуги'], [25, 'услуг'],
    [101, 'услуга'], [102, 'услуги'], [104, 'услуги'], [105, 'услуг'],
    [111, 'услуг'], [112, 'услуг'], [114, 'услуг'], [121, 'услуга'], [122, 'услуги'],
  ];
  for (const [count, word] of examples) assert.equal(formatRussianQuantity(count, forms), `${count} ${word}`);
});

test('empty selection has zero totals', () => {
  assert.deepEqual(formatSelectionSummary([]), { count: 0, totalPrice: 0, totalMinutes: 0, price: '0 рублей', description: '0 услуг · 0 минут' });
});

test('summary aggregates selected services and matches the Figma two-service example', () => {
  assert.deepEqual(formatSelectionSummary([{ price: 65, minutes: 60 }, { price: 50, minutes: 60 }]), {
    count: 2, totalPrice: 115, totalMinutes: 120, price: '115 рублей', description: '2 услуги · 120 минут',
  });
});

test('minute and ruble forms change with the total', () => {
  for (const [value, rubles, minutes] of [[1,'рубль','минута'],[2,'рубля','минуты'],[4,'рубля','минуты'],[5,'рублей','минут'],[11,'рублей','минут'],[14,'рублей','минут'],[21,'рубль','минута'],[22,'рубля','минуты'],[25,'рублей','минут']]) {
    const summary = formatSelectionSummary([{ price: value, minutes: value }]);
    assert.equal(summary.price, `${value} ${rubles}`);
    assert.equal(summary.description, `1 услуга · ${value} ${minutes}`);
  }
});

test('ruble totals sum in kopecks without floating-point artifacts', () => {
  const summary = formatSelectionSummary([{ price: 0.1, minutes: 10 }, { price: 0.2, minutes: 20 }]);
  assert.equal(summary.totalPrice, 0.3);
  assert.equal(summary.price, '0,3 рубля');
});

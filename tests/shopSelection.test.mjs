import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCategories, filterProducts, recommendProducts } from '../src/lib/shopSelection.mjs';

const bags = { id: 30, name: 'Bolsos', slug: 'bags' };
const shoes = { id: 51, name: 'Calzado para mujer', slug: 'womens-shoes' };
const sweaters = { id: 41, name: 'Suéteres', slug: 'men-sweater' };
const item = (id, ...categories) => ({ id, categories, stock_status: 'instock' });
const ids = products => products.map(p => p.id);

test('recommended products alternate across categories and prioritize gift picks', () => {
  const products = [
    item(1, shoes), item(2, shoes), item(3, shoes), item(4, bags),
    item(31504, bags), item(30838, bags), item(5, sweaters),
  ];
  const categories = buildCategories(products);
  assert.deepEqual(ids(recommendProducts(products, categories)), [30838, 5, 1, 31504, 2, 4, 3]);
  assert.equal(categories[0].cover.id, 31504);
  assert.deepEqual(ids(products), [1, 2, 3, 4, 31504, 30838, 5]);
});

test('unavailable picks fall back to available products for the photo and the grid', () => {
  const products = [
    { ...item(30838, bags), stock_status: 'outofstock' },
    { ...item(31504, bags), purchasable: false },
    item(6, bags), item(1, shoes), item(2, shoes),
  ];
  const categories = buildCategories(products);
  assert.equal(categories[0].cover.id, 6);
  assert.deepEqual(ids(recommendProducts(products, categories)), [6, 1, 2, 30838, 31504]);
  assert.deepEqual(ids(buildCategories([products[2]])[0].products), [6]);
});

test('the whole catalogue stays reachable once, including new and uncategorized products', () => {
  const gifts = { id: 90, name: 'Regalos', slug: 'new-gifts' };
  const products = [item(1, shoes, bags), item(2), item(3, shoes), item(4, gifts)];
  const categories = buildCategories(products);
  assert.deepEqual(ids(categories), ['30', '51', '90']);
  assert.deepEqual(ids(recommendProducts(products, categories)), [1, 3, 4, 2]);
  assert.deepEqual(recommendProducts([], []), []);
});

test('photo filters and accent-insensitive search retain the explicit sorting order', () => {
  const products = [
    { ...item(10, sweaters), sku: 'CJABC', name: 'Verde' },
    { ...item(9, bags), name: 'Verde' },
    { ...item(8, sweaters), description: 'Verde' },
  ];
  assert.deepEqual(ids(filterProducts(products, '41', 'verde')), [10, 8]);
  assert.deepEqual(ids(filterProducts(products, '', ' sueteres ')), [10, 8]);
  assert.deepEqual(ids(filterProducts(products, '', 'cjabc')), [10]);
  assert.deepEqual(filterProducts(products, '30', 'suéteres'), []);
});

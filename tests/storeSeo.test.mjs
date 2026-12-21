import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE, categoryLabel, categoryPath, collections, documentLanguage, jsonLd,
  pagePath, productSchema, sitemapXml,
} from '../src/lib/storeSeo.mjs';
import { buildCategories } from '../src/lib/shopSelection.mjs';
import { collectionSearches, footerSearches, localSearchLabel } from '../src/lib/localSearchMx.mjs';
import { isProductVisible, storefrontCategories } from '../src/lib/productVisibility.js';
import { translateWooProductDescriptionsToSpanish } from '../src/lib/productText.js';

const jacket = {
  id: 39710, name: 'Jacket', stock_status: 'instock', purchasable: true, price: '560.00',
  images: [{ src: 'https://shop.example/jacket.jpg' }],
  categories: [{ id: 35, name: "Women's Jackets", slug: 'womens-jackets' }],
  admin_catalog: { approved: true },
};

test('local footer searches cover the current collections with 25 distinct CDMX links', () => {
  assert.equal(footerSearches.length, 25);
  assert.equal(new Set(footerSearches.map(({ term }) => term)).size, 25);
  assert.deepEqual(new Set(footerSearches.map(({ slug }) => slug)), new Set(Object.keys(collections)));
  for (const { term } of footerSearches) assert.match(localSearchLabel(term), /Ciudad de México \(CDMX\)$/);
});

test('local collection links only refer to products in the public catalog', () => {
  const products = [jacket, { id: 26577 }];
  const links = collectionSearches('womens-swimsuit', products);
  assert.deepEqual(links.map(({ id }) => id), [26577]);
  assert.deepEqual(collectionSearches('womens-swimsuit', []), []);
  assert.deepEqual(collectionSearches('new-collection', products), []);
});

test('MX language, links and separate page URLs match the two storefronts', () => {
  assert.equal(documentLanguage('/'), 'es-MX');
  assert.equal(documentLanguage('/shop/product/[id]'), 'es-MX');
  assert.equal(documentLanguage('/es/shipping-policy'), 'es-MX');
  assert.equal(documentLanguage('/en/shop/[collection]'), 'en-MX');
  const group = jacket.categories[0];
  assert.equal(categoryLabel(group, 'es'), 'Chamarras para mujer');
  assert.equal(categoryPath(group, 'es'), '/shop/chamarras-para-mujer');
  assert.equal(pagePath(categoryPath(group, 'en'), 2), '/en/shop/womens-jackets?page=2');
  assert.equal(pagePath(categoryPath(null, 'es'), 1), '/shop');
  assert.equal(categoryPath({ id: '100', slug: 'new' }, 'es'), '/shop/categoria-100');
  const paths = Object.keys(collections).map(slug => categoryPath({ slug }, 'es'));
  assert.equal(paths.length, new Set(paths).size);
  assert(paths.every(path => /^\/shop\/[a-z0-9-]+$/.test(path)));
});

test('sitemap contains canonical links for visible items and their categories only', () => {
  const hidden = { ...jacket, id: 31328, categories: [{ id: 30, slug: 'bags' }], admin_catalog: { approved: false } };
  const visible = [jacket, hidden, { ...jacket, id: 10, images: [] }].filter(isProductVisible);
  const xml = sitemapXml(visible, buildCategories(visible));
  const links = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), match => match[1]);
  assert.equal(new Set(links).size, links.length);
  assert(links.includes(SITE + '/shop/product/39710'));
  assert(links.includes(SITE + '/en/shop/product/39710'));
  assert(links.includes(SITE + '/shop/chamarras-para-mujer'));
  assert(links.includes(SITE + '/en/shop/womens-jackets'));
  assert(!/31328|product\/10|\/es\/shop|\/bags|\/bolsas|\[id\]|lastmod/.test(xml));
});

test('product offers use the displayed price in MXN and actual availability', () => {
  const schema = productSchema({ ...jacket, on_sale: true, sale_price: '450.00' }, 'es', 'Chamarra');
  assert.equal(schema.offers.price, 450);
  assert.equal(schema.offers.priceCurrency, 'MXN');
  assert.equal(schema.offers.url, SITE + '/shop/product/39710');
  assert.equal(schema.offers.availability, 'https://schema.org/InStock');
  assert.equal(productSchema({ ...jacket, purchasable: false }, 'en').offers.availability, 'https://schema.org/OutOfStock');
  assert.equal(productSchema({ ...jacket, price: '' }, 'es').offers, undefined);
});

test('embedded structured data cannot close its script element', () => {
  const data = { name: '</script><span>test & "quotes"</span>' };
  assert.equal(jsonLd(data).includes('<'), false);
  assert.deepEqual(JSON.parse(jsonLd(data)), data);
});

test('Mexican names and summaries preserve the detailed size chart and price', () => {
  const source = { ...jacket, description: '<table><tr><td>XL</td></tr></table>' };
  const localized = translateWooProductDescriptionsToSpanish(source);
  assert.match(localized.name, /Chamarra/);
  assert.match(localized.short_description, /poliéster/);
  assert.equal(localized.description, source.description);
  assert.equal(localized.price, source.price);
  assert.equal(source.name, 'Jacket');
});

test('corrected categories apply only while a supplier assignment is still wrong', () => {
  const source = { ...jacket, id: 31134, categories: [{ id: 41, slug: 'men-sweater' }] };
  const bag = storefrontCategories(source);
  assert.equal(bag.categories[0].slug, 'travel-bags');
  assert.equal(source.categories[0].slug, 'men-sweater');
  assert.equal(bag.admin_catalog, source.admin_catalog);
  assert.equal(storefrontCategories(bag), bag);
});

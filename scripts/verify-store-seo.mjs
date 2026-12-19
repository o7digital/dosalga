// Run against a built site with access to its public catalog, without client JS.
import assert from 'node:assert/strict';
import { SITE } from '../src/lib/storeSeo.mjs';

const base = new URL(process.argv[2] || 'http://localhost:3000');

async function get(path, status = 200) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' });
  assert.equal(response.status, status, path + ' HTTP ' + response.status);
  return response.text();
}

async function page(path, canonical = path) {
  const html = await get(path);
  const lang = path.startsWith('/en/') || path === '/en' ? 'en-MX' : 'es-MX';
  assert(html.includes('<html lang="' + lang + '"'), path + ' language');
  const links = html.match(/<link [^>]*rel="canonical"[^>]*>/g) || [];
  assert.equal(links.length, 1, path + ' canonical count');
  assert(links[0].includes('href="' + SITE + canonical + '"'), links[0]);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, path + ' heading');
  assert.equal(html.match(/name="description"/g)?.length, 1, path + ' description');
  for (const locale of ['es-MX', 'en-MX', 'x-default']) {
    assert(html.toLowerCase().includes('hreflang="' + locale.toLowerCase() + '"'), path + ' ' + locale);
  }
  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap(match => JSON.parse(match[1]));
  return { html, schemas };
}

const xml = await get('/sitemap.xml');
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const sitemap = new Set(urls);
assert.equal(sitemap.size, urls.length);
assert(urls.every(url => url.startsWith(SITE + '/') && !url.includes('[id]')));
const { data: approved } = JSON.parse(await get('/api/products?all=true&view=tiles&lang=es'));
const productUrls = urls.filter(url => url.startsWith(SITE + '/shop/product/'));
assert.deepEqual(new Set(productUrls), new Set(approved.map(p => SITE + '/shop/product/' + p.id)));
const { html, schemas } = await page('/');
const items = schemas.find(schema => schema['@type'] === 'ItemList').itemListElement;
assert(items.length > 0);
for (const item of items) {
  assert(sitemap.has(item.url), item.url);
  assert(html.includes('href="' + new URL(item.url).pathname + '"'), item.url);
}

const categories = urls.filter(url => /^\/shop\/[^/]+$/.test(new URL(url).pathname));
assert(categories.length > 0);
for (const url of categories) {
  const path = new URL(url).pathname;
  assert(html.includes('href="' + path + '"'), path);
  const result = await page(path);
  assert(result.schemas.find(schema => schema['@type'] === 'ItemList').itemListElement.length > 0);
}

const product = new URL(items[0].url).pathname;
for (const prefix of ['', '/en']) {
  const { schemas, html } = await page(prefix + product);
  const { offers } = schemas.find(schema => schema['@type'] === 'Product');
  assert.equal(offers.url, SITE + prefix + product);
  assert.equal(offers.priceCurrency, 'MXN');
  assert(offers.price > 0);
  assert(html.includes('$' + offers.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) + ' MXN'));
  assert(schemas.some(schema => schema['@type'] === 'BreadcrumbList'));
}
await get('/shop/product/invalid', 404);
console.log('Verified', sitemap.size, 'sitemap entries,', categories.length, 'Spanish categories and', product, 'in both languages.');

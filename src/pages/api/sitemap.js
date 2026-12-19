import { loadStoreListing } from '@/src/lib/storeServer';
import { sitemapXml } from '@/src/lib/storeSeo.mjs';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { products, categories } = await loadStoreListing();
    const xml = sitemapXml(products, categories);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(xml);
  } catch (error) {
    console.error('Sitemap unavailable', error.message);
    res.setHeader('Retry-After', '300');
    return res.status(503).end();
  }
}

import { loadStoreProduct } from '@/src/lib/storeServer';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('X-Dosalga-Catalog-Source', 'railway');

  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { id, lang = 'es' } = req.query;

  try {
    const localizedProduct = await loadStoreProduct(id, lang);
    if (!localizedProduct) {
      return res.status(404).json({ success: false, message: 'Produit indisponible' });
    }

    return res.status(200).json({ success: true, data: localizedProduct, source: 'railway' });
  } catch (error) {
    console.error(`Error reading cached product ${id}:`, error);
    return res.status(503).json({
      success: false,
      message: 'Le produit est temporairement indisponible',
      error: error.message,
    });
  }
}

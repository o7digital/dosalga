import StoreHead from './StoreHead';
import { categoryLabel, categoryPath, collections, pagePath, productPath, SITE } from '@/src/lib/storeSeo.mjs';

export default function ListingHead({ lang, home, category, page, cards }) {
  const es = lang === 'es';
  const front = home && !category && page === 1;
  const path = locale => front ? (locale === 'en' ? '/en' : '/') : pagePath(categoryPath(category, locale), page);
  const suffix = page > 1 ? (es ? ' | Página ' : ' | Page ') + page : '';
  let title = es ? 'Tienda en línea de ropa, calzado y accesorios' : 'Shop clothing, shoes and accessories';
  let description = es
    ? 'Explora la tienda en línea de Dosalga México. Compara chamarras, playeras, bolsas, relojes y calzado para mujer y hombre con precios en pesos mexicanos.'
    : 'Shop clothing, shoes, bags, watches and electronics at Dosalga Mexico. Compare products and check availability and prices in Mexican pesos.';
  if (front) {
    title = es ? 'Dosalga México | Moda, calzado y regalos en línea' : 'Dosalga Mexico | Clothing, shoes and gifts online';
    description = es
      ? 'Encuentra ideas de regalo en Dosalga México. Descubre ropa deportiva, chamarras, tenis, bolsas y relojes para mujer y hombre con precios en MXN.'
      : 'Find gift ideas at Dosalga Mexico. Explore clothing, sneakers, bags and watches for women and men with prices in Mexican pesos.';
  } else if (category) {
    title = categoryLabel(category, lang);
    description = es
      ? collections[category.slug]?.[2] || 'Explora ' + category.name + ' en Dosalga México. Consulta modelos, disponibilidad y precios en pesos mexicanos.'
      : 'Explore ' + title.toLowerCase() + ' from Dosalga Mexico. Compare styles, see product details and check availability and prices in Mexican pesos.';
  }

  const schema = [{
    '@context': 'https://schema.org', '@type': 'ItemList',
    itemListElement: cards.map((product, index) => ({
      '@type': 'ListItem', position: index + 1, name: product.name, url: SITE + productPath(product.id, lang),
    })),
  }];
  if (front) schema.push(
    { '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'Dosalga', url: SITE + '/',
      areaServed: 'MX', logo: SITE + '/logo2.jpg', email: 'contact@dosalga.store' },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'Dosalga', url: SITE + '/', inLanguage: ['es-MX', 'en-MX'] },
  );

  return (
    <StoreHead lang={lang} path={path('es')} enPath={path('en')}
      title={front ? title : title + suffix + (es ? ' | Dosalga México' : ' | Dosalga Mexico')}
      description={description} schema={schema} image={front ? SITE + '/slider/navidad.webp' : cards[0]?.images[0]?.src} />
  );
}

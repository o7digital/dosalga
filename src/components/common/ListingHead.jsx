import StoreHead from './StoreHead';
import { categoryPath, pagePath, productPath, SITE } from '@/src/lib/storeSeo.mjs';

export default function ListingHead({ lang, home, category, page, cards, copy }) {
  const es = lang === 'es';
  const front = home && !category && page === 1;
  const path = locale => front ? (locale === 'en' ? '/en' : '/') : pagePath(categoryPath(category, locale), page);
  const suffix = page > 1 ? (es ? ' | Página ' : ' | Page ') + page : '';
  const { title, description } = copy;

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
      title={title + suffix + (es ? ' | Dosalga México' : ' | Dosalga Mexico')}
      description={description} schema={schema} image={front ? SITE + '/slider/navidad.webp' : cards[0]?.images[0]?.src} />
  );
}

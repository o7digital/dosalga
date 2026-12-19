export const SITE = 'https://www.dosalga.online';
export const PAGE_SIZE = 12;

export const policies = ['returns-and-refunds', 'shipping-policy', 'privacy-policy', 'taxes-and-duties', 'terms-and-conditions'];

export function documentLanguage(path) {
  // The original unprefixed policy pages are in English.
  if (policies.includes(path.slice(1))) return 'en-MX';
  const segment = path.split('/')[1];
  if (segment === 'en') return 'en-MX';
  return ['fr', 'de', 'it', 'pt'].includes(segment) ? segment : 'es-MX';
}

// Stable paths are independent of supplier wording and translated display labels.
export const collections = {
  bags: ['bolsas', 'Bolsas y bolsos', '¿Qué llevas todos los días? Compara el tamaño, las asas y los compartimentos para elegir entre una bolsa de mano y una de hombro.'],
  briefcase: ['maletines', 'Maletines y maletas', 'Para tus traslados, revisa si el maletín tiene espacio para tus documentos y si el tipo de asa te resulta cómodo.'],
  caps: ['gorras', 'Gorras', 'Desde gorras de béisbol hasta modelos de malla, compara el tipo de visera, el ajuste y los bordados.'],
  corbatas: ['corbatas', 'Corbatas', 'Elige una corbata lisa o con estampado. Para un conjunto equilibrado, combina el ancho de la corbata con la solapa del saco.'],
  electronics: ['electronica', 'Electrónica y accesorios', 'Antes de elegir un accesorio, revisa la compatibilidad con tu dispositivo, el tipo de conexión y los componentes incluidos.'],
  hats: ['sombreros', 'Sombreros', 'Para un día al aire libre, el ancho del ala cambia la sombra sobre el rostro. Mide el contorno de tu cabeza antes de elegir la talla.'],
  'men-jacket': ['chamarras-para-hombre', 'Chamarras para hombre', 'Compara chamarras ligeras y acolchadas. Si llevas un suéter debajo, toma la medida del pecho con esa prenda puesta.'],
  'mens-shoes': ['calzado-para-hombre', 'Calzado para hombre', 'Busca tenis o zapatos para tu rutina. Mide ambos pies de talón a punta y usa la medida mayor para consultar la talla.'],
  'mens-tshirts': ['playeras-para-hombre', 'Playeras para hombre', 'Encuentra playeras de manga corta y tipo polo. Para elegir el corte, compara el ancho de pecho con el de tu playera favorita.'],
  'men-sweater': ['sueteres-para-hombre', 'Suéteres para hombre', 'Compara tejidos, cuellos y cortes para combinar tu suéter con una camisa o llevarlo debajo de una chamarra.'],
  pans: ['pantalones', 'Pantalones', 'Compara el corte y el largo de los pantalones. Mide la cintura y la entrepierna de un par que te quede bien para elegir la talla.'],
  shoes: ['zapatos', 'Zapatos', 'Explora zapatos para el día a día. Fíjate en la forma de la punta, el tipo de suela y la altura del tacón.'],
  'travel-bags': ['bolsas-de-viaje', 'Bolsas de viaje', 'Para una escapada de fin de semana, compara las asas y los compartimentos. Si viajas en avión, verifica las medidas con tu aerolínea.'],
  watches: ['relojes', 'Relojes y smartwatches', 'Compara el tamaño de la pantalla y las funciones de cada reloj inteligente. Revisa la compatibilidad con tu celular antes de elegir.'],
  'womens-sportswear': ['ropa-deportiva-para-mujer', 'Ropa deportiva para mujer', 'Para el gimnasio o una clase de yoga, compara el ajuste de los tops y las prendas deportivas según la libertad de movimiento que buscas.'],
  'womens-swimsuit': ['trajes-de-bano-para-mujer', 'Trajes de baño para mujer', 'Explora trajes de baño de una pieza y bikinis para la playa o la alberca. Ten a la mano tus medidas de busto, cintura y cadera.'],
  'womens-jackets': ['chamarras-para-mujer', 'Chamarras para mujer', 'Elige entre chamarras cortas y acolchadas para los días frescos. Compara el tipo de cuello, el cierre y el largo de la manga.'],
  'womens-leggings': ['leggings-para-mujer', 'Leggings para mujer', 'Compara el tiro, el largo y la pretina de los leggings para entrenar, practicar yoga o salir a caminar.'],
  'womens-shoes': ['calzado-para-mujer', 'Calzado para mujer', 'Explora tenis, flats y otros zapatos para mujer. Compara el tipo de suela y la forma de la punta según el uso que les vas a dar.'],
};

export function categoryPath(category, lang) {
  const shop = lang === 'en' ? '/en/shop' : '/shop';
  if (!category) return shop;
  const slug = lang === 'en' ? category.slug : collections[category.slug]?.[0];
  return slug ? shop + '/' + encodeURIComponent(slug) : shop + '/categoria-' + category.id;
}

export function categoryLabel(category, lang) {
  return (lang === 'es' && collections[category.slug]?.[1]) || category.name;
}

export function pagePath(path, page) {
  return page > 1 ? path + '?page=' + page : path;
}

export const productPath = (id, lang) => (lang === 'en' ? '/en' : '') + '/shop/product/' + id;

export function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function breadcrumb(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(({ name, path }, index) => ({
      '@type': 'ListItem', position: index + 1, name, item: SITE + path,
    })),
  };
}

export function sitemapXml(products, categories) {
  const paths = new Set();
  for (const lang of ['es', 'en']) {
    const prefix = lang === 'es' ? '' : '/en';
    paths.add(prefix || '/');
    for (const slug of ['shop', 'about-us', 'services', 'contact']) paths.add(prefix + '/' + slug);
    for (const policy of policies) paths.add('/' + lang + '/' + policy);
    for (const category of categories) paths.add(categoryPath(category, lang));
    for (const product of products) paths.add(productPath(product.id, lang));
  }
  const entries = [...paths].map(path => '<url><loc>' + SITE + path.replace(/&/g, '&amp;') + '</loc></url>');
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>'].join('\n');
}

export function productSchema(product, lang, description) {
  const canonical = SITE + productPath(product.id, lang);
  const price = Number(product.on_sale && product.sale_price ? product.sale_price : product.price);
  const availability = product.purchasable && product.stock_status === 'instock'
    ? 'InStock' : product.purchasable && product.stock_status === 'onbackorder' ? 'BackOrder' : 'OutOfStock';
  return {
    '@context': 'https://schema.org', '@type': 'Product', name: product.name,
    url: canonical, description, sku: product.sku || undefined,
    image: product.images.map(image => image.src).filter(src => /^https?:\/\//i.test(src)),
    category: product.categories?.[0] && categoryLabel(product.categories[0], lang),
    offers: Number.isFinite(price) && price > 0 ? {
      '@type': 'Offer', url: canonical, price, priceCurrency: 'MXN',
      availability: 'https://schema.org/' + availability,
      seller: { '@type': 'Organization', name: 'Dosalga' },
    } : undefined,
  };
}

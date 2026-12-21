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

// Stable category URLs are independent of localized storefront copy.
export const collections = {
  "womens-swimsuit": {
    path: "trajes-de-bano-para-mujer", label: "Trajes de baño para mujer",
    es: {
      title: "Trajes de baño para mujer, bikinis y tankinis",
      description: "Elige entre un bikini de dos piezas, un tankini con falda o un traje de baño de una pieza. Hay modelos de manga larga para surf y cortes para embarazo.",
    },
    en: {
      title: "Women's swimsuits, bikinis and tankinis",
      description: "Choose a two-piece bikini, a skirted tankini or a one-piece swimsuit. Explore long-sleeve surf swimsuits and maternity styles.",
    },
  },
  "mens-shoes": {
    path: "calzado-para-hombre", label: "Calzado para hombre",
    es: {
      title: "Calzado para hombre, tenis y botas",
      description: "Encuentra tenis de malla para correr, tenis altos de lona y botas para hombre. Compara la suela y consulta la medida del pie para elegir tu talla.",
    },
    en: {
      title: "Men's sneakers, boots and shoes",
      description: "Compare mesh running shoes, high-top canvas sneakers and men's boots. Check the sole and match your foot length to the size chart.",
    },
  },
  "womens-shoes": {
    path: "calzado-para-mujer", label: "Calzado para mujer",
    es: {
      title: "Calzado para mujer, mocasines y balerinas",
      description: "Explora mocasines de piel, balerinas de malla y zapatos de tacón bajo para la oficina. Elige entre punta redonda, fina o cuadrada según el modelo.",
    },
    en: {
      title: "Women's loafers, ballet flats and low heels",
      description: "Browse leather loafers, mesh ballet flats and low-heeled work shoes. Compare round, pointed and square toes across the collection.",
    },
  },
  "electronics": {
    path: "electronica", label: "Electrónica y accesorios",
    es: {
      title: "Audífonos, proyectores y accesorios electrónicos",
      description: "Compara audífonos Bluetooth y de cable, miniproyectores LED y cargadores para celular. Revisa las conexiones y la compatibilidad de cada modelo.",
    },
    en: {
      title: "Headphones, mini projectors and electronics",
      description: "Compare Bluetooth earbuds, wired gaming headsets, LED mini projectors and phone chargers. Check each model's connections before choosing.",
    },
  },
  "briefcase": {
    path: "maletines", label: "Maletines y maletas",
    es: {
      title: "Maletas de cabina y maletines para laptop",
      description: "Elige una maleta de cabina con ruedas o un maletín para laptop. Compara las medidas del equipaje y el espacio para tu computadora antes de viajar.",
    },
    en: {
      title: "Carry-on suitcases and laptop briefcases",
      description: "Choose a rolling carry-on for a short trip or a laptop briefcase for work. Check the case dimensions and the space for your computer.",
    },
  },
  "caps": {
    path: "gorras", label: "Gorras",
    es: {
      title: "Gorras de béisbol, de malla y bordadas",
      description: "Busca una gorra de béisbol con visera curva, una gorra ligera de malla o un modelo con bordado. Revisa el cierre para ajustar el contorno.",
    },
    en: {
      title: "Baseball caps, mesh caps and embroidered caps",
      description: "Explore curved-brim baseball caps, lightweight mesh caps and embroidered designs. Check the closure to find the fit you prefer.",
    },
  },
  "hats": {
    path: "sombreros", label: "Sombreros",
    es: {
      title: "Sombreros tipo bucket y de ala ancha",
      description: "Encuentra sombreros tipo bucket de algodón y modelos de ala ancha para caminar, acampar o pescar. Algunos incluyen una cubierta para la nuca o el rostro.",
    },
    en: {
      title: "Bucket hats and wide-brim sun hats",
      description: "Compare cotton bucket hats and wide-brim styles for walking, camping or fishing. Selected designs include a neck flap or face cover.",
    },
  },
  "bags": {
    path: "bolsas", label: "Bolsas y bolsos",
    es: {
      title: "Bolsas de mano, mochilas y bolsas deportivas",
      description: "Compara bolsas de mano de piel, mochilas deportivas y bolsas de lona para el gimnasio. Busca compartimentos separados si llevas ropa húmeda.",
    },
    en: {
      title: "Handbags, backpacks and gym bags",
      description: "Browse leather handbags, sports backpacks and canvas gym bags. Look for separate compartments when carrying wet clothes after a swim.",
    },
  },
  "travel-bags": {
    path: "bolsas-de-viaje", label: "Bolsas de viaje",
    es: {
      title: "Bolsas de viaje plegables, de piel y portatrajes",
      description: "Para un fin de semana, compara una bolsa de viaje plegable, una de piel con ruedas o un portatrajes. Revisa las asas y el espacio para los zapatos.",
    },
    en: {
      title: "Travel duffel bags, folding bags and garment bags",
      description: "Pack for a weekend with a foldable duffel, a rolling leather travel bag or a garment bag. Compare handles and compartments for shoes.",
    },
  },
  "womens-sportswear": {
    path: "ropa-deportiva-para-mujer", label: "Ropa deportiva para mujer",
    es: {
      title: "Ropa deportiva para mujer, sudaderas y tops",
      description: "Combina una sudadera con capucha o un top de manga larga con pantalones de yoga. Compara cierres, cuellos y cortes para vestir en capas.",
    },
    en: {
      title: "Women's activewear, hoodies and tops",
      description: "Pair a zip-up hoodie or long-sleeve top with yoga pants. Compare necklines, cuts and closures to find layers for your routine.",
    },
  },
  "womens-leggings": {
    path: "leggings-para-mujer", label: "Leggings para mujer",
    es: {
      title: "Leggings para mujer de tiro alto y para yoga",
      description: "Explora leggings de tiro alto, mallas sin costuras y pantalones acampanados para yoga. Compara el largo y la forma de la pretina.",
    },
    en: {
      title: "Women's high-waisted leggings and yoga pants",
      description: "Browse high-waisted leggings, seamless workout tights and flared yoga pants. Compare inseam lengths and waistband cuts.",
    },
  },
  "mens-tshirts": {
    path: "playeras-para-hombre", label: "Playeras para hombre",
    es: {
      title: "Playeras, polos y camisas para hombre",
      description: "Elige entre playeras de algodón, polos de manga corta y camisas de manga larga. Compara el cuello, las mangas y el corte de cada prenda.",
    },
    en: {
      title: "Men's T-shirts, polo shirts and button-downs",
      description: "Browse cotton T-shirts, short-sleeve polos and long-sleeve shirts. Compare collars, sleeve lengths and fits for work or weekends.",
    },
  },
  "men-sweater": {
    path: "sueteres-para-hombre", label: "Suéteres para hombre",
    es: {
      title: "Suéteres tejidos y cárdigans para hombre",
      description: "Compara suéteres de cuello alto, tejidos de rayas y cárdigans de manga larga. Elige un corte entallado o uno holgado para usar sobre una camisa.",
    },
    en: {
      title: "Men's knit sweaters and cardigans",
      description: "Compare turtlenecks, striped knits and long-sleeve cardigans. Choose a slim fit or a relaxed cut to layer over a shirt.",
    },
  },
  "pans": {
    path: "pantalones", label: "Pantalones",
    es: {
      title: "Pantalones deportivos, mallas y shorts",
      description: "Busca pantalones para correr, mallas de compresión y shorts de malla. Consulta la cintura y la entrepierna para comparar cortes rectos y ajustados.",
    },
    en: {
      title: "Track pants, training tights and shorts",
      description: "Browse running pants, compression tights and mesh shorts. Check waist and inseam measurements to compare straight and fitted styles.",
    },
  },
  "corbatas": {
    path: "corbatas", label: "Corbatas",
    es: {
      title: "Corbatas, moños y pañuelos de bolsillo",
      description: "Encuentra corbatas de rayas, de punto y de tejido jacquard. Compara los anchos o elige un juego de corbata y pañuelo de bolsillo para tu traje.",
    },
    en: {
      title: "Neckties, bow ties and pocket squares",
      description: "Browse striped, knitted and jacquard ties. Compare widths or choose a matching tie and pocket square for your suit.",
    },
  },
  "watches": {
    path: "relojes", label: "Relojes y smartwatches",
    es: {
      title: "Relojes inteligentes, digitales y de cuarzo",
      description: "Compara un reloj inteligente con llamadas Bluetooth, un reloj deportivo digital o uno de cuarzo con correa de acero. Revisa la pantalla y el tipo de correa.",
    },
    en: {
      title: "Smartwatches, digital watches and quartz watches",
      description: "Compare smartwatches with Bluetooth calling, digital sports watches and quartz watches with steel bands. Check the display and strap on each model.",
    },
  },
  "shoes": {
    path: "zapatos", label: "Zapatos",
    es: {
      title: "Sandalias, tenis y zapatos casuales",
      description: "Explora sandalias de punta cerrada, tenis de malla y zapatos bajos para el día a día. Consulta las tallas disponibles de cada modelo.",
    },
    en: {
      title: "Sandals, sneakers and casual shoes",
      description: "Browse closed-toe sandals, mesh sneakers and flats for everyday wear. Check each style for its available sizes.",
    },
  },
  "men-jacket": {
    path: "chamarras-para-hombre", label: "Chamarras para hombre",
    es: {
      title: "Chamarras de pana, mezclilla y polar para hombre",
      description: "Compara chamarras de mezclilla, modelos de pana con solapas y chamarras de tela polar. Elige el forro y el tipo de cierre para tu rutina.",
    },
    en: {
      title: "Men's corduroy, denim and fleece jackets",
      description: "Explore denim jackets, corduroy styles with lapels and fleece jackets. Compare linings and closures for everyday wear.",
    },
  },
  "womens-jackets": {
    path: "chamarras-para-mujer", label: "Chamarras para mujer",
    es: {
      title: "Chamarras acolchadas y chalecos para mujer",
      description: "Compara chamarras cortas acolchadas, abrigos de cuello alto y chalecos de tela polar. Revisa el largo y las medidas del pecho para vestir en capas.",
    },
    en: {
      title: "Women's padded jackets, coats and fleece vests",
      description: "Compare cropped padded jackets, high-neck coats and fleece vests. Check the length and chest measurements if you plan to wear layers.",
    },
  },
};

const storefrontCopy = {
  es: {
    home: {
      title: 'Trajes de baño, calzado y accesorios',
      description: 'Encuentra bikinis y trajes de baño de una pieza, tenis, ropa deportiva y bolsas de viaje. Descubre también relojes y electrónica en Dosalga México.',
    },
    shop: {
      title: 'Tienda de ropa, calzado, equipaje y electrónica',
      description: 'Compara trajes de baño, mocasines, gorras y playeras, o elige una maleta de cabina, un reloj inteligente o audífonos Bluetooth. Consulta precios en MXN.',
    },
  },
  en: {
    home: {
      title: 'Swimwear, shoes and accessories',
      description: 'Find bikinis and one-piece swimsuits, sneakers, activewear and travel bags. Explore watches and electronics from Dosalga Mexico.',
    },
    shop: {
      title: 'Shop clothing, shoes, luggage and electronics',
      description: 'Browse swimwear, loafers, caps and polo shirts, or compare carry-on suitcases, smartwatches and Bluetooth earbuds. Check prices in Mexican pesos.',
    },
  },
};

export function listingCopy(category, lang, home) {
  if (!category) return storefrontCopy[lang][home ? 'home' : 'shop'];
  return collections[category.slug]?.[lang] || {
    title: category.name,
    description: lang === 'es'
      ? 'Explora ' + category.name + ' en Dosalga México. Consulta modelos y precios en pesos mexicanos.'
      : 'Browse ' + category.name + ' at Dosalga Mexico. Check styles and prices in Mexican pesos.',
  };
}

export function categoryPath(category, lang) {
  const shop = lang === 'en' ? '/en/shop' : '/shop';
  if (!category) return shop;
  const slug = lang === 'en' ? category.slug : collections[category.slug]?.path;
  return slug ? shop + '/' + encodeURIComponent(slug) : shop + '/categoria-' + category.id;
}

export function categoryLabel(category, lang) {
  return (lang === 'es' && collections[category.slug]?.label) || category.name;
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

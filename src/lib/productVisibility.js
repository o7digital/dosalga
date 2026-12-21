const HIDDEN_PRODUCT_TERMS = ['cream', 'creme', 'crema'];

const normalizeVisibilityText = (value) => (
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
);

const collectListValues = (items = [], fields = ['name', 'slug']) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.flatMap((item) => {
    if (!item || typeof item !== 'object') {
      return [item];
    }

    return fields.map((field) => item[field]);
  });
};

const getAttributeOptions = (attributes) => {
  if (!Array.isArray(attributes)) {
    return [];
  }

  return attributes.flatMap((attribute) => attribute?.options || []);
};

const getProductVisibilityValues = (product = {}) => [
  product.name,
  product.slug,
  product.sku,
  ...collectListValues(product.categories),
  ...collectListValues(product.tags),
  ...collectListValues(product.attributes, ['name', 'slug', 'option']),
  ...collectListValues(getAttributeOptions(product.attributes)),
];

export const getVisibleProductImages = (product) => {
  if (!Array.isArray(product?.images)) {
    return [];
  }

  return product.images.filter((image) => {
    const src = typeof image === 'string' ? image : image?.src;

    if (!src) {
      return false;
    }

    const normalizedSrc = normalizeVisibilityText(src);
    return !normalizedSrc.includes('placeholder');
  });
};

const decodeHtmlUrl = (value) => String(value || '')
  .replace(/&amp;/gi, '&')
  .replace(/&#038;/gi, '&');

export const getDescriptionProductImages = (product) => {
  const html = [product?.description, product?.short_description]
    .filter(Boolean)
    .join(' ');
  const matches = html.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi);
  const urls = [...matches]
    .map((match) => decodeHtmlUrl(match[1]))
    .filter((src) => /^https?:\/\//i.test(src));

  const uniqueUrls = [...new Set(urls)];
  return uniqueUrls.map((src, index) => ({
    id: `description-${index}`,
    src,
    thumbnail: src,
    alt: product?.name || '',
  }));
};

// Some MX galleries start with a missing Woo photo followed by a size chart.
// Promote a reviewed photo only while that exact file is still in the product gallery.
export const galleryCovers = {
  12523: '835c7e61-cb86-4c79-9c1e-868e1f466c52.jpg',
  12881: '1636812116437.jpg',
  13239: '1731553932297244672.jpg',
  13833: '717e953f-9576-494c-835f-8a1899d50132_trans.jpeg',
  13921: '2d61ae3e-3e13-47b7-9cac-09f20334da32.jpg',
  15388: '5c6360b6-5b8a-4b15-b1a6-44f887ade5d6.jpg',
  15428: 'e39a7709-a805-490a-916e-dfc7ab3d6fd0_trans.jpeg',
  15480: '7d287fd0-c801-4e5e-988b-ca18014e6c0a.jpg',
  15532: '7a195aeb-cd23-4425-9314-f9999f4f8609.jpg',
  16926: '9cbd3ec9-fff2-4c3a-ba4e-0bc751cb931e_trans.jpeg',
  17019: '5c19e671-5eff-4ec4-9f8b-1fe3d4c28452.jpg',
  17059: '9e773acb-3635-4cf5-9cce-6fe5f08182d1_trans.jpeg',
  17181: 'b663fccd-0962-4bfb-b9fc-8bac68b16d5f.jpg',
  17464: '7c86749f-a9b5-4a53-aee1-95ef10acaa36.jpg',
  17821: 'aabb1eaa-0285-4872-9979-b5e46ae077b6.jpg',
  17901: '2f899038-d3ee-4cbd-a2a3-5b410357ff0a.jpg',
  18475: 'e5fd7479-1e6e-4d1f-bee0-a77770ba13c9_trans.jpeg',
  18538: '1d524fbc-2c76-44e0-9a8e-3b5922adf570.jpg',
  18572: 'a06d63aa-8ba9-4ffd-847d-e5e84464882f.jpg',
};

// Correct misplaced MX items only in the public storefront. Never change the
// underlying supplier listing or its publication status.
const categoryCorrections = {
  38288: ['mens-shoes', { id: 38, slug: 'mens-tshirts', name: "Men's T-Shirts" }],
  35309: ['mens-shoes', { id: 51, slug: 'womens-shoes', name: "Women's Shoes" }],
  35602: ['mens-shoes', { id: 51, slug: 'womens-shoes', name: "Women's Shoes" }],
  31134: ['men-sweater', { id: 36, slug: 'travel-bags', name: 'Travel Bags' }],
  35254: ['hats', { id: 25, slug: 'shoes', name: 'Shoes' }],
  20006: ['womens-sportswear', { id: 41, slug: 'men-sweater', name: "Men's Sweaters" }],
};

export function storefrontCategories(product) {
  const correction = categoryCorrections[product.id];
  if (!correction || product.categories?.length !== 1 || product.categories[0].slug !== correction[0]) return product;
  return { ...product, categories: [correction[1]] };
}

export const preferDescriptionProductImages = (product) => {
  const catalogue = getVisibleProductImages(product);
  const description = getDescriptionProductImages(product);
  const candidates = [...catalogue.slice(0, 1), ...description.slice(0, 1), ...catalogue.slice(1), ...description.slice(1)];
  const cover = galleryCovers[product?.id];
  if (cover) {
    const match = description.find(image => image.src.endsWith('/' + cover));
    if (match) candidates.unshift(match);
  }
  const seen = new Set();
  const images = candidates.filter(image => {
    const src = typeof image === 'string' ? image : image.src;
    if (seen.has(src)) return false;
    seen.add(src);
    return true;
  });
  return { ...product, images };
};

export const getPrimaryProductImageSrc = (product) => {
  const images = getVisibleProductImages(product);
  const image = images[0];
  return typeof image === 'string' ? image : image?.src || '';
};

export const hasVisibleProductImage = (product) => (
  Boolean(getPrimaryProductImageSrc(product))
);

export const isBlockedCreamProduct = (product) => {
  const haystack = getProductVisibilityValues(product)
    .filter(Boolean)
    .map(normalizeVisibilityText)
    .join(' ');

  return HIDDEN_PRODUCT_TERMS.some((term) => haystack.includes(term));
};

export const isHiddenCreamCategory = (category) => {
  const haystack = [
    category?.name,
    category?.slug,
    category?.description,
  ]
    .filter(Boolean)
    .map(normalizeVisibilityText)
    .join(' ');

  return HIDDEN_PRODUCT_TERMS.some((term) => haystack.includes(term));
};

export const isProductVisible = (product) => (
  product?.admin_catalog?.blocked !== true
  && product?.admin_catalog?.approved === true
  && hasVisibleProductImage(product)
);

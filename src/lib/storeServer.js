import sanitizeHtml from 'sanitize-html';
import { getCatalogProduct, getCatalogProducts } from '@/src/lib/catalogRepository';
import {
  normalizeCategoryToEnglish, translateCategoryToSpanish,
  normalizeWooProductTextToEnglish,
  translateWooProductDescriptionsToSpanish,
} from '@/src/lib/productText';
import {
  galleryCovers, getPrimaryProductImageSrc, isProductVisible, preferDescriptionProductImages, storefrontCategories,
} from '@/src/lib/productVisibility';

import { buildCategories, recommendProducts } from './shopSelection.mjs';
import { PAGE_SIZE, categoryPath } from './storeSeo.mjs';
import { collectionSearches } from './localSearchMx.mjs';

const createCachedVariations = (product) => {
  if (!Array.isArray(product?.variations)) return [];

  return product.variations.map((reference) => {
    const variation = typeof reference === 'object' ? reference : { id: reference };
    return {
      ...variation,
      id: variation.id,
      name: variation.name || product.name,
      price: product.price,
      regular_price: product.regular_price,
      sale_price: product.sale_price,
      on_sale: product.on_sale,
      purchasable: product.purchasable,
      stock_status: product.stock_status,
      image: variation.image || product.images?.[0] || null,
      images: variation.images || product.images || [],
      attributes: Array.isArray(variation.attributes)
        ? variation.attributes.map((attribute) => ({
            id: attribute?.id || 0,
            name: attribute?.name || '',
            slug: attribute?.name || '',
            option: attribute?.value || attribute?.option || '',
          }))
        : [],
      meta_data: product.meta_data || [],
      reviews: product.reviews || [],
    };
  });
};

function cleanDescription(html) {
  return sanitizeHtml(html || '', {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: { img: ['src', 'alt', 'width', 'height', 'loading'], td: ['rowspan', 'colspan'] },
    allowedSchemes: ['https', 'http'],
    transformTags: { img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }) },
  });
}

function localize(product, lang) {
  return lang === 'en'
    ? normalizeWooProductTextToEnglish(product)
    : translateWooProductDescriptionsToSpanish(product);
}

export async function loadStoreProduct(id, lang) {
  const source = await getCatalogProduct(id);
  if (!source) return null;
  const product = preferDescriptionProductImages(storefrontCategories(source));
  if (!isProductVisible(product)) return null;
  return localize({
    ...product,
    description: cleanDescription(product.description),
    short_description: cleanDescription(product.short_description),
    reviews: Array.isArray(product.reviews) ? product.reviews : [],
    variations: createCachedVariations(product),
  }, lang);
}

export async function loadStoreListing() {
  const products = await getCatalogProducts({
    all: true, listing: true, orderby: 'date', order: 'desc',
    descriptionCoverIds: Object.keys(galleryCovers).map(Number),
  });
  const visible = products.map(storefrontCategories).map(preferDescriptionProductImages).filter(isProductVisible);
  return { products: visible, categories: buildCategories(visible) };
}

function storeLanguage(context) {
  return /^\/en(?:[/?]|$)/.test(context.resolvedUrl) ? 'en' : 'es';
}

function unavailable(res, error) {
  console.error('Storefront catalog unavailable', error.message);
  res.statusCode = 503;
  res.setHeader('Retry-After', '300');
  return { props: { unavailable: true } };
}

const imageProps = image => ({ src: typeof image === 'string' ? image : image?.src || '' });
const cardProps = product => ({
  id: product.id, name: product.name, categories: product.categories || [],
  price: product.price ?? null, regular_price: product.regular_price ?? null,
  on_sale: Boolean(product.on_sale), sale_price: product.sale_price ?? null,
  type: product.type || 'simple', stock_status: product.stock_status || 'outofstock',
  purchasable: product.purchasable === true,
  images: product.images.slice(0, 4).map(imageProps),
});

export async function productProps(context) {
  const id = context.params.id;
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return { notFound: true };
  try {
    const product = await loadStoreProduct(id, storeLanguage(context));
    if (!product) return { notFound: true };
    // Avoid duplicating the gallery and supplier metadata once per size/color.
    const initialProduct = {
      ...cardProps(product), sku: product.sku || '',
      images: product.images.map(imageProps), attributes: product.attributes || [],
      description: product.description || '', short_description: product.short_description || '',
      average_rating: product.average_rating || 0, rating_count: product.rating_count || 0,
      variations: product.variations.map(v => ({
        id: v.id, attributes: v.attributes, image: v.image ? imageProps(v.image) : null,
        purchasable: v.purchasable === true, stock_status: v.stock_status || 'outofstock',
      })),
    };
    return { props: { initialProduct } };
  } catch (error) {
    return unavailable(context.res, error);
  }
}

export async function listingProps(context) {
  const { page = '1', category } = context.query;
  const slug = context.params?.collection;
  if (typeof page !== 'string' || !/^[1-9]\d*$/.test(page)) return { notFound: true };
  const lang = storeLanguage(context);
  try {
    const { products, categories } = await loadStoreListing();
    const selected = slug
      ? categories.find(c => categoryPath(c, lang).split('/').pop() === slug)
      : categories.find(c => c.id === category || c.slug === category);
    if ((slug || category) && !selected) return { notFound: true };
    const ordered = selected ? selected.products : recommendProducts(products, categories);
    const start = (Number(page) - 1) * PAGE_SIZE;
    if (start && start >= ordered.length) return { notFound: true };
    const cards = ordered.slice(start, start + PAGE_SIZE).map(p => cardProps(localize(p, lang)));
    const groups = categories.map(({ id, name, slug, cover, products }) => {
      const translate = lang === 'en' ? normalizeCategoryToEnglish : translateCategoryToSpanish;
      return {
        ...translate({ id, name, slug }), coverId: cover.id,
        photos: [getPrimaryProductImageSrc(cover), cover.images[1]?.src || '',
          ...products.slice(0, 4).map(getPrimaryProductImageSrc)],
      };
    });
    return { props: { listing: {
      cards, groups, selected: selected?.id || '', page: Number(page), more: start + PAGE_SIZE < ordered.length,
      localSearches: lang === 'es' && selected ? collectionSearches(selected.slug, products) : [],
    } } };
  } catch (error) {
    return unavailable(context.res, error);
  }
}

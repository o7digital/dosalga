import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ProductCard from '@/src/components/common/ProductCard';
import CategoryPhotos from '@/src/components/common/CategoryPhotos';
import { useProducts } from '@/src/hooks/useProducts';
import { hasVisibleProductImage } from '@/src/lib/productVisibility';
import { buildCategories, filterProducts, recommendProducts } from '@/src/lib/shopSelection.mjs';
import styles from './Shop.module.css';

const PAGE_SIZE = 12;
const SORT_PRESETS = {
  newest: { orderby: 'date', order: 'desc' },
  oldest: { orderby: 'date', order: 'asc' },
  price_low: { orderby: 'price', order: 'asc' },
  price_high: { orderby: 'price', order: 'desc' },
  popular: { orderby: 'popularity', order: 'desc' },
};

const ShopPage = () => {
  const router = useRouter();
  const supportedLocales = ['es', 'de', 'fr', 'it', 'pt'];
  const localeSegment = router.pathname.split('/')[1];
  const currentLang = localeSegment === 'en'
    ? 'en'
    : supportedLocales.includes(localeSegment) ? localeSegment : 'es';
  const isSpanish = currentLang === 'es';
  const siteUrl = 'https://www.dosalga.online';
  const locales = ['en', 'es', 'de', 'fr', 'it', 'pt'];
  const hrefFor = (locale) => locale === 'es'
    ? `${siteUrl}/shop`
    : `${siteUrl}/${locale}/shop`;
  const shopSeo = {
    en: {
      title: 'Dosalga Shop | Premium Sportswear and Active Lifestyle',
      description: 'Shop premium sportswear and active lifestyle products from Dosalga, selected for comfort, style, and everyday performance.',
    },
    es: {
      title: 'Tienda Dosalga | Ropa deportiva premium y estilo de vida activo',
      description: 'Compra ropa deportiva premium y productos para un estilo de vida activo en Dosalga, seleccionados por su comodidad, estilo y rendimiento.',
    },
    de: {
      title: 'Dosalga Shop | Premium-Sportbekleidung und Active Lifestyle',
      description: 'Entdecke Premium-Sportbekleidung und Active-Lifestyle-Produkte von Dosalga fuer Komfort, Stil und Alltag.',
    },
    fr: {
      title: 'Boutique Dosalga | Vêtements de sport premium et activewear',
      description: 'Découvrez les vêtements de sport premium et produits activewear Dosalga, choisis pour le confort, le style et le quotidien.',
    },
    it: {
      title: 'Shop Dosalga | Activewear premium e stile di vita attivo',
      description: 'Scopri l’activewear premium e i prodotti lifestyle Dosalga, scelti per comfort, stile e prestazioni quotidiane.',
    },
    pt: {
      title: 'Loja Dosalga | Activewear premium e estilo de vida ativo',
      description: 'Conheça o activewear premium e os produtos lifestyle da Dosalga, selecionados para conforto, estilo e uso diário.',
    },
  };
  const seo = shopSeo[currentLang] || shopSeo.en;

  const [sortKey, setSortKey] = useState('recommended');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const param = router.query.category;
  const categoryKey = Array.isArray(param) ? param[0] : param;
  const sort = SORT_PRESETS[sortKey] || SORT_PRESETS.newest;
  const { products, loading, error } = useProducts({
    all: true, view: 'cards', ...sort, lang: currentLang,
  });

  // Keep all photo filters available while narrowing the same catalogue locally.
  const catalogue = useMemo(() => products.filter(hasVisibleProductImage), [products]);
  const categories = useMemo(() => buildCategories(catalogue), [catalogue]);
  const category = categories.find(item => item.id === categoryKey || item.slug === categoryKey);
  const categoryId = category?.id || categoryKey || '';
  const ordered = useMemo(() => {
    if (sortKey !== 'recommended') return catalogue;
    if (category) return category.products;
    return recommendProducts(catalogue, categories);
  }, [catalogue, categories, category, sortKey]);
  const results = useMemo(() =>
    filterProducts(ordered, categoryId, search), [ordered, categoryId, search]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [categoryId, search, sortKey]);

  const selectCategory = id => {
    const query = { ...router.query };
    if (id && categoryId !== id) query.category = id;
    else delete query.category;
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  };

  const title = category?.name || (search.trim()
    ? isSpanish ? 'Resultados' : 'Search results'
    : isSpanish ? 'Ideas para regalar' : 'Gift ideas');

  return (
    <>
      <Head>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={hrefFor(currentLang)} />
        {locales.map((locale) => (
          <link key={locale} rel="alternate" hrefLang={locale} href={hrefFor(locale)} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={hrefFor('en')} />
      </Head>
      <section className={styles.catalog} id="catalog" aria-label={isSpanish ? 'Tienda' : 'Shop'}>
        <div className="container-lg container-fluid">
          <CategoryPhotos
            categories={categories}
            selected={categoryId}
            onSelect={selectCategory}
            isSpanish={isSpanish}
          />

          <div className={styles.tools}>
            <h2 aria-live="polite">{title}</h2>
            <div className={styles.controls}>
              <label className={styles.search}>
                <i className="bi bi-search" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder={isSpanish ? 'Buscar productos' : 'Search products'}
                  aria-label={isSpanish ? 'Buscar productos' : 'Search products'}
                />
              </label>
              <select
                value={sortKey}
                onChange={event => setSortKey(event.target.value)}
                aria-label={isSpanish ? 'Ordenar por' : 'Sort by'}
              >
                <option value="recommended">{isSpanish ? 'Recomendados' : 'Recommended'}</option>
                <option value="newest">{isSpanish ? 'Más recientes' : 'Newest'}</option>
                <option value="oldest">{isSpanish ? 'Más antiguos' : 'Oldest'}</option>
                <option value="price_low">{isSpanish ? 'Precio de menor a mayor' : 'Price low to high'}</option>
                <option value="price_high">{isSpanish ? 'Precio de mayor a menor' : 'Price high to low'}</option>
                <option value="popular">{isSpanish ? 'Más populares' : 'Most popular'}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5" role="status">
              <div className="spinner-border" aria-hidden="true" />
              <span className="visually-hidden">{isSpanish ? 'Cargando productos' : 'Loading products'}</span>
            </div>
          ) : error ? (
            <div className="alert alert-danger" role="alert">
              {isSpanish ? 'No se pudo cargar el catálogo.' : 'Unable to load the catalogue.'}
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-5" role="status">
              <p>{isSpanish ? 'No se encontraron productos.' : 'No products found.'}</p>
              <button type="button" className={styles.more} onClick={() => { setSearch(''); selectCategory(''); }}>
                {isSpanish ? 'Borrar filtros' : 'Clear filters'}
              </button>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {results.slice(0, limit).map(product => (
                  <ProductCard compact key={product.id} product={product} />
                ))}
              </div>
              {limit < results.length && (
                <button type="button" className={styles.more} onClick={() => setLimit(n => n + PAGE_SIZE)}>
                  {isSpanish ? 'Ver más' : 'Show more'}
                  <i className="bi bi-plus-lg" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default ShopPage;

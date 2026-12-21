import React, { useEffect, useMemo, useState } from 'react';
import ListingHead from '@/src/components/common/ListingHead';
import { PAGE_SIZE, categoryPath, listingCopy, pagePath, productPath } from '@/src/lib/storeSeo.mjs';
import { collectionSearches, localSearchLabel } from '@/src/lib/localSearchMx.mjs';
import { useRouter } from 'next/router';
import ProductCard from '@/src/components/common/ProductCard';
import CategoryPhotos from '@/src/components/common/CategoryPhotos';
import { useProducts } from '@/src/hooks/useProducts';
import { hasVisibleProductImage } from '@/src/lib/productVisibility';
import { buildCategories, filterProducts, recommendProducts } from '@/src/lib/shopSelection.mjs';
import styles from './Shop.module.css';

export { listingProps as getServerSideProps } from '@/src/lib/storeServer';

const SORT_PRESETS = {
  newest: { orderby: 'date', order: 'desc' },
  oldest: { orderby: 'date', order: 'asc' },
  price_low: { orderby: 'price', order: 'asc' },
  price_high: { orderby: 'price', order: 'desc' },
  popular: { orderby: 'popularity', order: 'desc' },
};

const ShopPage = ({ listing, home = false, unavailable = false }) => {
  const router = useRouter();
  const currentLang = router.pathname.split('/')[1] === 'en' ? 'en' : 'es';
  const isSpanish = currentLang === 'es';
  const [sortKey, setSortKey] = useState('recommended');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const { category: filter, collection } = router.query;
  const page = Number(router.query.page) || 1;
  const sort = SORT_PRESETS[sortKey] || SORT_PRESETS.newest;
  const { products, loading, error } = useProducts({
    all: true, view: 'tiles', ...sort, lang: currentLang,
  });
  const catalogue = useMemo(() => products.filter(hasVisibleProductImage), [products]);
  const groups = useMemo(() => buildCategories(catalogue), [catalogue]);
  const categories = groups.length ? groups : listing?.groups || [];
  const category = categories.find(c => collection
    ? categoryPath(c, currentLang).split('/').pop() === collection
    : c.id === filter || c.slug === filter);
  const categoryId = category?.id || '';
  const ordered = useMemo(() => {
    if (sortKey !== 'recommended') return catalogue;
    if (category) return category.products || [];
    return recommendProducts(catalogue, groups);
  }, [catalogue, groups, category, sortKey]);
  const results = useMemo(() =>
    filterProducts(ordered, categoryId, search), [ordered, categoryId, search]);
  const useInitial = !catalogue.length && listing && listing.selected === categoryId &&
    listing.page === page && !search && sortKey === 'recommended';
  const start = (search || sortKey !== 'recommended' ? 0 : page - 1) * PAGE_SIZE;
  const cards = useInitial ? listing.cards : results.slice(start, start + limit);
  const loadingMore = useInitial && loading && limit > PAGE_SIZE;
  const more = useInitial ? listing.more : start + limit < results.length;
  const shopPath = categoryPath(category, currentLang);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [categoryId, search, sortKey, page]);

  const selectCategory = id => {
    const next = id !== categoryId && categories.find(c => c.id === id);
    const query = { ...router.query };
    delete query.page;
    delete query.category;
    if (collection) {
      if (!next) {
        router.replace(categoryPath(null, currentLang), undefined, { scroll: false });
        return;
      }
      query.collection = categoryPath(next, currentLang).split('/').pop();
    } else if (next) query.category = next.id;
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
  };

  const copy = listingCopy(category, currentLang, home && page === 1);
  const title = search.trim() ? (isSpanish ? 'Resultados' : 'Search results') : copy.title;
  const localSearches = useInitial ? listing.localSearches
    : isSpanish && category ? collectionSearches(category.slug, catalogue) : [];

  return (
    <>
      <ListingHead lang={currentLang} home={home} category={category} page={page} cards={cards} copy={copy} />
      <section className={styles.catalog} id="catalog" aria-label={isSpanish ? 'Tienda' : 'Shop'}>
        <div className="container-lg container-fluid">
          <CategoryPhotos
            categories={categories}
            selected={categoryId}
            onSelect={selectCategory}
            isSpanish={isSpanish}
          />

          <div className={styles.tools}>
            <h1 aria-live="polite">{title}</h1>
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

          {!search.trim() && <p className={styles.intro}>{copy.description}</p>}
          {page > 1 && !search && sortKey === 'recommended' && (
            <a href={pagePath(shopPath, page - 1)} className={styles.previous}>
              ← {isSpanish ? 'Página anterior' : 'Previous page'}
            </a>
          )}
          {!useInitial && loading ? (
            <div className="text-center py-5" role="status">
              <div className="spinner-border" aria-hidden="true" />
              <span className="visually-hidden">{isSpanish ? 'Cargando productos' : 'Loading products'}</span>
            </div>
          ) : !useInitial && (error || unavailable) ? (
            <div className="alert alert-danger" role="alert">
              {isSpanish ? 'No se pudo cargar el catálogo.' : 'Unable to load the catalogue.'}
            </div>
          ) : cards.length === 0 ? (
            <div className="text-center py-5" role="status">
              <p>{isSpanish ? 'No se encontraron productos.' : 'No products found.'}</p>
              <button type="button" className={styles.more} onClick={() => { setSearch(''); selectCategory(''); }}>
                {isSpanish ? 'Borrar filtros' : 'Clear filters'}
              </button>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {cards.map(product => (
                  <ProductCard compact key={product.id} product={product} />
                ))}
              </div>
              {more && (
                <a className={styles.more} href={pagePath(shopPath, page + limit / PAGE_SIZE)}
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || error) return;
                    event.preventDefault();
                    if (!loadingMore) setLimit(n => n + PAGE_SIZE);
                  }}>
                  {loadingMore ? (isSpanish ? 'Cargando…' : 'Loading…') : (isSpanish ? 'Ver más' : 'Show more')}
                  <i className="bi bi-plus-lg" aria-hidden="true" />
                </a>
              )}
            </>
          )}
          {!search.trim() && localSearches?.length > 0 && (
            <nav className={styles.related} aria-label="Productos relacionados en Ciudad de México">
              <h2>Explora este departamento en CDMX</h2>
              <ul>
                {localSearches.map(({ term, id }) => (
                  <li key={term}>
                    <a href={productPath(id, 'es')}>{localSearchLabel(term)}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>
    </>
  );
};

export default ShopPage;

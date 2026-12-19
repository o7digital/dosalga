import { categoryPath, categoryLabel } from '@/src/lib/storeSeo.mjs';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { canOptimizeProductImage } from '@/src/lib/productImages.cjs';
import { getPrimaryProductImageSrc } from '@/src/lib/productVisibility';
import styles from './CategoryPhotos.module.css';

function CategoryPhoto({ category }) {
  const [index, setIndex] = useState(0);
  const candidates = [...new Set((category.photos || [
    getPrimaryProductImageSrc(category.cover),
    category.cover.images?.[1]?.src,
    ...category.products.slice(0, 4).map(getPrimaryProductImageSrc),
  ]).filter(Boolean))];
  const src = candidates[index];

  return src ? (
    <Image
      key={src}
      src={src}
      alt=""
      width={112}
      height={112}
      unoptimized={!canOptimizeProductImage(src)}
      onError={() => setIndex(i => i + 1)}
    />
  ) : <span className={styles.fallback}>{category.name}</span>;
}

export default function CategoryPhotos({ categories, selected, onSelect, isSpanish }) {
  const strip = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = strip.current;
    function update() {
      const start = el.scrollLeft < 1;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update);
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [categories.length]);

  useEffect(() => {
    const el = strip.current;
    const active = el.querySelector('[aria-pressed="true"]');
    if (!active) return;
    const offset = active.offsetLeft - el.scrollLeft;
    if (offset < 0 || offset + active.offsetWidth > el.clientWidth) {
      el.scrollLeft = active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2;
    }
  }, [selected, categories.length]);

  const move = direction => strip.current.scrollBy({ left: direction * strip.current.clientWidth * 0.85 });
  const lang = isSpanish ? 'es' : 'en';
  const all = { id: '', name: isSpanish ? 'Todas las categorías' : 'All categories' };

  return (
    <div className={styles.bar} role="group" aria-label={isSpanish ? 'Filtrar por categoría' : 'Filter by category'}>
      <button className={styles.arrow} type="button" disabled={edges.start} onClick={() => move(-1)}
        aria-label={isSpanish ? 'Categorías anteriores' : 'Previous categories'}>
        <i className="bi bi-chevron-left" aria-hidden="true" />
      </button>
      <div className={styles.strip} ref={strip}>
        {[all, ...categories].map(category => (
          <a
            href={categoryPath(category.id && category, lang)}
            role="button"
            key={category.id}
            className={styles.photo}
            aria-pressed={selected === category.id}
            aria-label={categoryLabel(category, lang)}
            onKeyDown={event => {
              if (event.key === ' ') {
                event.preventDefault();
                onSelect(category.id);
              }
            }}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onSelect(category.id);
            }}
          >
            {category.id
              ? <CategoryPhoto key={category.coverId || category.cover.id} category={category} />
              : <i aria-hidden="true" className="bi bi-gift" />}
            <span aria-hidden="true" className={styles.label}>{categoryLabel(category, lang)}</span>
          </a>
        ))}
      </div>
      <button className={styles.arrow} type="button" disabled={edges.end} onClick={() => move(1)}
        aria-label={isSpanish ? 'Más categorías' : 'More categories'}>
        <i className="bi bi-chevron-right" aria-hidden="true" />
      </button>
    </div>
  );
}

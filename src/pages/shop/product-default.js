import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import StoreHead from '@/src/components/common/StoreHead';
import { breadcrumb, categoryLabel, categoryPath, productPath, productSchema } from '@/src/lib/storeSeo.mjs';
import { useRouter } from 'next/router';
import { useProduct, useProducts } from '@/src/hooks/useProducts';
import { useCart } from '@/src/contexts/CartContext';
import { formatLocalizedPrice } from '@/src/lib/pricing';
import { toast } from 'react-toastify';

const htmlToPlainText = (html = '') => {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const isSizeAttribute = (attribute) => {
  const slug = attribute?.slug?.toLowerCase();
  const name = attribute?.name?.toLowerCase();

  return slug === 'pa_size' || slug === 'size' || name?.includes('size');
};

const getAttributeKey = (attribute) => {
  return (attribute?.slug || attribute?.name || '').toLowerCase();
};

const normalizeOption = (value) => String(value || '').trim().toLowerCase();

const variationHasOption = (variation, key, option) => {
  return Array.isArray(variation?.attributes) && variation.attributes.some(
    (attribute) => getAttributeKey(attribute) === key && normalizeOption(attribute?.option) === normalizeOption(option)
  );
};

const isVariationAvailable = (variation) => {
  return variation?.purchasable !== false && variation?.stock_status !== 'outofstock';
};

const ProductDefaultPage = ({ initialProduct, unavailable }) => {
  const router = useRouter();
  const { addToCart } = useCart();
  const supportedLocales = ['es', 'de', 'fr', 'it', 'pt'];
  const localeSegment = router.asPath.split('?')[0].split('/')[1];
  const currentLang = localeSegment === 'en'
    ? 'en'
    : supportedLocales.includes(localeSegment) ? localeSegment : 'es';
  const isSpanish = currentLang === 'es';
  const localePrefix = currentLang === 'es' ? '' : `/${currentLang}`;
  const formatPrice = (value) => formatLocalizedPrice(value, { pathname: router.pathname });

  const queryId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;
  const pathSegments = router.asPath.split(/[?#]/)[0].split('/').filter(Boolean);
  const pathId = pathSegments[pathSegments.length - 2] === 'product'
    ? pathSegments[pathSegments.length - 1]
    : undefined;
  const { products: fallbackProducts } = useProducts({ per_page: 1, orderby: 'date', order: 'desc', lang: currentLang }, { enabled: !queryId && !pathId && !unavailable });
  const resolvedId = queryId || pathId || fallbackProducts[0]?.id;

  const { product, loading, error } = useProduct(unavailable ? null : resolvedId, { lang: currentLang, initialProduct });

  const [selectedImage, setSelectedImage] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});

  useEffect(() => {
    setSelectedImage(null);
    setQuantity(1);
    setSelectedOptions({});
  }, [resolvedId]);

  useEffect(() => {
    // Ensure page scroll remains enabled even if a previous modal left the body locked
    if (typeof document === 'undefined') return;

    const html = document.documentElement;
    const body = document.body;

    body.classList.remove('modal-open');
    body.style.overflow = '';
    body.style.overflowY = 'auto';
    body.style.paddingRight = '';

    html.style.overflow = '';
    html.style.overflowY = 'auto';
  }, []);

  const variationAttributes = useMemo(() => {
    const attrs = Array.isArray(product?.attributes) ? product.attributes : [];
    return attrs.filter((attr) => attr?.variation && Array.isArray(attr?.options) && attr.options.length > 0);
  }, [product?.attributes]);
  const availableVariations = useMemo(() => {
    return Array.isArray(product?.variations) ? product.variations.filter(isVariationAvailable) : [];
  }, [product?.variations]);
  const availableOptionsByAttribute = useMemo(() => {
    return variationAttributes.reduce((accumulator, attribute) => {
      const key = getAttributeKey(attribute);
      const options = attribute.options.filter((option) => {
        return availableVariations.some((variation) => {
          if (!variationHasOption(variation, key, option)) {
            return false;
          }

          return Object.entries(selectedOptions).every(([selectedKey, selectedValue]) => {
            if (!selectedValue || selectedKey === key) {
              return true;
            }

            return variationHasOption(variation, selectedKey, selectedValue);
          });
        });
      });

      accumulator[key] = options;
      return accumulator;
    }, {});
  }, [availableVariations, selectedOptions, variationAttributes]);
  const selectedVariation = useMemo(() => {
    if (product?.type !== 'variable' || variationAttributes.length === 0) {
      return null;
    }

    const hasFullSelection = variationAttributes.every((attribute) => selectedOptions[getAttributeKey(attribute)]);
    if (!hasFullSelection) {
      return null;
    }

    return availableVariations.find((variation) => {
      return variationAttributes.every((attribute) => {
        const key = getAttributeKey(attribute);
        return variationHasOption(variation, key, selectedOptions[key]);
      });
    }) || null;
  }, [availableVariations, product?.type, selectedOptions, variationAttributes]);
  const previewVariation = useMemo(() => {
    if (product?.type !== 'variable' || availableVariations.length === 0) {
      return null;
    }

    const selectedEntries = Object.entries(selectedOptions).filter(([, value]) => value);
    if (selectedEntries.length === 0) {
      return null;
    }

    return availableVariations.find((variation) => {
      return selectedEntries.every(([key, value]) => variationHasOption(variation, key, value));
    }) || null;
  }, [availableVariations, product?.type, selectedOptions]);

  const handleOptionSelect = (attributeKey, option) => {
    setSelectedOptions((previous) => {
      const next = {
        ...previous,
        [attributeKey]: option,
      };

      variationAttributes.forEach((attribute) => {
        const key = getAttributeKey(attribute);
        if (key === attributeKey || !next[key]) {
          return;
        }

        const stillValid = availableVariations.some((variation) => {
          if (!variationHasOption(variation, key, next[key])) {
            return false;
          }

          return Object.entries(next).every(([selectedKey, selectedValue]) => {
            if (!selectedValue || selectedKey === key) {
              return true;
            }

            return variationHasOption(variation, selectedKey, selectedValue);
          });
        });

        if (!stillValid) {
          delete next[key];
        }
      });

      return next;
    });
  };

  const images = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : [{ src: '/assets/img/placeholder.png', alt: product?.name || 'Product image' }];

  const defaultImageIndex = 0;
  const currentImage = images[selectedImage ?? defaultImageIndex] || images[defaultImageIndex];
  const displayImage = previewVariation?.image?.src
    ? {
        src: previewVariation.image.src,
        alt: previewVariation.image.alt || product?.name,
      }
    : currentImage;
  const ratingCount = Number.parseInt(product?.rating_count || 0, 10);
  const ratingValue = Number.parseFloat(product?.average_rating || 0);
  const productDescription = product?.description || product?.short_description || '';
  const productSummary = htmlToPlainText(product?.short_description || '').slice(0, 220);
  const category = product?.categories?.[0];
  const crumbs = product ? [
    { name: isSpanish ? 'Tienda' : 'Shop', path: categoryPath(null, currentLang) },
    ...(category ? [{ name: categoryLabel(category, currentLang), path: categoryPath(category, currentLang) }] : []),
    { name: product.name, path: productPath(product.id, currentLang) },
  ] : [];
  const price = product?.on_sale && product.sale_price ? product.sale_price : product?.price;
  const details = productSummary || (isSpanish
    ? 'Consulta las fotos, las características y la disponibilidad en Dosalga México.'
    : 'Check photos, details and availability at Dosalga Mexico.');
  const description = product && [product.name, price && formatPrice(price), details].filter(Boolean).join(' · ');
  const seoHead = product && (
    <StoreHead lang={currentLang} path={productPath(product.id, 'es')} type="product"
      title={product.name + (isSpanish ? ' | Dosalga México' : ' | Dosalga Mexico')}
      description={description} image={images[0]?.src}
      schema={[productSchema(product, currentLang, description), breadcrumb(crumbs)]} />
  );

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(ratingValue);
    for (let i = 0; i < 5; i += 1) {
      stars.push(<i key={i} className={i < fullStars ? 'bi bi-star-fill' : 'bi bi-star'} />);
    }
    return stars;
  };

  const handleAddToCart = () => {
    if (!product) return false;

    if (!product.purchasable || !product.price || product.stock_status === 'outofstock') {
      toast.warn(isSpanish ? 'Este producto aun no esta disponible para compra.' : 'This product is not available for purchase yet.');
      return false;
    }

    if (product.type === 'variable') {
      const missingAttributes = variationAttributes
        .filter((attribute) => !selectedOptions[getAttributeKey(attribute)])
        .map((attribute) => attribute.name);

      if (missingAttributes.length > 0) {
        toast.warn(`${isSpanish ? 'Selecciona' : 'Please select'}: ${missingAttributes.join(', ')}.`);
        return false;
      }

      if (!selectedVariation) {
        toast.warn(isSpanish ? 'La variacion seleccionada no esta disponible.' : 'The selected variation is unavailable.');
        return false;
      }
    }

    const variation = selectedVariation ? {
      id: selectedVariation.id,
      attributes: selectedVariation.attributes.reduce((accumulator, attribute) => {
        accumulator[attribute.name] = attribute.option;
        return accumulator;
      }, {}),
      attributesRaw: selectedVariation.attributes.map((attribute) => ({
        attribute: attribute.slug || attribute.name,
        value: attribute.option,
      })),
      size: selectedVariation.attributes.find(isSizeAttribute)?.option || null,
    } : null;
    addToCart(product, quantity, variation);
    toast.success(isSpanish ? 'Producto anadido al carrito.' : 'Product added to cart.');
    return true;
  };

  const handleBuyNow = () => {
    const added = handleAddToCart();
    if (added) {
      router.push(`${localePrefix}/shop/checkout`);
    }
  };

  if (unavailable) {
    return <p className="container py-5" role="alert">
      {isSpanish ? 'La tienda no está disponible en este momento. Inténtalo de nuevo en unos minutos.' : 'The store is temporarily unavailable. Please try again in a few minutes.'}
    </p>;
  }

  if (loading || !resolvedId) {
    return (
      <>
        {seoHead}
        <div className="container py-5 mt-110 mb-110 text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        {seoHead}
        <div className="container py-5 mt-110 mb-110">
          <div className="alert alert-danger mb-3">{error || 'Unable to load product.'}</div>
          <Link legacyBehavior href={`${localePrefix}/shop`}>
            <a className="primary-btn1">Back to shop</a>
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      {seoHead}
      <div className="shop-details-top-section mt-110 mb-110">
        <div className="container-xl container-fluid-lg container">
          <nav className="product-trail" aria-label={isSpanish ? 'Ruta de navegación' : 'Breadcrumb'}>
            {crumbs.map((item, i) => i === crumbs.length - 1
              ? <span key={item.path} aria-current="page">{item.name}</span>
              : <React.Fragment key={item.path}>
                  <Link href={item.path}>{item.name}</Link>
                  <span aria-hidden="true">/</span>
                </React.Fragment>)}
          </nav>
          <div className="row gy-5">
            <div className="col-lg-6">
                <div className="shop-details-img">
                  <div className="shop-details-tab-img product-img--main" style={{ overflow: 'hidden' }}>
                    <img src={displayImage.src} alt={product.name}
                      onError={event => {
                        if (images[1] && event.currentTarget.src === images[0].src) setSelectedImage(1);
                      }} />
                  </div>

                {images.length > 1 && (
                  <div className="nav nav-pills product-thumbs" aria-orientation="vertical">
                    {images.map((img, index) => (
                      <button
                        key={index}
                        className={`nav-link ${(selectedImage ?? defaultImageIndex) === index ? 'active' : ''}`}
                        type="button"
                        onClick={() => setSelectedImage(index)}
                      >
                        <img loading="lazy" src={img.src} alt={img.alt || product.name} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-lg-6">
              <div className="shop-details-content">
                <h1>{product.name}</h1>

                {ratingCount > 0 && <div className="rating-review">
                  <div className="rating">
                    <div className="star">{renderStars()}</div>
                    <p>
                      {isSpanish
                        ? `(${ratingCount} reseña${ratingCount === 1 ? '' : 's'})`
                        : `(${ratingCount} customer review${ratingCount > 1 ? 's' : ''})`}
                    </p>
                  </div>
                </div>}

                {productSummary && (
                  <p className="product-summary">{productSummary}</p>
                )}

                <div className="price-area">
                  <p className="price">
                    {product.on_sale && product.sale_price ? (
                      <>
                        {formatPrice(product.sale_price)} <del>{formatPrice(product.regular_price)}</del>
                      </>
                    ) : (
                      formatPrice(product.price)
                    )}
                  </p>
                </div>

                <div className="quantity-color-area">
                  <div className="quantity-color">
                    <h6 className="widget-title">{isSpanish ? 'Cantidad' : 'Quantity'}</h6>
                    <div className="qty-wrap">
                      <button type="button" className="qty-btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>-</button>
                      <span>{quantity}</span>
                      <button type="button" className="qty-btn" onClick={() => setQuantity((q) => q + 1)}>+</button>
                    </div>
                  </div>

                  {variationAttributes.map((attribute) => {
                    const key = getAttributeKey(attribute);
                    const availableOptions = availableOptionsByAttribute[key] || [];

                    return (
                      <div key={key} className="quantity-color">
                        <h6 className="widget-title">{isSpanish && isSizeAttribute(attribute) ? 'Talla' : attribute.name}</h6>
                        <div className="size-options">
                          {attribute.options.map((option) => {
                            const isActive = selectedOptions[key] === option;
                            const isAvailable = availableOptions.includes(option);

                            return (
                              <button
                                key={option}
                                type="button"
                                className={`size-chip ${isActive ? 'active' : ''}`}
                                disabled={!isAvailable}
                                onClick={() => handleOptionSelect(key, option)}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {product.stock_status === 'outofstock' && <p role="status">{isSpanish ? 'Agotado por el momento.' : 'Currently out of stock.'}</p>}
                <div className="shop-details-btn">
                  <button type="button" onClick={handleAddToCart} disabled={product.stock_status === 'outofstock' || !product.purchasable} className="primary-btn1 hover-btn3">{isSpanish ? 'Agregar al carrito' : 'Add to Cart'}</button>
                  <button type="button" onClick={handleBuyNow} disabled={product.stock_status === 'outofstock' || !product.purchasable} className="primary-btn1 style-3 hover-btn4">{isSpanish ? 'Comprar ahora' : 'Buy Now'}</button>
                </div>

                <div className="product-info">
                  <ul className="product-info-list">
                    {product.sku && <li><span>SKU:</span> {product.sku}</li>}
                    {Array.isArray(product.categories) && product.categories.length > 0 && (
                      <li>
                        <span>{isSpanish ? 'Categoría:' : 'Category:'}</span>{' '}
                        {product.categories.map((category, index) => (
                            <React.Fragment key={category.id || category.slug || index}>
                            <Link legacyBehavior href={categoryPath(category, currentLang)}>
                              <a>{categoryLabel(category, currentLang)}</a>
                            </Link>
                            {index < product.categories.length - 1 ? ', ' : ''}
                          </React.Fragment>
                        ))}
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {productDescription && (
        <div className="shop-details-description mb-110">
          <div className="container-xl container-fluid-lg container">
            <div className="shop-details-description-nav mb-30">
              <ul className="nav nav-tabs">
                <li className="nav-item" role="presentation">
                  <button className="nav-link active" type="button">{isSpanish ? 'Descripción' : 'Description'}</button>
                </li>
              </ul>
            </div>
            <div
              className="product-description"
              dangerouslySetInnerHTML={{ __html: productDescription }}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        .product-trail {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px 12px;
          font-size: 15px;
          margin-bottom: 20px;
          color: #655451;
        }
        .product-trail :global(a) { color: #820e20; }

        .shop-details-img {
          display: grid;
          grid-template-columns: 84px minmax(0, 1fr);
          grid-template-areas: 'thumbs main';
          align-items: start;
          justify-content: stretch;
          gap: 18px;
        }

        .product-img--main {
          grid-area: main;
          width: 100%;
          float: none;
        }

        .product-img--main img {
          display: block;
          width: 100%;
          height: auto;
          object-fit: cover;
        }

        .product-thumbs {
          grid-area: thumbs;
          position: static;
          left: auto;
          top: auto;
          flex-direction: column;
          display: flex;
          gap: 10px;
          margin-top: 0;
          flex-wrap: nowrap;
          max-height: 640px;
          overflow-y: auto;
          overflow-x: hidden;
          padding-right: 4px;
          align-self: start;
          scrollbar-width: thin;
        }

        .product-thumbs .nav-link {
          border: 1px solid #ddd;
          border-radius: 6px;
          padding: 4px;
          background: #fff;
          line-height: 0;
          margin-bottom: 0;
          width: 80px;
          height: 80px;
          flex: 0 0 auto;
        }

        .product-thumbs .nav-link.active {
          border-color: #111;
        }

        .product-thumbs img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        @media (max-width: 991px) {
          .shop-details-img {
            grid-template-columns: 1fr;
            grid-template-areas:
              'main'
              'thumbs';
          }

          .product-thumbs {
            flex-direction: row;
            flex-wrap: nowrap;
            overflow-x: auto;
            overflow-y: hidden;
            max-height: none;
            padding-right: 0;
            padding-bottom: 6px;
          }
        }

        @media (max-width: 576px) {
          .shop-details-img {
            gap: 12px;
          }

          .product-thumbs .nav-link {
            width: 68px;
            height: 68px;
          }
        }

        .qty-wrap {
          display: inline-flex;
          align-items: center;
          gap: 12px;
        }

        .product-summary {
          margin: 10px 0 18px;
          color: #666;
          line-height: 1.7;
        }

        .product-description {
          color: #555;
          line-height: 1.75;
        }

        .product-description :global(p),
        .product-description :global(li) {
          margin-bottom: 10px;
        }

        .product-description :global(table) {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
        }

        .product-description :global(td),
        .product-description :global(th) {
          border: 1px solid #e5e5e5;
          padding: 10px;
          vertical-align: top;
        }

        .qty-btn {
          width: 30px;
          height: 30px;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: #fff;
          cursor: pointer;
        }

        .size-options {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .size-chip {
          border: 1px solid #ddd;
          border-radius: 4px;
          background: #fff;
          padding: 6px 10px;
          cursor: pointer;
        }

        .size-chip.active {
          border-color: #111;
          background: #111;
          color: #fff;
        }

        .size-chip:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          background: #f5f5f5;
        }

        .shop-details-btn button {
          border: none;
          cursor: pointer;
        }
      `}</style>
      <style jsx global>{`
        html,
        body {
          overflow-y: auto !important;
        }
      `}</style>
    </>
  );
};

export default ProductDefaultPage;

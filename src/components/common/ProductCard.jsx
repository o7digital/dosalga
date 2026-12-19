import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { canOptimizeProductImage } from '@/src/lib/productImages.cjs';
import { categoryLabel, categoryPath } from '@/src/lib/storeSeo.mjs';
import { useRouter } from 'next/router';
import { useCountdownTimer } from '@/src/hooks/useCountdownTimer';
import { useWishlist } from '@/src/contexts/WishlistContext';
import { useCart } from '@/src/contexts/CartContext';
import { formatLocalizedPrice } from '@/src/lib/pricing';
import { getVisibleProductImages } from '@/src/lib/productVisibility';
import { toast } from 'react-toastify';

/**
 * Composant carte produit pour afficher un produit WooCommerce
 */
const ProductCard = ({ product, compact = false, showCountdown = false, detailHref = null }) => {
  const { toggle, isInWishlist } = useWishlist();
  const { addToCart } = useCart();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [showAlternate, setShowAlternate] = useState(false);
  const [alternateReady, setAlternateReady] = useState(false);
  const supportedLocales = ['es', 'de', 'fr', 'it', 'pt'];
  const localeSegment = router.asPath.split('?')[0].split('/')[1];
  const currentLang = localeSegment === 'en'
    ? 'en'
    : supportedLocales.includes(localeSegment) ? localeSegment : 'es';
  const localePrefix = currentLang === 'es' ? '' : `/${currentLang}`;
  const isSpanish = currentLang === 'es';
  const formatPrice = (value) => formatLocalizedPrice(value, { pathname: router.pathname });

  // Extraire les données du produit WooCommerce
  const {
    id,
    name,
    price,
    regular_price,
    sale_price,
    images = [],
    categories = [],
    average_rating = 0,
    rating_count = 0,
    stock_status = 'instock',
    on_sale = false,
    type = 'simple',
    purchasable = true,
    date_created
  } = product;
  const productLink = detailHref || `${localePrefix}/shop/product/${id}`;

  const imageCandidates = [...new Set(getVisibleProductImages(product).map(image => typeof image === 'string' ? image : image.src))].slice(0, 4);
  const imageKey = imageCandidates.join('|');
  const mainImage = imageFailed ? '/assets/img/product-photo-unavailable.svg' : imageCandidates[imageIndex] || '/assets/img/product-photo-unavailable.svg';
  const hoverImage = imageCandidates[imageIndex + 1];

  // Extraire le nom de la première catégorie
  const categoryName = categories[0] ? categoryLabel(categories[0], currentLang) : 'Dosalga';
  const categoryLink = categoryPath(categories[0], currentLang);

  // Calculer le pourcentage de réduction
  const discountPercentage = on_sale && regular_price && sale_price
    ? Math.round(((regular_price - sale_price) / regular_price) * 100)
    : 0;

  // Countdown timer si activé
  const endTime = showCountdown ? "2024-12-31" : null;
  const { days, hours, minutes, seconds } = showCountdown 
    ? useCountdownTimer(endTime) 
    : { days: 0, hours: 0, minutes: 0, seconds: 0 };

  // Charger la note locale
  useEffect(() => {
    if (typeof window === 'undefined' || !id) return;
    const stored = window.localStorage.getItem(`dosalga_rating_${id}`);
    if (stored) setRating(Number(stored));
  }, [id]);

  useEffect(() => {
    setImageIndex(0); setImageFailed(false); setShowAlternate(false); setAlternateReady(false);
  }, [imageKey]);

  const handleRate = (value) => {
    setRating(value);
    if (typeof window !== 'undefined' && id) {
      window.localStorage.setItem(`dosalga_rating_${id}`, String(value));
    }
  };

  // Générer les étoiles cliquables
  const renderStars = () => {
    const display = rating || average_rating;
    const stars = [];
    const fullStars = Math.floor(display);
    
    for (let i = 0; i < 5; i++) {
      const active = i < fullStars;
      stars.push(
        <button
          key={i}
          type="button"
          className={`star-btn ${active ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleRate(i + 1);
          }}
          aria-label={`Rate ${i + 1} star${i === 0 ? '' : 's'}`}
        >
          <i className={`bi ${active ? 'bi-star-fill' : 'bi-star'}`} />
        </button>
      );
    }
    return stars;
  };

  // Liens de partage
  const shareLinks = useMemo(() => {
    const url = encodeURIComponent(`https://www.dosalga.online${productLink}`);
    const text = encodeURIComponent(name);
    return {
      twitter: `https://x.com/intent/post?url=${url}&text=${text}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      whatsapp: `https://api.whatsapp.com/send?text=${text}%20${url}`,
    };
  }, [name, productLink]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!purchasable || !price) {
      router.push(productLink);
      return;
    }

    addToCart(product, 1);
    toast.success(isSpanish ? 'Producto anadido al carrito' : 'Product added to cart');
  };

  const handleMainImageError = () => {
    setAlternateReady(false);
    setShowAlternate(false);
    if (imageIndex + 1 < imageCandidates.length) setImageIndex(index => index + 1);
    else setImageFailed(true);
  };

  return (
    <>
    <div className="product-card hover-btn" onMouseEnter={compact ? undefined : () => setShowAlternate(true)}>
      <div className={`product-card-img${alternateReady && !imageFailed ? ' double-img' : ''}`} style={{ aspectRatio: compact ? '1' : '4 / 5' }}>
        <Link legacyBehavior href={productLink}>
          <a>
            <Image
              src={mainImage} alt={name} className="img1"
              width={480} height={600} quality={70}
              sizes={compact
                ? '(max-width: 700px) 50vw, (max-width: 991px) 33vw, (max-width: 1400px) 25vw, 310px'
                : '(max-width: 575px) 100vw, (max-width: 991px) 50vw, (max-width: 1399px) 33vw, 25vw'}
              style={{ width: '100%', height: 'auto', aspectRatio: compact ? '1' : '4 / 5', objectFit: 'contain' }}
              unoptimized={!canOptimizeProductImage(mainImage)}
              loading={showCountdown ? 'eager' : 'lazy'} decoding="async"
              onError={handleMainImageError}
            />
            {imageFailed && <span style={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center', fontSize: 12 }}>{isSpanish ? 'Foto no disponible' : 'Photo unavailable'}</span>}
            {showAlternate && !imageFailed && hoverImage && (
              <Image
                src={hoverImage} alt={name} className="img2"
                width={480} height={600} quality={70}
                sizes="(max-width: 575px) 100vw, (max-width: 991px) 50vw, (max-width: 1399px) 33vw, 25vw"
                style={{ width: '100%', height: '100%', objectFit: 'contain', position: 'absolute', top: 0, left: 0, visibility: alternateReady ? 'visible' : 'hidden' }}
                unoptimized={!canOptimizeProductImage(hoverImage)}
                onLoadingComplete={image => setAlternateReady(image.naturalWidth > 0)}
                onError={() => setAlternateReady(false)}
              />
            )}
            
            {/* Countdown Timer */}
            {showCountdown && endTime && (
              <div className="countdown-timer">
                <ul data-countdown={endTime}>
                  <li className="times" data-days={days}>{days}</li>
                  <li>:</li>
                  <li className="times" data-hours={hours}>{hours}</li>
                  <li>:</li>
                  <li className="times" data-minutes={minutes}>{minutes}</li>
                  <li>:</li>
                  <li className="times" data-seconds={seconds}>{seconds}</li>
                </ul>
              </div>
            )}

            {/* Badges */}
            {(on_sale || stock_status === 'outofstock') && (
              <div className="batch">
                {stock_status === 'outofstock' && <span className="new">{isSpanish ? 'Agotado' : 'Out of stock'}</span>}
                {on_sale && discountPercentage > 0 && <span>-{discountPercentage}%</span>}
              </div>
            )}
          </a>
        </Link>

        {/* Overlay avec bouton panier */}
        <div className="overlay">
          <div className="cart-area">
            {stock_status === 'instock' ? (
              type === 'variable' || !purchasable || !price ? (
                <Link legacyBehavior href={productLink}>
                  <a className="hover-btn3 add-cart-btn">
                    {isSpanish ? 'Ver producto' : 'View product'}
                  </a>
                </Link>
              ) : (
                <a 
                  href="#" 
                  className="hover-btn3 add-cart-btn"
                  onClick={handleAddToCart}
                >
                  <i className="bi bi-bag-check" /> {isSpanish ? 'Agregar al carrito' : 'Add to cart'}
                </a>
              )
            ) : (
              <Link legacyBehavior href={productLink}>
                <a className="hover-btn3 add-cart-btn">
                  {isSpanish ? 'Notificarme' : 'Notify me'}
                </a>
              </Link>
            )}
          </div>
        </div>

        {/* Actions (wishlist & quick view) */}
        <div className="view-and-favorite-area">
          <ul>
            <li>
              <button
                className={`wishlist-toggle ${isInWishlist(id) ? 'active' : ''}`}
                aria-label={
                  isInWishlist(id)
                    ? isSpanish ? 'Quitar de favoritos' : 'Remove from wishlist'
                    : isSpanish ? 'Añadir a favoritos' : 'Add to wishlist'
                }
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggle({
                    id,
                    name,
                    price,
                    regular_price,
                    sale_price,
                    stock_status,
                    images,
                  });
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 18 18">
                  <g clipPath="url(#clip0_168_378)">
                    <path d="M16.528 2.20919C16.0674 1.71411 15.5099 1.31906 14.8902 1.04859C14.2704 0.778112 13.6017 0.637996 12.9255 0.636946C12.2487 0.637725 11.5794 0.777639 10.959 1.048C10.3386 1.31835 9.78042 1.71338 9.31911 2.20854L9.00132 2.54436L8.68352 2.20854C6.83326 0.217151 3.71893 0.102789 1.72758 1.95306C1.63932 2.03507 1.5541 2.12029 1.47209 2.20854C-0.490696 4.32565 -0.490696 7.59753 1.47209 9.71463L8.5343 17.1622C8.77862 17.4201 9.18579 17.4312 9.44373 17.1868C9.45217 17.1788 9.46039 17.1706 9.46838 17.1622L16.528 9.71463C18.4907 7.59776 18.4907 4.32606 16.528 2.20919ZM15.5971 8.82879H15.5965L9.00132 15.7849L2.40553 8.82879C0.90608 7.21113 0.90608 4.7114 2.40553 3.09374C3.76722 1.61789 6.06755 1.52535 7.5434 2.88703C7.61505 2.95314 7.68401 3.0221 7.75012 3.09374L8.5343 3.92104C8.79272 4.17781 9.20995 4.17781 9.46838 3.92104L10.2526 3.09438C11.6142 1.61853 13.9146 1.52599 15.3904 2.88767C15.4621 2.95378 15.531 3.02274 15.5971 3.09438C17.1096 4.71461 17.1207 7.2189 15.5971 8.82879Z" />
                  </g>
                </svg>
              </button>
            </li>
            {!compact && <li>
              <a 
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  // TODO: Quick view modal
                  console.log('Quick view:', id);
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={22} height={22} viewBox="0 0 22 22">
                  <path d="M21.8601 10.5721C21.6636 10.3032 16.9807 3.98901 10.9999 3.98901C5.019 3.98901 0.335925 10.3032 0.139601 10.5718C0.0488852 10.6961 0 10.846 0 10.9999C0 11.1537 0.0488852 11.3036 0.139601 11.4279C0.335925 11.6967 5.019 18.011 10.9999 18.011C16.9807 18.011 21.6636 11.6967 21.8601 11.4281C21.951 11.3039 21.9999 11.154 21.9999 11.0001C21.9999 10.8462 21.951 10.6963 21.8601 10.5721ZM10.9999 16.5604C6.59432 16.5604 2.77866 12.3696 1.64914 10.9995C2.77719 9.62823 6.58487 5.43955 10.9999 5.43955C15.4052 5.43955 19.2206 9.62969 20.3506 11.0005C19.2225 12.3717 15.4149 16.5604 10.9999 16.5604Z" />
                  <path d="M10.9999 6.64832C8.60039 6.64832 6.64819 8.60051 6.64819 11C6.64819 13.3994 8.60039 15.3516 10.9999 15.3516C13.3993 15.3516 15.3515 13.3994 15.3515 11C15.3515 8.60051 13.3993 6.64832 10.9999 6.64832ZM10.9999 13.9011C9.40013 13.9011 8.09878 12.5997 8.09878 11C8.09878 9.40029 9.40017 8.0989 10.9999 8.0989C12.5995 8.0989 13.9009 9.40029 13.9009 11C13.9009 12.5997 12.5996 13.9011 10.9999 13.9011Z" />
                </svg>
              </a>
            </li>}
          </ul>
        </div>

      </div>

      {/* Contenu de la carte */}
      <div className="product-card-content">
        <h6>
          <Link legacyBehavior href={productLink}>
            <a className="hover-underline">{name}</a>
          </Link>
        </h6>
        <p>
          <Link legacyBehavior href={categoryLink}>
            <a>{categoryName}</a>
          </Link>
        </p>
        
        {/* Prix */}
        <p className="price">
          {on_sale && sale_price ? (
            <>
              {formatPrice(sale_price)}
              <del>{formatPrice(regular_price)}</del>
            </>
          ) : (
            formatPrice(price)
          )}
        </p>

        {compact && (
          <button
            type="button"
            className="card-options"
            aria-label={isSpanish ? 'Calificar o compartir' : 'Rate or share'}
            aria-expanded={optionsOpen}
            onClick={() => setOptionsOpen(open => !open)}
          >
            <i className="bi bi-three-dots" aria-hidden="true" />
          </button>
        )}
        {(!compact || optionsOpen) && (
          <>
            {/* Notation */}
            <div className="rating">
              <ul>{renderStars()}</ul>
              <span>
                {rating
                  ? isSpanish ? `Tu calificacion: ${rating}/5` : `Your rating: ${rating}/5`
                  : rating_count > 0
                    ? `(${rating_count})`
                    : ''}
              </span>
            </div>

            {/* Partage */}
            <div className="share-row">
              <span>{isSpanish ? 'Compartir:' : 'Share:'}</span>
              <a href={shareLinks.twitter} target="_blank" rel="noreferrer" aria-label="Share on Twitter/X">X</a>
              <a href={shareLinks.facebook} target="_blank" rel="noreferrer" aria-label="Share on Facebook">Fb</a>
              <a href={shareLinks.whatsapp} target="_blank" rel="noreferrer" aria-label="Share on WhatsApp">Wa</a>
            </div>
          </>
        )}
      </div>
      <span className="for-border" />
    </div>
      <style jsx>{`
        .product-card {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
        }
        .product-card-img {
          aspect-ratio: 1 / 1;
          background: #fff;
          width: 100%;
        }
        .product-card-img :global(a) {
          width: 100%;
          height: 100%;
        }
        .product-card-img :global(img) {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .product-card-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          padding-top: 25px;
          padding-bottom: 10px;
          text-align: center;
        }
        .product-card-content h6 {
          margin-bottom: 8px;
          min-height: 4.2em;
        }
        .product-card-content h6 a {
          display: -webkit-box;
          overflow: hidden;
          line-height: 1.4;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
        }
        .product-card-content p:not(.price) {
          margin-bottom: 14px;
        }
        .product-card-content .price {
          margin-top: auto;
          margin-bottom: 8px;
        }
        .card-options {
          align-self: flex-end;
          height: 30px;
          width: 34px;
          margin-top: -30px;
          background: transparent;
          color: #5c4a48;
          font-size: 18px;
        }
        .wishlist-toggle {
          background: transparent;
          border: none;
          padding: 6px;
          display: inline-flex;
          cursor: pointer;
          color: inherit;
        }
        .wishlist-toggle svg path {
          transition: fill 0.2s ease, stroke 0.2s ease;
        }
        .wishlist-toggle.active svg path {
          fill: #ff4d4f;
        }
        .rating {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
        }
        .rating ul {
          display: inline-flex;
          gap: 4px;
          padding: 0;
          margin: 0;
          list-style: none;
        }
        .rating .star-btn {
          background: none;
          border: none;
          padding: 0;
          cursor: pointer;
          color: #f5a524;
          line-height: 1;
        }
        .rating .star-btn .bi {
          font-size: 16px;
        }
        .rating .star-btn:hover .bi {
          transform: scale(1.08);
        }
        .share-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          margin-top: 8px;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .share-row a {
          padding: 2px 8px;
          border: 1px solid #ddd;
          border-radius: 10px;
          text-decoration: none;
          color: #333;
          font-weight: 700;
        }
        .share-row a:hover {
          background: #000;
          color: #fff;
        }
      `}</style>
    </>
  );
};

export default ProductCard;

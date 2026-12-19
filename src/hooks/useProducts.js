/**
 * Hook personnalisé pour gérer les produits WooCommerce via les routes API
 */
import { useState, useEffect, useRef } from 'react';
import { getWooCommerceRefreshIntervalMs } from '@/src/lib/liveRefresh';

const buildQueryString = (params = {}) => {
  const queryParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      return;
    }

    queryParams.append(key, String(value));
  });

  return queryParams.toString();
};

/**
 * Hook pour récupérer plusieurs produits
 * @param {Object} initialParams - Paramètres initiaux (page, per_page, category, etc.)
 */
export const useProducts = (initialParams = {}, options = {}) => {
  const requestVersion = useRef(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const enabled = options.enabled !== false;
  const paramsKey = JSON.stringify(initialParams);
  const refreshIntervalMs = options.refreshIntervalMs ?? getWooCommerceRefreshIntervalMs();

  const fetchProducts = async (params = {}, fetchOptions = {}) => {
    const version = ++requestVersion.current;
    const { silent = false } = fetchOptions;

    try {
      if (!silent) {
        setLoading(true);
      }
      setError(null);
      
      // Construire l'URL avec les paramètres
      const queryParams = buildQueryString(params);
      const url = `/api/products${queryParams ? `?${queryParams}` : ''}`;
      
      const response = await fetch(url);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Erreur lors de la récupération des produits');
      }
      
      if (version === requestVersion.current) setProducts(result.data || []);
    } catch (err) {
      if (version !== requestVersion.current) return;
      console.error('Error fetching products:', err);
      setError(err.message);
      setProducts([]);
    } finally {
      if (version === requestVersion.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!enabled) return;
    fetchProducts(initialParams);

    if (!refreshIntervalMs) {
      return () => { requestVersion.current++; };
    }

    const intervalId = window.setInterval(() => {
      fetchProducts(initialParams, { silent: true });
    }, refreshIntervalMs);

    return () => { requestVersion.current++; window.clearInterval(intervalId); };
  }, [paramsKey, refreshIntervalMs, enabled]);

  const refetch = (params = {}) => {
    fetchProducts(params);
  };

  return { products, loading, error, refetch };
};

/**
 * Hook pour récupérer un produit spécifique
 * @param {number|string} productId - ID du produit
 */
export const useProduct = (productId, options = {}) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const refreshIntervalMs = options.refreshIntervalMs ?? getWooCommerceRefreshIntervalMs();
  const lang = options.lang;
  const initial = options.initialProduct;

  useEffect(() => {
    if (!/^[1-9]\d*$/.test(String(productId ?? ''))) {
      setProduct(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    const fetchProduct = async (fetchOptions = {}) => {
      const { silent = false } = fetchOptions;

      try {
        if (!silent) {
          setLoading(true);
        }
        setError(null);
        
        const queryParams = buildQueryString({ lang });
        const response = await fetch(`/api/products/${productId}${queryParams ? `?${queryParams}` : ''}`, {
          signal: controller.signal,
        });
        let result;
        try {
          result = await response.json();
        } catch (parseErr) {
          throw new Error('Réponse produit invalide (captcha ou HTML).');
        }
        
        if (!response.ok || !result?.data) {
          throw new Error(result?.message || 'Erreur lors de la récupération du produit');
        }
        
        if (!cancelled) setProduct(result.data);
      } catch (err) {
        if (cancelled) return;
        console.error(`Error fetching product ${productId}:`, err);
        setError(err.message);
        setProduct(null);
      } finally {
        if (!cancelled && !silent) {
          setLoading(false);
        }
      }
    };

    if (!initial) fetchProduct();

    const intervalId = refreshIntervalMs ? window.setInterval(() => {
      fetchProduct({ silent: true });
    }, refreshIntervalMs) : null;

    return () => {
      cancelled = true;
      controller.abort();
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [productId, refreshIntervalMs, lang, initial]);

  if (initial && (!refreshIntervalMs || product?.id !== initial.id)) {
    return { product: initial, loading: false, error: null };
  }

  return { product, loading, error };
};

/**
 * Hook pour rechercher des produits
 */
export const useProductSearch = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = async (searchTerm, params = {}) => {
    if (!searchTerm) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const queryParams = buildQueryString({
        search: searchTerm,
        ...params
      });
      
      const response = await fetch(`/api/products?${queryParams}`);
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Erreur lors de la recherche');
      }
      
      setResults(result.data || []);
    } catch (err) {
      console.error('Error searching products:', err);
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return { results, loading, error, search };
};

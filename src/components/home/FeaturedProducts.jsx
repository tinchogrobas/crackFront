'use client'
import { useState, useEffect } from 'react';
import ProductRail from './ProductRail';
import { getFeaturedProducts } from '@/lib/api';

let featuredProductsCache = null;
let featuredProductsPromise = null;

export function invalidateFeaturedProductsCache() {
  featuredProductsCache = null;
  featuredProductsPromise = null;
}

export default function FeaturedProducts({ initial = null }) {
  // Datos que el server ya trajo: evitan el skeleton y el fetch del cliente.
  // La caché del módulo se llena recién en el efecto: en el server ese módulo
  // vive entre visitas y quedaría congelado con los datos de la primera.
  const seed = featuredProductsCache || (Array.isArray(initial) ? initial : null);
  const [products, setProducts] = useState(seed || []);

  useEffect(() => {
    let cancelled = false;
    if (!featuredProductsCache && Array.isArray(initial)) featuredProductsCache = initial;

    const load = (force = false) => {
      if (force) {
        featuredProductsCache = null;
        featuredProductsPromise = null;
      }

      if (featuredProductsCache) {
        setProducts(featuredProductsCache);
        return;
      }

      if (!featuredProductsPromise) {
        featuredProductsPromise = getFeaturedProducts()
          .then((data) => {
            featuredProductsCache = Array.isArray(data) ? data : [];
            return featuredProductsCache;
          })
          .catch(() => {
            featuredProductsCache = [];
            return featuredProductsCache;
          })
          .finally(() => {
            featuredProductsPromise = null;
          });
      }

      featuredProductsPromise.then((data) => {
        if (cancelled) return;
        setProducts(data);
      });
    };

    load();

    const handlePageShow = (event) => {
      if (event.persisted) load(true);
    };
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      cancelled = true;
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [initial]);

  if (!products.length) return null;
  return (
    <ProductRail title="Lo más exclusivo" href="/tienda?has_discount=true" products={products} loading={false} listName="Lo más exclusivo" />
  );
}

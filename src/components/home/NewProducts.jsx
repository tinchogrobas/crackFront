'use client';
import { useState, useEffect } from 'react';
import ProductRail from './ProductRail';
import { getNewArrivals } from '@/lib/api';

let newArrivalsCache = null;
let newArrivalsPromise = null;

export function invalidateNewArrivalsCache() {
  newArrivalsCache = null;
  newArrivalsPromise = null;
}

export default function NewProducts({ initial = null }) {
  // Datos que el server ya trajo: evitan el skeleton y el fetch del cliente.
  // La caché del módulo se llena recién en el efecto: en el server ese módulo
  // vive entre visitas y quedaría congelado con los datos de la primera.
  const seed = newArrivalsCache || (Array.isArray(initial) ? initial : null);
  const [products, setProducts] = useState(seed || []);
  const [loading, setLoading] = useState(!seed);

  useEffect(() => {
    let cancelled = false;
    if (!newArrivalsCache && Array.isArray(initial)) newArrivalsCache = initial;

    const load = (force = false) => {
      if (force) {
        newArrivalsCache = null;
        newArrivalsPromise = null;
      }

      if (newArrivalsCache) {
        setProducts(newArrivalsCache);
        setLoading(false);
        return;
      }

      if (!newArrivalsPromise) {
        newArrivalsPromise = getNewArrivals()
          .then((data) => {
            newArrivalsCache = Array.isArray(data) ? data : [];
            return newArrivalsCache;
          })
          .catch(() => {
            newArrivalsCache = [];
            return newArrivalsCache;
          })
          .finally(() => {
            newArrivalsPromise = null;
          });
      }

      newArrivalsPromise.then((data) => {
        if (cancelled) return;
        setProducts(data);
        setLoading(false);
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

  return (
    <ProductRail title="Últimos ingresos" href="/tienda" products={products} loading={loading} listName="Últimos ingresos" />
  );
}

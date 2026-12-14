'use client';
import { memo, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { getCategories } from '@/lib/api';
import { SectionTitle } from './ProductRail';

const HOME_CATEGORY_ORDER = ['singles', 'slabs', 'sellados', 'accesorios', 'mystery-packs'];
const HOME_CATEGORY_ORDER_INDEX = HOME_CATEGORY_ORDER.reduce((acc, slug, index) => {
  acc[slug] = index;
  return acc;
}, {});

// Imagen por slug  agregá las tuyas acá
const CATEGORY_IMAGES = {
  // Arte de Figma ("Categorías — export"), 800x800 webp.
  singles: '/categories/singles-v3.webp',
  slabs: '/categories/slabs-v3.webp',
  sellados: '/categories/sellados-v3.webp',
  accesorios: '/categories/accesorios-v3.webp',
  'mystery-packs': '/categories/mystery-packs-v3.webp',
};

let categoriesCache = null;
let categoriesRequestPromise = null;

function resolveHomeCategorySlug(category) {
  const slug = String(category?.slug || '').toLowerCase().trim();
  const name = String(category?.name || '').toLowerCase().trim();

  if (slug === 'single' || slug === 'singles' || name === 'single' || name === 'singles') return 'singles';
  if (slug === 'slab' || slug === 'slabs' || name === 'slab' || name === 'slabs') return 'slabs';
  if (slug === 'sellado' || slug === 'sellados' || name === 'sellado' || name === 'sellados') return 'sellados';
  if (slug === 'accesorio' || slug === 'accesorios' || name === 'accesorio' || name === 'accesorios') return 'accesorios';
  if (
    slug === 'mystery-pack'
    || slug === 'mystery-packs'
    || name === 'mystery pack'
    || name === 'mystery packs'
  ) return 'mystery-packs';

  return slug;
}

const CategoryCard = memo(function CategoryCard({ cat, size }) {
  const normalizedSlug = resolveHomeCategorySlug(cat);
  const img = CATEGORY_IMAGES[normalizedSlug] || CATEGORY_IMAGES[cat.slug];
  if (!img) return null;

  return (
    <Link href={`/tienda?category=${cat.slug}`} className={`group flex-shrink-0 ${size}`}>
      <div className="relative aspect-square overflow-hidden rounded-[20px] ring-1 ring-black/[0.06] bg-[#F2F1EE] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1 group-hover:shadow-[0_22px_44px_-18px_rgba(0,0,0,0.3)]">
        <Image
          src={img}
          alt={cat.name}
          fill
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 33vw, 280px"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
        />
        <span className="absolute right-3 bottom-3 sm:right-4 sm:bottom-4 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white text-[#0B0B0B] flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.3)] opacity-0 translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  );
});

function CategoryCardSkeleton({ size }) {
  return (
    <div className={`flex-shrink-0 ${size} animate-pulse`}>
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-[#F0EFEC]" />
    </div>
  );
}

const SKELETON_COUNT = Object.keys(CATEGORY_IMAGES).length;

export default function CategoriesGrid({ initial = null }) {
  const [categories, setCategories] = useState(categoriesCache || initial);

  useEffect(() => {
    if (!categoriesCache && Array.isArray(initial)) categoriesCache = initial;
    if (categoriesCache) {
      setCategories(categoriesCache);
      return;
    }

    if (!categoriesRequestPromise) {
      categoriesRequestPromise = getCategories()
        .then((data) => {
          categoriesCache = Array.isArray(data) ? data : [];
          return categoriesCache;
        })
        .catch(() => {
          categoriesCache = [];
          return categoriesCache;
        })
        .finally(() => {
          categoriesRequestPromise = null;
        });
    }

    categoriesRequestPromise.then(setCategories);
  }, [initial]);

  const orderedCategories = useMemo(() => {
    if (!Array.isArray(categories)) return [];

    return categories
      .filter((cat) => {
        const normalizedSlug = resolveHomeCategorySlug(cat);
        return Boolean(CATEGORY_IMAGES[normalizedSlug] || CATEGORY_IMAGES[cat.slug]);
      })
      .sort((a, b) => {
        const leftSlug = resolveHomeCategorySlug(a);
        const rightSlug = resolveHomeCategorySlug(b);
        const leftOrder = HOME_CATEGORY_ORDER_INDEX[leftSlug] ?? Number.MAX_SAFE_INTEGER;
        const rightOrder = HOME_CATEGORY_ORDER_INDEX[rightSlug] ?? Number.MAX_SAFE_INTEGER;

        if (leftOrder !== rightOrder) return leftOrder - rightOrder;
        return String(a?.name || '').localeCompare(String(b?.name || ''));
      });
  }, [categories]);

  const isLoading = categories === null;
  const items = isLoading ? Array.from({ length: SKELETON_COUNT }) : orderedCategories;

  if (!isLoading && items.length === 0) return null;

  return (
    <section className="pt-12 sm:pt-20 pb-4">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-6 sm:mb-10">
        <SectionTitle>Explorá la tienda</SectionTitle>
      </div>
      {/* Mobile: scroll horizontal */}
      <div className="sm:hidden flex gap-3 overflow-x-auto hide-scrollbar px-5 pb-1 snap-x snap-mandatory scroll-pl-5 rail-fade">
        {items.map((cat, i) => (isLoading
          ? <CategoryCardSkeleton key={i} size="w-[44%] snap-start" />
          : <CategoryCard key={cat.slug} cat={cat} size="w-[44%] snap-start" />
        ))}
      </div>
      {/* Desktop: grid */}
      <div className="hidden sm:grid max-w-[1440px] mx-auto px-8 lg:px-12 grid-cols-3 lg:grid-cols-5 gap-4">
        {items.map((cat, i) => (isLoading
          ? <CategoryCardSkeleton key={i} size="w-full" />
          : <CategoryCard key={cat.slug} cat={cat} size="w-full" />
        ))}
      </div>
    </section>
  );
}
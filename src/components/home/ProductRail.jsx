'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import ProductCard from '@/components/ui/ProductCard';
import SkeletonCard from '@/components/ui/SkeletonCard';

/** Botón "Ver todo" con el círculo negro y la flecha, estilo cardlab. */
export function ViewAllButton({ href, children = 'Ver todo', className = '' }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 h-11 pl-5 pr-1.5 rounded-full bg-[#F2F1EE] ring-1 ring-black/[0.06] text-[14.5px] font-semibold tracking-[-0.01em] text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors duration-300 ${className}`}
    >
      {children}
      <span className="w-8 h-8 rounded-full bg-[#0B0B0B] text-white flex items-center justify-center transition-all duration-300 group-hover:bg-[#E3B24A] group-hover:text-[#0B0B0B] group-hover:translate-x-0.5">
        <ArrowRight size={15} />
      </span>
    </Link>
  );
}

/** Titular grande de sección: Inter bold, tracking negativo, sin eyebrows. */
export function SectionTitle({ children, className = '' }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`text-[34px] sm:text-[52px] lg:text-[60px] font-bold tracking-[-0.045em] leading-[0.95] text-[#0B0B0B] ${className}`}
    >
      {children}
    </motion.h2>
  );
}

export default function ProductRail({ title, href, products, loading, listName }) {
  const scrollRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    updateEdges();
  }, [products, updateEdges]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const arrowClass = 'w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ring-1 transition-all duration-300 disabled:opacity-30 disabled:cursor-default';

  return (
    <section className="py-12 sm:py-20">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex items-end justify-between gap-6 mb-6 sm:mb-10 px-5 sm:px-8 lg:px-12">
          <div>
            <SectionTitle>{title}</SectionTitle>
            <ViewAllButton href={href} className="mt-5 sm:hidden" />
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <ViewAllButton href={href} className="mr-3" />
            <button onClick={() => scroll(-1)} disabled={edges.start} aria-label="Anterior" className={`${arrowClass} ring-black/15 text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white`}>
              <ArrowLeft size={20} />
            </button>
            <button onClick={() => scroll(1)} disabled={edges.end} aria-label="Siguiente" className={`${arrowClass} ring-black text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white`}>
              <ArrowRight size={20} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex gap-3 sm:gap-5 overflow-hidden px-5 sm:px-8 lg:px-12">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex-shrink-0 w-[46%] sm:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)]"><SkeletonCard /></div>
            ))}
          </div>
        ) : (
          <div
            ref={scrollRef}
            onScroll={updateEdges}
            className="rail-fade flex gap-3 sm:gap-5 overflow-x-auto hide-scrollbar px-5 sm:px-8 lg:px-12 pb-8 pt-2 snap-x snap-mandatory scroll-pl-5 sm:scroll-pl-8 lg:scroll-pl-12"
            style={{
              scrollbarWidth: 'none',
              WebkitOverflowScrolling: 'touch',
              // El desvanecido aparece solo del lado donde queda contenido.
              '--fade-l': edges.start ? '0px' : 'var(--fade-size)',
              '--fade-r': edges.end ? '0px' : 'var(--fade-size)',
            }}
          >
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: Math.min(i, 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="flex-shrink-0 w-[46%] sm:w-[calc(33.333%-14px)] lg:w-[calc(25%-15px)] snap-start"
              >
                <ProductCard product={product} listName={listName} listIndex={i} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

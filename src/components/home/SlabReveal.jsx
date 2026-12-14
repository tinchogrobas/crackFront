'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/**
 * Sección "pegajosa" que se anima con el scroll (el equivalente al "Ouvrez le
 * booster" de cardlab): el slab sube girando hasta quedar de frente, las
 * palabras GEM / MINT se abren hacia los costados y dos slabs más entran desde
 * los bordes. Al final aparece el botón.
 */
export default function SlabReveal() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  const slabY = useTransform(p, [0, 0.55], ['55%', '0%']);
  const slabRotate = useTransform(p, [0, 0.55], [-14, 0]);
  const slabScale = useTransform(p, [0, 0.55, 1], [0.78, 1, 1.04]);
  const leftX = useTransform(p, [0.05, 0.6], ['0%', '-62%']);
  const rightX = useTransform(p, [0.05, 0.6], ['0%', '62%']);
  const sideOpacity = useTransform(p, [0.25, 0.6], [0, 1]);
  const sideLeftX = useTransform(p, [0.25, 0.7], ['-60%', '0%']);
  const sideRightX = useTransform(p, [0.25, 0.7], ['60%', '0%']);
  const glow = useTransform(p, [0, 0.6], [0.2, 0.75]);
  const ctaOpacity = useTransform(p, [0.6, 0.8], [0, 1]);
  const ctaY = useTransform(p, [0.6, 0.8], [20, 0]);

  const m = (value, still) => (reduce ? still : value);

  return (
    <section ref={ref} className="relative h-[230vh] px-3 sm:px-6">
      <div className="sticky top-3 sm:top-6 h-[calc(100svh-24px)] sm:h-[calc(100svh-48px)] overflow-hidden rounded-[28px] bg-[#0B0B0B]">
        {/* Glow dorado que se enciende con el scroll */}
        <motion.div
          style={{ opacity: m(glow, 0.6) }}
          className="pointer-events-none absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 w-[120vw] sm:w-[70vw] aspect-square rounded-full bg-[radial-gradient(circle,rgba(227,178,74,0.55)_0%,rgba(200,151,46,0.18)_38%,transparent_68%)]"
        />

        <div className="relative z-10 pt-[9vh] sm:pt-[8vh] text-center px-5">
          <h2 className="text-white text-[40px] sm:text-[72px] lg:text-[88px] font-bold tracking-[-0.045em] leading-[0.95]">
            Gemas certificadas
          </h2>
          <p className="mt-3 sm:mt-4 text-[15px] sm:text-[18px] text-white/60 tracking-[-0.01em]">
            Slabs PSA, BGS y CGC. Cada nota, verificada.
          </p>
        </div>

        {/* Palabras que se abren */}
        <div className="absolute inset-x-0 top-[58%] -translate-y-1/2 flex justify-center gap-[34vw] sm:gap-[22vw] pointer-events-none select-none">
          <motion.span style={{ x: m(leftX, '-62%') }} className="text-outline text-[64px] sm:text-[140px] lg:text-[180px] font-bold tracking-[-0.05em] leading-none">GEM</motion.span>
          <motion.span style={{ x: m(rightX, '62%') }} className="text-outline text-[64px] sm:text-[140px] lg:text-[180px] font-bold tracking-[-0.05em] leading-none">MINT</motion.span>
        </div>

        {/* Slabs laterales */}
        <motion.img
          loading="lazy"
          decoding="async"
          src="/banners/slab-umbreon.webp"
          alt=""
          aria-hidden="true"
          style={{ opacity: m(sideOpacity, 1), x: m(sideLeftX, '0%') }}
          className="absolute hidden sm:block left-[14%] top-[40%] w-[13vw] max-w-[220px] -rotate-[12deg] drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
        />
        <motion.img
          loading="lazy"
          decoding="async"
          src="/banners/slab-galceon.webp"
          alt=""
          aria-hidden="true"
          style={{ opacity: m(sideOpacity, 1), x: m(sideRightX, '0%') }}
          className="absolute hidden sm:block right-[14%] top-[40%] w-[13vw] max-w-[220px] rotate-[12deg] drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
        />

        {/* Slab principal */}
        <div className="absolute inset-x-0 bottom-0 top-[30%] flex items-start justify-center">
          <motion.img
          loading="lazy"
          decoding="async"
            src="/banners/slab-charizard.webp"
            alt="Charizard ex PSA 10"
            style={{ y: m(slabY, '0%'), rotate: m(slabRotate, 0), scale: m(slabScale, 1) }}
            className="h-[52vh] sm:h-[58vh] w-auto drop-shadow-[0_40px_60px_rgba(0,0,0,0.7)]"
          />
        </div>

        <motion.div style={{ opacity: m(ctaOpacity, 1), y: m(ctaY, 0) }} className="absolute inset-x-0 bottom-[5vh] z-20 flex justify-center">
          <Link
            href="/tienda?category=slabs"
            className="group inline-flex items-center gap-3 h-12 sm:h-14 pl-7 pr-5 rounded-full bg-white text-[#0B0B0B] text-[15px] sm:text-[16px] font-semibold tracking-[-0.01em] shadow-[0_18px_40px_rgba(0,0,0,0.45)] hover:bg-[#E3B24A] transition-colors"
          >
            Ver todos los slabs
            <span className="w-8 h-8 rounded-full bg-[#0B0B0B] text-white flex items-center justify-center transition-transform group-hover:translate-x-0.5">
              <ArrowRight size={15} />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

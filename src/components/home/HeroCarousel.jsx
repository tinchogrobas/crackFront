'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, A11y, Keyboard } from 'swiper/modules';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import 'swiper/css';

/**
 * Banners del hero. El arte sale de Figma (archivo "Banner Crack — Cartas
 * (dorado)", frame "Banners web — export"): desktop 2400x860, mobile 1080x1200.
 * El titular va dentro de la imagen; el botón es HTML para que sea accesible y
 * se pueda cambiar el destino sin reexportar el arte.
 */
const SLIDES = [
  {
    key: 'navidad',
    href: '/tienda',
    cta: 'Elegir regalos',
    alt: 'Esta Navidad, regalá cartas: singles, slabs y sellados',
    desktop: '/banners/hero-navidad-desktop.webp',
    mobile: '/banners/hero-navidad-mobile.webp',
    snow: true,
  },
  {
    key: 'tcgfans',
    href: 'https://tcg.fans/pokemon/profile/CrackTCG/products',
    external: true,
    cta: 'Ver en TCG Fans',
    alt: 'También en TCG Fans: buscanos como CrackTCG',
    desktop: '/banners/hero-tcgfans-desktop.webp',
    mobile: '/banners/hero-tcgfans-mobile.webp',
    // En mobile el arte ya trae la pastilla "TCG Fans /CrackTCG" abajo al centro.
    hideCtaMobile: true,
  },
  {
    key: 'slabs',
    href: '/tienda?category=slabs',
    cta: 'Ver slabs',
    alt: 'Slabs certificados PSA, BGS y CGC',
    desktop: '/banners/hero-slabs-desktop.webp',
    mobile: '/banners/hero-slabs-mobile.webp',
  },
  {
    key: 'clasicos',
    href: '/tienda?category=singles',
    cta: 'Ver singles',
    alt: 'Clásicos que no vuelven: cartas vintage y japonesas',
    desktop: '/banners/hero-clasicos-desktop.webp',
    mobile: '/banners/hero-clasicos-mobile.webp',
    light: true,
  },
  {
    key: 'nuevos',
    href: '/tienda',
    cta: 'Ver lo nuevo',
    alt: 'Nuevos ingresos todas las semanas',
    desktop: '/banners/hero-nuevos-desktop.webp',
    mobile: '/banners/hero-nuevos-mobile.webp',
  },
];

// Swiper necesita más slides que los visibles para hacer loop con slides
// centrados y asomando a los costados: se duplica la lista.
const LOOP_SLIDES = [...SLIDES, ...SLIDES.map((s) => ({ ...s, key: `${s.key}-b` }))];

// Copos con valores fijos (no Math.random) para que el HTML del servidor y del
// cliente coincidan.
const FLAKES = Array.from({ length: 42 }, (_, i) => {
  const r = (n) => {
    const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280;
    return x - Math.floor(x);
  };
  const size = Math.round((2 + r(1) * 5) * 10) / 10;
  return {
    left: `${(r(2) * 100).toFixed(2)}%`,
    size,
    opacity: Math.round((0.35 + r(3) * 0.55) * 100) / 100,
    blur: size > 5.5 ? 1.5 : 0,
    dur: `${(7 + r(4) * 7).toFixed(2)}s`,
    delay: `${(-r(5) * 14).toFixed(2)}s`,
    drift: `${Math.round((r(6) - 0.5) * 80)}px`,
    sway: `${Math.round(6 + r(7) * 14)}px`,
    swayDur: `${(2.5 + r(8) * 3).toFixed(2)}s`,
  };
});

function Snow() {
  return (
    <span className="snow-layer" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snow-col"
          style={{ left: f.left, '--dur': f.dur, '--delay': f.delay, '--drift': f.drift }}
        >
          <span
            className="snow-flake"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              '--sway': f.sway,
              '--sway-dur': f.swayDur,
            }}
          />
        </span>
      ))}
    </span>
  );
}

function Slide({ slide, priority }) {
  const Wrapper = slide.external ? 'a' : Link;
  const linkProps = slide.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Wrapper href={slide.href} {...linkProps} className="hero-slide-inner group relative block overflow-hidden rounded-[18px] sm:rounded-[24px] bg-[#141414]">
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={`${slide.mobile.replace('.webp', '-540.webp')} 540w, ${slide.mobile} 1080w`}
          sizes="90vw"
          width={1080}
          height={1200}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slide.desktop.replace('.webp', '-1200.webp')}
          srcSet={`${slide.desktop.replace('.webp', '-1200.webp')} 1200w, ${slide.desktop.replace('.webp', '-1800.webp')} 1800w, ${slide.desktop} 2400w`}
          sizes="(min-width: 1600px) 80vw, 84vw"
          alt={slide.alt}
          width={2400}
          height={860}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'low'}
          decoding={priority ? 'sync' : 'async'}
          draggable={false}
          className="block w-full h-auto aspect-[9/10] md:aspect-[2400/860] object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.025]"
        />
      </picture>

      {slide.snow && <Snow />}

      {/* CTA de vidrio: abajo al centro en mobile, bajo el titular en desktop */}
      <span
        className={`hero-cta ${slide.hideCtaMobile ? 'hidden md:inline-flex' : 'inline-flex'} absolute left-1/2 -translate-x-1/2 bottom-[6%] md:left-[6.25%] md:translate-x-0 md:bottom-[9.5%] items-center gap-3 h-12 md:h-[clamp(44px,3.6vw,58px)] pl-7 pr-5 md:pl-8 md:pr-6 rounded-full text-[15px] md:text-[clamp(14px,1.15vw,18px)] font-semibold tracking-[-0.01em] whitespace-nowrap backdrop-blur-md transition-all duration-300 ${
          slide.light
            ? 'bg-[#0B0B0B]/85 text-white ring-1 ring-black/10 group-hover:bg-[#0B0B0B]'
            : 'bg-white/10 text-white ring-1 ring-white/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] group-hover:bg-white group-hover:text-[#0B0B0B]'
        }`}
      >
        {slide.cta}
        <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Wrapper>
  );
}

export default function HeroCarousel() {
  const swiperRef = useRef(null);
  const [active, setActive] = useState(0);

  return (
    <section className="relative" aria-roledescription="carrusel" aria-label="Destacados">
      {/* Sin animación de entrada: el banner es el LCP y un fade lo retrasa. */}
      <div className="hero-swiper relative">
        <Swiper
          modules={[Autoplay, A11y, Keyboard]}
          onSwiper={(s) => { swiperRef.current = s; }}
          onSlideChange={(s) => setActive(s.realIndex % SLIDES.length)}
          loop
          centeredSlides
          speed={850}
          grabCursor
          keyboard={{ enabled: true }}
          autoplay={{ delay: 5500, disableOnInteraction: false, pauseOnMouseEnter: true }}
          slidesPerView={1.12}
          spaceBetween={10}
          breakpoints={{
            640: { slidesPerView: 1.14, spaceBetween: 16 },
            1024: { slidesPerView: 1.2, spaceBetween: 24 },
            1600: { slidesPerView: 1.26, spaceBetween: 28 },
          }}
        >
          {LOOP_SLIDES.map((slide, i) => (
            <SwiperSlide key={slide.key}>
              <Slide slide={slide} priority={i === 0} />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Flechas sobre los slides que asoman */}
        <button
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Banner anterior"
          className="hidden md:flex absolute left-[2.2%] top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full text-white bg-black/30 ring-1 ring-white/25 backdrop-blur-md hover:bg-white hover:text-[#0B0B0B] transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <button
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="Banner siguiente"
          className="hidden md:flex absolute right-[2.2%] top-1/2 -translate-y-1/2 z-10 w-12 h-12 items-center justify-center rounded-full text-white bg-black/30 ring-1 ring-white/25 backdrop-blur-md hover:bg-white hover:text-[#0B0B0B] transition-all"
        >
          <ArrowRight size={20} />
        </button>
      </div>

      {/* Indicadores con barra de progreso */}
      <div className="flex justify-center gap-2 mt-5">
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            onClick={() => swiperRef.current?.slideToLoop(i)}
            aria-label={`Ir al banner ${i + 1}`}
            aria-current={active === i}
            className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-500 ${active === i ? 'w-10 bg-white/20' : 'w-1.5 bg-white/35 hover:bg-white/60'}`}
          >
            {active === i && <span key={`p-${active}`} className="hero-progress absolute inset-y-0 left-0 bg-[#E3B24A] rounded-full" />}
          </button>
        ))}
      </div>
    </section>
  );
}

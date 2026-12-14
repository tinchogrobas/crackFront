import Image from 'next/image';

/**
 * Dos bandas cruzadas en diagonal que corren en sentidos opuestos: negra con el
 * logo y dorada con el logo en negro. Puramente decorativas.
 */
function Band({ tone, reverse, rotate }) {
  const dark = tone === 'dark';
  const items = Array.from({ length: 10 });
  return (
    <div
      className={`absolute left-[-10%] right-[-10%] ${dark ? 'bg-[#0B0B0B] z-[2] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.5)]' : 'bg-gradient-to-r from-[#B8851F] via-[#E3B24A] to-[#B8851F] z-[1]'}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div
        className={`marquee-track flex w-max items-center py-4 sm:py-5 ${reverse ? 'marquee-track--reverse' : ''}`}
        style={{ '--marquee-duration': '30s' }}
      >
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-14 sm:gap-24 pr-14 sm:pr-24">
            {items.map((_, i) => (
              <Image
                key={`${copy}-${i}`}
                src="/brand/logo.png"
                alt=""
                width={160}
                height={46}
                className={`h-8 sm:h-11 w-auto ${dark ? '' : 'brightness-0'}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TiltedMarquee() {
  return (
    <div className="relative h-[150px] sm:h-[220px] overflow-hidden my-4 sm:my-8" aria-hidden="true">
      <div className="absolute inset-x-0 top-[22%]">
        <Band tone="dark" rotate={-3.2} />
      </div>
      <div className="absolute inset-x-0 top-[44%]">
        <Band tone="gold" rotate={2.4} reverse />
      </div>
    </div>
  );
}

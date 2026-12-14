import Image from 'next/image';

// Franja negra en loop debajo del hero: el logo intercalado con lo que vende la tienda.
const ITEMS = ['Singles', 'Slabs', 'Sellados', 'Mystery Packs', 'Accesorios', 'Compra eBay'];

function Logo() {
  return (
    <Image src="/brand/logo.png" alt="" width={120} height={34} className="h-[26px] sm:h-[30px] w-auto opacity-95" aria-hidden="true" />
  );
}

export default function BrandStrip() {
  const row = ITEMS.flatMap((label) => [
    { type: 'logo', key: `l-${label}` },
    { type: 'label', key: label, label },
  ]);

  return (
    <div className="relative overflow-hidden py-6 sm:py-8 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" aria-hidden="true">
      <div className="marquee-track flex w-max items-center" style={{ '--marquee-duration': '38s' }}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center gap-12 sm:gap-16 pr-12 sm:pr-16">
            {row.map((item) => (item.type === 'logo' ? (
              <Logo key={`${copy}-${item.key}`} />
            ) : (
              <span
                key={`${copy}-${item.key}`}
                className="text-[13px] sm:text-[14px] font-semibold tracking-[-0.01em] text-white border border-white/70 rounded-[6px] px-2.5 py-1"
              >
                {item.label}
              </span>
            )))}
          </div>
        ))}
      </div>
    </div>
  );
}

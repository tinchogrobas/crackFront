import HeroCarousel from '@/components/home/HeroCarousel';
import BrandStrip from '@/components/home/BrandStrip';
import TiltedMarquee from '@/components/home/TiltedMarquee';
import SlabReveal from '@/components/home/SlabReveal';
import NewProducts from '@/components/home/NewProducts';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import CategoriesGrid from '@/components/home/CategoriesGrid';
import VideoBanner from '@/components/home/VideoBanner';
import Newsletter from '@/components/home/Newsletter';
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, GLOBAL_KEYWORDS } from '@/lib/seo';
import { internalApiHeaders } from '@/lib/internalApi';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

/**
 * Trae del backend lo que la home muestra arriba, para que llegue ya en el
 * HTML (sin skeleton ni segundo viaje desde el navegador). Si el backend tarda
 * (cold start de Render) se corta a los 2,5 s y cada sección lo pide sola
 * desde el cliente, como antes.
 */
async function fetchList(path) {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: 120 },
      headers: internalApiHeaders(),
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.results) ? data.results : null;
  } catch {
    return null;
  }
}

const title = `${SITE_NAME} — Cartas Pokémon TCG en Argentina`;
const description =
  'Comprá cartas Pokémon TCG en Argentina: singles, slabs PSA/BGS/CGC, sobres sellados, Mystery Packs y accesorios. Envíos a todo el país, pago seguro con Mercado Pago o transferencia bancaria.';

export const metadata = {
  title: { absolute: title },
  description,
  keywords: GLOBAL_KEYWORDS,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    title,
    description,
    locale: 'es_AR',
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function Home() {
  const [newArrivals, featured, categories] = await Promise.all([
    fetchList('/products/new-arrivals/'),
    fetchList('/products/featured/'),
    fetchList('/categories/'),
  ]);

  return (
    <>
      {/* Zona negra: arranca debajo del navbar fijo (barra de anuncios + nav). */}
      <div className="-mt-8 bg-[#0B0B0B] pt-[104px] sm:pt-[112px] lg:pt-[128px] pb-10 sm:pb-12">
        <HeroCarousel />
        <BrandStrip />
      </div>

      {/* Hoja blanca que se monta sobre el negro con las esquinas redondeadas. */}
      <div className="relative z-10 -mt-8 rounded-t-[28px] sm:rounded-t-[40px] bg-white">
        <NewProducts initial={newArrivals} />
        <TiltedMarquee />
        <CategoriesGrid initial={categories} />
        <FeaturedProducts initial={featured} />
        <SlabReveal />
        <VideoBanner />
        <Newsletter />
      </div>
    </>
  );
}

'use client';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ShieldCheck, ShoppingCart } from 'lucide-react';
import ConditionBadge from '@/components/ui/ConditionBadge';
import { getProductMaxQuantity, useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/formatPrice';
import { imgProps } from '@/lib/imageProps';
import { trackAddToCart, trackSelectItem } from '@/lib/analytics';
import { attributesOf, finishLabel, isSpecialFinish, languageOf } from '@/lib/productTraits';
import toast from 'react-hot-toast';

// Cuántos días lleva la cinta "Nuevo" un producto recién cargado.
const NEW_DAYS = 21;

function isRecent(createdAt) {
  if (!createdAt) return false;
  const created = new Date(createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return Date.now() - created < NEW_DAYS * 24 * 60 * 60 * 1000;
}

/** Cinta diagonal en la esquina superior derecha, como el "NOUVEAU" de cardlab. */
function CornerRibbon({ children, tone }) {
  const tones = {
    new: 'bg-[#0B0B0B] text-[#E3B24A]',
    sale: 'bg-[#C8102E] text-white',
  };
  return (
    <span className="corner-ribbon" aria-hidden="true">
      <span className={`corner-ribbon__band ${tones[tone]}`}>{children}</span>
    </span>
  );
}

export default function ProductCard({ product, listName = 'Tienda', listIndex }) {
  const router = useRouter();
  const addToCart = useCartStore((s) => s.addToCart);
  const openCart = useCartStore((s) => s.openCart);
  const canAddToCart = getProductMaxQuantity(product) > 0;

  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!canAddToCart) {
      toast.error('Sin stock');
      return;
    }
    const success = addToCart(product);
    if (success) {
      // Solo se mide el alta efectiva: un click bloqueado por stock no es una
      // señal de intención de compra y le ensucia el modelo a las campañas.
      trackAddToCart(product, 1);
      openCart();
    } else toast.error('Stock máximo alcanzado');
  };

  const goToProduct = () => {
    trackSelectItem(product, listName, listIndex);
    router.push(`/tienda/${product.slug}`);
  };

  const hasDiscount = product.discount_percent > 0;
  const isNew = isRecent(product.created_at);
  const categoryName = typeof product.category === 'object' ? product.category.name : product.category;
  const conditionName = product.condition ? (typeof product.condition === 'object' ? product.condition.name : product.condition) : null;

  // Datos de la carta del catálogo (TCGplayer). Los sellados y accesorios no la
  // tienen, así que todo lo que sale de acá es opcional.
  const catalog = product.catalog;

  // Slabs: la nota certificada es LO que define el precio, así que manda sobre
  // la condición. El serializer los devuelve como texto ("PSA", "10.0").
  const certEntity = typeof product.certification_entity === 'object'
    ? product.certification_entity?.abbreviation || product.certification_entity?.name
    : product.certification_entity;
  const certGrade = typeof product.certification_grade === 'object'
    ? product.certification_grade?.grade
    : product.certification_grade;
  // "10.0" se lee mejor como "10"; "9.5" tiene que quedar igual.
  const gradeLabel = certGrade != null ? String(certGrade).replace(/\.0$/, '') : null;
  const certLabel = certEntity && gradeLabel ? `${certEntity} ${gradeLabel}` : null;
  // El name del producto viene como "Victini 013/128 — ME: 30th Celebration":
  // se lee mejor partido en título y subtítulo.
  const title = catalog ? `${catalog.name}${catalog.number ? ` ${catalog.number}` : ''}` : product.name;
  const subtitle = catalog?.set_name || categoryName;
  // Idioma real de la carta y lo que la distingue de otra copia (Reverse Holo,
  // 1st Edition, Firmada...). El título sale del catálogo, así que se dice aparte.
  const language = languageOf(product);
  const traits = [
    isSpecialFinish(product.finish) ? finishLabel(product.finish) : null,
    ...attributesOf(product),
  ].filter(Boolean);

  return (
    <article
      onClick={goToProduct}
      className="product-card group relative flex flex-col h-full cursor-pointer rounded-[18px] bg-white ring-1 ring-black/[0.06] overflow-hidden transition-[box-shadow,transform] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(0,0,0,0.28)]"
    >
      {/* Imagen */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_30%,#FFFFFF_0%,#F1EFEA_75%)]">
        {product.image_url ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...imgProps(product.image_url, 'card')}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-contain px-3.5 pt-9 pb-9 sm:px-8 sm:pt-12 sm:pb-11 z-[1] drop-shadow-[0_14px_18px_rgba(0,0,0,0.18)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] group-hover:-translate-y-1"
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ShoppingBag size={28} className="text-black/15" />
          </div>
        )}

        {hasDiscount ? (
          <CornerRibbon tone="sale">-{product.discount_percent}%</CornerRibbon>
        ) : isNew ? (
          <CornerRibbon tone="new">Nuevo</CornerRibbon>
        ) : null}

        {/* Carrito rápido, arriba a la izquierda */}
        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          aria-label={canAddToCart ? 'Agregar al carrito' : 'Sin stock'}
          className="absolute top-3 left-3 z-10 w-9 h-9 rounded-full bg-white text-[#0B0B0B] shadow-[0_4px_14px_rgba(0,0,0,0.12)] flex items-center justify-center transition-all duration-300 hover:bg-[#0B0B0B] hover:text-[#E3B24A] hover:scale-110 disabled:opacity-40 disabled:hover:scale-100 disabled:hover:bg-white disabled:hover:text-[#0B0B0B] disabled:cursor-not-allowed"
        >
          <ShoppingCart size={15} strokeWidth={2} />
        </button>

        {/* Nota (slabs) o condición (singles) + idioma: abajo a la izquierda */}
        <div className="absolute left-3 bottom-3 z-10 flex items-center gap-1.5">
          {certLabel ? (
            <span className="inline-flex items-center gap-1 bg-[#0B0B0B] text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
              <ShieldCheck size={12} className="text-[#E3B24A]" />
              {certLabel}
            </span>
          ) : conditionName ? (
            <ConditionBadge conditionName={conditionName} size="compact" />
          ) : null}
          {language && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={language.flag}
              alt={language.label}
              title={language.label}
              width={20}
              height={15}
              className="w-6 h-[18px] rounded-[4px] object-cover shadow-sm ring-1 ring-black/5 border border-white/80"
            />
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col px-3.5 sm:px-5 pt-3.5 sm:pt-4 pb-3.5 sm:pb-5">
        <p className="text-[11.5px] sm:text-[12px] text-black/45 truncate" title={subtitle}>{subtitle}</p>
        <h3
          className="mt-0.5 text-[14px] sm:text-[16px] leading-[1.25] font-medium tracking-[-0.015em] text-[#0B0B0B] line-clamp-2 min-h-[2.5em]"
          title={product.name}
        >
          {title}
        </h3>
        {/* La línea va siempre, vacía si no hay detalles: si no, las tarjetas
            con Reverse/Firmada quedan una línea más altas y los precios de
            una misma fila no se alinean. */}
        {traits.length > 0 ? (
          <p className="mt-0.5 text-[11.5px] font-medium text-[#A87717] truncate" title={traits.join(' · ')}>{traits.join(' · ')}</p>
        ) : (
          <p className="mt-0.5 text-[11.5px]" aria-hidden="true">&nbsp;</p>
        )}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {hasDiscount ? (
            <>
              <span className="text-[16px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#C8102E]">{formatPrice(product.final_price)}</span>
              <span className="text-[12.5px] sm:text-[13px] text-black/40 line-through decoration-[#C8102E]/70">{formatPrice(product.price_ars)}</span>
            </>
          ) : (
            <span className="text-[16px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#0B0B0B]">{formatPrice(product.final_price || product.price_ars)}</span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="mt-auto w-full disabled:opacity-45 disabled:cursor-not-allowed"
          tabIndex={-1}
          aria-hidden="true"
        >
          <span className="mt-3.5 flex items-center justify-center h-10 sm:h-11 w-full rounded-full bg-[#0B0B0B] text-white text-[13.5px] sm:text-[14.5px] font-medium tracking-[-0.01em] transition-colors duration-300 group-hover:bg-[#1c1c1c] hover:!bg-[#E3B24A] hover:!text-[#0B0B0B]">
            {canAddToCart ? (
              <>
                <span className="sm:hidden">Agregar</span>
                <span className="hidden sm:inline">Agregar al carrito</span>
              </>
            ) : 'Sin stock'}
          </span>
        </button>
      </div>
    </article>
  );
}

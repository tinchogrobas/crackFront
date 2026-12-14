'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ChevronLeft, ChevronRight, Award, Truck, BadgeCheck, PackageCheck, ChevronRight as ChevronSep } from 'lucide-react';
import ConditionBadge from '@/components/ui/ConditionBadge';
import { getProductMaxQuantity, useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/formatPrice';
import QuantitySelector from '@/components/ui/QuantitySelector';
import { getPaymentConfig } from '@/lib/api';
import { initProductZoom } from '@/lib/productZoom';
import { imgProps } from '@/lib/imageProps';
import { trackViewItem, trackAddToCart } from '@/lib/analytics';
import { attributesOf, finishLabel, isInformativeFinish, isSpecialFinish, languageOf } from '@/lib/productTraits';
import toast from 'react-hot-toast';

export default function ProductDetailClient({ product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [descOpen, setDescOpen] = useState(false);
  const [suggestedIndex, setSuggestedIndex] = useState(0);
  const [cardSurcharge, setCardSurcharge] = useState({ enabled: false, percent: 0 });
  const addToCart = useCartStore((s) => s.addToCart);
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    getPaymentConfig()
      .then((data) => {
        if (data?.card_surcharge_enabled) {
          setCardSurcharge({ enabled: true, percent: Number(data.card_surcharge_percent || 0) });
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSuggestedIndex(0);
  }, [product?.id]);

  // view_item: uno solo por producto. Es el evento con el que Meta arma las
  // audiencias de retargeting; repetirlo por cada re-render las infla.
  const viewedProductRef = useRef(null);
  useEffect(() => {
    if (!product?.id || viewedProductRef.current === product.id) return;
    viewedProductRef.current = product.id;
    trackViewItem(product);
  }, [product]);

  useEffect(() => {
    const cleanup = initProductZoom();
    return cleanup;
  }, [product?.id, selectedImage]);

  const images = [product.image_url, product.image_url_2, product.image_url_3].filter(Boolean);
  const hasDiscount = product.discount_percent > 0;
  const categoryName = typeof product.category === 'object' ? product.category.name : product.category;
  const categorySlug = typeof product.category === 'object' ? (product.category?.slug || '') : '';
  const isSingles = `${categorySlug} ${categoryName || ''}`.toLowerCase().includes('single');
  const conditionName = product.condition ? (typeof product.condition === 'object' ? product.condition.name : product.condition) : null;
  const certEntity = product.certification_entity ? (typeof product.certification_entity === 'object' ? product.certification_entity.abbreviation || product.certification_entity.name : product.certification_entity) : null;
  const rawGrade = product.certification_grade?.grade ?? product.certification_grade;
  const formattedGrade = rawGrade != null && rawGrade !== ''
    ? (Number.isFinite(Number(rawGrade)) ? (Number(rawGrade) % 1 === 0 ? String(parseInt(rawGrade, 10)) : String(Number(rawGrade))) : rawGrade)
    : null;
  // Acabado especial (Reverse Holo, 1st Edition...) y particularidades de la
  // unidad (Firmada, Alterada...): cambian qué es la carta, así que van arriba.
  const specialFinish = isSpecialFinish(product.finish) ? finishLabel(product.finish) : null;
  const unitAttributes = attributesOf(product);
  const language = languageOf(product);
  const hasBadges = Boolean(certEntity || conditionName || specialFinish || unitAttributes.length);
  // Datos de la carta del catálogo (TCGplayer): expansión, número, rareza e
  // idioma. Llegan anidados en el producto, no hay que pedirlos aparte.
  const catalog = product.catalog;
  const maxQty = getProductMaxQuantity(product);
  const inStock = product.in_stock !== false && maxQty > 0;
  const suggestedProducts = Array.isArray(product.suggested_products) ? product.suggested_products.slice(0, 3) : [];
  const hasSuggested = suggestedProducts.length > 0;
  const activeSuggested = hasSuggested ? suggestedProducts[suggestedIndex] : null;

  const nextSuggested = () => {
    if (!hasSuggested) return;
    setSuggestedIndex((prev) => (prev + 1) % suggestedProducts.length);
  };

  const prevSuggested = () => {
    if (!hasSuggested) return;
    setSuggestedIndex((prev) => (prev - 1 + suggestedProducts.length) % suggestedProducts.length);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || images.length <= 1) return;

    const preloaders = images.slice(1).map((src) => {
      const image = new window.Image();
      image.src = src;
      return image;
    });

    return () => {
      preloaders.forEach((image) => {
        image.src = '';
      });
    };
  }, [product?.id]);

  const handleAddToCart = () => {
    const success = addToCart(product, quantity);
    if (success) {
      trackAddToCart(product, quantity);
      openCart();
    } else toast.error(inStock ? 'Stock máximo alcanzado' : 'Sin stock');
  };

  return (
    <div className="pt-5 md:pt-8 pb-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Image — with 3D tilt and contact shadow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <div className="relative w-full max-w-[520px] lg:max-w-[700px]">
              <div
                className="relative w-full rounded-xl flex items-end justify-center"
                style={{ aspectRatio: '1/1', paddingBottom: '6%' }}
              >
                {images[selectedImage] ? (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center md:pb-10 lg:pb-5">
                      <div className="w-full h-full px-[6%] pt-[6%] pb-[18%] md:px-[10%] md:pt-[8%] md:pb-[23%] lg:px-[3%] lg:pt-[3%] lg:pb-[9%]">
                        <div className="relative w-full h-full">
                          {/* data-zoom-src apunta a la resolución máxima a propósito:
                              el zoom no usa la variante del srcset. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            {...imgProps(images[selectedImage], 'detail', { eager: true })}
                            alt={product.name}
                            className="absolute inset-0 w-full h-full object-contain zoom-image"
                            data-zoom-src={images[selectedImage]}
                            data-is-singles={isSingles ? 'true' : undefined}
                          />
                        </div>
                      </div>
                    </div>
                    <div
                      className="relative pointer-events-none z-10 translate-y-4 md:translate-y-0 lg:translate-y-14"
                      style={{
                        width: '50%',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'radial-gradient(ellipse at center, rgba(160,100,0,0.85) 0%, rgba(200,151,46,0.55) 35%, rgba(200,151,46,0.2) 65%, transparent 100%)',
                        filter: 'blur(6px)',
                      }}
                    />
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ShoppingBag size={48} className="text-[#6B6560]/20" />
                  </div>
                )}
                {hasDiscount && (
                  <span className="corner-ribbon z-20" aria-hidden="true">
                    <span className="corner-ribbon__band bg-[#C8102E] text-white">-{product.discount_percent}%</span>
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 mt-4 lg:mt-20 justify-center">
                {images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImage(i)} className={`w-16 h-20 overflow-hidden rounded border-2 transition-all ${selectedImage === i ? 'border-[#C8972E] shadow-md' : 'border-[#E8E4DD] hover:border-[#D4CFC6]'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <div className="relative w-full h-full bg-white"><img {...imgProps(img, 'thumb')} alt="" className="absolute inset-0 w-full h-full object-contain p-1.5" /></div>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Info — sin animación de entrada a propósito. Con SSR el HTML llega
              con el contenido visible y el browser lo pinta; si acá se declara
              un `initial: opacity 0`, al hidratar framer-motion lo apaga y lo
              vuelve a encender, y el botón de compra parpadea. */}
          <div className="flex flex-col">
            <p className="text-[14px] text-black/50 mb-2.5">
              {product.tcg?.name} — {categoryName}
            </p>
            <h1 className="text-[28px] sm:text-[36px] lg:text-[44px] font-bold leading-[1.02] tracking-[-0.045em] text-[#0B0B0B]">
              {product.name}
            </h1>

            {/* Badges */}
            {hasBadges && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {certEntity && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] bg-[#2F2A25] text-white px-3 py-1.5 rounded-full font-bold tracking-wide">
                    <Award size={12} />{certEntity} {formattedGrade}
                  </span>
                )}
                {conditionName && (
                  <ConditionBadge conditionName={conditionName} />
                )}
                {specialFinish && (
                  <span className="inline-flex items-center text-[11px] bg-[#C8972E]/10 text-[#8A6417] border border-[#C8972E]/30 px-3 py-1.5 rounded-full font-bold tracking-wide">
                    {specialFinish}
                  </span>
                )}
                {unitAttributes.map((label) => (
                  <span key={label} className="inline-flex items-center text-[11px] bg-white text-[#2F2A25] border border-[#E8E4DD] px-3 py-1.5 rounded-full font-semibold tracking-wide">
                    {label}
                  </span>
                ))}
              </div>
            )}

            {/* Ficha de la carta — sale del catálogo, no se carga a mano.
                Sellados y accesorios no tienen catalog, así que no se muestra.
                Las tres columnas se ajustan a su contenido y el sobrante queda al
                final de la fila, así los datos leen como un grupo en vez de
                repartirse en tercios con IDIOMA varado contra el borde derecho.
                El minmax(0,...) es lo que deja funcionar el truncate del valor. */}
            {catalog && (
              <dl className="mt-6 border-t border-[#E8E4DD] pt-6 grid grid-cols-2 sm:grid-cols-[max-content_minmax(0,max-content)_1fr] gap-x-10 gap-y-4">
                {[
                  ['Número', catalog.number],
                  ['Rareza', catalog.rarity && catalog.rarity !== 'None' ? catalog.rarity : null],
                  ['Idioma', language ? language.label : null],
                  ['Detalle', isInformativeFinish(product.finish) ? finishLabel(product.finish) : null],
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[11px] tracking-[0.16em] text-[#5F5A54] uppercase mb-1.5">{label}</dt>
                    {label === 'Idioma' ? (
                      <dd className="flex items-center gap-2 text-[14px] font-semibold text-[#2F2A25]">
                        <img
                          src={language.flag}
                          alt={value}
                          width={20}
                          height={15}
                          className="w-5 h-[15px] rounded-[3px] object-cover shadow-sm ring-1 ring-black/5"
                        />
                        {value}
                      </dd>
                    ) : (
                      <dd className="text-[14px] font-semibold text-[#2F2A25] truncate" title={value}>{value}</dd>
                    )}
                  </div>
                ))}
              </dl>
            )}

            {/* Price */}
            {(() => {
              // El precio publicado es el precio por transferencia. Con Mercado
              // Pago o tarjeta se suma el recargo configurado en el admin.
              const transferPrice = parseFloat(product.final_price || product.price_ars || 0);
              const cardPrice = cardSurcharge.enabled && cardSurcharge.percent > 0
                ? transferPrice * (1 + cardSurcharge.percent / 100)
                : null;

              return (
                <div className="mt-6 border-t border-[#E8E4DD] pt-6">
                  {/* El precio va en sólido: es el dato más importante de la
                      página y el shimmer lo dejaba ilegible al pasar por el
                      punto claro del gradiente. */}
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                    <span className={`text-[34px] sm:text-[40px] font-bold leading-none tracking-[-0.04em] ${hasDiscount ? 'text-[#C8102E]' : 'text-[#0B0B0B]'}`}>
                      {formatPrice(transferPrice)}
                    </span>
                    {hasDiscount && (
                      <>
                        <span className="text-[18px] font-medium text-black/40 line-through decoration-[#C8102E]/70">{formatPrice(product.price_ars)}</span>
                        <span className="inline-flex items-center rounded-full bg-[#C8102E] px-2.5 py-1 text-[12px] font-bold text-white">-{product.discount_percent}%</span>
                      </>
                    )}
                    <span className="text-[13px] font-medium text-[#6B6560]">por transferencia bancaria</span>
                  </div>

                  {cardPrice && inStock && (
                    <p className="mt-3 text-[13px] leading-relaxed text-[#6B6560]">
                      <span className="font-black text-[#2F2A25]">{formatPrice(cardPrice)}</span>
                      {' '}con Mercado Pago / Tarjeta de Crédito
                      <span className="ml-1.5 font-bold text-[#B8851F]">+{cardSurcharge.percent}%</span>
                    </p>
                  )}

                  <p className="mt-3 text-[12px]">
                    {inStock ? (
                      <span className="inline-flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-green-500" /><span className="text-[#6B6560]">En stock{product.stock_quantity ? ` · ${product.stock_quantity} ${product.stock_quantity === 1 ? 'disponible' : 'disponibles'}` : ''}</span></span>
                    ) : (
                      <span className="inline-flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-red-500" /><span className="text-red-600">Sin stock</span></span>
                    )}
                  </p>
                </div>
              );
            })()}

            {inStock ? (
              <div className="flex items-stretch gap-3 mt-6">
                {maxQty > 1 && (
                  <QuantitySelector quantity={quantity} onIncrease={() => setQuantity(Math.min(quantity + 1, maxQty))} onDecrease={() => setQuantity(Math.max(quantity - 1, 1))} max={maxQty} />
                )}
                <motion.button
                  onClick={handleAddToCart}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 min-w-0 bg-[#0B0B0B] text-white text-[15px] sm:text-[16px] tracking-[-0.01em] font-semibold h-14 px-4 sm:px-8 hover:bg-[#E3B24A] hover:text-[#0B0B0B] transition-colors duration-300 flex items-center justify-center gap-2 sm:gap-2.5 rounded-full shadow-[0_14px_30px_-12px_rgba(0,0,0,0.45)]"
                >
                  <ShoppingBag size={16} />
                  Agregar al carrito
                </motion.button>
              </div>
            ) : (
              <div className="mt-6 p-4 bg-[#FAFAF7] border border-[#E8E4DD] rounded-lg">
                <p className="text-[13px] text-[#6B6560] mb-3">
                  Este producto está temporalmente agotado. Explorá productos similares en la tienda.
                </p>
                <Link
                  href="/tienda"
                  className="inline-flex items-center gap-2 text-[12px] font-bold text-[#C8972E] hover:text-[#B8851F] transition-colors"
                >
                  Ver tienda →
                </Link>
              </div>
            )}

            {/* La descripción va debajo del CTA a propósito: arriba empujaba el
                botón de compra abajo del fold. */}
            {product.description && (
              <div className="mt-6 border-t border-[#E8E4DD]">
                <button
                  type="button"
                  onClick={() => setDescOpen((v) => !v)}
                  className="w-full flex items-center justify-between py-4 text-left"
                >
                  <span className="text-[12px] font-bold tracking-[0.16em] uppercase text-[#2F2A25]">Descripción</span>
                  <motion.svg
                    animate={{ rotate: descOpen ? 0 : -90 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2F2A25" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </motion.svg>
                </button>
                <AnimatePresence initial={false}>
                  {descOpen && (
                    <motion.div
                      key="desc"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 text-[14px] text-[#6B6560] leading-relaxed" dangerouslySetInnerHTML={{ __html: product.description }} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {hasSuggested && (
              <div className="mt-6 border-t border-[#E8E4DD] pt-6">
                <h3 className="text-[12px] font-bold tracking-[0.16em] uppercase text-[#2F2A25] mb-4">
                  Completa tu pedido
                </h3>

                <div className="relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeSuggested.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="flex items-center gap-4 bg-white border border-[#E8E4DD] rounded-lg p-3"
                    >
                      <Link
                        href={`/tienda/${activeSuggested.slug}`}
                        className="relative w-20 h-24 flex-shrink-0 bg-[#FAFAF7] rounded-md overflow-hidden border border-[#F0ECE5] hover:border-[#C8972E]/30 transition-colors"
                      >
                        {activeSuggested.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            {...imgProps(activeSuggested.image_url, 'line')}
                            alt={activeSuggested.name}
                            className="absolute inset-0 w-full h-full object-contain p-1.5"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag size={18} className="text-[#6B6560]/20" />
                          </div>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#5F5A54] font-semibold mb-1 truncate">
                          {activeSuggested.category}
                        </p>
                        <Link href={`/tienda/${activeSuggested.slug}`} className="no-underline">
                          <p className="text-[14px] font-bold text-[#2F2A25] leading-snug line-clamp-2 hover:text-[#C8972E] transition-colors">
                            {activeSuggested.name}
                          </p>
                        </Link>
                        <p className="text-[15px] font-black text-[#2F2A25] mt-1">
                          {formatPrice(activeSuggested.final_price || activeSuggested.price_ars)}
                        </p>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          const ok = addToCart(activeSuggested, 1);
                          if (ok) {
                            trackAddToCart(activeSuggested, 1);
                            toast.success('Agregado al carrito');
                          } else {
                            toast.error('Stock máximo alcanzado');
                          }
                        }}
                        className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-md border border-[#E8E4DD] bg-[#FAFAF7] text-[#2F2A25] hover:border-[#C8972E] hover:text-[#C8972E] transition-colors"
                        aria-label="Agregar al carrito"
                      >
                        <ShoppingBag size={16} />
                      </motion.button>
                    </motion.div>
                  </AnimatePresence>

                  {suggestedProducts.length > 1 && (
                    <div className="flex items-center justify-between mt-3">
                      <button
                        type="button"
                        onClick={prevSuggested}
                        className="w-7 h-7 flex items-center justify-center text-[#6B6560]/50 hover:text-[#C8972E] transition-colors"
                        aria-label="Anterior"
                      >
                        <ChevronLeft size={16} />
                      </button>

                      <div className="flex items-center gap-1.5">
                        {suggestedProducts.map((item, index) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSuggestedIndex(index)}
                            className={`rounded-full transition-all duration-300 ${index === suggestedIndex ? 'w-6 h-[3px] bg-[#C8972E]' : 'w-4 h-[3px] bg-[#D4CFC6] hover:bg-[#B8B3AB]'}`}
                            aria-label={`Ver sugerido ${index + 1}`}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={nextSuggested}
                        className="w-7 h-7 flex items-center justify-center text-[#6B6560]/50 hover:text-[#C8972E] transition-colors"
                        aria-label="Siguiente"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-[#E8E4DD] grid grid-cols-3 gap-4">
              {[
                { icon: Truck, label: 'Envío a todo el país' },
                { icon: BadgeCheck, label: '100% originales' },
                { icon: PackageCheck, label: 'Embalaje premium' },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-2 text-center">
                  <b.icon size={17} className="text-[#5F5A54]" />
                  <p className="text-[11px] leading-snug text-[#6B6560]">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

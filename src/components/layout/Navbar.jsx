'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingBag, X, Search, LogOut, CircleUserRound, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import CartDrawer from './CartDrawer';
import TiendaMegaMenu from './TiendaMegaMenu';
import SearchOverlay from '@/components/ui/SearchOverlay';
import { GRADEOS_WHATSAPP_URL } from '@/lib/gradeos';

const DEFAULT_BANNER_MESSAGE = 'Envíos a todo el país — 15% OFF con código CRACK15';

// Mensajes fijos que rotan junto al configurable desde el admin. Salen de lo que
// el sitio ya promete en otras secciones (stats del home), no son promos nuevas.
const FIXED_MESSAGES = ['Cartas 100% originales', 'Despacho en 24 hs', 'Slabs PSA · BGS · CGC'];

export const ANNOUNCEMENT_BAR_HEIGHT = 36;

/** Ícono de menú de dos líneas desparejas, como el de cardlab. */
function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 8h18M3 16h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function AnnouncementBar({ messages, hidden }) {
  // Se duplica la tira para que el loop del marquee no tenga salto.
  const strip = [...messages, ...messages, ...messages];
  return (
    <div
      className={`fixed top-0 left-0 right-0 z-[55] h-9 bg-[#0B0B0B] text-white overflow-hidden flex items-center transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="announce-track flex whitespace-nowrap">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {strip.map((msg, i) => (
              <span key={`${copy}-${i}`} className="flex items-center text-[12px] sm:text-[13px] font-medium tracking-[-0.01em]">
                <span className="px-6 sm:px-10">{msg}</span>
                <span className="w-1 h-1 rounded-full bg-[#C8972E]" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Navbar({ showTopBanner = true, topBannerMessage = DEFAULT_BANNER_MESSAGE, megaMenu = null }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Megamenú de Tienda: `primed` difiere la descarga de las imágenes hasta que
  // el mouse entra al navbar, así no se bajan en cada carga de página.
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaPrimed, setMegaPrimed] = useState(false);
  const [logoUnavailable, setLogoUnavailable] = useState(false);
  const cartOpen = useCartStore((s) => s.isCartOpen);
  const openCart = useCartStore((s) => s.openCart);
  const closeCart = useCartStore((s) => s.closeCart);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [adminBypass, setAdminBypass] = useState(false);
  const itemCount = useCartStore((s) => s.getItemCount());

  useEffect(() => {
    setMounted(true);
    setAdminBypass(document.cookie.split('; ').some((c) => c.startsWith('admin_bypass=')));
  }, []);

  const exitAdminMode = () => {
    document.cookie = 'admin_bypass=; Path=/; Max-Age=0; SameSite=Lax';
    window.location.reload();
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // `external` manda a WhatsApp en vez de a una ruta del sitio, así que se
  // renderiza con <a> y no con <Link>. `wide` = solo en pantallas xl, para que
  // a 1024px no se amontonen.
  const navLinks = [
    { href: '/tienda', label: 'Tienda' },
    { href: '/tienda?category=singles', label: 'Singles', wide: true },
    { href: '/tienda?category=slabs', label: 'Slabs', wide: true },
    { href: '/tienda?category=sellados', label: 'Sellados', wide: true },
    { href: '/compra-ebay', label: 'Compra eBay' },
    { href: GRADEOS_WHATSAPP_URL, label: 'Gradeos', external: true },
    { href: '/contacto', label: 'Contacto' },
  ];

  const bannerMessage = (topBannerMessage || DEFAULT_BANNER_MESSAGE).trim();
  const messages = [bannerMessage, ...FIXED_MESSAGES];
  // La barra de anuncios se va al scrollear: el navbar sube a ocupar su lugar.
  const bannerVisible = showTopBanner && !scrolled;
  const navTop = bannerVisible ? ANNOUNCEMENT_BAR_HEIGHT : 0;

  const iconClass = 'p-2 -m-2 text-white/85 hover:text-[#E3B24A] transition-colors';

  return (
    <>
      {showTopBanner && <AnnouncementBar messages={messages} hidden={scrolled} />}

      {/* Main navbar. En mobile, al scrollear, se "despega": píldora flotante con blur. */}
      <nav
        className="fixed left-0 right-0 z-50 transition-[top] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ top: `${navTop}px` }}
        onPointerEnter={() => setMegaPrimed(true)}
      >
        <div
          className={`transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
            scrolled
              ? 'max-lg:mx-3 max-lg:mt-2.5 max-lg:rounded-full max-lg:bg-[#0B0B0B]/80 max-lg:backdrop-blur-xl max-lg:shadow-[0_12px_32px_rgba(0,0,0,0.35)] max-lg:ring-1 max-lg:ring-white/10 lg:bg-[#0B0B0B]/85 lg:backdrop-blur-xl lg:border-b lg:border-white/10'
              : 'bg-[#0B0B0B] border-b border-white/[0.06]'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className={`grid grid-cols-[1fr_auto_1fr] lg:flex items-center transition-[height] duration-500 ${scrolled ? 'h-14 lg:h-16' : 'h-14 sm:h-16 lg:h-[72px]'}`}>
              {/* Left (mobile): menu */}
              <div className="lg:hidden flex items-center">
                <button onClick={() => setMobileMenuOpen(true)} aria-label="Abrir menú" className={iconClass}>
                  <MenuIcon />
                </button>
              </div>

              {/* Logo: centrado en mobile, a la izquierda en desktop */}
              <Link href="/" aria-label="Crack — inicio" className="justify-self-center lg:mr-10 shrink-0">
                {!logoUnavailable ? (
                  <span className="relative block w-[104px] sm:w-[120px] lg:w-[128px] h-8 lg:h-9">
                    <Image
                      src="/brand/logo.png"
                      alt="Crack"
                      fill
                      priority
                      sizes="128px"
                      className="object-contain"
                      onError={() => setLogoUnavailable(true)}
                    />
                  </span>
                ) : (
                  <span className="text-xl font-bold tracking-[-0.03em] text-white">crack</span>
                )}
              </Link>

              {/* Desktop links */}
              <div className="hidden lg:flex items-center gap-7 xl:gap-8 flex-1 min-w-0 self-stretch">
                {navLinks.map((link) => {
                  const active = !link.external && link.href === pathname;
                  const linkClass = `nav-link relative text-[15px] font-medium tracking-[-0.01em] text-white/90 hover:text-white transition-colors whitespace-nowrap ${
                    link.wide ? 'hidden xl:inline-flex' : 'inline-flex'
                  } ${active ? 'text-white' : ''}`;
                  const underline = <span className="nav-underline" aria-hidden="true" />;
                  const content = (
                    <>
                      <span className="w-1 h-1 rounded-full bg-[#C8972E] mr-2 self-center" aria-hidden="true" />
                      {link.label}
                      {underline}
                    </>
                  );

                  if (link.href === '/tienda' && megaMenu) {
                    return (
                      <TiendaMegaMenu
                        key={link.href}
                        data={megaMenu}
                        open={megaOpen}
                        primed={megaPrimed}
                        onOpenChange={setMegaOpen}
                        linkClassName={linkClass}
                        underline={underline}
                      />
                    );
                  }

                  return link.external ? (
                    <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                      {content}
                    </a>
                  ) : (
                    <Link key={link.href} href={link.href} className={linkClass}>
                      {content}
                    </Link>
                  );
                })}
              </div>

              {/* Right: acciones */}
              <div className="flex items-center justify-end gap-5 sm:gap-6">
                {mounted && adminBypass && (
                  <button
                    onClick={exitAdminMode}
                    aria-label="Salir del modo administrador"
                    title="Salir del modo administrador"
                    className="flex items-center gap-1.5 text-[12px] font-medium text-[#E3B24A] hover:text-white transition-colors"
                  >
                    <LogOut size={15} />
                    <span className="hidden sm:inline">Salir admin</span>
                  </button>
                )}
                <button onClick={() => setSearchOpen(true)} aria-label="Abrir búsqueda" className={iconClass}>
                  <Search size={21} strokeWidth={1.8} />
                </button>
                <Link href="/cuenta" aria-label="Mi cuenta" title="Mi cuenta" className={`${iconClass} hidden sm:inline-flex`}>
                  <CircleUserRound size={21} strokeWidth={1.8} />
                </Link>
                <button onClick={openCart} aria-label="Abrir carrito" className={`${iconClass} relative`}>
                  <ShoppingBag size={21} strokeWidth={1.8} />
                  <AnimatePresence>
                    {mounted && itemCount > 0 && (
                      <motion.span
                        key={itemCount}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                        className="absolute top-0 right-0 bg-[#E3B24A] text-[#0B0B0B] text-[10px] min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center font-bold"
                      >
                        {itemCount > 9 ? '9+' : itemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className={`mm-underlay hidden lg:block ${megaOpen ? 'is-visible' : ''}`} aria-hidden="true" />

      <CartDrawer isOpen={cartOpen} onClose={closeCart} />
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} menu={megaMenu} />

      {/* Mobile menu: panel negro a pantalla completa con links grandes */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[70] lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="fixed left-0 top-0 h-full w-[88%] max-w-sm bg-[#0B0B0B] text-white z-[80] lg:hidden flex flex-col rounded-r-[28px] overflow-hidden"
            >
              <div className="flex items-center justify-between px-6 h-16 border-b border-white/10">
                {!logoUnavailable ? (
                  <Image src="/brand/logo.png" alt="Crack" width={120} height={36} className="h-7 w-auto" onError={() => setLogoUnavailable(true)} />
                ) : (
                  <span className="text-lg font-bold">crack</span>
                )}
                <button onClick={() => setMobileMenuOpen(false)} aria-label="Cerrar menú" className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-8">
                <button
                  onClick={() => { setMobileMenuOpen(false); setSearchOpen(true); }}
                  className="w-full flex items-center gap-3 rounded-full bg-white/[0.07] px-5 h-12 text-[15px] text-white/60 mb-8"
                >
                  <Search size={18} />
                  Buscar cartas, sets, slabs…
                </button>
                <div className="flex flex-col">
                  {navLinks.map((link, i) => {
                    const cls = 'group flex items-center justify-between py-3.5 text-[28px] font-bold tracking-[-0.03em] text-white border-b border-white/[0.07]';
                    const inner = (
                      <>
                        {link.label}
                        <ArrowRight size={20} className="text-[#E3B24A] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </>
                    );
                    return (
                      <motion.div
                        key={link.href}
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1], duration: 0.5 }}
                      >
                        {link.external ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} className={cls}>{inner}</a>
                        ) : (
                          <Link href={link.href} onClick={() => setMobileMenuOpen(false)} className={cls}>{inner}</Link>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="px-6 pb-8 pt-4">
                <Link
                  href="/cuenta"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 h-12 rounded-full bg-white text-[#0B0B0B] text-[15px] font-semibold"
                >
                  <CircleUserRound size={18} />
                  Mi cuenta
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

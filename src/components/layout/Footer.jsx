'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { SHOWROOM } from '@/lib/showroom';

const COLUMNS = [
  {
    title: 'Tienda',
    links: [
      { label: 'Singles', href: '/tienda?category=singles' },
      { label: 'Slabs', href: '/tienda?category=slabs' },
      { label: 'Sellados', href: '/tienda?category=sellados' },
      { label: 'Accesorios', href: '/tienda?category=accesorios' },
      { label: 'Mystery Packs', href: '/tienda?category=mystery-packs' },
      { label: 'Compra eBay', href: '/compra-ebay' },
    ],
  },
  {
    title: 'Ayuda',
    links: [
      { label: 'Contacto', href: '/contacto' },
      { label: 'Mi cuenta', href: '/cuenta' },
      { label: 'Términos', href: '/terminos' },
      { label: 'Privacidad', href: '/privacidad' },
    ],
  },
  {
    title: 'Seguinos',
    links: [
      { label: 'Instagram', href: 'https://instagram.com/crack.tcg', external: true },
      { label: 'WhatsApp', href: 'https://wa.me/541150588131', external: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 -mt-8 rounded-t-[28px] sm:rounded-t-[40px] bg-[#0B0B0B] text-white overflow-hidden">
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-[140%] max-w-[1600px] aspect-[2/1] bg-[radial-gradient(closest-side,rgba(200,151,46,0.24),transparent)]" />
      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 sm:pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-x-6 gap-y-12 mb-16 sm:mb-24"
        >
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" aria-label="Crack" className="inline-flex transition-opacity hover:opacity-80">
              <Image src="/brand/logo.png" alt="Crack" width={600} height={172} className="h-11 sm:h-14 w-auto" />
            </Link>
            <p className="mt-5 text-[15px] sm:text-[16px] text-white/55 leading-relaxed tracking-[-0.01em] max-w-xs">
              Tu tienda de cartas Pokémon TCG en Argentina. Singles, slabs, sellados y más.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-[14px] font-semibold text-[#E3B24A] mb-5 tracking-[-0.01em]">{col.title}</p>
              <ul className="flex flex-col gap-3">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1 text-[15px] text-white/75 hover:text-white transition-colors"
                      >
                        {item.label}
                        <ArrowUpRight size={14} className="opacity-50 group-hover:opacity-100 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
                      </a>
                    ) : (
                      <Link href={item.href} className="text-[15px] text-white/75 hover:text-white transition-colors">
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-white/40">
          <p>&copy; {new Date().getFullYear()} CRACK&reg;. Todos los derechos reservados.</p>
          <p className="text-center sm:text-right">
            <span className="block text-white/75">Retiros por el showroom: {SHOWROOM.hours.toLowerCase()}, coordinando por WhatsApp</span>
            <span className="block mt-0.5">Deheza 2921, PB, Saavedra, Buenos Aires, Argentina</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

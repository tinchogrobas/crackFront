'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { subscribe } from '@/lib/api';
import { trackNewsletterSignup } from '@/lib/analytics';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await subscribe(email.trim());
      trackNewsletterSignup(email.trim());
      toast.success(res.message || 'Ya formas parte de la newsletter de CRACK.');
      setEmail('');
    } catch (err) {
      const detail = err?.data?.email?.[0] || err?.data?.detail || err?.message || 'No pudimos procesar tu suscripción en este momento.';
      toast.error(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="px-3 sm:px-6 pb-10 sm:pb-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative max-w-[1440px] mx-auto overflow-hidden rounded-[28px] bg-[#0B0B0B] px-6 py-16 sm:px-12 sm:py-24 text-center"
      >
        <div className="pointer-events-none absolute -top-1/2 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-[radial-gradient(circle,rgba(227,178,74,0.28)_0%,transparent_60%)]" />
        <div className="relative">
          <h2 className="text-[38px] sm:text-[64px] font-bold tracking-[-0.045em] leading-[0.95] text-white">
            Enterate <span className="text-[#E3B24A]">primero.</span>
          </h2>
          <p className="mt-4 text-[15px] sm:text-[18px] text-white/60 max-w-md mx-auto tracking-[-0.01em]">
            Nuevos ingresos, drops exclusivos y descuentos antes que nadie.
          </p>
          <form onSubmit={handleSubmit} className="mt-9 relative max-w-md mx-auto">
            <input
              type="email"
              placeholder="Tu email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-label="Tu email"
              className="w-full h-14 rounded-full bg-white/[0.08] ring-1 ring-white/15 pl-6 pr-16 text-[15px] text-white outline-none focus:ring-[#E3B24A]/70 placeholder:text-white/40 transition-all"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Suscribirme"
              className="absolute right-1.5 top-1.5 w-11 h-11 rounded-full bg-[#E3B24A] text-[#0B0B0B] flex items-center justify-center hover:bg-white transition-colors disabled:opacity-50"
            >
              {loading ? <span className="w-4 h-4 rounded-full border-2 border-black/30 border-t-black animate-spin" /> : <ArrowRight size={18} />}
            </button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}

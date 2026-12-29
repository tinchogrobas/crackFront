'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { sendContact } from '@/lib/api';
import { trackContactLead } from '@/lib/analytics';
import { SHOWROOM } from '@/lib/showroom';

export default function ContactoPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await sendContact(form);
      trackContactLead({ email: form.email, name: form.name, source: 'formulario-contacto' });
      toast.success(res.message || 'Mensaje enviado. Te respondemos pronto.');
      setForm({ name: '', email: '', message: '' });
    } catch {
      toast.error('Error al enviar el mensaje. Intentá de nuevo.');
    } finally {
      setSending(false);
    }
  };

  const inputClass = "w-full rounded-2xl bg-white ring-1 ring-black/10 px-5 py-3.5 text-[16px] text-[#0B0B0B] outline-none focus:ring-2 focus:ring-[#0B0B0B] placeholder:text-black/35 transition-all";

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 className="text-[40px] sm:text-[64px] font-bold tracking-[-0.05em] leading-[0.95] text-[#0B0B0B] mb-10 sm:mb-14">Hablemos<span className="text-[#C8972E]">.</span></h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <motion.form onSubmit={handleSubmit} className="space-y-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <div>
              <label className="block text-[14px] font-medium text-[#0B0B0B] mb-2">Nombre</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Tu nombre" />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#0B0B0B] mb-2">Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} placeholder="tu@email.com" />
            </div>
            <div>
              <label className="block text-[14px] font-medium text-[#0B0B0B] mb-2">Mensaje</label>
              <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={inputClass + ' resize-none'} placeholder="¿En qué podemos ayudarte?" />
            </div>
            <button type="submit" disabled={sending} className="h-12 rounded-full bg-[#0B0B0B] text-white text-[15px] font-semibold px-8 hover:bg-[#E3B24A] hover:text-[#0B0B0B] transition-colors disabled:opacity-50">
              {sending ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </motion.form>

          <motion.div className="space-y-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <div className="space-y-6">
              {[
                { icon: Mail, label: 'Email', value: 'cracktcg@gmail.com', href: 'mailto:cracktcg@gmail.com' },
                { icon: Phone, label: 'WhatsApp', value: '+54 11 5058-8131', href: 'https://wa.me/541150588131', external: true },
                { icon: MapPin, label: 'Ubicación', value: 'Deheza 2921, PB, Saavedra, Buenos Aires, Argentina' },
                { icon: Clock3, label: 'Retiros por el showroom', value: `${SHOWROOM.hours}, coordinando por WhatsApp` },
              ].map(({ icon: Icon, label, value, href, external }) => {
                const content = (
                  <>
                    <div className="w-11 h-11 rounded-full bg-[#0B0B0B] flex items-center justify-center flex-shrink-0">
                      <Icon size={17} className="text-[#E3B24A]" />
                    </div>
                    <div>
                      <p className="text-[13px] text-black/50">{label}</p>
                      <p className="text-[16px] font-medium text-[#0B0B0B] mt-0.5 break-words">{value}</p>
                    </div>
                  </>
                );
                return href ? (
                  <a
                    key={label}
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex items-start gap-4 group"
                  >
                    {content}
                  </a>
                ) : (
                  <div key={label} className="flex items-start gap-4">{content}</div>
                );
              })}
            </div>

            <div>
              <p className="text-[14px] font-medium text-[#0B0B0B] mb-3">Seguinos</p>
              <div className="flex gap-4">
                {[
                  { label: 'Instagram', href: 'https://instagram.com/crack.tcg' },
                  { label: 'WhatsApp', href: 'https://wa.me/541150588131' },
                ].map(({ label, href }) => (
                  <a key={label} href={href} className="inline-flex h-10 items-center rounded-full ring-1 ring-black/10 px-5 text-[14px] font-medium text-[#0B0B0B] hover:bg-[#0B0B0B] hover:text-white transition-colors">{label}</a>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

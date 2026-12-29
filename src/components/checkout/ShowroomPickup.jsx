import { Clock3, MapPin } from 'lucide-react';
import { SHOWROOM, pickupWhatsappUrl } from '@/lib/showroom';

/** Retiro por el showroom una vez confirmado el pago. */
export default function ShowroomPickup({ orderCode }) {
  return (
    <section className="w-full max-w-sm mb-8 rounded-xl border border-[#E8E4DD] bg-white p-5 text-left">
      <h2 className="text-[16px] font-bold text-[#1A1A1A]">¿Lo retirás por el showroom?</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-[#6B6560]">
        Escribinos por WhatsApp y coordinamos el día. Si habías elegido envío, avisanos antes de que lo despachemos.
      </p>
      <ul className="mt-4 space-y-2 text-[13px] text-[#1A1A1A]">
        <li className="flex items-center gap-2"><Clock3 size={15} className="shrink-0 text-[#C8972E]" /> {SHOWROOM.hours}</li>
        <li className="flex items-center gap-2">
          <MapPin size={15} className="shrink-0 text-[#C8972E]" />
          <a href={SHOWROOM.mapUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{SHOWROOM.address}</a>
        </li>
      </ul>
      <a
        href={pickupWhatsappUrl(orderCode)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex h-12 items-center justify-center rounded-lg bg-[#1A1A1A] text-[14px] font-semibold text-white transition-colors hover:bg-black"
      >
        Retirar por el showroom
      </a>
    </section>
  );
}

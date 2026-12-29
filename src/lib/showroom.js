/**
 * Showroom de Saavedra: dirección, horario y WhatsApp para coordinar retiros.
 * Los mails usan los mismos datos desde el backend (apps/core/showroom.py).
 */
export const SHOWROOM = {
  address: 'Deheza 2921, PB, Saavedra, Buenos Aires',
  hours: 'Lunes a viernes de 14 a 19 hs',
  mapUrl: 'https://maps.app.goo.gl/vTPfffMMNMbMLCyn8',
};

/** WhatsApp con el mensaje listo. `switching`: había elegido envío y prefiere retirar. */
export function pickupWhatsappUrl(orderCode, { switching = false } = {}) {
  const text = switching
    ? `Hola CRACK! Prefiero retirar por el showroom mi pedido ${orderCode}, en vez de recibirlo por envío.`
    : `Hola CRACK! Quiero retirar por el showroom mi pedido ${orderCode}.`;
  return `https://wa.me/541150588131?text=${encodeURIComponent(text)}`;
}

/**
 * Se vuelve a montar en cada navegación: la clase dispara una entrada suave
 * (fade + leve subida). Es CSS puro a propósito: el HTML que llega del server
 * se anima sin esperar a que cargue el JS, así no retrasa la primera pintura.
 */
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}

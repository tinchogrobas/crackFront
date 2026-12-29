"""
Genera las portadas animadas de los mails en public/mail/.

    pip install playwright pillow      (usa el Chrome instalado)
    python generar.py                  # todas
    python generar.py pago             # una sola

Los mails (backend, templates/emails) las piden a https://cracktcg.com/mail/<nombre>.gif.
"""
import io, os, sys, threading
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
FRONT = HERE.parent.parent
FPS = 10
# Primer cuadro: Outlook de escritorio no anima y muestra solo ese, tiene que verse armado.
START = {"carousel": 0.2, "fan": 1.4, "conveyor": 0.5}

PORTADAS = {
    "gracias": ("Gracias por|tu compra", "carousel", "charizard,glaceon,umbreon"),
    "recibido": ("Recibimos|tu pedido", "carousel", "mew,charizard,umbreon"),
    "pago": ("Pago|confirmado", "fan", "glaceon,charizard,umbreon"),
    "en-camino": ("Tu pedido|está en camino", "conveyor", "umbreon,hoopa,glaceon,aerodactyl"),
    "retirar": ("Listo para|retirar", "fan", "aerodactyl,umbreon,reshiram"),
    "casi-tuyo": ("Ya casi|es tuyo", "carousel", "umbreon,mew,charizard"),
    "aprobado": ("Pedido|aprobado", "fan", "hoopa,mew,charizard"),
    "en-argentina": ("Llegó a|Argentina", "conveyor", "mew,charizard,hoopa,reshiram"),
    "bienvenida": ("Bienvenido|a Crack", "carousel", "glaceon,reshiram,mew"),
}


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def generar(name, port):
    title, mode, items = PORTADAS[name]
    url = f"http://127.0.0.1:{port}/scripts/mail-gifs/portada.html?" + urlencode({"title": title, "mode": mode, "items": items})
    frames = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 540, "height": 620})
        page.goto(url, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        for i in range(round(page.evaluate("LOOP") * FPS)):
            page.evaluate(f"render({START[mode] + i / FPS})")
            frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
        browser.close()

    # Paleta común a todos los cuadros y sin dithering: planos limpios y menos peso.
    sample = frames[:: max(1, len(frames) // 10)]
    mosaic = Image.new("RGB", (540, 620 * len(sample)))
    for k, frame in enumerate(sample):
        mosaic.paste(frame, (0, 620 * k))
    palette = mosaic.quantize(colors=160, method=Image.Quantize.MEDIANCUT)
    out = FRONT / "public" / "mail" / f"{name}.gif"
    first, *rest = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
    first.save(out, save_all=True, append_images=rest, duration=1000 // FPS, loop=0, optimize=True, disposal=1)
    return f"{name}: {len(frames)} cuadros, {os.path.getsize(out) // 1024} KB"


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(FRONT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with ThreadPoolExecutor(3) as pool:
        for line in pool.map(lambda n: generar(n, server.server_port), sys.argv[1:] or list(PORTADAS)):
            print(line, flush=True)
    server.shutdown()

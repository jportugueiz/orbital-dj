"""Prepare the desktop DJ interface for the phone without loading LIVE."""
import re
import sys
from pathlib import Path

source, destination = map(Path, sys.argv[1:])
html = source.read_text(encoding="utf-8")
scripts = re.compile(r"<script\b[^>]*>.*?</script>", re.DOTALL | re.IGNORECASE)
def is_live_module(script):
    return ('btn=Bt("LIVE"' in script or 'window.ORB_LIVE_REVISION=' in script)

live = [m for m in scripts.finditer(html) if is_live_module(m.group())]
if len(live) != 2:
    raise SystemExit("Unexpected LIVE modules; check the desktop version.")
for match in reversed(live):
    html = html[:match.start()] + html[match.end():]
# On Android the next tap may arrive before the browser dispatches the close event.
for old, new in {'if(existente){existente.focus();return}': 'if(existente?.open){existente.focus();return}if(existente)existente.onclose?.()', 'dialog.onclose=()=>{observador.disconnect();': 'dialog.onclose=()=>{dialog.onclose=null;observador.disconnect();'}.items():
    if html.count(old) != 1:
        raise SystemExit("No se encontró el ciclo de cierre del banco de movimientos.")
    html = html.replace(old, new)
from runpy import run_path
html=run_path(str(Path(__file__).with_name("restricciones-movil.py")))["aplicar"](html)
mobile = Path(__file__).with_name("telefono.html").read_text(encoding="utf-8")
head, end = html.rsplit("</body>", 1)
html = head + mobile + "\n</body>" + end
destination.write_text(html, encoding="utf-8")

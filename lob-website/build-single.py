"""Baut aus index.html und drop.html je eine einzelne HTML-Datei mit allen Styles und Skripten darin.
Die Dateien in dist/ lassen sich per Doppelklick im Browser öffnen oder einfach weitergeben.
Nach Änderungen neu erzeugen:  python3 build-single.py"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / 'dist'
PAGES = {'index.html': 'lob-shop.html', 'drop.html': 'lob-drop.html'}


def inline(html: str) -> str:
    b64 = lambda f: base64.b64encode(f.read_bytes()).decode()
    # Schriften aus assets/fonts/ direkt in die Styles, damit auch offline und ohne Ordner alles gleich aussieht
    fonts = lambda t: re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,' + b64(ROOT / 'assets' / m[1]) + ')', t)
    css = lambda m: '<style>\n' + fonts((ROOT / m[1]).read_text(encoding='utf-8')) + '\n</style>'
    js = lambda m: '<script>\n' + (ROOT / m[1]).read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>'
    html = re.sub(r'<link rel="stylesheet" href="(assets/[^"]+\.css)">', css, html)
    html = re.sub(r'<script src="(assets/[^"]+\.js)"></script>', js, html)
    html = re.sub(r'<link rel="preload" href="assets/fonts/[^"]+"[^>]*>\n?', '', html)
    icon = {'.svg': 'image/svg+xml', '.png': 'image/png'}
    html = re.sub(r'href="(assets/(?:favicon\.svg|apple-touch-icon\.png))"', lambda m: 'href="data:' + icon[pathlib.Path(m[1]).suffix] + ';base64,' + b64(ROOT / m[1]) + '"', html)
    for src, dst in PAGES.items():
        html = re.sub(r'href="' + re.escape(src) + r'(#[^"]*)?"', lambda m, d=dst: f'href="{d}{m[1] or ""}"', html)
    # Fotos aus assets/img/ direkt einbetten, damit die Datei auch allein (per Doppelklick) alles zeigt
    def data_uri(m):
        f = ROOT / m[1]
        if not f.is_file():
            return m[0]
        mime = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}[f.suffix.lower()]
        return 'data:' + mime + ';base64,' + base64.b64encode(f.read_bytes()).decode()
    html = re.sub(r'(assets/img/[\w.-]+\.(?:jpe?g|png|webp))', data_uri, html)
    return html


OUT.mkdir(exist_ok=True)
for src, dst in PAGES.items():
    html = inline((ROOT / src).read_text(encoding='utf-8'))
    assert 'href="assets/' not in html and 'src="assets/' not in html, f'{src}: nicht alles eingebettet'
    (OUT / dst).write_text(html, encoding='utf-8')
    print(f'{dst}: {len(html.encode()) // 1024} KB')

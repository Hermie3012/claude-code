"""Baut aus index.html und drop.html je eine einzelne HTML-Datei mit allen Styles und Skripten darin.
Die Dateien in dist/ lassen sich per Doppelklick im Browser öffnen oder einfach weitergeben.
Nach Änderungen neu erzeugen:  python3 build-single.py"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / 'dist'
PAGES = {'index.html': 'lob-shop.html', 'drop.html': 'lob-drop.html'}


def inline(html: str) -> str:
    css = lambda m: '<style>\n' + (ROOT / m[1]).read_text(encoding='utf-8') + '\n</style>'
    js = lambda m: '<script>\n' + (ROOT / m[1]).read_text(encoding='utf-8').replace('</script', '<\\/script') + '\n</script>'
    html = re.sub(r'<link rel="stylesheet" href="(assets/[^"]+\.css)">', css, html)
    html = re.sub(r'<script src="(assets/[^"]+\.js)"></script>', js, html)
    for src, dst in PAGES.items():
        html = html.replace(f'href="{src}"', f'href="{dst}"')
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

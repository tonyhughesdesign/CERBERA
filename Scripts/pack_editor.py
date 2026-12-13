"""Pack the editor and its local fonts into one offline HTML file."""
from base64 import b64encode
from pathlib import Path
import re
import sys


root = Path(__file__).resolve().parents[1]
editor = root / 'Editor'


def font_url(match):
    font = (editor / 'fonts' / match[1]).read_bytes()
    return 'url("data:font/ttf;base64,' + b64encode(font).decode('ascii') + '")'


def pack():
    html = (editor / 'index.html').read_text(encoding='utf-8')
    css = (editor / 'studio.css').read_text(encoding='utf-8')
    js = (editor / 'studio.js').read_text(encoding='utf-8')
    css = re.sub(r'url\("fonts/([^/"]+\.ttf)"\)', font_url, css)
    # The packaged document uses no external scripts, stylesheets or font files.
    for original, packed in [
        ("script-src 'self'", "script-src 'unsafe-inline'"),
        ("style-src 'self' 'unsafe-inline'", "style-src 'unsafe-inline'"),
        ("font-src 'self' data: blob:", "font-src data: blob:"),
        ('<link rel="stylesheet" href="studio.css">', '<style>\n' + css + '</style>'),
        ('<script src="studio.js"></script>', '<script>\n' + js + '</script>'),
    ]:
        if html.count(original) != 1:
            raise ValueError(f'Expected a single {original} in Editor/index.html')
        html = html.replace(original, packed)
    return html


if __name__ == '__main__':
    dest = root / 'dist' / 'index.html' if len(sys.argv) == 1 else Path(sys.argv[1])
    if dest.resolve() == (editor / 'index.html').resolve():
        raise SystemExit('Choose an output path outside Editor.')
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(pack(), encoding='utf-8')

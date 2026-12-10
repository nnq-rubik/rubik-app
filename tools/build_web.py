"""Ghép mã nguồn trong src/ thành web/index.html (bản chạy trên GitHub Pages và trong app Android).
Chạy: python tools/build_web.py
"""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / 'src'
head = (src / 'head.html').read_text(encoding='utf-8')
body = (src / 'body.html').read_text(encoding='utf-8')
js = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['engine.js', 'lessons.js', 'texts.js', 'app.js'])
extra_head = ('<link rel="manifest" href="manifest.webmanifest">\n'
              '<meta name="theme-color" content="#060b1c">\n'
              '<link rel="icon" href="icons/icon-192.png">\n</head>')
head = head.replace('</head>', extra_head, 1)
sw = ("<script>try{if('serviceWorker' in navigator&&location.protocol==='https:')"
      "navigator.serviceWorker.register('sw.js')}catch(e){}</script>\n")
out = (head + body + '\n<script src="three.min.js"></script>\n<script>\n{\n' + js + '\n}\n</script>\n' + sw + '</body>\n</html>\n')
(root / 'web' / 'index.html').write_text(out, encoding='utf-8')
print('web/index.html', len(out), 'bytes')

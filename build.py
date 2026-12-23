"""Собирает dastan.html + styles.css + app.js + картинку в один файл index.html."""
import base64
img = 'data:image/webp;base64,' + base64.b64encode(open('assets/obito.webp', 'rb').read()).decode()
html = open('dastan.html', encoding='utf8').read()
assert html.count('<script') == 1, 'dastan.html должен быть исходником с одним <script src>'
css = open('styles.css', encoding='utf8').read().replace('url(assets/obito.webp)', f'url({img})')
js = open('app.js', encoding='utf8').read().replace('</script', '<\\/script')
html = html.replace('<link rel="preload" as="image" href="assets/obito.webp">\n', '')
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="app.js" defer></script>', '')
html = html.replace('src="assets/obito.webp"', f'src="{img}"')
html = html.replace('</body>', '<script>\n(() => {\n' + js + '\n})();\n</script>\n</body>')
assert html.count('<script') == 1 and 'assets/' not in html and 'app.js' not in html
for name in ('index.html', 'dastan-birthday.html'):
    open(name, 'w', encoding='utf8').write(html)
print('ok', len(html))

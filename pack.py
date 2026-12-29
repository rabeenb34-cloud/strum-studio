from pathlib import Path
import base64,re,subprocess
def encode(f):return base64.b64encode(Path(f).read_bytes()).decode()
subprocess.run(['node_modules/.bin/esbuild','src/worker.js','--bundle','--format=iife','--outfile=dist/tracker.js'],check=True)
w=Path('node_modules/@mediapipe/tasks-vision/wasm')
assets={'worker':'dist/tracker.js','model':'hand.task','js':w/'vision_wasm_internal.js','wasm':w/'vision_wasm_internal.wasm'}
tags=''.join(f'<script type="application/octet-stream" id="{k}">{encode(v)}</script>' for k,v in assets.items())
d=Path('dist/assets')
css=next(d.glob('*.css')).read_text()
for f in d.glob('*.woff2'):css=css.replace('/assets/'+f.name,'data:font/woff2;base64,'+encode(f))
js=next(d.glob('*.js')).read_text().replace('</script','<\\/script')
html=re.sub('<script.*?</script>','',Path('dist/index.html').read_text())
html=re.sub('<link rel="stylesheet".*?>',lambda m:'<style>'+css+'</style>',html)
html=html.replace('</body>',tags+'<script type="module">'+js+'</script></body>')
Path('dist/index.html').write_text(html)
Path('../Strum-Studio-Phase-2.html').write_text(html)

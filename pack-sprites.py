"""Rebuild file:// fallback after replacing the transparent WebP files."""
import base64, json, pathlib
root = pathlib.Path(__file__).parent
files = ['lera','nika','lera-sad','nika-sad','interiors','posters','lera-laugh','nika-laugh','staff']
sprites = {key:'data:image/webp;base64,'+base64.b64encode((root/(key+'.webp')).read_bytes()).decode() for key in files}
(root/'sprites.js').write_text('const embeddedSprites='+json.dumps(sprites)+';\n')

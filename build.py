from pathlib import Path
import json,base64
p=Path(__file__).parent
data=json.loads((p/'content.json').read_text())
(p/'content-data.js').write_text('window.BOUNOMICS_CONTENT = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
if __name__=='__main__':
 html=(p/'index.html').read_text()
 css=(p/'style.css').read_text()
 for path,mime in [('Nunito-Regular.ttf','font/ttf'),('Nunito-Bold.ttf','font/ttf')]:
  css=css.replace(path,'data:'+mime+';base64,'+base64.b64encode((p/path).read_bytes()).decode())
 js=(p/'app.js').read_text()
 for i in sorted({story["art"] for story in data["stories"]}):
  path=f'bite-{i}.jpg'
  js=js.replace(path,'data:image/jpeg;base64,'+base64.b64encode((p/path).read_bytes()).decode())
 html=html.replace('<link rel="stylesheet" href="style.css?v=storytime-2">','<style>'+css+'</style>').replace('<script src="content-data.js?v=storytime-2"></script>','<script>'+(p/'content-data.js').read_text()+'</script>').replace('<script src="app.js?v=storytime-2"></script>','<script>' +js+'</script>')
 (p.parent/'Bounomics_Bites_Preview.html').write_text(html)

from pathlib import Path
import json,base64,re
p=Path(__file__).parent
data=json.loads((p/'content.json').read_text())
(p/'content-data.js').write_text('window.BOUNOMICS_CONTENT = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
def file_bytes(path):
 f=p/path
 if not f.exists(): f=p/Path(path).name
 return f.read_bytes()
def inline():
 html=(p/'index.html').read_text()
 css=(p/'style.css').read_text()
 for path in ['Nunito-Regular.ttf','Nunito-Bold.ttf']:
  for match in re.findall(r'(?:assets/)?'+re.escape(path),css):
   css=css.replace(match,'data:font/ttf;base64,'+base64.b64encode(file_bytes(match)).decode())
 js=(p/'app.js').read_text()
 for i in sorted({story['art'] for story in data['stories']},reverse=True):
  for match in re.findall(r'(?:assets/)?bite-'+str(i)+r'\.jpg',js):
   js=js.replace(match,'data:image/jpeg;base64,'+base64.b64encode(file_bytes(match)).decode())
 html=re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">',lambda _: '<style>'+css+'</style>',html)
 html=re.sub(r'<script src="content-data\.js[^"]*"></script>',lambda _: '<script>'+(p/'content-data.js').read_text()+'</script>',html)
 html=re.sub(r'<script src="app\.js[^"]*"></script>',lambda _: '<script>'+js+'</script>',html)
 (p.parent/'Bounomics_Bites_Preview.html').write_text(html)
if __name__=='__main__': inline()

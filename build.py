from pathlib import Path
import base64,json,re
p=Path(__file__).parent
data=json.loads((p/'content.json').read_text())
(p/'content-data.js').write_text('window.BOUNOMICS_CONTENT = '+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n')
def data_uri(name,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((p/name).read_bytes()).decode()
def inline():
 html=(p/'index.html').read_text()
 css=(p/'style.css').read_text()
 for f in ['Nunito-Regular.ttf','Nunito-Bold.ttf']:
  css=css.replace(f,data_uri(f,'font/ttf'))
 js=(p/'app.js').read_text()
 art=[data_uri(s['artFile'],'image/jpeg') for s in data['stories']]
 js=re.sub(r'const ART_SRC=.*?;\n',lambda _: 'const ART_SRC='+json.dumps(art)+';\n',js,count=1)
 photo_manifest=p/'photo-art-manifest.json'
 if photo_manifest.exists():
  photo=json.loads(photo_manifest.read_text())
  sheets=[data_uri(z['file'],'image/webp') for z in photo['sheets']]
  js=re.sub(r'const PHOTO_SRC=.*?;',lambda _: 'const PHOTO_SRC='+json.dumps(sheets)+';',js,count=1)
 html=re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">',lambda _: '<style>'+css+'</style>',html)
 html=re.sub(r'<script src="content-data\.js[^"]*"></script>',lambda _: '<script>'+(p/'content-data.js').read_text()+'</script>',html)
 html=re.sub(r'<script src="app\.js[^"]*"></script>',lambda _: '<script>'+js+'</script>',html)
 (p.parent/'Bounomics_Bites_Preview.html').write_text(html)
if __name__=='__main__':inline()

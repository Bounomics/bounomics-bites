from pathlib import Path
import json,re,csv,collections,hashlib
p=Path(__file__).resolve().parent
econ=p.parent if (p.parent/'photo-art-manifest.json').exists() else p.parent/'bounomics-bites-hook-draft'
edata=json.loads((econ/'content.json').read_text())
ephoto=json.loads((econ/'photo-art-manifest.json').read_text())
photo_by_id={t['id']:t for t in ephoto['tiles']}
groups={'CIE':['Business environment','People','Marketing','Operations','Finance','External environment and strategy','People strategy','Marketing strategy','Operations strategy','Finance strategy'],'IGCSE':['Business activity','People','Marketing','Operations','Finance','External influences'],'IB':['Business management foundations','People','Finance','Marketing','Operations']}
refs=[];stories=[];used=set(); artmap=json.loads((p/'art-map.json').read_text()) if (p/'art-map.json').exists() else {}
# Every original row has an illustration chosen for its business context. Newly
# generated tiles take precedence. Alternate unique contextual photos are used where required.
similar={'new0':[6,24,131,133,36,164,177],'new1':[246,318,313,130,172],'new2':[86,110,155,156],'new3':[373,9,186,189,209,190],'new4':[193,321,181,188,334,364,365],'new5':[159,172,168,189,185,190,192,181],'new6':[93,59,260,263,35,259],'new7':[27,254,176,134,135],'new8':[263,176,250,331,127,212],'new9':[323,324,140,143,156],'new10':[143,140,156,324,9],'new11':[3,65,250,331,295],'new12':[99,100,102,121,64,67,173,162],'new13':[154,70,91,173,162,739],'new14':[372,105,106,108,293,108],'new15':[172,129,225,226,227,316,317]}
def original_photo(index):
 t=photo_by_id[edata['stories'][index]['id']]
 sh=ephoto['sheets'][t['sheet']]
 # all contact sheets are 4x4 square image grids (last sheet padded).
 return {'file':'../'+sh['file'],'row':t['row'],'column':t['column'],'cols':4,'rows':4,'source':'Existing Bounomics AI photograph'}
def photo(key,art):
 if key in artmap:
  d=artmap[key]; token=(d['file'],d['row'],d['column']);used.add(token);return d
 if art.startswith('new'):
  i=int(art[3:]);d={'file':'photo-art/business-01.webp','row':i//4,'column':i%4,'cols':4,'rows':4,'source':'Original AI photograph'}
  token=(d['file'],d['row'],d['column'])
  if token not in used:used.add(token);return d
  candidates=similar.get(art,[])
 else:
  idx=int(art);candidates=[idx]+list(range(max(0,idx-6),min(len(edata['stories']),idx+7)))
 for i in candidates+list(range(len(edata['stories']))):
  if i>=len(edata['stories']):continue
  d=original_photo(i);token=(d['file'],d['row'],d['column'])
  if token not in used:used.add(token);return d
 raise ValueError('art exhausted')
def ref_info(ref,concept,key):
 course,code=ref.split(':');hl=course=='IB' and code.endswith('H');code=code[:-1] if hl else code
 if course=='CIE': n=int(code.split('.')[0]);level='AS' if n<=5 else 'A2'
 elif course=='IGCSE':n=int(code.split('.')[0]);level='IGCSE'
 elif code.startswith('tool-'):n=0;level='HL' if hl else 'SL/HL'
 else:n=int(code.split('.')[0]);level='HL' if hl else 'SL/HL'
 parent='Toolkit' if n==0 else '.'.join(code.split('-focus-')[0].split('.')[:2])
 return {'course':course,'code':code,'group':'Business management toolkit' if n==0 else groups[course][n-1],'title':concept,'level':level,'bite':key,'parent':parent,**({'focus':True,'baseCode':code.split('-focus-')[0]} if '-focus-' in code else {})}
for l in (p/'stories.txt').read_text().splitlines():
 if not l or l.startswith('#'):continue
 key,maps,concept,title,beats,question,explain,correct,wrong1,wrong2,discussion,art=l.split('|')
 rs=[ref_info(r,concept,key) for r in maps.split(',')]
 refs.extend(rs)
 paragraphs=beats.split('~');assert len(paragraphs)>=3 and question.endswith('?')
 # Deterministic varying positions, no concept printed until optional reveal.
 opts=[correct,wrong1,wrong2];shift=len(stories)%3;opts=opts[shift:]+opts[:shift]
 answer=opts.index(correct)
 # Distinguish the story answer from the formal explanation. Both are narrated.
 resolution=correct+' '+explain.split('. ')[0].rstrip('.')+'.'
 s={'id':key,'topic':concept,'title':title,'description':paragraphs[0],'refs':[r['course']+':'+r['code'] for r in rs],'art':len(stories),'photo':photo(key,art),'minutes':2,'context':'Original hypothetical business case • illustrative figures','narrative':paragraphs,'scenes':[{'paragraphs':[b]} for b in paragraphs],'closingQuestion':question,'summary':{'title':concept,'context':'','followOn':correct.rstrip('.')+'.','explanation':explain,'takeaway':explain.split('. ')[0].rstrip('.')+'.'},'cards':[{'kind':'predict','title':question,'body':'Think back to the story.','options':opts,'correct':answer,'feedback':[('Correct. ' if i==answer else 'Not quite. ')+explain for i in range(3)]},{'kind':'discuss','title':'Think like a business leader','body':discussion,'takeaway':correct}],'prompts':{'IGCSE':'Explain your decision using a detail from the case.','CIE':'Analyse one consequence for the business and justify your decision using the case.','IB':'Evaluate your decision from the perspective of at least two stakeholders; connect it to change, creativity, ethics or sustainability where relevant.'}}
 stories.append(s)
def sort_key(r):
 course={'IGCSE':0,'CIE':1,'IB':2}[r['course']]
 raw=r['code'];base=raw.split('-focus-')[0]
 nums=tuple(map(int,base.split('.'))) if re.fullmatch(r'\d+(?:\.\d+)*',base) else (99,)
 return (course,nums,r.get('focus',False),raw)
refs.sort(key=sort_key)
assert len(set((r['course'],r['code']) for r in refs))==len(refs)
assert len(set((s['photo']['file'],s['photo']['row'],s['photo']['column']) for s in stories))==len(stories)
data={'version':'business-1','scope':'Cambridge 9609 (2026–2028 and 2029); Cambridge IGCSE 0264 (2027–2029); IB Business Management (first assessment 2024). Official numbered subsections and numbered IB topics plus local focused links and toolkit identifiers. Lesson introductions, not exhaustive teaching resources.','sources':{'cambridge':'https://www.cambridgeinternational.org/Images/764399-2029-syllabus.pdf','cambridgeCurrent':'https://www.cambridgeinternational.org/Images/697371-2026-2028-syllabus.pdf','igcse':'https://www.cambridgeinternational.org/Images/718123-2027-2029-syllabus.pdf','ib':'https://www.ibo.org/globalassets/new-structure/programmes/dp/pdfs/business-management-sl-subject-brief-en.pdf','toolkit':'https://www.ibbusinessmanagement.com/ib-business-management-toolkit.html'},'stories':stories,'syllabus':refs,'aliases':{}}
(p/'content.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
(p/'content-data.js').write_text('window.BOUNOMICS_CONTENT = '+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+';\n')
with (p/'embed-links.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['qualification','level','code','concept','Bite title','embed URL'])
 for r in refs:w.writerow([r['course'],r['level'],r['code'],r['title'],next(s['title'] for s in stories if s['id']==r['bite']),'https://bounomics.github.io/bounomics-bites/business/?embed=1&unit='+r['course']+':'+r['code']])
print('Stories',len(stories),'Mappings',len(refs),collections.Counter(r['course'] for r in refs),'Unique photos',len(used))

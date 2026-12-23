from pathlib import Path
import json, re
root=Path(__file__).resolve().parent
def read(file):return (root/file).read_text(encoding='utf-8')
def data(name):return read('data/'+name+'.txt').strip().splitlines()
lib=json.loads(read('data/kitaplik.json'))
cards=lib['cards']
for card,line in zip(cards,data('base'),strict=True):
 terms,first,second=line.split('|')
 card.update(terms=terms.split(','),phrases=[first,second])
 card.pop('example')
for line in data('extra'):
 if line.startswith('#'):
  group,refs,fields,limit=line[1:].split('|')
  continue
 name,terms,ask,first,second=line.split('|')
 cards.append(dict(id='K%02d'%(len(cards)+1),group=group,name=name,terms=terms.split(','),ask=ask,limit=limit,refs=refs.split(),fields=fields.split(','),phrases=[first,second]))
# Yayımlanmış raporlardan çevrilen kartlar. quotes[i], phrases[i] cümlesinin rapordaki özgün ifadesidir.
sources=json.loads(read('data/rapor-kaynaklari.json'))
key={s.pop('key'):s['id'] for s in sources}
for line in data('rapor-kartlari'):
 if line.startswith('# '):continue
 if line.startswith('#'):
  group,name,terms=line[1:].split('|')
  cards.append(dict(id='K%02d'%(len(cards)+1),group=group,name=name,terms=terms.split(','),refs=[],phrases=[],quotes=[]))
  continue
 source,text,quote=line[1:].split('|');c=cards[-1]
 c['phrases'].append(text);c['quotes'].append(dict(ref=key[source],text=quote))
 if key[source] not in c['refs']:c['refs'].append(key[source])
extra_terms={'Ritim ve müzik':['müzik','müziğ','tempo tut','ritme'],'Bağcık':['ayakkabı bağı','ayakkabısının bağ','ayakkabı bağla','ayakkabı ipi'],'Görsel program':['resimli liste','resimli sıra','görsel sıra','rutin kartı'],'Yardım talebi':['yardımcı olur','yardım eder','destek istedi','yardım istiyor','yardım taleb'],'Tuvalet ihtiyacını iletme':['lazımlığa git','tuvaleti geldi','tuvalet kartı','tuvalete ihtiyaç'],'Saç bakımı':['taran','tararken','tarama','saçını','taradı'],'Boncuk dizme':['boncuğ'],'Yiyecekle etkileşim':['lokmayı','dilimini','yiyeceğ'],'Topu karşılama':['topu yakala','topu aldı'],'Ayakkabı yönü':['ayakkabının yönü']}
for c in cards:
 c['terms']=list(dict.fromkeys(c['terms']+extra_terms.get(c['name'],[])))
lib['refs'] += [
 dict(id='N1',name='Evelina London NHS • Günlük etkinlikler',note='Görevi, katılımı ve çevreyi birlikte kaydet.',url='https://www.evelinalondon.nhs.uk/our-services/community/community-occupational-therapy/overview.aspx'),
 dict(id='N2',name='NELFT NHS • Öz bakım',note='Giyinme, tuvalet ve yemek adımlarını ayrı tut.',url='https://www.nelft.nhs.uk/what-we-can-help-with/'),
 dict(id='N3',name='Bridgewater NHS • İnce motor etkinlikler',note='Araç kullanımı ve küçük nesne hareketlerine ilişkin gözlem alanları.',url='https://bridgewater.nhs.uk/wp-content/uploads/2025/04/Fine-motor-General-advice-Childrens-Occupational-Therapy.pdf')] + json.loads(read('data/refs-ek.json')) + sources
assert len(cards)==len(set(c['name'] for c in cards))==287
assert len(set(x for c in cards for x in c['phrases']))==sum(len(c['phrases']) for c in cards)==525
assert all(set(c['refs'])<={s['id'] for s in lib['refs']} for c in cards)
cases=[]
for line in data('cases'):
 if line.startswith('#'):
  kind=line[1:]; continue
 name,age,history,obs,priority,expected,keep,reject=line.split('|')
 i=len(cases)
 record=dict(kind=kind,age=age,code='P-'+str(i+1).zfill(2),history=history,obs=obs,priority=priority)
 if 10<=i<20:
  task,unit,v1,v2,s1,s2,side,surface,protocol,prior,target=data('measures')[i-10].split('|')
  a=dict(task=task,unit=unit,value=v1,support=s1,side=side,surface=surface,method=protocol)
  b={**a,'value':v2,'support':s2}
  if i==12:b['side']='Sol'
  if i==17:a['surface']=''
  record.update(prior=prior,measure=True,left=a,right=b,target=target)
 if i>=20:
  record['reason'],record['follow']=data('closing')[i-20].split('|')
 cases.append(dict(name=name,record=record,expected=expected,keep=keep,reject=reject))
assert len(cases)==30
for c in cases:assert c['expected'] in {r['name'] for r in cards},c['expected']
lib.pop('cases')
lib['version']='0.8'
lib['use']='Kurgusal eğitim örnekleri. Raporlardan çevrilen kartlar dışında kart, soru ve cümleler tasarım önerisidir. Uzman doğrulaması yapılmadı.'
def papers():
 # Sayfaya yalnızca kullanılan alanlar girer. Kanıt türü PubMed yayın türünden gelir.
 kinds=[('Meta-analiz',{'Meta-Analysis'}),('Sistematik derleme',{'Systematic Review'}),('Kılavuz',{'Practice Guideline','Guideline','Consensus Statement'}),('Derleme',{'Review','Scoping Review'}),('Randomize çalışma',{'Randomized Controlled Trial'}),('Olgu sunumu',{'Case Reports'})]
 out=[]
 for p in json.loads(read('data/yayinlar.json')):
  t=set(p['types']);kind='Çalışma planı' if 'Clinical Trial Protocol' in t or re.search(r'\bprotocol (for|of)\b|study protocol|: protocol',p['title'],re.I) else next((k for k,v in kinds if t&v),'')
  out.append({**{k:p[k] for k in ['pmid','doi','pmc','title','author','year','journal','topics']},'kind':kind,'more':p['n']>1})
 # Kanıtı toplu gören yayınlar önce, her grupta yeniden eskiye.
 return sorted(out,key=lambda p:(p['kind'] not in ('Meta-analiz','Sistematik derleme','Kılavuz'),-int(p['year'] or 0)))
def encode(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
(root/'library.json').write_text(json.dumps(lib,ensure_ascii=False,indent=2))
(root/'examples.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2))
if (root/'index.html').exists():
 payload=dict(**lib,reportCases=json.loads(read("data/reportCases.json")),examples=[dict(name=c['name'],record=c['record']) for c in cases],papers=papers())
 out=read('index.html').replace('/*STYLE*/',read('style.css')).replace('/*PAYLOAD*/',encode(payload)).replace('/*APP*/','\n'.join(read(f+'.js') for f in ['engine','language','guard','clinical','synthesis','ai','compose','word','sablon','uzun','app']))
 (root/'Salincak-Hibrit.html').write_text(out,encoding='utf-8')
 (root/'docs').mkdir(exist_ok=True)
 (root/'docs/index.html').write_text(out,encoding='utf-8')

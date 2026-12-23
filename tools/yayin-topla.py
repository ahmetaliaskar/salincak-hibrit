"""PubMed'den çocuk ergoterapisi yayınlarını toplar ve data/yayinlar.json dosyasını yeniler.
Kullanım: python3 tools/yayin-topla.py
Mevcut kayıtlar korunur ve üst verileri tazelenir. Geri çekilmiş yayınlar ile çocuklarla ilgisi görünmeyen yeni kayıtlar alınmaz.
Özet metinleri saklanmaz; site özeti istendiğinde PubMed'den okur."""
import collections, json, re, time, concurrent.futures as cf, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/yayinlar.json'
API = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
KID = '(child*[tiab] OR preschool*[tiab] OR pediatric*[tiab] OR paediatric*[tiab] OR toddler*[tiab] OR infant*[tiab] OR adolescen*[tiab])'
OT = '("occupational therap*"[tiab] OR "occupational therapy"[mh] OR "sensory integration"[tiab])'
NDD = '(autis*[tiab] OR "cerebral palsy"[tiab] OR "developmental coordination"[tiab] OR ADHD[tiab] OR "Down syndrome"[tiab] OR "developmental dis*"[tiab] OR "sensory processing"[tiab])'
# konu, sorgu, en çok kayıt
Q = [
 ('ASI', f'("sensory integration"[ti] OR "Ayres Sensory Integration"[tiab]) AND {KID}', 160),
 ('ASI', f'("sensory integration therapy"[tiab] OR "sensory-based intervention*"[tiab] OR "sensory intervention*"[tiab]) AND {KID}', 100),
 ('Duyusal özellikler', f'("sensory processing"[ti] OR "sensory modulation"[ti] OR "sensory reactivity"[ti] OR "sensory over-responsivity"[tiab]) AND {KID}', 140),
 ('Duyusal özellikler', f'("tactile defensiveness"[tiab] OR "auditory hypersensitivity"[ti] OR "sound sensitivity"[ti] OR "vestibular"[ti] OR proprioception[ti]) AND {KID} AND ({OT} OR {NDD})', 90),
 ('Praksis', f'(praxis[ti] OR dyspraxia[ti] OR "motor planning"[ti] OR imitation[ti]) AND {KID} AND ({OT} OR {NDD})', 90),
 ('Praksis', f'"developmental coordination disorder"[ti] AND {KID} AND (intervention*[tiab] OR participation[tiab] OR "occupational therap*"[tiab])', 110),
 ('Denge', f'("postural control"[ti] OR balance[ti] OR "core stability"[ti]) AND {KID} AND {NDD}', 80),
 ('El kullanımı', f'("fine motor"[ti] OR bimanual[ti] OR "hand function"[ti] OR "in-hand manipulation"[tiab] OR "visual-motor integration"[ti]) AND {KID} AND ({OT} OR {NDD})', 120),
 ('Yazı', f'(handwriting[ti] OR "pencil grasp"[tiab] OR "pencil grip"[tiab] OR dysgraphia[ti]) AND {KID}', 110),
 ('Giyinme', f'("self-care"[ti] OR dressing[ti] OR "daily living"[ti] OR "activities of daily living"[ti]) AND {KID} AND ({OT} OR {NDD})', 90),
 ('Beslenme', f'("food selectivity"[tiab] OR "mealtime*"[ti] OR "feeding difficult*"[ti] OR "feeding problem*"[ti] OR "picky eating"[ti]) AND {KID} AND ({OT} OR {NDD} OR sensory[tiab])', 110),
 ('Uyku', f'(sleep[ti] OR bedtime[ti]) AND {KID} AND ({OT} OR "sensory processing"[tiab] OR "weighted blanket*"[tiab])', 70),
 ('Tuvalet', f'(toileting[tiab] OR "toilet training"[tiab]) AND {KID} AND ({OT} OR {NDD})', 60),
 ('Oyun', f'(play[ti] OR playfulness[ti] OR playground*[ti]) AND {KID} AND {OT}', 110),
 ('Okul', f'(school*[ti] OR classroom*[ti] OR teacher*[ti]) AND {KID} AND {OT}', 130),
 ('Aile ve hedef', f'(coaching[ti] OR "family-cent*"[ti] OR "goal attainment"[tiab] OR "goal setting"[ti] OR parent*[ti] OR caregiver*[ti]) AND {KID} AND {OT}', 130),
 ('Değerlendirme', f'("Sensory Profile"[tiab] OR "Sensory Processing Measure"[tiab] OR "Evaluation in Ayres Sensory Integration"[tiab] OR "Sensory Integration and Praxis Tests"[tiab]) AND {KID}', 120),
 ('Değerlendirme', f'(reliability[ti] OR validity[ti] OR psychometric*[ti]) AND {KID} AND {OT}', 90),
 ('Türkiye', f'(Turkey[ad] OR Türkiye[ad] OR Turkiye[ad] OR Turkish[tiab]) AND {KID} AND ({OT} OR "sensory processing"[tiab] OR "sensory integration"[tiab])', 160),
 ('Raporlama', f'("clinical reasoning"[tiab] OR documentation[ti] OR "practice guideline*"[ti]) AND {KID} AND {OT}', 50),
 ('Otizm', f'autis*[ti] AND {KID} AND {OT}', 160),
 ('DEHB', f'(ADHD[ti] OR "attention deficit"[ti]) AND {KID} AND ({OT} OR "sensory processing"[tiab])', 90),
 ('Serebral palsi', f'"cerebral palsy"[ti] AND {KID} AND {OT}', 110),
 ('Down sendromu', f'"Down syndrome"[ti] AND {KID} AND ({OT} OR "daily living"[tiab] OR "fine motor"[tiab] OR "sensory processing"[tiab])', 50),
 ('Prematüre ve erken müdahale', f'("early intervention"[ti] OR preterm[ti] OR premature[ti]) AND {KID} AND {OT}', 90),
 ('Yürütücü işlevler', f'("executive function*"[tiab] OR "self-regulation"[ti] OR "emotion regulation"[ti] OR "Cognitive Orientation to daily Occupational Performance"[tiab]) AND {KID} AND {OT}', 90),
 ('Çevre ve katılım', f'(participation[ti] OR environment*[ti] OR leisure[ti]) AND {KID} AND {OT}', 120),
 ('Uzaktan destek ve teknoloji', f'(telehealth[ti] OR telerehabilitation[ti] OR "assistive technology"[ti] OR "virtual reality"[ti] OR robot*[ti]) AND {KID} AND {OT}', 80),
]
def get(name, **p):
    p['tool'] = 'reading-index'
    body = urllib.parse.urlencode(p).encode()
    for n in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + name, body), timeout=60) as r:
                data = r.read()
            time.sleep(.4); return data
        except Exception as e:
            err = e; time.sleep(2 * (n + 1))
    raise SystemExit(f'PubMed yanıt vermedi: {err}')
def text(el): return re.sub(r'\s+', ' ', ''.join(el.itertext())).strip() if el is not None else ''
# Geçmişteki elle derlenen arama etiketleri korunur.
old = {p['pmid']: p for p in json.loads(OUT.read_text('utf-8'))}
topics = collections.defaultdict(list)
for k, p in old.items(): topics[k] += p['topics']
for topic, q, cap in Q:
    r = json.loads(get('esearch.fcgi', db='pubmed', retmode='json', retmax=cap, sort='relevance', term=f'({q}) AND hasabstract AND 1995:2026[dp]'))['esearchresult']
    if r.get('errorlist', {}).get('phrasesnotfound'): print('  bulunamayan ifade:', r['errorlist']['phrasesnotfound'])
    for i in r['idlist']:
        if topic not in topics[i]: topics[i].append(topic)
    print(f"{topic:30} {r['count']:>6} sonuç, {len(r['idlist'])} alındı")
kid = re.compile(r'\b(child|preschool|p(a)?ediatric|toddler|infan|adolescen|kindergar|pupil|student|school|youth|neonat|preterm|bab(y|ies)|boys|girls|young people)', re.I)
# Beyin mekanizması, ilaç ve laboratuvar çalışmaları; özette ergoterapi geçmiyorsa alınmaz.
off = re.compile(r'cortex|cortical|brain|neural|neuro(n|imag|physiol|chem|bio)|\bgen(e|es|etic|ome|omic)|\b(mice|mouse|rats?)\b|fMRI|\bMRI\b|\bEEG\b|electroenceph|event-related|excitation|transcranial|stimulation|ketogenic|botulinum|toxin|methylphenidate|melatonin|\bdrug|surg|migraine|epilep|microbio|metabol|vaccin|cochlear implant', re.I)
ot_words = re.compile(r'occupational therap|sensory integration', re.I)
bad_types = {'Retracted Publication', 'Retraction of Publication', 'Published Erratum', 'Expression of Concern', 'Comment', 'Letter', 'Editorial', 'News'}
out, skipped = [], collections.Counter()
ids = list(topics)
with cf.ThreadPoolExecutor(3) as ex:
    pages = list(ex.map(lambda s: get('efetch.fcgi', db='pubmed', retmode='xml', id=','.join(ids[s:s+200])), range(0, len(ids), 200)))
for page in pages:
    root = ET.fromstring(page)
    for a in root.findall('PubmedArticle'):
        m = a.find('MedlineCitation'); art = m.find('Article'); pmid = text(m.find('PMID'))
        types = [text(t) for t in art.findall('PublicationTypeList/PublicationType')]
        # Geri çekilen yayın, tür listesine yansımadan önce bağlantı olarak görünebilir.
        if any(c.get('RefType') == 'RetractionIn' for c in m.iter('CommentsCorrections')): types.append('Retracted Publication')
        hit = bad_types & set(types)
        if hit and (pmid not in old or 'Retracted Publication' in hit): skipped[sorted(hit)[0]] += 1; continue
        title = text(art.find('ArticleTitle')); abstract = ' '.join(text(x) for x in art.findall('Abstract/AbstractText'))
        mesh = [text(d) for d in m.iter('DescriptorName')]
        if pmid not in old:
            if not title or not abstract: skipped['başlık/özet yok'] += 1; continue
            if not kid.search(title) and not ({'Child', 'Child, Preschool', 'Infant', 'Adolescent'} & set(mesh)) and len(kid.findall(abstract)) < 2: skipped['çocuk odaklı değil'] += 1; continue
            if re.match(r'(correction|corrigendum|erratum|response) ', title, re.I): skipped['düzeltme/yanıt'] += 1; continue
            if off.search(title) and not ot_words.search(title + ' ' + abstract): skipped['ergoterapiyle ilgisi zayıf'] += 1; continue
        d = {x.get('IdType'): text(x) for x in a.findall('PubmedData/ArticleIdList/ArticleId')}
        year = text(art.find('Journal/JournalIssue/PubDate/Year')) or (re.search(r'\d{4}', text(art.find('Journal/JournalIssue/PubDate/MedlineDate'))) or [''])[0]
        author = art.find('AuthorList/Author'); author = text(author.find('LastName')) or text(author.find('CollectiveName')) if author is not None else ''
        t = title.lower()
        for name, rx in (('Otizm', r'autis'), ('DEHB', r'adhd|attention.deficit'), ('Serebral palsi', r'cerebral palsy'), ('Down sendromu', r'down syndrome')):
            if re.search(rx, t) and name not in topics[pmid]: topics[pmid].append(name)
        out.append(dict(pmid=pmid, doi=d.get('doi', ''), pmc=d.get('pmc', ''), title=title, author=author, year=year,
            journal=re.sub(r' : .*| \(.*\)$', '', text(art.find('Journal/Title'))), types=types, topics=topics[pmid],
            lang=text(art.find('Language')), n=len(art.findall('AuthorList/Author'))))
out.sort(key=lambda p: (-int(p['year'] or 0), p['title']))
OUT.write_text('[\n' + ',\n'.join(json.dumps(p, ensure_ascii=False, separators=(',', ':')) for p in out) + '\n]\n', 'utf-8')
print(f'\nYazıldı {len(out)} · önceki {len(old)} · eskilerden düşen {[k for k in old if k not in {p["pmid"] for p in out}]} · atlanan {dict(skipped)}')

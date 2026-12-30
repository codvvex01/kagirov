"""Additional curated exercises. No combinatorial generation. Preserve all prior IDs."""
import re, json, hashlib, subprocess
from pathlib import Path
from collections import Counter
def extend(rows,tech,gear,groups,mus,measure,cat,fed,media,wu):
    assert subprocess.check_output(['git','-C',wu,'rev-parse','HEAD']).decode().strip()=='02e4fd1a676455a4a7624d8d2d96cb8e2fd59e70'
    assert not subprocess.check_output(['git','-C',wu,'status','--porcelain'])
    root=Path('tools/library')
    gear.update(pool='Бассейн',sand='Мешок с песком',stone='Атласный камень',log='Бревно',mat='Коврик',foam='Массажный ролл',pvc='Гимнастическая палка',tire='Покрышка',rope='Канат',bag='Боксёрский мешок',pads='Слайдеры',wall='Стена',partner='Партнёр',stick='Булавы',steps='Ступени',yoke='Коромысло',surf='Балансировочная платформа',hurdle='Барьеры',disc='Диск для скольжения',handle2='D-рукоять',awbelt='Петля для армрестлинга',awtable='Стол для армрестлинга',camber='Изогнутый гриф',ski='Лыжный эргометр',vest='Жилет с отягощением',par='Паралетсы',bench='Скамья',rackpull='Рама',anchor='Якорь для резины',club='Булава',post='Вертикальная опора',sledleg='Платформа',abc='Петли для пресса',dipbelt='Пояс для отягощений',swiss='Швейцарский гриф',bolster='Валик',blocks='Блоки для йоги')
    gear.update(bosu='Платформа BOSU',armerg='Ручной эргометр')
    mus['hipflex']='Сгибатели бедра'
    groups['hipflex']='Ноги'
    credits=json.load(open('library/media.json'))['sources']
    old=set(x['source'] for x in rows)
    keep=set()
    def unique(uid,name,en,f,primary,tools,mode,level,cue,source=None,origin=None,more=None):
        nonlocal rows
        p,*rest=primary.split(':')
        pri=p.split('+')
        sec=rest[0].split('+') if rest else []
        t=tools.split('+')
        assert all(m in mus for m in pri+sec) and all(k in gear for k in t) and mode in measure and f in tech,(name,f,t,pri,sec)
        category=next((k for k,v in cat.items() if f in v.split()),'Силовые')
        if f in ('yoga','stretch','smr','mob'):category='Мобильность'
        if f in ('swim','cardio','sprint','boxing','drill'):category='Кардио'
        if f in ('arm','table'):category='Армрестлинг'
        if f in ('carry','gripwork'):category='Сила хвата'
        if category=='Силовые' and mode=='b' and t[0] in ('bw','bar','bars','ring','par','wall','trx'):category='Калистеника'
        row=dict(id=uid,name=name,en=en,aliases=[],family=f,category=category,group=groups[pri[0]],primary=pri,secondary=sec,tools=t,level=int(level),mode=measure[mode],one=bool(re.search(r'одн(ой|им|у|ом)|поперемен|на одной|поочерёд|одноруч|one.arm|single.leg',name+' '+en,re.I)),kind='isolation' if f in 'curl extension fly calf wrist cup flex knee front lateral reverse'.split() else None,home=set(t)<={'bw','wall','chair','mat','band','towel','db','bell','foam','book','ball','pvc','fit'},posture=next((p for p in ['сидя','стоя','лёжа','в висе','в наклоне','с колен'] if p in name.lower()),None),grip=next((p for p in ['узким','широким','обратным','нейтральным','сверху','разнохватом'] if p in name.lower()),None),source=source,media=None)
        if cue:row['cue']=cue
        if origin:row['wu']=origin
        if more:row.update(more)
        rows.append(row)
    for s in (root/'new-tech.txt').read_text().splitlines():
        if s:
            k,*v=s.split('|')
            assert len(v)==4 and k not in tech,k
            tech[k]=v
    for s in (root/'poses.txt').read_text().splitlines():
        if s and not s.startswith('#'):
            a,name,cue=s.split('|')
            key,*ms=a.split()
            en=credits[key]['title']
            model='yoga'
            unique('kg-pose-'+en,name,en.replace('-',' ').title(),model,'+'.join(ms),'bw','t',3 if key in ['y68','y75','y83','y140','y147','y178','y226','y280'] else 2,cue)
    for file in ['extra.txt','variants.txt','more.txt']:
        for s in (root/file).read_text().splitlines():
            if not s or s.startswith('#'):continue
            if s.startswith('@'):
                group=s[1:].split()
                continue
            label,*parts=s.split('|')
            key,name=label.split(' ',1)
            ref,_,custom=key.partition('/')
            origin=source=None
            if ref.isdigit():
                e=fed[int(ref)]
                source=e['id'];en=e['name']
                assert source not in old and source not in keep,s
                keep.add(source)
                uid='fed-'+hashlib.sha256(source.encode()).hexdigest()[:16]
            elif ref.startswith('+'):
                origin=ref[1:]
                en=json.load(open(wu/'locales/en/exercises'/(origin+'.json')))['name']
                uid='wu-'+origin
            else:
                uid='kg-'+ref;en=parts.pop(0)
            if custom:uid='kg-'+custom
            unique(uid,name,en,*group,parts[0] if parts else '',source,origin)
    for s in (root/'cues.txt').read_text().splitlines():
        if s:
            name,cue=s.split('|')
            next(x for x in rows if x['name']==name)['cue']=cue
    for x in rows:
        key='ref-'+x['id']
        if key in media:
            if x['media']:x['art']=x['media']
            x['media']=key
            x['photo']=credits[media[key][0]['ref']]['kind']
    missing=set(k[4:] for k in media if k.startswith('ref-'))-set(x['id'] for x in rows)
    assert not missing,missing
    names=Counter(re.sub('[^а-яa-z0-9]','',x['name'].lower().replace('ё','е')) for x in rows)
    assert max(names.values())==1,[k for k,v in names.items() if v>1]
    excluded={int(k):v for k,v in (s.split(' ',1) for s in (root/'excluded.txt').read_text().splitlines() if s)}
    audit=[]
    for i,e in enumerate(fed):
        if e['id'] in old:continue
        reason='добавлено' if e['id'] in keep else excluded.get(i,'отложено до индивидуальной проверки техники и инвентаря')
        audit.append(f"{i}\t{e['name']}\t{reason}")
    (root/'review.tsv').write_text('index\tname\tstatus\n'+'\n'.join(audit)+'\n')
    assert len(audit)==448
    print('admitted',len(keep))

"""Compile reviewed selections against immutable input. Never use row order as identity."""
from pathlib import Path
import json,re,sys,hashlib,subprocess
from collections import Counter
sha='a304abf2afcf2d2e89db658431f2a1ae52b5ebf1'
root=Path(sys.argv[1])
assert subprocess.check_output(['git','-C',root,'rev-parse','HEAD']).decode().strip()==sha
fed=json.loads(subprocess.check_output(['git','-C',root,'show',sha+':dist/exercises.json']))
out=Path('library')
media=json.loads((out/'media.json').read_text())['frames']
def pairs(s):return dict(x.split(':',1) for x in s.split('|'))
gear=pairs('bb:Штанга|db:Гантели|bw:Собственный вес|bell:Гиря|band:Резинки|cable:Блок|ez:EZ-гриф|machine:Тренажёр|fit:Фитбол|plate:Блины|flat:Горизонтальная скамья|inc:Наклонная скамья|dec:Скамья с отрицательным наклоном|bars:Брусья|ring:Кольца|trx:TRX|bar:Турник|grav:Гравитрон|chain:Цепи|board:Брусок|rack:Стойки|lever:Рычажный тренажёр|chest:Тренажёр для жима от груди|pec:Peck Deck|cross:Кроссовер|low:Нижний блок|high:Верхний блок|cord:Канатная рукоять|shoulder:Тренажёр для плеч|landmine:Landmine|rev:Обратная бабочка|vbar:V-рукоять|tbar:Т-гриф|scott:Скамья Скотта|wbar:W-гриф|box:Тумба|chair:Стул|hack:Гакк-тренажёр|vs:V-Squat|ss:Super Squat|belt:Belt Squat|safety:Safety Squat Bar|lp:Жим ногами|hlp:Горизонтальный жим ногами|ext:Разгибание ног|prone:Сгибание ног лёжа|seated:Сгибание ног сидя|standing:Сгибание ног стоя|trap:Трэп-гриф|axle:Толстый гриф|hyper:Гиперэкстензия|ghd:GHD|calf:Тренажёр для икр|wheel:Ролик для пресса|strap:Ремень|aw:Армрестлинговый блок|hammer:Молоток|handle:Толстая рукоять|pinch:Щипковый блок|book:Книга|towel:Полотенце|farmer:Рукояти фермера|spring:Кистевой эспандер|ball:Мяч|treadmill:Беговая дорожка|pack:Рюкзак|bike:Велосипед|cycle:Велотренажёр|rec:Горизонтальный велотренажёр|air:Аэробайк|cone:Конусы|jump:Скакалка|rower:Гребной тренажёр|smith:Машина Смита|olympic:Олимпийская штанга|adjust:Регулируемый блок|med:Медбол|ell:Эллипс|stairs:Степпер|ropes:Канаты|sled:Сани|roller:Кистевой роллер')
types=dict(zip('barbell,dumbbell,body only,kettlebells,bands,cable,e-z curl bar,machine,exercise ball,medicine ball'.split(','),'bb db bw bell band cable ez machine fit med'.split()))
groups={}
mus={}
for line in """Грудь pecs:Большая грудная|upper:Верх груди|stern:Грудинно-рёберная часть|minor:Малая грудная
Спина lats:Широчайшие|back:Ромбовидные и средняя трапеция|traps:Верх трапеции|lower:Разгибатели спины|lowertrap:Низ трапеции|teres:Большая круглая
Плечи delts:Дельтовидная|mid:Средняя дельта|front:Передняя дельта|rear:Задняя дельта|cuff:Ротаторная манжета
Бицепс bi:Бицепс плеча|brach:Плечевая мышца|longbi:Длинная головка бицепса|shortbi:Короткая головка бицепса
Трицепс tri:Трицепс плеча|longtri:Длинная головка трицепса|medtri:Медиальная головка трицепса|lattri:Латеральная головка трицепса
Предплечья fore:Мышцы предплечья|radial:Плечелучевая мышца|flex:Сгибатели кисти|extens:Разгибатели кисти|fingers:Сгибатели пальцев|fingext:Разгибатели пальцев|pron:Пронаторы|sup:Супинаторы|deviate:Лучевые сгибатели и разгибатели кисти
Ноги quad:Квадрицепс|rect:Прямая мышца бедра|latquad:Латеральная широкая|medquad:Медиальная широкая|inter:Промежуточная широкая|ham:Задняя поверхность бедра|fem:Двуглавая мышца бедра|semit:Полусухожильная|semim:Полуперепончатая|add:Приводящие бедра|abd:Отводящие бедра
Икры calves:Икроножная|soleus:Камбаловидная|tib:Передняя большеберцовая|feet:Мышцы стопы
Ягодицы glute:Большая ягодичная|glmed:Средняя ягодичная|glmin:Малая ягодичная
Корпус abs:Прямая мышца живота|obl:Косые мышцы живота|trans:Поперечная мышца живота|ql:Квадратная мышца поясницы|core:Кор|serr:Передняя зубчатая
Шея neck:Мышцы шеи""".splitlines():
    group,line=line.split(' ',1)
    for k,v in pairs(line).items():groups[k]=group;mus[k]=v
sourceMus=dict(zip('chest,lats,middle back,traps,lower back,shoulders,biceps,triceps,forearms,quadriceps,hamstrings,adductors,abductors,calves,glutes,abdominals,neck'.split(','),'pecs lats back traps lower delts bi tri fore quad ham add abd calves glute abs neck'.split()))
measure=pairs('b:body|w:weight|extra:extra|t:time|tw:timeWeight|d:distance|dw:distanceWeight|assist:assist')
target=pairs('lateral:mid|front:front|over:front|reverse:rear|vertical:lats|pull:lats|row:back|inverted:back|shrug:traps|extension:tri|knee:quad|flex:ham|bridge:glute|adduct:add|abduct:glmed|swing:glute|plank:core|roll:abs|turn:obl|side:obl|pronate:pron|supinate:sup|cup:flex|wrist:extens|external:cuff|internal:cuff|scappull:lowertrap|face:rear|latstraight:lats|roller:fore|fingerflex:fingers|riser:deviate|pinch:fingers|hang:fingers|farmer:fingers|quadstretch:quad|hamstretch:ham|calfstretch:calves')
cat=pairs('Армрестлинг:pronate supinate riser armhold cup wrist|Сила хвата:pinch hold hang farmer grip fingers fingerflex roller|Кардио:run walk cycle rope rowing elliptical interval jack burpee climb ropewave|Мобильность:circle hamstretch quadstretch calfstretch cat child neck rotation ankle hips hipstretch balance|Калистеника:push dip pull inverted plank raise roll jump support lever backlever planche handstand muscleup scappull serr')
tech={};rows=[];ids={};aliases={}
for raw in Path('tools/library/moves.txt').read_text().splitlines():
    if not raw or raw.startswith('#'):continue
    if raw.startswith('@'):
        f,*s=raw[1:].split('|');assert len(s) in (4,5)
        tech[f]=s
        continue
    a,name,en,alias,*_=(raw+'|||').split('|')
    code,*tags=a.split()
    assert code not in ids,code
    e=fed[int(code)] if code.isdigit() else {}
    en=e.get('name',en)
    key=e.get('id',code)
    uid='fed-'+hashlib.sha256(key.encode()).hexdigest()[:16] if e else 'kg-'+key
    ids[code]=uid
    equipment=types.get(e.get('equipment'))
    if 'Smith' in en:tags.append('smith')
    if code in ('75','754','178','204','154','841','872','467','43','44','178','566','299'):
        equipment={'75':'bb','178':'ez','204':'ez','154':None,'872':None,'467':'bb'}.get(code,'bb')
    if code in ('166','170','735'):tags.append('olympic')
    if equipment=='cable' and not set(tags)&{'low','high','cross'}:tags.append('adjust')
    tools=list(dict.fromkeys(([equipment] if equipment else [])+[x for x in tags if x in gear]))
    if not tools:tools=['bw']
    mode=next((measure[x] for x in tags if x in measure),None)
    catname=next((k for k,v in cat.items() if f in v.split()),'Силовые')
    if not mode:mode='body' if tools[0] in ('bw','band','fit','box','chair','cone','bar','bars','trx','ring','hyper','wheel') or code in ('43','44','824','200','364','402','629','277','207','37','191') else 'weight'
    if f in ('push','dip','pull','inverted','jump','circle') and mode=='weight':mode='body'
    if f in ('clean','jerk','handstand','backlever','planche','muscleup','armhold') and e:e['level']='expert'
    if code in ('378','108'):mode='body'
    if code=='128':mode='weight'
    primary=[sourceMus[x] for x in e.get('primaryMuscles',[])]+[x for x in tags if x in mus]
    if f in target:primary=[target[f]]
    if f in ('bench','fly','press') and ('inc' in tags or code in ('430','440')):primary=['upper']
    if code in ('643','59','246','801'):primary=['soleus']
    if code in ('313','9','117','186','352','567'):primary=['brach','radial','bi']
    if f=='bench' and code not in ('174','175','177','719') and 'inc' not in tags:primary=['pecs']
    if code in ('551','679'):primary=['abs' if code=='551' else 'obl']
    if code=='48':primary=['lower','glute','ham']
    if code in ('616','617'):primary=['ham','glute']
    if code in ('306','390'):primary=['quad','glute']
    if code in ('378','108','263','758','710','570','33','707'):primary=['quad']
    if code in ('369','368'):primary=['neck']
    if code=='572':primary=['lats']
    if code in ('45','225'):primary=['pecs','stern']
    if code in ('65','49','289','vsquat','super','belt','safety'):primary=['quad','glute']
    if code=='129':primary=['tri','longtri']
    if f=='knee':primary+=['rect','latquad','medquad','inter']
    if f=='flex':primary+=['fem','semit','semim']
    second=[sourceMus[x] for x in e.get('secondaryMuscles',[]) if sourceMus[x] not in primary]
    if not e:
        second=[x for x in dict(squat=['glute'],pull=['bi'],push=['tri'],row=['bi'],swing=['ham'],lunge=['glute'],dip=['pecs'],legpress=['glute']).get(f,[]) if x not in primary]
    level={'beginner':1,'intermediate':2,'expert':3}.get(e.get('level')) or int(next(x for x in tags if x.isdigit()))
    group=groups[primary[0]]
    if code in ('9','313','117','186','352','567'):group='Бицепс'
    home=set(tools)<={'bw','chair','band','book','towel','spring','ball','db','bell','fit','wheel','jump'}
    one=bool('one' in tags or f in ('lunge','step','pronate','supinate','side') or re.search('one[ -](arm|leg)|single[ -](arm|leg)|alternat',en,re.I))
    kind=e.get('mechanic') or ('compound' if f in ('squat','legpress','row','pull','dip','push','lunge','step','dead','over','inverted','swing') else None)
    if f in ('pinch','cup','wrist','riser','pronate','supinate','curl','lateral','extension','knee','flex'):kind='isolation'
    posture=next((p for p in ['сидя','стоя','лёжа','в висе','в наклоне','с колен'] if p in name.lower()),None)
    grip=next((p for p in ['узким','широким','обратным','нейтральным','сверху','разнохватом'] if p in name.lower()),None)
    assert name and en and primary and all(t in gear or t in mus or t in measure or t in ('one','1','2','3') for t in tags),raw
    rows.append(dict(id=uid,name=name,en=en,aliases=alias.split(';') if alias else [],family=f,category=catname,group=group,primary=primary,secondary=second,tools=tools,level=level,mode=mode,one=one,kind=kind,home=home,posture=posture,grip=grip,source=key if e else None,media=code if code in media else None))
from extend import extend
extend(rows,tech,gear,groups,mus,measure,cat,fed,media,Path(sys.argv[2]))
assert len(rows)==len(set(x['id'] for x in rows))==len(set(x['name'].lower().replace('ё','е') for x in rows))
assert {k for k in media if not k.startswith('ref-')}<=ids.keys()
# Confirmed equivalent movements. Keep the retired source identity as a redirect.
for retired,keeper in [(314,347),(206,575),(846,129),(511,84)]:
    duplicate=fed[retired]
    alias='fed-'+hashlib.sha256(duplicate['id'].encode()).hexdigest()[:16]
    assert alias not in ids.values()
    aliases[alias]=ids[str(keeper)]
    next(x for x in rows if x['id']==aliases[alias])['aliases'].append(duplicate['name'])
(out/'redirects.js').write_text('export const redirects='+json.dumps(aliases,sort_keys=True)+'\n')
def write(file,obj):
    p=out/file
    p.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')))
    return [p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest()]
info=write('index.json',dict(schema=1,version='3.4.1',updated='2026-12-30',review='Редакционная подборка без экспертной проверки',source=sha,gear=gear,groups=groups,mus=mus,redirects=aliases,rows=rows))
steps=write('technique.json',tech)
files=list((out/'media').glob('*.webp'))
checks={p.name:[p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest()] for p in files}
summary=dict(count=len(rows),merged=len(aliases),fedTotal=len(fed),fed=sum(bool(x['source']) for x in rows),categories=Counter(x['category'] for x in rows),groups=len(set(groups.values())),muscles=len(mus),equipment=len(set(t for x in rows for t in x['tools'])),illustrated=sum(bool(x['media']) and not x.get('photo') for x in rows),photos=sum(x.get('photo')=='photo' for x in rows),stills=sum(x.get('photo')=='still' for x in rows),pairs=sum(len(media[x['media']])>=2 for x in rows if x['media']),frames=sum(len(media[x['media']]) for x in rows if x['media']),images={s:sum(p.stat().st_size for p in files if p.name.endswith(s+'.webp')) for s in ['208','640','1080']},index=info,technique=steps)
print(summary)
write('manifest.json',dict(summary,schema=1,version='3.4.1',date='2026-12-30',metadata=[(out/'media.json').stat().st_size,hashlib.sha256((out/'media.json').read_bytes()).hexdigest()],media=checks))
Path('tools/library/without-illustration.txt').write_text('\n'.join(x['id']+' '+x['name'] for x in rows if not x['media'])+'\n')
legacy=[]
for old in json.loads(Path('tools/library/legacy.json').read_text()):
    matches=[x for x in rows if x['name']==old['name'] and x['mode']==old['mode'] and x['group']==old['muscle']]
    if len(matches)==1:
        row=matches[0]
        if gear[row['tools'][0]]==old['equipment'] or row['name'] in ['V-Squat','Тяга верхнего блока','Сгибание рук с EZ-грифом']:
            legacy.append([*map(old.get,['name','equipment','muscle','mode']),row['id']])
(out/'legacy.js').write_text('// Generated from exact, reviewed 3.3 signatures.\nexport const legacy='+json.dumps(legacy,ensure_ascii=False,indent=1)+'\n')

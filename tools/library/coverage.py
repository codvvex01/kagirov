"""Release inventory. Source pictures are counted once regardless of WebP sizes."""
import csv
import json
from pathlib import Path
from collections import Counter

root=Path('docs/ex34')
root.mkdir(parents=True,exist_ok=True)
data=json.loads(Path('library/index.json').read_text())
media=json.loads(Path('library/media.json').read_text())
counts=Counter()
with (root/'missing-photos.csv').open('w',encoding='utf-8-sig',newline='') as gaps, (root/'credits.csv').open('w',encoding='utf-8-sig',newline='') as credits:
    gap=csv.writer(gaps,lineterminator='\n')
    src=csv.writer(credits,lineterminator='\n')
    src.writerow(['ID','Название','Тип','Кадров','Оригинал','Автор','Источник','Лицензия','Условия','Зеркало','SHA-256 входного файла','Адаптация'])
    gap.writerow(['ID','Название','English','Категория','Фото','Стоп-кадры','ИИ-иллюстрации в карточке','Состояние'])
    for x in data['rows']:
        kind=x.get('photo')
        frames=media['frames'].get(x['media'],[])
        count=len(frames)
        desc={'photo':'Фотография','still':'Стоп-кадр'}.get(kind,'ИИ-иллюстрация' if frames else 'Нет изображения')
        counts[desc]+=1
        counts[desc+' · кадров']+=count
        gap.writerow([x['id'],x['name'],x['en'],x['category'],count if kind=='photo' else 0,count if kind=='still' else 0,0 if kind else count,desc])
        if kind:
            s=media['sources'][frames[0]['ref']]
            src.writerow([x['id'],x['name'],desc,count,s['title'],s['author'],s['source'],s['license'],s['licenseUrl'],s['mirror'],s['sourceDigest'],'Статичный WebP, масштабирование'])
print(counts)

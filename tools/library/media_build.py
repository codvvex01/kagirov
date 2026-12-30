"""Produce local derivatives only for reviewed, explicitly licensed illustration IDs."""
from pathlib import Path
import json,hashlib,sys,subprocess
from PIL import Image,ImageStat
sha="2786aefa4b36a08faeca8114e0d1eb0af3ef6732"
root=Path(sys.argv[1])
assert not subprocess.check_output(['git','-C',root,'status','--porcelain'])
assert subprocess.check_output(['git','-C',root,'rev-parse','HEAD']).decode().strip()==sha
out=Path('library/media')
out.mkdir(exist_ok=True)
data=json.loads((root/'exercises.json').read_text())
assert data['license']=='CC0-1.0'
credit={'author':'hitmanrepo','license':'CC0 1.0','licenseUrl':'https://creativecommons.org/publicdomain/zero/1.0/','source':'https://github.com/hitmanrepo/open-exercise-illustrations/tree/'+sha,'downloaded':'2026-12-30','rights':'CC0 · разрешены коммерческое распространение и изменение','changes':'WebP без кадрирования, уменьшенные копии без метаданных','kind':'Иллюстрация · ИИ'}
digest=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
frames={}
seen=set()
hashes={}
for pair in Path('tools/library/art.txt').read_text().split():
    code,num=pair.split(':')
    item=data['exercises'][int(num)]
    frames[code]=[]
    for phase in item['frames']:
        file=item['images'][phase]
        assert file=='images/'+item['id']+'/'+phase+'.webp'
        src=root/file
        h=digest(src)
        assert h not in seen
        seen.add(h)
        with Image.open(src) as original:
            assert original.format=='WEBP' and max(original.size)<=2048
            im=original.convert('RGB')
            assert max(ImageStat.Stat(im).stddev)>9
            small=im.convert('L').resize((9,8))
            ph=sum((small.getpixel((x,y))>small.getpixel((x+1,y)))<<(y*8+x) for y in range(8) for x in range(8))
            for old,label in hashes.items():
                if (old^ph).bit_count()<4:print('compare',label,file)
            hashes[ph]=file
            row={'phase':phase,'file':file,'sha256':h}
            for k,size in [('thumb',208),('standard',640),('full',1080)]:
                if k=='thumb' and frames[code]:continue
                pic=im.copy()
                pic.thumbnail((size,size),Image.Resampling.LANCZOS)
                path=out/(h[:20]+'-'+str(size)+'.webp')
                if k=='full' and max(im.size)<=1080:path.write_bytes(src.read_bytes())
                else:pic.save(path,quality=84,method=4)
                row[k]=[path.name,path.stat().st_size,digest(path)]
            frames[code].append(row)
Path('library/media.json').write_text(json.dumps(dict(credit=credit,frames=frames),ensure_ascii=False,separators=(',',':')))
print(len(frames),len(seen))

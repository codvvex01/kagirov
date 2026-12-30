"""Transcode licensed still photos and selected frames of live demonstrations to static WebP."""
from sources import *
from PIL import Image,ImageOps
out=Path('library')
data=json.load(open(out/'media.json'))
frames=data['frames']
for k in list(frames):
 if k.startswith('ref-'):del frames[k]
sources_by_id=sources(Path(sys.argv[1]))
rights={}
def sha(b):return hashlib.sha256(b).hexdigest()
selection=Path('tools/library/shots.txt').read_text().splitlines()
for line in Path('tools/library/poses.txt').read_text().splitlines():
 if not line or line.startswith('#'):continue
 k=line.split()[0]
 selection.append('kg-pose-'+sources_by_id[k][1]['title']+' '+k)
for line in selection:
 uid,k,*seq=line.split()
 key='ref-'+uid
 assert k not in rights and key not in frames,k
 path,m=sources_by_id[k]
 assert m['author'] and m['source'].startswith('https:') and m['licenseUrl'].startswith('https:')
 assert 'NC' not in m['license'] and 'ND' not in m['license']
 m['sourceDigest']=sha(path.read_bytes())
 m['received']='2026-12-30'
 rights[k]=m
 if seq:
  cache=Path(sys.argv[1])/'sampled'/m['sourceDigest']
  cache.mkdir(parents=True,exist_ok=True)
  if not (cache/'10.png').exists():
   for n,im in enumerate(video(path)): im.save(cache/f'{n}.png',compress_level=1)
  pics=[Image.open(cache/(s+'.png')) for s in seq]
 else:pics=[Image.open(path)]
 frames[key]=[]
 for n,pic in enumerate(pics):
  im=ImageOps.exif_transpose(pic).convert('RGB')
  h=sha(im.tobytes())
  entry=dict(phase='hold' if len(pics)==1 else 'start' if not n else 'end' if n==len(pics)-1 else 'mid',sha256=h,ref=k)
  if seq:entry['sample']=int(seq[n])
  for part,size in [('thumb',208),('standard',640),('full',1080)]:
   if n and part=='thumb':continue
   dst=out/'media'/(h[:20]+'-'+str(size)+'.webp')
   if not dst.exists():
    tmp=im.copy()
    tmp.thumbnail((size,size),Image.Resampling.LANCZOS)
    tmp.save(dst,quality=83 if size!=1080 else 89,method=4)
   entry[part]=[dst.name,dst.stat().st_size,sha(dst.read_bytes())]
  frames[key].append(entry)
data['sources']=rights
(out/'media.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
print(len(rights),'references')

"""Only public media credited individually by the upstream mirrors. No app code is imported."""
import json,sys,hashlib,subprocess
from pathlib import Path
mirrors=[
('formcoach','SmtTheSE/formcoach','1b76910c73de13ced94ecc24830628c21e613388'),
('Plan-B-Training-Plan','cbckhk6h4v-eng/Plan-B-Training-Plan','64e6da683b0a636af3f081e3d69cd1027620a94f'),
('total','michaelzhu1981/total_fitness','31244004a11f6fed37adc830f8ea5330649d9363'),
('free-yoga-db-plusplus','johnarleyburns/free-yoga-db-plusplus','f8427dc8d5829d0399720aeffe0813a19be3e676')]
def sources(root):
 out={}
 for i,(folder,repo,rev) in enumerate(mirrors):
  d=root/folder
  assert subprocess.check_output(['git','-C',d,'rev-parse','HEAD']).decode().strip()==rev
  assert not subprocess.check_output(['git','-C',d,'status','--porcelain'])
  def add(key,file,title,author,license,url,link,original=None):
   path=d/file
   assert path.exists() and key not in out
   out[key]=(path,dict(title=title,author=author,license=license,licenseUrl=url.replace('http://creativecommons.org','https://creativecommons.org'),source=link,original=(original or link).split('?')[0],mirror=f'https://github.com/{repo}/blob/{rev}/{file}',kind='photo' if i==3 else 'still'))
  if i==0:
   n=0
   for x in json.load(open(d/'public/data/app-data.json'))['exercises']:
    m=x.get('media') or {}
    if m.get('local') and m.get('videoUrl'):
     add('f'+str(n),'public/'+m['videoUrl'],x['name']['en'],m['author'],m['license'],m['licenseUrl'],m.get('page') or m['sourceUrl'],m['sourceUrl'])
     n+=1
  if i==1:
   for n,(k,x) in enumerate(json.load(open(d/'tools/data/videos.json')).items()):
    if 'Unlicense' in x['license']:continue
    via=x.get('via','Wikimedia Commons')
    lic=x['license']
    lurl={'CC BY 3.0':'https://creativecommons.org/licenses/by/3.0/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/'}.get(lic,'https://www.dvidshub.net/about/copyright')
    add('p'+str(n),x['src'],x['title'],x['author']+' · '+via,lic,lurl,x['page'])
  if i==2:
   for x in json.load(open(d/'third_party/videos.json')):
    if x.get('dvids') or x['id']==94:
     add('t'+str(x['id']),f"media/{x['id']}.mp4",x.get('dvids',x['source']).split('/')[-1],x['author'],x['license'].split(' · ')[0],x['licenseUrl'],x.get('dvids',x['source']),x['source'])
  if i==3:
   for n,(k,x) in enumerate(json.load(open(d/'media/manifest.json'))['media'].items()):
    if k.startswith('wikimedia-') and x['type']=='photo' and x['source']=='wikimedia-commons':
     add('y'+str(n),'media/'+x['file'],x['poseId'],x['author'],x['license'],x['licenseUrl'],x['filePageUrl'],x['originalUrl'])
 return out
def video(path):
 import av
 with av.open(str(path)) as clip:
  stream=clip.streams.video[0]
  count=stream.frames
  assert count
  indices=[int((count-1)*j/10) for j in range(11)]
  for i,frame in enumerate(clip.decode(video=0)):
   if i in indices:yield frame.to_image()

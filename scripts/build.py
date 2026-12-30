import pathlib,re,json,hashlib,shutil
project=pathlib.Path(__file__).resolve().parents[1]
root=project/'src'
out=project
data=(root/'data.mjs').read_text(encoding='utf-8').replace('export const PLAN','const PLAN',1)
core=re.sub(r'(?m)^export ','',(root/'core.mjs').read_text(encoding='utf-8'))
app=re.sub(r'(?m)^import .*?;\n','',(root/'app.mjs').read_text(encoding='utf-8'))
script="'use strict';\n(()=>{\n"+data+'\n'+core+'\n'+app+'\n})();'
assert '</script' not in script.lower()
template=(root/'index.template.html').read_text(encoding='utf-8')
html=template.replace('/* APP_CSS */',(root/'styles.css').read_text(encoding='utf-8')).replace('/* APP_JS */',script)
(out/'index.html').write_text(html,encoding='utf-8')
svg='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><rect width="180" height="180" rx="38" fill="#173f35"/><g fill="none" stroke="#d6ea98" stroke-width="2" opacity=".5"><path d="M39 27h102v126H39zM51 27v126m78-126v126M39 90h102M39 61h102M39 119h102M90 27v34m0 58v34"/></g><path d="M64 120c4-30 22-45 48-51" fill="none" stroke="#d6ea98" stroke-width="4" stroke-dasharray="5 6"/><circle cx="64" cy="120" r="7" fill="#d6ea98"/><circle cx="113" cy="68" r="13" fill="#df784d"/><path d="m107 68 4 4 8-9" fill="none" stroke="#173f35" stroke-width="3" stroke-linecap="round"/></svg>'''
(out/'icon.svg').write_text(svg,encoding='utf-8')
import struct,zlib,math
def rgb(color):return bytes.fromhex(color.lstrip('#'))
for size,name in [(180,'apple-touch-icon.png'),(192,'icon-192.png'),(512,'icon-512.png')]:
 pixels=bytearray(rgb('#173f35')*size*size);s=size/180
 def dot(x,y,r,color):
  for py in range(max(0,int(y-r)),min(size,int(y+r)+1)):
   for px in range(max(0,int(x-r)),min(size,int(x+r)+1)):
    if (px-x)**2+(py-y)**2<=r*r:
     off=(py*size+px)*3;pixels[off:off+3]=rgb(color)
 def line(points,fill='#7f9a64',width=2):
  for (x1,y1),(x2,y2) in zip(points,points[1:]):
   n=max(1,math.ceil(math.hypot(x2-x1,y2-y1)*s*2))
   for k in range(n+1):dot((x1+(x2-x1)*k/n)*s,(y1+(y2-y1)*k/n)*s,max(.7,width*s/2),fill)
 line([(39,27),(141,27),(141,153),(39,153),(39,27)])
 for x in (51,129):line([(x,27),(x,153)])
 for y in (61,90,119):line([(39,y),(141,y)])
 for a,b in [((90,27),(90,61)),((90,119),(90,153))]:line([a,b])
 for x,y in [(66,111),(70,100),(77,90),(86,82),(97,76)]:dot(x*s,y*s,1.5*s,'#d6ea98')
 for x,y,r,c in [(64,120,7,'#d6ea98'),(113,68,13,'#df784d')]:dot(x*s,y*s,r*s,c)
 line([(107,68),(111,72),(119,63)],'#173f35',3)
 def chunk(kind,data):return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)
 rows=b''.join(b'\x00'+pixels[y*size*3:(y+1)*size*3] for y in range(size))
 png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b'')
 (out/name).write_bytes(png)
manifest={'name':'羽程 · 羽毛球训练计划','short_name':'羽程','lang':'zh-CN','description':'8周羽毛球增肌与膝关节强化计划，训练记录与饮食打卡。','start_url':'./','scope':'./','display':'standalone','background_color':'#f7f7f1','theme_color':'#173f35','icons':[{'src':'./icon-192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'./icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'}]}
(out/'manifest.webmanifest').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
version=hashlib.sha256(html.encode()).hexdigest()[:12]
sw='''const CACHE='shuttle-routine-__VERSION__';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./plan.md'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('shuttle-routine-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 const requestURL=new URL(event.request.url);const scopeURL=new URL(self.registration.scope);
 if(!requestURL.pathname.startsWith(scopeURL.pathname))return;
 if(requestURL.pathname.startsWith(scopeURL.pathname+'embedded/'))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}return response;}).catch(()=>caches.match(event.request).then(cached=>cached||(event.request.mode==='navigate'?caches.match(new URL('./index.html',self.registration.scope)):Response.error()))));
});
'''.replace('__VERSION__',version)
(out/'sw.js').write_text(sw,encoding='utf-8')
(out/'.nojekyll').touch()
print(json.dumps({'bytes':len(html.encode()),'version':version,'files':len(list(out.iterdir()))}))

# The separate handbook only downloads when a reader visits embedded/.
book = out / 'embedded'
worker = (root / 'reader-worker.js').read_text(encoding='utf-8')
digest = hashlib.sha256(worker.encode())
assets = []
for path in sorted(book.rglob('*')):
    if not path.is_file() or path.name.startswith('.') or path == book / 'sw.js':
        continue
    if path.suffix not in {'.js', '.css', '.html', '.webmanifest', '.svg', '.jpg', '.png'}:
        continue
    name = './' + path.relative_to(book).as_posix()
    assets.append(name)
    digest.update(name.encode())
    digest.update(path.read_bytes())
worker = worker.replace('__VERSION__', digest.hexdigest()[:16]).replace('__FILES__', json.dumps(assets, indent=2))
(book / 'sw.js').write_text(worker, encoding='utf-8')

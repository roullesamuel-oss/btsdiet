import json, shutil, os
from PIL import Image, ImageDraw, ImageFont
# À lancer depuis le dossier source : python3 build.py
src='.'; out='..'
shell=open(f'{src}/shell.html',encoding='utf-8').read()
data=open(f'{src}/data.js',encoding='utf-8').read()
app=open(f'{src}/app.js',encoding='utf-8').read()
cours=open(f'{src}/cours.js',encoding='utf-8').read()
html=shell.replace('/*COURS*/',cours).replace('/*DATA*/',data).replace('/*APP*/',app)
open(f'{out}/index.html','w',encoding='utf-8').write(html)
VERSION='v2'
man={"name":"Mon BTS Diét","short_name":"BTS Diét","description":"Révisions ludiques du BTS Diététique et nutrition, hors ligne","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#f6f7f4","theme_color":"#0d5446","lang":"fr",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}
open(f'{out}/manifest.webmanifest','w',encoding='utf-8').write(json.dumps(man,ensure_ascii=False,indent=1))
sw=f"""const C='btsdiet-{VERSION}';
const F=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||caches.match('index.html'))))}});
"""
open(f'{out}/sw.js','w').write(sw)
for s in (192,512):
    im=Image.new('RGB',(s,s),'#0d5446'); d=ImageDraw.Draw(im)
    # assiette
    r=s*0.30; cx=cy=s/2
    d.ellipse([cx-r,cy-r,cx+r,cy+r],fill='#f6f7f4')
    r2=r*0.62; d.ellipse([cx-r2,cy-r2,cx+r2,cy+r2],outline='#e0502f',width=max(3,s//40))
    # feuille
    d.pieslice([cx-r*0.35,cy-r*0.45,cx+r*0.35,cy+r*0.25],200,340,fill='#2f9e6e')
    d.ellipse([cx-r*0.18,cy-r*0.05,cx+r*0.18,cy+r*0.31],fill='#f2b23a')
    im.save(f'{out}/icon-{s}.png')
print(len(html)//1024,'KB')

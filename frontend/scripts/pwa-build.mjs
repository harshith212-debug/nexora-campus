import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
async function walk(dir) { const entries = await readdir(dir,{withFileTypes:true}); return (await Promise.all(entries.map(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]))).flat(); }
const files=(await walk('dist')).filter(f=>!f.endsWith('sw.js')&&!f.endsWith('.map')).sort();
const hash=createHash('sha256'); for(const f of files) hash.update(await readFile(f));
const cache='edusphere-shell-'+hash.digest('hex').slice(0,16);
const urls=files.map(f=>'/'+f.slice(5).replaceAll('\\','/'));
await writeFile('dist/sw.js',`const CACHE=${JSON.stringify(cache)}; const ASSETS=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('edusphere-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api')||r.headers.has('Authorization'))return;if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match('/index.html'))));return;}if(ASSETS.includes(u.pathname))e.respondWith(caches.open(CACHE).then(c=>c.match(u.pathname)).then(v=>v||fetch(r)));});`);
console.log('Generated offline app shell:',urls.length,'assets');

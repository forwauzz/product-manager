import {bookingRolePaths} from '../docs/booking/role-paths.mjs';
import fs from 'node:fs/promises';import path from 'node:path';
import {guides,feature} from '../docs/booking/content.mjs';
const target=process.argv[2]||'http://localhost:4188';
if(!['http://localhost:4188','https://product-manager-knowledge-preview.uzzielt.workers.dev'].includes(target))throw Error('This seed is restricted to the isolated local app and knowledge preview.');
let cookie='';
if(target.startsWith('https:')){const text=await fs.readFile('access-knowledge-preview.txt','utf8'),passcode=text.match(/Passcode: (.+)/)[1];const response=await fetch(target+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({passcode})});if(!response.ok)throw Error('Preview login failed');cookie=response.headers.get('set-cookie').split(';')[0];}
async function api(route,body,method){const r=await fetch(target+route,{method:method||(body?'POST':'GET'),headers:{Cookie:cookie,'Content-Type':'application/json',Origin:target},...(body?{body:JSON.stringify(body)}:{})});const out=await r.json();if(!r.ok)throw Error(route+': '+JSON.stringify(out));return out;}
const mappingFile='data/knowledge-assets-'+(target.startsWith('https:')?'preview':'local')+'.json';let assets={};try{assets=JSON.parse(await fs.readFile(mappingFile,'utf8'));}catch{}
const files=(await fs.readdir('docs/booking/screens')).filter(f=>f.endsWith('.jpg')&&!f.startsWith('followup'));
for(const name of files){if(assets[name])continue;const response=await fetch(target+'/api/kb/assets',{method:'POST',headers:{Cookie:cookie,Origin:target,'Content-Type':(await fs.readFile(path.join('docs/booking/screens',name)))[0]===137?'image/png':'image/jpeg','X-Filename':name},body:await fs.readFile(path.join('docs/booking/screens',name))});const r=await response.json();if(!response.ok)throw Error(JSON.stringify(r));assets[name]=r;await fs.writeFile(mappingFile,JSON.stringify(assets,null,2));}
const imagePaths=text=>text.replace(/screens\/([a-zA-Z0-9_-]+\.jpg)/g,(_,name)=>{if(!assets[name])throw Error('Missing capture '+name);return assets[name].url;});
let existing=await api('/api/kb/records');
async function upsert(r){const old=existing.find(x=>x.kind===r.kind&&x.title===r.title);return api('/api/kb/records'+(old?'/'+old.id:''),old?{...r,version:old.version}:r,old?'PUT':'POST');}
await upsert({...feature,screenshots:files.map(name=>({assetId:assets[name].id,title:name.replace(/-(fr|en)\.jpg$/,'').replaceAll('-',' '),alt:name.replaceAll('-',' ').replace('.jpg',''),language:name.includes('-fr.')?'fr':'en',environment:'Isolated local demo',capturedAt:'2026-09-24',source:'cabinet-m-intake / local capture',version:'5f65b55 + isolated UI fixes'}))});
await fs.mkdir('docs/booking/guides',{recursive:true});
for(const g of guides){const locales={};for(const l of ['en','fr']){const [title,summary,body]=g[l];locales[l]={title,summary,body:imagePaths(body)+`\n\n---\n\n${l==='en'?'Screenshots: local demonstration, 24 September 2026. All client details are fictional. Your available options depend on your role and enabled modules.':'Captures : démonstration locale, 24 septembre 2026. Tous les renseignements clients sont fictifs. Les options dépendent de votre rôle et des modules activés.'}`,reviewed:true};await fs.writeFile(`docs/booking/guides/${g.slug}.${l}.md`,`# ${title}\n\n${summary}\n\n${body.replaceAll('screens/','../screens/')}\n`);}
let r=await upsert({kind:'guide',rolePaths:bookingRolePaths[g.slug]||[],title:g.en[0],featureId:feature.featureId,topic:['book-call','leave-message','change-call'].includes(g.slug)?'Getting started / Premiers pas':['team-calendar','availability','manual-booking','email-status'].includes(g.slug)?'Reception / Réception':'Configuration / Configuration',locales,pilotIds:['p_mtx7wt04']});
if(!r.locales.en.reviewed||!r.locales.fr.reviewed){r.locales.en.reviewed=true;r.locales.fr.reviewed=true;r=await api('/api/kb/records/'+r.id,r,'PUT');}
await api('/api/kb/records/'+r.id+'/publish',{version:r.version,confirmPublic:true});
}
console.log('Documentation prepared:',guides.length,'bilingual guides,',files.length,'real screenshots. Target:',target);

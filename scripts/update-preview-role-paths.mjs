import fs from 'node:fs/promises';
import {guides,feature} from '../docs/booking/content.mjs';
import {bookingRolePaths} from '../docs/booking/role-paths.mjs';
const base='https://product-manager-knowledge-preview.uzzielt.workers.dev';
const secret=(await fs.readFile('access-knowledge-preview.txt','utf8')).match(/Passcode: (.+)/)[1];
const login=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({passcode:secret})});
if(!login.ok)throw Error('Preview sign-in failed.');
const cookie=login.headers.get('set-cookie').split(';')[0];
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers:{Cookie:cookie,Origin:base,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});const out=await r.json();if(!r.ok)throw Error(out.error);return out;}
const records=await api('/api/kb/records');
await fs.mkdir('data/backups',{recursive:true});
await fs.writeFile('data/backups/roles-before-'+Date.now()+'.json',JSON.stringify(records,null,2));
for(const spec of guides){
  const old=records.find(r=>r.kind==='guide'&&r.featureId===feature.featureId&&r.published?.locales.en.title===spec.en[0]);
  if(!old)throw Error('Published booking guide not found: '+spec.slug);
  const rolePaths=bookingRolePaths[spec.slug];
  if(JSON.stringify(old.published.rolePaths||[])===JSON.stringify(rolePaths)){console.log('Already configured:',spec.slug);continue;}
  // Publish only the existing public wording. Never expose any pending editorial changes.
  let r=await api('/api/kb/records/'+old.id,'PUT',{...old,topic:old.published.topic,locales:old.published.locales,rolePaths});
  r.locales.en.reviewed=true;r.locales.fr.reviewed=true;
  r=await api('/api/kb/records/'+r.id,'PUT',r);
  r=await api('/api/kb/records/'+r.id+'/publish','POST',{version:r.version,confirmPublic:true});
  // Restore the author's draft and review state, adding only the role assignments.
  await api('/api/kb/records/'+r.id,'PUT',{...old,version:r.version,rolePaths});
  console.log('Configured:',spec.slug);
}

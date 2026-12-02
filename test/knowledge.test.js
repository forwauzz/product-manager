import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import path from 'node:path';
import {KnowledgeFileStore} from '../server/knowledge-store.js';
import {handleKnowledge} from '../shared/knowledge.js';import {knowledgeRequest} from '../shared/knowledge-http.js';
import {KnowledgeD1Store} from '../worker/knowledge-store.js';import {DatabaseSync} from 'node:sqlite';
import {backupDocumentWithToken} from '../worker/knowledge-drive.js';
import {roleGroups} from '../shared/academy-paths.js';
const guide=()=>({kind:'guide',title:'Book a call',featureId:'private-feature',pilotIds:['private-pilot'],meta:{owner:'Private owner'},locales:{en:{title:'Book a call',body:'1. Choose a time.',summary:'English',reviewed:true},fr:{title:'Réserver un appel',body:'1. Choisissez un horaire.',summary:'Français',reviewed:true}}});
function setup(t){const dir=mkdtempSync(path.join(tmpdir(),'pm-kb-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));const s=new KnowledgeFileStore(dir);const call=(method,path,body,publicOnly=false)=>handleKnowledge({method,path,body,publicOnly},s);return {s,call};}
test('publication freezes content and exposes no internal metadata',async t=>{const {call}=setup(t);let r=(await call('POST','/records',guide())).body;assert.equal((await call('GET','/guides',null,true)).body.length,0);r=(await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).body;const publicResult=(await call('GET','/guides/'+r.id,null,true)).body;assert.equal(publicResult.locales.en.title,'Book a call');assert.equal(publicResult.pilotIds,undefined);assert.equal(publicResult.featureId,undefined);assert.equal(publicResult.meta,undefined);r.locales.en.body='Changed draft';const edit=(await call('PUT','/records/'+r.id,r)).body;assert.equal(edit.locales.fr.reviewed,false);assert.equal((await call('GET','/guides/'+r.id,null,true)).body.locales.en.body,'1. Choose a time.');assert.equal((await call('POST','/records/'+r.id+'/publish',{version:edit.version,confirmPublic:true})).status,400);});
test('stale saves do not overwrite another editor',async t=>{const {call}=setup(t);const r=(await call('POST','/records',guide())).body;assert.equal((await call('PUT','/records/'+r.id,{...r,title:'Editor A'})).status,200);assert.equal((await call('PUT','/records/'+r.id,{...r,title:'Editor B'})).status,409);assert.equal((await call('GET','/records/'+r.id)).body.title,'Editor A');});
test('internal document keeps its original, revision history and backup state without public exposure',async t=>{
  const {call}=setup(t);let r=(await call('POST','/records',{kind:'document',docType:'workflow',title:'Review a page',body:'## Step one\nCheck source.',source:{name:'visit.md',mime:'text/markdown',text:'Original text'}})).body;
  assert.equal(r.revision,1);assert.equal(r.source.text,'Original text');assert.equal(r.drive.status,'pending');
  assert.equal((await call('GET','/guides',null,true)).body.length,0);
  r=(await call('PUT','/records/'+r.id,{...r,body:'## Step one\nCheck source and save.'})).body;
  assert.equal(r.revision,2);assert.equal(r.history[0].body,'## Step one\nCheck source.');assert.equal(r.source.text,'Original text');
  assert.equal((await call('POST','/records',{kind:'document',docType:'unknown',title:'Wrong'})).status,400);
});
test('private source download requires a saved document and serves as attachment',async t=>{
  const {s}=setup(t),product={load:async()=>({state:{features:[],pilots:[]}})};
  const file=new Uint8Array([35,32,84,101,115,116]);
  const upload=await knowledgeRequest(new Request('https://docs.example/api/kb/sources',{method:'POST',headers:{'X-Filename':encodeURIComponent('note.md')},body:file}),s,product,true);
  assert.equal(upload.status,201);const {id}=await upload.json();
  const read=()=>knowledgeRequest(new Request('https://docs.example/api/kb/sources/'+id),s,product,true);
  assert.equal((await read()).status,404);
  await handleKnowledge({method:'POST',path:'/records',body:{kind:'document',title:'Test',source:{name:'note.md',assetId:id}}},s);
  const response=await read();assert.equal(response.status,200);assert.match(response.headers.get('Content-Disposition'),/attachment/);assert.equal(await response.text(),'# Test');
  assert.equal((await knowledgeRequest(new Request('https://docs.example/api/kb/sources/'+id),s,product,false)).status,401);
});
test('prototype versions retain their linked source and render HTML with an isolated preview',async t=>{
  const {s,call}=setup(t),product={load:async()=>({state:{features:[],pilots:[]}})};
  const html='<!doctype html><html><body><script>window.previewWorks=true</script>Prototype</body></html>';
  const upload=await knowledgeRequest(new Request('https://docs.example/api/kb/sources',{method:'POST',headers:{'X-Filename':encodeURIComponent('portal.html')},body:html}),s,product,true);
  assert.equal(upload.status,201);const {id}=await upload.json();
  assert.equal((await knowledgeRequest(new Request('https://docs.example/api/kb/sources/'+id+'?preview=1'),s,product,true)).status,404);
  let r=(await call('POST','/records',{kind:'document',docType:'feature',title:'Portal prototype V2',body:'# Specification',featureId:'portal',prototypeVersion:'V2',prototypeDate:'2026-12-02',source:{name:'portal.html',mime:'text/html',assetId:id}})).body;
  assert.equal(r.prototypeVersion,'V2');assert.equal(r.prototypeDate,'2026-12-02');
  const preview=await knowledgeRequest(new Request('https://docs.example/api/kb/sources/'+id+'?preview=1'),s,product,true);
  assert.equal(preview.status,200);assert.match(preview.headers.get('Content-Security-Policy'),/sandbox allow-scripts/);
  assert.match(preview.headers.get('Content-Security-Policy'),/connect-src 'none'/);
  assert.equal(preview.headers.get('Content-Disposition'),null);assert.equal(await preview.text(),html);
  assert.equal((await knowledgeRequest(new Request('https://docs.example/api/kb/sources/'+id+'?preview=1'),s,product,false)).status,401);
  r=(await call('PUT','/records/'+r.id,{...r,body:'# Revised specification'})).body;
  assert.equal(r.prototypeVersion,'V2');assert.equal(r.source.assetId,id);
  assert.equal((await call('POST','/records',{kind:'document',title:'Invalid prototype',featureId:'portal',prototypeVersion:'V3'})).status,400);
});
test('Drive backup preserves app copy on failure and updates the same Drive file on retry',async()=>{
  const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE kb_records(id TEXT PRIMARY KEY,version INTEGER,content TEXT,updated_at TEXT)');
  const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return {meta:db.prepare(sql).run(...args)}}});
  const env={DB:{prepare:wrap}},store=new KnowledgeD1Store(env.DB);
  let r=(await handleKnowledge({method:'POST',path:'/records',body:{kind:'document',title:'Backup test',body:'Useful text'}},store)).body;
  const failed=await backupDocumentWithToken(env,r.id,r.version,'token',async()=>new Response('denied',{status:403}));
  assert.equal(failed.drive.status,'needs_attention');assert.equal((await store.get(r.id)).body,'Useful text');
  const calls=[];const request=async(url,init)=>{calls.push({url,method:init.method||'GET'});if(url.includes('/drive/v3/files?q='))return Response.json({files:[{id:'folder-1'}]});return Response.json({id:'file-1'});};
  const backed=await backupDocumentWithToken(env,r.id,failed.version,'token',request);
  assert.equal(backed.drive.status,'ok');assert.equal(backed.drive.fileId,'file-1');assert.equal(calls[1].method,'POST');
  r=(await handleKnowledge({method:'PUT',path:'/records/'+r.id,body:{...backed,body:'New text'}},store)).body;
  const updated=await backupDocumentWithToken(env,r.id,r.version,'token',request);
  assert.equal(updated.drive.status,'ok');assert.equal(calls.at(-1).method,'PATCH');
  await assert.rejects(()=>backupDocumentWithToken(env,r.id,r.version,'token',request),e=>e.status===409);
  db.close();
});
test('Drive backup writes the complete R2 source stream',async()=>{
  const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE kb_records(id TEXT PRIMARY KEY,version INTEGER,content TEXT,updated_at TEXT)');
  const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return {meta:db.prepare(sql).run(...args)}}});
  const html='<!doctype html><html><body>Complete prototype</body></html>';
  const env={DB:{prepare:wrap},KB_ASSETS:{async get(){return {body:new ReadableStream({start(controller){controller.enqueue(new TextEncoder().encode(html));controller.close();}}),httpMetadata:{contentType:'text/html'},customMetadata:{name:'prototype.html'}}}}};
  const store=new KnowledgeD1Store(env.DB,env.KB_ASSETS);
  const r=(await handleKnowledge({method:'POST',path:'/records',body:{kind:'document',title:'Portal V2',body:'# Spec',featureId:'portal',prototypeVersion:'V2',prototypeDate:'2026-12-02',source:{assetId:'src_test',name:'prototype.html',mime:'text/html'}}},store)).body;
  const uploads=[];const request=async(url,init)=>{if(url.includes('/drive/v3/files?q='))return Response.json({files:[{id:'folder-1'}]});uploads.push({url,body:init.body});return Response.json({id:'file-'+uploads.length});};
  const backed=await backupDocumentWithToken(env,r.id,r.version,'token',request);
  assert.equal(backed.drive.status,'ok');assert.equal(uploads.length,2);
  assert.match(await uploads[0].body.text(),/Complete prototype/);
  assert.match(await uploads[1].body.text(),/prototype_version: "V2"/);
  db.close();
});
test('assets stay private unless current published content references them',async t=>{const {s,call}=setup(t);await s.putAsset('img_test',new Uint8Array([137,80,78,71]),{mime:'image/png',name:'test'});const g=guide();g.locales.en.body='![Demo](/api/kb/assets/img_test)';let r=(await call('POST','/records',g)).body;assert.equal((await call('GET','/assets/img_test',null,true)).status,404);r=(await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).body;assert.equal((await call('GET','/assets/img_test',null,true)).status,200);await call('POST','/records/'+r.id+'/unpublish',{version:r.version});assert.equal((await call('GET','/assets/img_test',null,true)).status,404);});
test('publication requires both reviews, explicit public confirmation and existing assets',async t=>{const {call}=setup(t);const g=guide();g.locales.fr.reviewed=false;let r=(await call('POST','/records',g)).body;assert.equal((await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).status,400);r.locales.fr.reviewed=true;r.locales.en.body='![Missing](/api/kb/assets/missing)';r=(await call('PUT','/records/'+r.id,r)).body;r.locales.fr.reviewed=true;r=(await call('PUT','/records/'+r.id,r)).body;assert.equal((await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).status,400);assert.equal((await call('POST','/records/'+r.id+'/publish',{version:r.version})).status,400);});
test('restore changes draft only and requires review',async t=>{const {call}=setup(t);let r=(await call('POST','/records',guide())).body;r=(await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).body;r=(await call('POST','/records/'+r.id+'/restore',{version:r.version,revision:1})).body;assert.equal(r.published.revision,1);assert.equal(r.locales.en.reviewed,false);assert.equal(r.locales.fr.reviewed,false);});
test('HTTP boundary blocks private reads, cross-origin writes and invalid image uploads',async t=>{const {s}=setup(t);const request=(p,init={},auth=false)=>knowledgeRequest(new Request('https://docs.example'+p,init),s,{load:()=>{throw Error('Must not access pilot state')}},auth);assert.equal((await request('/api/kb/records')).status,401);assert.equal((await request('/api/kb/catalog')).status,401);assert.equal((await request('/api/academy/guides',{method:'POST',body:'{}'})).status,405);assert.equal((await request('/api/kb/records',{method:'POST',headers:{Origin:'https://other.example'},body:'{}'},true)).status,403);assert.equal((await request('/api/kb/assets',{method:'POST',headers:{'Content-Type':'image/svg+xml'},body:'<svg/>'},true)).status,400);assert.equal((await request('/api/kb/assets/unknown')).status,404);});
test('malformed collection fields fail validation without a write',async t=>{const {call,s}=setup(t);for(const invalid of [{pilotIds:'x'},{meta:{areas:'Legal'}},{screenshots:{}}])assert.equal((await call('POST','/records',{...guide(),...invalid})).status,400);assert.equal((await s.list()).length,0);});
test('D1 adapter persists separately and enforces compare-and-swap',async()=>{const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE kb_records(id TEXT PRIMARY KEY,version INTEGER,content TEXT,updated_at TEXT); CREATE TABLE documents(id TEXT,state TEXT); INSERT INTO documents VALUES(\'main\',\'pilot-state-unchanged\');');const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return {meta:db.prepare(sql).run(...args)}}});const store=new KnowledgeD1Store({prepare:wrap});let r=(await handleKnowledge({method:'POST',path:'/records',body:guide()},store)).body;assert.equal(r.version,1);r=await store.put({...r,title:'Updated'},r.version);assert.equal(r.version,2);await assert.rejects(()=>store.put({...r,title:'Stale'},1),e=>e.status===409);assert.equal((await store.get(r.id)).title,'Updated');assert.equal(db.prepare('SELECT state FROM documents').get().state,'pilot-state-unchanged');db.close();});

test('role assignments stay in draft until publication and restore with revisions',async t=>{
  const {call}=setup(t),initial=[{role:'receptionist',stage:'start',order:10}];
  let r=(await call('POST','/records',{...guide(),rolePaths:initial})).body;
  r=(await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).body;
  r=(await call('PUT','/records/'+r.id,{...r,rolePaths:[{role:'administrator',stage:'prepare',order:20}]})).body;
  assert.deepEqual((await call('GET','/guides',null,true)).body[0].rolePaths,initial);
  r=(await call('POST','/records/'+r.id+'/publish',{version:r.version,confirmPublic:true})).body;
  assert.equal((await call('GET','/guides/'+r.id,null,true)).body.rolePaths[0].role,'administrator');
  r=(await call('POST','/records/'+r.id+'/restore',{version:r.version,revision:1})).body;
  assert.deepEqual(r.rolePaths,initial);
  assert.equal((await call('GET','/guides/'+r.id,null,true)).body.rolePaths[0].role,'administrator');
});
test('role paths reject invalid and duplicate assignments without saving',async t=>{
  const {call,s}=setup(t);
  for(const rolePaths of [{},[{role:'unknown',stage:'start',order:1}],[{role:'assistant',stage:'unknown',order:1}],[{role:'assistant',stage:'start',order:0}],[{role:'assistant',stage:'start',order:1.5}],[{role:'assistant',stage:'start',order:1},{role:'assistant',stage:'prepare',order:2}]])assert.equal((await call('POST','/records',{...guide(),rolePaths})).status,400);
  assert.equal((await s.list()).length,0);
});
test('reading paths group by workflow then per-role order and support shared guides',()=>{
  const entry=(id,rolePaths)=>({id,rolePaths,locales:{en:{title:id},fr:{title:id}}});
  const rows=[entry('later',[{role:'assistant',stage:'changes',order:1}]),entry('second',[{role:'assistant',stage:'start',order:20}]),entry('shared',[{role:'assistant',stage:'start',order:10},{role:'receptionist',stage:'prepare',order:1}]),entry('unassigned',[])];
  assert.deepEqual(roleGroups(rows,'assistant').map(s=>[s.id,s.guides.map(g=>g.id)]),[['start',['shared','second']],['changes',['later']]]);
  assert.deepEqual(roleGroups(rows,'receptionist')[0].guides.map(g=>g.id),['shared']);
  assert.equal(roleGroups(rows,'administrator').length,0);
});

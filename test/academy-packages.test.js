import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handleKnowledge} from '../shared/knowledge.js';
function setup(){
  const records=new Map();
  const store={async list(){return structuredClone([...records.values()]);},async get(id){return structuredClone(records.get(id));},async put(r,expected){if((records.get(r.id)?.version||0)!==expected)throw Object.assign(Error('Stale'),{status:409});const saved={...r,version:expected+1};records.set(r.id,structuredClone(saved));return saved;}};
  for(const [id,order] of [['kb_one',10],['kb_two',20]])records.set(id,{id,kind:'guide',version:1,published:{publishedAt:'2026-09-24',rolePaths:[{role:'receptionist',stage:'start',order},{role:'administrator',stage:'start',order}],locales:{en:{title:id,body:'Public'},fr:{title:id,body:'Public'}}}});
  const call=(method,path,body,publicOnly=false)=>handleKnowledge({method,path,body,publicOnly},store);
  return {records,call};
}
test('package drafts, ordering and removal publish atomically without changing guides or other roles',async()=>{
  const {records,call}=setup(),guideBefore=structuredClone(records.get('kb_one'));
  let p=(await call('GET','/packages/receptionist')).body;
  assert.deepEqual(p.items,['kb_one','kb_two']);
  p.locales.en.title='Draft welcome';p.items=['kb_two'];
  p=(await call('PUT','/packages/receptionist',p)).body;
  let visible=(await call('GET','/packages/receptionist',null,true)).body;
  assert.deepEqual(visible.items,['kb_one','kb_two']);assert.notEqual(visible.locales.en.title,'Draft welcome');
  assert.equal((await call('POST','/packages/receptionist/publish',{version:0,confirmPublic:true})).status,409);
  assert.equal((await call('POST','/packages/receptionist/publish',{version:p.version})).status,400);
  p=(await call('POST','/packages/receptionist/publish',{version:p.version,confirmPublic:true})).body;
  visible=(await call('GET','/packages/receptionist',null,true)).body;
  assert.deepEqual(visible.items,['kb_two']);assert.equal(visible.locales.en.title,'Draft welcome');
  assert.equal(visible.version,undefined);assert.equal(visible.revisions,undefined);
  assert.deepEqual(records.get('kb_one'),guideBefore);
  assert.deepEqual((await call('GET','/packages/administrator',null,true)).body.items,['kb_one','kb_two']);
  p.items=['kb_two','kb_one'];p=(await call('PUT','/packages/receptionist',p)).body;
  await call('POST','/packages/receptionist/publish',{version:p.version,confirmPublic:true});
  assert.deepEqual((await call('GET','/packages/receptionist',null,true)).body.items,['kb_two','kb_one']);
});
test('packages reject invalid references and public writes; unpublishing a guide removes it from public packages',async()=>{
  const {call,records}=setup();let p=(await call('GET','/packages/receptionist')).body;
  assert.equal((await call('PUT','/packages/receptionist',{...p,items:['kb_one','kb_one']})).status,400);
  assert.equal((await call('PUT','/packages/receptionist',{...p,items:['missing']})).status,400);
  assert.equal((await call('PUT','/packages/receptionist',p,true)).status,405);
  assert.equal((await call('GET','/packages/invalid',null,true)).status,404);
  p=(await call('PUT','/packages/receptionist',p)).body;
  p=(await call('POST','/packages/receptionist/publish',{version:p.version,confirmPublic:true})).body;
  records.get('kb_one').published=null;
  assert.deepEqual((await call('GET','/packages/receptionist',null,true)).body.items,['kb_two']);
  assert.equal((await call('POST','/packages/receptionist/publish',{version:p.version,confirmPublic:true})).status,400);
});

test('secretary and assistant resolve to the receptionist package and saved guide selection',async()=>{
  const {call}=setup();let p=(await call('GET','/packages/secretary')).body;
  assert.equal(p.role,'receptionist');assert.equal(p.id,'kb_package_receptionist');
  p.items=['kb_two'];p=(await call('PUT','/packages/secretary',p)).body;
  await call('POST','/packages/secretary/publish',{version:p.version,confirmPublic:true});
  assert.deepEqual((await call('GET','/packages/assistant',null,true)).body,(await call('GET','/packages/secretary',null,true)).body);
  assert.deepEqual((await call('GET','/packages/receptionist',null,true)).body.items,['kb_two']);
});

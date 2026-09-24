import {ACADEMY_ROLES,roleGroups,canonicalRole,normalizeRolePaths} from './academy-paths.js';
const copy=value=>JSON.parse(JSON.stringify(value));
const fail=(status,message)=>{throw Object.assign(new Error(message),{status});};
const text=(value,max)=>String(value||'').trim().slice(0,max);
function defaults(role,records){
  const r=ACADEMY_ROLES.find(r=>r.id===role);
  if(!r)fail(404,'Role package not found.');
  const guides=records.filter(g=>g.kind==='guide'&&g.published).map(g=>({...g,rolePaths:normalizeRolePaths(g.published.rolePaths||[]),locales:g.published.locales}));
  const items=roleGroups(guides,role).flatMap(s=>s.guides.map(g=>g.id));
  const locales={
    en:{title:'Your day, made simpler.',subtitle:'Practical guidance for your everyday work.',intro:'Welcome. This guide walks you through the appointment system, one task at a time. Start at the beginning or choose an item from the menu.',preparedBy:'ALIE'},
    fr:{title:'Votre quotidien, en plus simple.',subtitle:'Des guides pratiques pour votre travail au quotidien.',intro:'Bienvenue. Ce guide vous accompagne dans le système de rendez-vous, une tâche à la fois. Commencez au début ou choisissez un élément dans le menu.',preparedBy:'ALIE'},
  };
  const publishedAt=guides.map(g=>g.published.publishedAt).sort().at(-1)||null;
  const published={role,locales:copy(locales),items:[...items],revision:0,publishedAt};
  return {id:'kb_package_'+role,kind:'package',role,title:r.en+' package',version:0,locales,items,published,revisions:[]};
}
function publicPackage(record,records){
  const p=record.published;
  if(!p)return null;
  const available=new Set(records.filter(r=>r.kind==='guide'&&r.published).map(r=>r.id));
  return {role:record.role,locales:copy(p.locales),items:p.items.filter(id=>available.has(id)),revision:p.revision,publishedAt:p.publishedAt};
}
export async function packageRequest({method,path,body,publicOnly},store){
  const [,requestedRole,action,...extra]=path.split('/').filter(Boolean);
  const role=canonicalRole(requestedRole);
  if(extra.length||!ACADEMY_ROLES.some(r=>r.id===role))fail(404,'Role package not found.');
  const records=await store.list(),old=await store.get('kb_package_'+role)||defaults(role,records);
  if(publicOnly){
    if(method!=='GET')fail(405,'Read only.');
    if(action)fail(404,'Not found.');
    return {status:200,body:publicPackage(old,records)};
  }
  if(method==='GET'&&!action)return {status:200,body:old};
  if(!Number.isInteger(body?.version)||body.version!==old.version)fail(409,'This package changed elsewhere. Reload before saving.');
  if(method==='PUT'&&!action){
    if(!Array.isArray(body.items)||body.items.length>200||body.items.some(id=>typeof id!=='string')||new Set(body.items).size!==body.items.length)fail(400,'Choose up to 200 different guides.');
    const available=new Set(records.filter(r=>r.kind==='guide').map(r=>r.id));
    if(body.items.some(id=>!available.has(id)))fail(400,'A selected guide no longer exists.');
    const locales={};
    for(const lang of ['en','fr']){const l=body.locales?.[lang]||{};locales[lang]={title:text(l.title,180),subtitle:text(l.subtitle,300),intro:text(l.intro,2000),preparedBy:text(l.preparedBy,180)};}
    const next={...old,locales,items:[...body.items]};
    return {status:200,body:await store.put(next,old.version)};
  }
  if(method==='POST'&&action==='publish'){
    if(body.confirmPublic!==true)fail(400,'Confirm the package is ready to share.');
    for(const lang of ['en','fr'])if(!old.locales[lang].title||!old.locales[lang].subtitle||!old.locales[lang].intro)fail(400,'Complete the title, subtitle and welcome message in both languages.');
    if(!old.items.length)fail(400,'Add at least one published guide before sharing this package.');
    const available=new Set(records.filter(r=>r.kind==='guide'&&r.published).map(r=>r.id));
    if(old.items.some(id=>!available.has(id)))fail(400,'Publish the selected guides first, or remove them from this package.');
    const published={role,locales:copy(old.locales),items:[...old.items],publishedAt:new Date().toISOString(),revision:(old.published?.revision||0)+1};
    return {status:200,body:await store.put({...old,published,revisions:[...old.revisions,published].slice(-20)},old.version)};
  }
  fail(405,'Action not supported.');
}

import {packageRequest} from './academy-packages.js';
import {normalizeRolePaths} from './academy-paths.js';
/* Knowledge records are isolated from the pilot state. Publication freezes only reviewed guide text. */
export const SECTIONS = ['overview', 'workflow', 'technical', 'availability'];
export const LIMIT = 300000;
const clone = x => JSON.parse(JSON.stringify(x));
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const str = (x, max = 2000) => String(x || '').slice(0, max);
export const assetIds = body => [...new Set([...String(body || '').matchAll(/\/api\/kb\/assets\/([a-zA-Z0-9_-]+)/g)].map(x => x[1]))];
export function validateAsset(bytes, mime) {
  if (!bytes.length || bytes.length > 8 * 1024 * 1024) fail(413, 'Images must be between 1 byte and 8 MB.');
  const ok = mime === 'image/png' && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71
    || mime === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    || mime === 'image/webp' && String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP';
  if (!ok) fail(400, 'Use a valid PNG, JPEG or WebP image.');
}
export function cleanRecord(input, old) {
  if (!input || !['feature','guide','document'].includes(input.kind)) fail(400, 'Choose a feature, guide or document.');
  if (old && old.kind !== input.kind) fail(400, 'Record type cannot change.');
  if (input.kind === 'document') {
    const type = input.docType || 'unclassified';
    if (!['feature','workflow','technical','unclassified'].includes(type)) fail(400,'Choose a valid document type.');
    if (input.relatedIds !== undefined && !Array.isArray(input.relatedIds)) fail(400,'Related pages must be a list.');
    const title=str(input.title,180).trim(),body=str(input.body,LIMIT);
    if(!title)fail(400,'A title is required.');
    const revision=old?old.revision+1:1;
    const previous=old?[...(old.history||[]),{revision:old.revision,title:old.title,body:old.body,source:old.source,updatedAt:old.updatedAt}].slice(-15):[];
    const source=(input.source&&typeof input.source==='object')?{name:str(input.source.name,180),mime:str(input.source.mime,100),text:str(input.source.text,LIMIT),assetId:str(input.source.assetId,100)}:old?.source||null;
    const prototypeVersion=str(input.prototypeVersion??old?.prototypeVersion,30).trim();
    if(prototypeVersion&&!/^[A-Za-z0-9][A-Za-z0-9._-]{0,29}$/.test(prototypeVersion))fail(400,'Use a short version label, such as V2.');
    const prototypeDate=str(input.prototypeDate??old?.prototypeDate,10).trim();
    if(prototypeDate&&!/^\d{4}-\d{2}-\d{2}$/.test(prototypeDate))fail(400,'Use a valid date.');
    if(prototypeVersion&&(!str(input.featureId,100)||!source?.assetId))fail(400,'A prototype version needs a feature and original file.');
    const r={id:old?.id||'kb_'+crypto.randomUUID(),kind:'document',docType:type,title,summary:str(input.summary,500),body,product:str(input.product,100),owner:str(input.owner,100),status:['draft','reviewed','current','needs-update'].includes(input.status)?input.status:'draft',featureId:str(input.featureId,100),prototypeVersion,prototypeDate,relatedIds:(input.relatedIds||[]).slice(0,30).map(x=>str(x,100)),source,revision,history:previous,drive:{...(old?.drive||{}),status:'pending'},updatedAt:new Date().toISOString()};
    if(new TextEncoder().encode(JSON.stringify(r)).length>1500000)fail(413,'Document is too large. Split it into smaller pages.');
    return r;
  }
  for(const [name,value] of [['pilotIds',input.pilotIds],['areas',input.meta?.areas],['screenshots',input.screenshots]])if(value!==undefined&&!Array.isArray(value))fail(400,name+' must be a list.');
  const r = { id: old?.id || 'kb_' + crypto.randomUUID(), kind: input.kind, title: str(input.title, 180).trim(), featureId: str(input.featureId,100), topic: str(input.topic,100), pilotIds: (input.pilotIds || []).slice(0,30).map(x=>str(x,100)), updatedAt: new Date().toISOString(), sections: {}, locales: {}, meta: {}, screenshots: [], published: old?.published || null, revisions: old?.revisions || [] };
  r.rolePaths = r.kind === 'guide' ? normalizeRolePaths(input.rolePaths ?? old?.rolePaths ?? []) : [];
  if (!r.title) fail(400, 'A title is required.');
  for (const s of SECTIONS) r.sections[s] = str(input.sections?.[s], LIMIT);
  for (const k of ['owner','build','rollout','outcome','verifiedAt','environment','repository']) r.meta[k] = str(input.meta?.[k],500);
  r.meta.areas = (input.meta?.areas || []).filter(x=>['Legal','Health','Admin'].includes(x));
  r.screenshots = (input.screenshots || []).slice(0,100).map(x=>({ assetId: str(x.assetId,100), title: str(x.title,180), alt: str(x.alt,500), language: x.language === 'fr' ? 'fr' : 'en', environment: str(x.environment,100), capturedAt: str(x.capturedAt,100), source: str(x.source,500), version: str(x.version,100) }));
  for (const lang of ['en','fr']) {
    const l = input.locales?.[lang] || {};
    r.locales[lang] = { title: str(l.title,180), summary: str(l.summary,500), body: str(l.body,LIMIT), reviewed: l.reviewed === true };
  }
  const changed = lang => old && ['title','summary','body'].some(k => r.locales[lang][k] !== old.locales?.[lang]?.[k]);
  // Changing one language invalidates the counterpart, even if a stale editor sends reviewed=true.
  for (const lang of ['en','fr']) if (changed(lang)) r.locales[lang === 'en' ? 'fr' : 'en'].reviewed = false;
  if (new TextEncoder().encode(JSON.stringify(r)).length > 1500000) fail(413, 'Document is too large. Split it into smaller guides.');
  return r;
}
function publicGuide(r, detail = true) {
  const p = r.published;
  if (r.kind !== 'guide' || !p) return null;
  return { id: r.id, topic: p.topic, rolePaths: clone(p.rolePaths || []), publishedAt: p.publishedAt, revision: p.revision, locales: Object.fromEntries(['en','fr'].map(l=>[l, detail ? {title:p.locales[l].title,summary:p.locales[l].summary,body:p.locales[l].body} : {title:p.locales[l].title,summary:p.locales[l].summary,thumbnail:assetIds(p.locales[l].body)[0] ? '/api/kb/assets/'+assetIds(p.locales[l].body)[0] : null}])) };
}
export async function handleKnowledge({ method, path, body, publicOnly = false }, store) {
  try {
    const parts = path.split('/').filter(Boolean);
    if(parts[0]==='packages')return await packageRequest({method,path,body,publicOnly},store);
    if (publicOnly) {
      if (method !== 'GET') fail(405,'Read only.');
      const rows = await store.list();
      if (parts[0] === 'assets') {
        const id = parts[1];
        const visible = rows.some(r=>r.kind === 'guide' && r.published && ['en','fr'].some(l=>assetIds(r.published.locales[l].body).includes(id)));
        if (!visible) fail(404,'Image not published.');
        return { status:200, assetId:id };
      }
      if (parts[0] && parts[0] !== 'guides') fail(404,'Not found.');
      const guides = rows.filter(r=>r.kind === 'guide' && r.published);
      if (parts[1]) { const r = guides.find(x=>x.id === parts[1]); if (!r) fail(404,'Guide not published.'); return {status:200,body:publicGuide(r)}; }
      return {status:200,body:guides.map(r=>publicGuide(r,false))};
    }
    if (parts[0] !== 'records') fail(404,'Not found.');
    const id = parts[1];
    if (method === 'GET') {
      if (!id) return {status:200,body:await store.list()};
      const r = await store.get(id); if (!r) fail(404,'Document not found.'); return {status:200,body:r};
    }
    if (method === 'POST' && !id) return {status:201,body:await store.put(cleanRecord(body),0)};
    const old = await store.get(id); if (!old) fail(404,'Document not found.');
    if (!Number.isInteger(body?.version) || body.version !== old.version) fail(409,'This document changed elsewhere. Reload it before saving. Your draft is still in the editor.');
    if (method === 'PUT' && !parts[2]) return {status:200,body:await store.put(cleanRecord(body,old),body.version)};
    if (method === 'POST' && parts[2] === 'publish') {
      if (old.kind !== 'guide') fail(400,'Only customer guides can be published.');
      if (body.confirmPublic !== true) fail(400,'Confirm this guide and its images are suitable for public access.');
      for (const l of ['en','fr']) if (!old.locales[l].title.trim() || !old.locales[l].body.trim() || !old.locales[l].reviewed) fail(400,'Both languages must have content and be reviewed before publishing.');
      for (const a of assetIds(old.locales.en.body + '\n' + old.locales.fr.body)) if (!await store.hasAsset(a)) fail(400,'A referenced image is missing.');
      const r = clone(old);
      const revision = (r.revisions.at(-1)?.revision || 0) + 1;
      r.published = {revision, topic:r.topic, rolePaths:clone(r.rolePaths || []), publishedAt:new Date().toISOString(), locales:clone(r.locales)};
      r.revisions.push(clone(r.published)); r.revisions = r.revisions.slice(-30);
      while(r.revisions.length>1&&new TextEncoder().encode(JSON.stringify(r)).length>1500000)r.revisions.shift();
      if(new TextEncoder().encode(JSON.stringify(r)).length>1500000)fail(413,'This guide is too large to publish. Split it into shorter guides.');
      return {status:200,body:await store.put(r,body.version)};
    }
    if (method === 'POST' && parts[2] === 'unpublish') { const r=clone(old); r.published=null; return {status:200,body:await store.put(r,body.version)}; }
    if (method === 'POST' && parts[2] === 'restore') {
      const rev = old.revisions.find(x=>x.revision === Number(body.revision)); if (!rev) fail(404,'Revision not found.');
      const r=clone(old); r.locales=clone(rev.locales); r.topic=rev.topic; r.rolePaths=clone(rev.rolePaths || []); for(const l of ['en','fr']) r.locales[l].reviewed=false;
      return {status:200,body:await store.put(r,body.version)};
    }
    fail(405,'Action not supported.');
  } catch(e) { return {status:e.status || 500,body:{error:e.status ? e.message : 'Could not save documentation. Please retry.'}}; }
}
export function catalog(state) {
  return { features:(state.features || []).map(f=>({id:f.id,name:f.name,owner:f.owner,state:f.state,areas:(f.spaces || []).map(x=>x.replace(/^ALIE\s+/,'')),parent:f.parent || '',image:f.image || '',note:f.note || '',link:f.link || ''})), pilots:(state.pilots || []).map(p=>({id:p.id,name:p.name,features:p.features || []})) };
}

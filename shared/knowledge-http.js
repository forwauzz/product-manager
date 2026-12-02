import {handleKnowledge,validateAsset,catalog} from './knowledge.js';
// Shared HTTP boundary for local and Worker hosting; public reads never return draft records.
export async function knowledgeRequest(request,store,productStore,authed) {
  const url=new URL(request.url), path=url.pathname;
  const json=(status,body)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  try {
    const publicOnly=path.startsWith('/api/academy/') || !authed;
    if(!authed&&!path.startsWith('/api/academy/')&&!path.startsWith('/api/kb/assets/'))return json(401,{error:'Sign in first.'});
    if(!['GET','HEAD'].includes(request.method)) {
      if(request.headers.get('Origin') && request.headers.get('Origin')!==url.origin)return json(403,{error:'Use the editor on this site.'});
      if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json(403,{error:'Use the editor on this site.'});
    }
    if(path==='/api/kb/catalog'&&authed&&request.method==='GET')return json(200,catalog((await productStore.load()).state));
    if(path==='/api/kb/sources'&&authed&&request.method==='POST') {
      const name=decodeURIComponent(request.headers.get('X-Filename')||'source').slice(0,180);
      const ext=name.toLowerCase().match(/\.(md|txt|docx|png|jpe?g|html?)$/)?.[1];
      if(!ext)return json(400,{error:'Use Markdown, TXT, DOCX, PNG, JPEG or a standalone HTML prototype.'});
      if(Number(request.headers.get('Content-Length'))>8388608)return json(413,{error:'Source exceeds 8 MB.'});
      const bytes=new Uint8Array(await request.arrayBuffer());if(!bytes.length||bytes.length>8388608)return json(413,{error:'Source must be between 1 byte and 8 MB.'});
      const mime=ext==='docx'?'application/vnd.openxmlformats-officedocument.wordprocessingml.document':ext==='png'?'image/png':ext==='jpg'||ext==='jpeg'?'image/jpeg':ext==='html'||ext==='htm'?'text/html':'text/plain';
      if(ext==='docx'&&!(bytes[0]===80&&bytes[1]===75))return json(400,{error:'Invalid DOCX file.'});
      if(ext==='png'||ext==='jpg'||ext==='jpeg')validateAsset(bytes,mime);
      if(ext==='html'||ext==='htm'){
        const start=new TextDecoder().decode(bytes.slice(0,2048)).trimStart().toLowerCase();
        if(!start.startsWith('<!doctype html')&&!start.startsWith('<html'))return json(400,{error:'Use a standalone HTML document.'});
      }
      const id='src_'+crypto.randomUUID();await store.putSource(id,bytes,{mime,name});return json(201,{id,url:'/api/kb/sources/'+id});
    }
    if(path.startsWith('/api/kb/sources/')&&request.method==='GET'&&authed) {
      const id=path.split('/')[4],owned=(await store.list()).some(r=>r.kind==='document'&&(r.source?.assetId===id||r.history?.some(h=>h.source?.assetId===id)));
      if(!owned)return json(404,{error:'Source not found.'});
      const source=await store.getSource(id);if(!source)return json(404,{error:'Source not found.'});
      if(url.searchParams.get('preview')==='1'&&source.mime==='text/html')return new Response(source.bytes,{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'",'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
      return new Response(source.bytes,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="${String(source.name||'source').replace(/[^a-zA-Z0-9._-]/g,'_')}"`,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }
    if(path==='/api/kb/assets'&&authed&&request.method==='POST') {
      if(Number(request.headers.get('Content-Length'))>8388608)return json(413,{error:'Image exceeds 8 MB.'});
      const bytes=new Uint8Array(await request.arrayBuffer()),mime=request.headers.get('Content-Type')?.split(';')[0];validateAsset(bytes,mime);
      const id='img_'+crypto.randomUUID();await store.putAsset(id,bytes,{mime,name:(request.headers.get('X-Filename')||'Image').slice(0,180)});
      return json(201,{id,url:'/api/kb/assets/'+id});
    }
    if(path.startsWith('/api/kb/assets/')&&request.method==='GET') {
      const id=path.split('/')[4];
      if(!authed) {const check=await handleKnowledge({method:'GET',path:'/assets/'+id,publicOnly:true},store);if(check.status!==200)return json(check.status,check.body);}
      const asset=await store.getAsset(id);if(!asset)return json(404,{error:'Image not found.'});
      return new Response(asset.bytes,{headers:{'Content-Type':asset.mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }
    let body=null;
    if(!['GET','HEAD'].includes(request.method)) {const raw=await request.text();if(raw.length>1600000)return json(413,{error:'Document too large.'});try{body=JSON.parse(raw);}catch{return json(400,{error:'Use valid JSON.'});}}
    const out=await handleKnowledge({method:request.method,path:path.replace(/^\/api\/(kb|academy)/,''),body,publicOnly},store);
    return json(out.status,out.body);
  }catch(e){return json(e.status||500,{error:e.status?e.message:'Documentation is unavailable. Please retry.'});}
}

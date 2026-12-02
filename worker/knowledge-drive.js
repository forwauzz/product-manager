import {accessToken} from './drive.js';
import {assetIds} from '../shared/knowledge.js';
import {KnowledgeD1Store} from './knowledge-store.js';

const ROOT='0AMp8LC2VJ8fpUk9PVA';
const FOLDER='ALIE Documentation';
async function drive(token,url,init={},request=fetch){const res=await request(url,{...init,headers:{Authorization:'Bearer '+token,...init.headers}});if(!res.ok)throw Error('Google Drive returned '+res.status+': '+(await res.text()).slice(0,180));return res.json();}
async function folder(token,request){
  const q=encodeURIComponent(`name = '${FOLDER}' and '${ROOT}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`);
  const found=await drive(token,'https://www.googleapis.com/drive/v3/files?q='+q+'&fields=files(id,name)&supportsAllDrives=true&includeItemsFromAllDrives=true',{},request);
  if(found.files?.[0])return found.files[0].id;
  const made=await drive(token,'https://www.googleapis.com/drive/v3/files?supportsAllDrives=true&fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder',parents:[ROOT]})},request);return made.id;
}
async function upload(token,parent,name,bytes,mime,id,request){
  if(bytes instanceof ReadableStream)bytes=new Uint8Array(await new Response(bytes).arrayBuffer());
  if(id){const updated=await drive(token,'https://www.googleapis.com/upload/drive/v3/files/'+encodeURIComponent(id)+'?uploadType=media&supportsAllDrives=true&fields=id',{method:'PATCH',headers:{'Content-Type':mime},body:bytes},request);return updated.id;}
  const boundary='alie'+crypto.randomUUID().replace(/-/g,'');
  const metadata=JSON.stringify({name,mimeType:mime,parents:[parent]});
  const body=new Blob([`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`,bytes,`\r\n--${boundary}--`]);
  const created=await drive(token,'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body},request);return created.id;
}
export async function backupDocument(env,id,version){
  return backupDocumentWithToken(env,id,version,()=>accessToken(env));
}
export async function backupDocumentWithToken(env,id,version,token,request=fetch){
  const store=new KnowledgeD1Store(env.DB,env.KB_ASSETS),r=await store.get(id);
  if(!r||r.kind!=='document')throw Object.assign(Error('Document not found.'),{status:404});
  if(r.version!==version)throw Object.assign(Error('Document changed elsewhere. Reload before backing up.'),{status:409});
  const previous=r.drive||{};
  try{
    token=typeof token==='function'?await token():token;
    const parent=await folder(token,request);
    const source=r.source?.assetId?await store.getSource(r.source.assetId):null;
    let sourceId=previous.sourceAssetId===r.source?.assetId?previous.sourceId:null;
    if(source)sourceId=await upload(token,parent,id+'-original-'+r.source.name,source.bytes,source.mime||'application/octet-stream',sourceId,request);
    const imageIds={...(previous.imageIds||{})};
    for(const assetId of assetIds(r.body)){
      const image=await store.getAsset(assetId);if(!image)throw Error('Referenced image '+assetId+' is missing.');
      imageIds[assetId]=await upload(token,parent,id+'-'+assetId,image.bytes,image.mime,imageIds[assetId],request);
    }
    const portableBody=r.body.replace(/\/api\/kb\/assets\/([a-zA-Z0-9_-]+)/g,(_,assetId)=>imageIds[assetId]?`./${id}-${assetId}`:`[missing image ${assetId}]`);
    const lines=[`---`,`id: ${id}`,`type: ${r.docType}`,`title: ${JSON.stringify(r.title)}`,`product: ${JSON.stringify(r.product)}`,`owner: ${JSON.stringify(r.owner)}`,`status: ${r.status}`,`feature_id: ${JSON.stringify(r.featureId||'')}`,`prototype_version: ${JSON.stringify(r.prototypeVersion||'')}`,`prototype_date: ${JSON.stringify(r.prototypeDate||'')}`,`revision: ${r.revision}`,`updated_at: ${r.updatedAt}`,`original_source: ${JSON.stringify(sourceId||r.source?.name||'')}`,`---`,``,`# ${r.title}`,``,r.summary?`> ${r.summary}\n`:'' ,portableBody];
    const markdown=lines.join('\n');
    const fileId=await upload(token,parent,id+'.md',markdown,'text/markdown',previous.fileId,request);
    r.drive={status:'ok',fileId,sourceId,sourceAssetId:r.source?.assetId||null,imageIds,at:new Date().toISOString(),url:'https://drive.google.com/file/d/'+fileId+'/view'};
  }catch(e){r.drive={...previous,status:'needs_attention',error:String(e.message).slice(0,250),at:new Date().toISOString()};}
  return store.put(r,version);
}

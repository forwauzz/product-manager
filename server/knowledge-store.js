import fs from 'node:fs';
import path from 'node:path';
export class KnowledgeFileStore {
  constructor(dir) { this.dir=dir; fs.mkdirSync(dir,{recursive:true}); this.assets=path.join(dir,'assets'); fs.mkdirSync(this.assets,{recursive:true}); this.sources=path.join(dir,'sources');fs.mkdirSync(this.sources,{recursive:true}); }
  file(id) { if(!/^[a-zA-Z0-9_-]+$/.test(id)) throw Object.assign(new Error('Invalid identifier'),{status:400}); return path.join(this.dir,id+'.json'); }
  async list() { return fs.readdirSync(this.dir).filter(x=>x.startsWith('kb_')&&x.endsWith('.json')).map(x=>JSON.parse(fs.readFileSync(path.join(this.dir,x),'utf8'))); }
  async get(id) { try { return JSON.parse(fs.readFileSync(this.file(id),'utf8')); } catch(e) {if(e.code==='ENOENT')return null;throw e;} }
  async put(r,expected) { const file=this.file(r.id); const old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null; if((old?.version||0)!==expected)throw Object.assign(new Error('Document changed elsewhere. Reload before saving.'),{status:409}); const out={...r,version:expected+1,updatedAt:new Date().toISOString()}; const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(out,null,2));fs.renameSync(tmp,file);return out; }
  async hasAsset(id) { return /^img_[a-zA-Z0-9_-]+$/.test(id) && fs.existsSync(path.join(this.assets,id+'.json')); }
  async putAsset(id,bytes,meta) {fs.writeFileSync(path.join(this.assets,id),bytes);fs.writeFileSync(path.join(this.assets,id+'.json'),JSON.stringify(meta));}
  async getAsset(id) {if(!await this.hasAsset(id))return null;return {bytes:fs.readFileSync(path.join(this.assets,id)),...JSON.parse(fs.readFileSync(path.join(this.assets,id+'.json'),'utf8'))};}
  async putSource(id,bytes,meta) {fs.writeFileSync(path.join(this.sources,id),bytes);fs.writeFileSync(path.join(this.sources,id+'.json'),JSON.stringify(meta));}
  async getSource(id) {if(!/^src_[a-zA-Z0-9_-]+$/.test(id)||!fs.existsSync(path.join(this.sources,id+'.json')))return null;return {bytes:fs.readFileSync(path.join(this.sources,id)),...JSON.parse(fs.readFileSync(path.join(this.sources,id+'.json'),'utf8'))};}
}

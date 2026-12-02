export class KnowledgeD1Store {
  constructor(db,bucket) {this.db=db;this.bucket=bucket;}
  async list() {const r=await this.db.prepare('SELECT version, content FROM kb_records ORDER BY updated_at DESC').all();return r.results.map(x=>({...JSON.parse(x.content),version:x.version}));}
  async get(id) {const r=await this.db.prepare('SELECT version, content FROM kb_records WHERE id = ?').bind(id).first();return r?{...JSON.parse(r.content),version:r.version}:null;}
  async put(r,expected) {
    const out={...r,version:expected+1,updatedAt:new Date().toISOString()};
    const result=expected===0 ? await this.db.prepare('INSERT OR IGNORE INTO kb_records (id,version,content,updated_at) VALUES (?,1,?,?)').bind(r.id,JSON.stringify(out),out.updatedAt).run() : await this.db.prepare('UPDATE kb_records SET version=version+1, content=?, updated_at=? WHERE id=? AND version=?').bind(JSON.stringify(out),out.updatedAt,r.id,expected).run();
    if(!result.meta.changes)throw Object.assign(new Error('Document changed elsewhere. Reload before saving.'),{status:409});return out;
  }
  async hasAsset(id) {return !!(this.bucket && /^img_[a-zA-Z0-9_-]+$/.test(id) && await this.bucket.head('knowledge/'+id));}
  async putAsset(id,bytes,meta) {if(!this.bucket)throw Object.assign(new Error('Documentation image storage is not configured.'),{status:503});await this.bucket.put('knowledge/'+id,bytes,{httpMetadata:{contentType:meta.mime},customMetadata:{name:meta.name}});}
  async getAsset(id) {if(!this.bucket||!/^img_[a-zA-Z0-9_-]+$/.test(id))return null;const r=await this.bucket.get('knowledge/'+id);return r?{bytes:r.body,mime:r.httpMetadata.contentType,name:r.customMetadata.name}:null;}
  async putSource(id,bytes,meta) {if(!this.bucket)throw Object.assign(new Error('Documentation source storage is not configured.'),{status:503});await this.bucket.put('knowledge-sources/'+id,bytes,{httpMetadata:{contentType:meta.mime},customMetadata:{name:meta.name}});}
  async getSource(id) {if(!this.bucket||!/^src_[a-zA-Z0-9_-]+$/.test(id))return null;const r=await this.bucket.get('knowledge-sources/'+id);return r?{bytes:r.body,mime:r.httpMetadata.contentType,name:r.customMetadata.name}:null;}
}

import fs from 'node:fs/promises';import {normalize} from '../shared/core.js';
const base='https://product-manager-knowledge-preview.uzzielt.workers.dev';
const passcode=(await fs.readFile('access-knowledge-preview.txt','utf8')).match(/Passcode: (.+)/)[1];
const login=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({passcode})});if(!login.ok)throw Error('Preview sign-in failed');const Cookie=login.headers.get('set-cookie').split(';')[0];
const snapshot=JSON.parse(await fs.readFile('data/backups/current-pilot-state.json','utf8'))[0].results[0];const source=JSON.parse(snapshot.state);
// Explicit allowlist. No meetings, review links, feedback, contact details, Drive IDs or source notes.
const clean=normalize({projects:source.projects.map(p=>({id:p.id,name:p.name})),spaces:source.spaces,people:[],students:[],features:source.features.map(f=>({id:f.id,project:f.project,name:f.name,state:f.state,spaces:f.spaces,parent:f.parent,owner:'',note:'',image:'',link:''})),icps:[],log:[],pilots:[{id:'p_mtx7wt04',name:'Le Cabinet M',features:['mu5ewni7fqxtr'],note:'Documentation preview. No live pilot history is copied here.'}],ideas:[],decisions:[]});
const current=await(await fetch(base+'/api/state',{headers:{Cookie}})).json();
const result=await fetch(base+'/api/state',{method:'PUT',headers:{Cookie,'Content-Type':'application/json',Origin:base},body:JSON.stringify({state:clean,version:current.version})});if(!result.ok)throw Error('Catalog seed failed: '+await result.text());
console.log('Preview catalog copied through an explicit metadata allowlist:',clean.features.length,'feature names. Live pilot records excluded.');

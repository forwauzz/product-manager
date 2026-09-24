// Renderers receive the app's existing API, navigation and editor helpers.
export function installPackages(ctx){
  const {api,esc,t,date,link,button,field,shell,markdown,diagrams,lightbox,notice,action,ask,roles,$,$$,getLang,setLang,setDirty,getDirty,getRecords}=ctx;
  const href=(role,id)=>'#role/'+role+(id?'/guide/'+id:'');
  function languageControls(){return `<div class="package-languages" aria-label="${t('Language','Langue')}">${['fr','en'].map(l=>`<button data-package-language="${l}" aria-pressed="${getLang()===l}">${l==='fr'?'Français':'English'}</button>`).join('')}</div>`;}
  async function renderPackage(pkg,all,id){
    const lang=getLang(),role=roles.find(r=>r.id===pkg.role),locale=pkg.locales[lang];
    const guides=pkg.items.map(id=>all.find(g=>g.id===id)).filter(Boolean),index=guides.findIndex(g=>g.id===id);
    const guide=id?await api('/api/academy/guides/'+encodeURIComponent(id)):null;
    const home=href(pkg.role),first=guides[0],previous=guides[index-1],next=guides[index+1];
    const metadata=[locale.preparedBy?t('Prepared by ','Préparé par ')+locale.preparedBy:'',pkg.publishedAt?t('Updated ','Mis à jour le ')+date(pkg.publishedAt):'',pkg.revision?t('Revision ','Révision ')+pkg.revision:''].filter(Boolean).map(esc).join(' · ');
    const body=guide?`<div class="package-article-head"><p class="eyebrow">${esc(role[lang])} · ${index+1} / ${guides.length}</p><h1>${esc(guide.locales[lang].title)}</h1><p class="lead">${esc(guide.locales[lang].summary)}</p></div><article class="prose">${markdown(guide.locales[lang].body)}</article><nav class="package-pagination" aria-label="${t('Reading order','Ordre de lecture')}">${link(previous?t('← Previous','← Précédent'):t('← Package home','← Accueil du parcours'),previous?href(pkg.role,previous.id):home,'button')}${link(next?t('Next: ','Ensuite : ')+next.locales[lang].title:t('Back to package home','Retour à l’accueil du parcours'),next?href(pkg.role,next.id):home,'button primary')}</nav>`:`<section class="package-cover"><div class="package-cover-copy"><p class="package-kicker">${esc(role[lang])} · ${guides.length} ${t('guides','guides')}</p><h1>${esc(locale.title)}</h1><p class="package-subtitle">${esc(locale.subtitle)}</p><p class="package-meta">${metadata}</p><p class="package-intro">${esc(locale.intro)}</p></div><div class="package-cover-footer">${link(t('← All guides','← Tous les guides'),'#role/all','button cover-secondary')}${first?link(t('Start reading →','Commencer la lecture →'),href(pkg.role,first.id),'button cover-start'):`<p>${t('The guides for this package are being prepared.','Les guides de ce parcours sont en préparation.')}</p>`}</div></section>`;
    shell(body,'guides',role[lang]);
    $('.shell').classList.add(guide?'package-reading':'package-home');
    $('.page').classList.add(guide?'package-article':'package-home-page');
    $('.topbar').innerHTML=`${link('ALIE Academy','#role/all','package-brand')}${languageControls()}<span class="package-top-label">${esc(role[lang])}</span>`;
    if(guide){
      $('.sidebar').innerHTML=`${link('ALIE ACADEMY',home,'package-sidebar-brand')}<nav class="package-outline" aria-label="${t('Package contents','Contenu du parcours')}">${link(t('Package home','Accueil du parcours'),home,'navitem package-home-link')}${guides.map((g,i)=>`<a class="package-outline-item ${g.id===id?'active':''}" href="${href(pkg.role,g.id)}" ${g.id===id?'aria-current="page"':''}><span>${i+1}</span><span>${esc(g.locales[lang].title)}</span></a>`).join('')}</nav>${link(t('All guides','Tous les guides'),'#role/all','package-all-link')}`;
    }
    $$('[data-package-language]').forEach(b=>b.onclick=()=>setLang(b.dataset.packageLanguage));
    // shell already binds image enlargement and safe diagrams for article content.
    window.scrollTo({top:0,behavior:'instant'});
  }
  async function editPackage(roleId){
    const role=roles.find(r=>r.id===roleId);
    if(!role)throw Error('Role package not found.');
    let pkg=await api('/api/kb/packages/'+role.id),language='en';
    const records=getRecords().filter(r=>r.kind==='guide');
    const collect=()=>{pkg.locales[language]={title:$('#package-title').value,subtitle:$('#package-subtitle').value,intro:$('#package-intro').value,preparedBy:$('#package-author').value};};
    function draw(){
      const l=pkg.locales[language];
      const candidates=records.filter(r=>r.published&&!pkg.items.includes(r.id));
      shell(`<div class="pagehead"><div><div class="eyebrow">Academy / Role package</div><h1>${esc(role.en)} package</h1><p class="lead">A welcome page and a reading order you can share with this role.</p></div><div class="actions">${link('Open shared package ↗','/academy#role/'+role.id,'button')}${button('Copy share link','package-copy')}${button('Save draft','package-save')}${button('Publish package','package-publish','primary')}</div></div><nav class="tabs" aria-label="Role packages">${roles.map(r=>link(r.en,'#packages/'+r.id,r.id===role.id?'active':'')).join('')}</nav><h2>Welcome page</h2><div class="package-editor-languages">${['en','fr'].map(l=>`<button data-editor-language="${l}" aria-pressed="${l===language}">${l==='en'?'English':'Français'}</button>`).join('')}</div><div class="formgrid">${field('Title','package-title',l.title)}${field('Subtitle','package-subtitle',l.subtitle)}${field('Prepared by','package-author',l.preparedBy)}<label class="field wide">Welcome message<textarea id="package-intro" rows="4">${esc(l.intro)}</textarea></label></div><h2>Included guides <span class="muted">(${pkg.items.length})</span></h2><p class="hint">Add a published guide, remove it from this role, or use the arrows to change the reading order. Removing an item here does not delete its guide. Changes stay in this draft until you publish the package.</p><div class="package-item-editor">${pkg.items.map((id,i)=>{const g=records.find(r=>r.id===id);return `<div class="package-edit-item"><span class="package-position">${i+1}</span><div class="package-item-title">${g?link(g.title,'#guide/'+id):esc('Unavailable guide')}${g&&!g.published?'<small>Not currently published — remove or publish the guide first.</small>':''}</div><div class="actions"><button data-move-item="${i}" data-direction="-1" aria-label="Move ${esc(g?.title||'item')} up" ${i===0?'disabled':''}>↑</button><button data-move-item="${i}" data-direction="1" aria-label="Move ${esc(g?.title||'item')} down" ${i===pkg.items.length-1?'disabled':''}>↓</button><button data-remove-item="${i}" aria-label="Remove ${esc(g?.title||'item')} from this role">Remove</button></div></div>`;}).join('')||'<div class="empty">Add the first guide to this package.</div>'}</div><div class="package-add-row"><label class="field">Add a guide<select id="package-add-guide"><option value="">Choose a published guide…</option>${candidates.map(g=>`<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('')}</select></label>${button('Add to package','package-add')}</div><p class="hint">${pkg.published?.revision?'Published revision '+pkg.published.revision+' · '+date(pkg.published.publishedAt):'Welcome page and guide selection are ready for your first publication.'}</p>`,'packages','Academy / Role packages');
      ['package-title','package-subtitle','package-author','package-intro'].forEach(id=>$('#'+id).addEventListener('input',()=>setDirty(true)));
      $$('[data-editor-language]').forEach(b=>b.onclick=()=>{collect();language=b.dataset.editorLanguage;draw();});
      $$('[data-remove-item]').forEach(b=>b.onclick=()=>{collect();pkg.items.splice(Number(b.dataset.removeItem),1);setDirty(true);draw();});
      $$('[data-move-item]').forEach(b=>b.onclick=()=>{collect();const i=Number(b.dataset.moveItem),j=i+Number(b.dataset.direction);[pkg.items[i],pkg.items[j]]=[pkg.items[j],pkg.items[i]];setDirty(true);draw();});
      $('#package-add').onclick=()=>{const id=$('#package-add-guide').value;if(!id)return;collect();pkg.items.push(id);setDirty(true);draw();};
      $('#package-copy').onclick=()=>action(async()=>{await navigator.clipboard.writeText(new URL('/academy#role/'+role.id,location.origin).href);notice('Share link copied.');});
      $('#package-save').onclick=()=>action(async()=>{collect();pkg=await api('/api/kb/packages/'+role.id,'PUT',pkg);setDirty(false);draw();notice('Package draft saved. The shared package is unchanged.');});
      $('#package-publish').onclick=()=>action(async()=>{if(getDirty())throw Error('Save the package draft before publishing.');if(!await ask('Publish this welcome page in both languages and its guide selection? Only already-published guide content will be included.'))return;pkg=await api('/api/kb/packages/'+role.id+'/publish','POST',{version:pkg.version,confirmPublic:true});draw();notice('Role package published. Your share link stays the same.');});
    }
    draw();
  }
  return {renderPackage,editPackage};
}

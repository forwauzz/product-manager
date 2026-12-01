(function () {
  'use strict';
  const screen = document.body.dataset.hub || 'wiki';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const searchIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/></svg>';
  const motif = '<div class="motif second" aria-hidden="true"><i></i><i></i><i></i></div><div class="motif first" aria-hidden="true"><i></i><i></i><i></i></div>';
  const flow = '<div class="flow" aria-hidden="true"><span>▣</span><i></i><span>✓</span><i></i><span>↗</span></div>';
  const data = {
    wiki: {
      brand: 'WIKI', kicker: 'ONE PLACE FOR THE TEAM', title: 'Welcome to ALIE', subtitle: 'Find what we are building, how it works, and how to use it.',
      placeholder: 'Search product work and documentation...', section: 'Where would you like to go?', sectionSub: 'Three clear doors. Everything stays connected.',
      nav: [['Product Work','/product-work.html'],['ALIE Documentation','/knowledge.html#home'],['Client Help','/academy.html#home']],
      cards: [
        ['PLAN & LEARN','Product Work','Pilots, meetings, feedback, features, roadmap and market in one working space.','Open Product Work','green','/product-work.html',motif],
        ['BUILD & EXPLAIN','ALIE Documentation','Living notes for features and workflows, with screenshots, demos and technical details.','Open Documentation','notebook','/knowledge.html#home','<span class="badge">TEAM KNOWLEDGE</span>'],
        ['LEARN & SUPPORT','Client Help','Simple, searchable guides for the people using ALIE, in English and French.','Open Client Help','landscape','/academy.html#home','<span class="badge">GUIDES FOR CLIENTS</span>']
      ]
    },
    product: {
      brand: 'PRODUCT WORK', kicker: 'PRODUCT WORK', title: 'What are we learning and building?', subtitle: 'Follow client needs from conversation to delivery.',
      placeholder: 'Search pilots, meetings, feedback and features...', section: 'Choose where to work', sectionSub: 'Your existing product work, grouped into clear starting points.',
      nav: [['Wiki home','/wiki.html'],['Pilots','/product.html#/pilots'],['Roadmap','/product.html#/work/timeline'],['Features','/product.html#/library'],['Market','/product.html#/library/market']],
      cards: [
        ['CLIENT CONTEXT','Pilots','See each pilot’s people, meetings, feedback, priorities and shared reviews.','Open pilots','notebook','/product.html#/pilots','<span class="badge">CLIENT WORK</span>'],
        ['DELIVERY','Roadmap & Features','See what exists, what is planned, and the order of delivery.','Open roadmap','green','/product.html#/work/timeline',flow],
        ['LANDSCAPE','Market','Explore verticals, segments and key players at a glance.','Open market','landscape','/product.html#/library/market','<span class="badge">HIGH-LEVEL VIEW</span>']
      ],
      quick: [['Recent meeting notes','/product.html#/pilots'],['Open feature decisions','/product.html#/work/decisions'],['Current pilot priorities','/product.html#/pilots']]
    }
  };
  const config = data[screen] || data.wiki;
  const card = item => `<a class="hub-card" href="${item[5]}"><div class="hub-art ${item[4]}">${item[6]}</div><div class="hub-copy"><div class="hub-tag">${item[0]}</div><h3>${item[1]}</h3><p>${item[2]}</p><span class="hub-action">${item[3]} →</span></div></a>`;
  document.querySelector('#app').innerHTML = `<div class="hub ${screen}"><header class="hub-header"><a class="hub-brand" href="/wiki.html">ALIE<small>${config.brand}</small></a><nav class="hub-nav" aria-label="Main navigation">${config.nav.map(([label,href])=>`<a href="${href}">${label}</a>`).join('')}<span class="sep" aria-hidden="true"></span><span class="hub-avatar" aria-label="Team workspace">UT</span></nav></header><main class="hub-main"><section class="hub-hero"><div class="hub-kicker">${config.kicker}</div><h1>${config.title}</h1><p>${config.subtitle}</p><form class="hub-search" role="search">${searchIcon}<input id="hub-search" type="search" placeholder="${config.placeholder}" aria-label="${config.placeholder}" autocomplete="off"><button id="hub-clear" type="button" hidden>Clear</button></form></section><section id="hub-cards" class="hub-cards"><div class="hub-sectionhead"><div><h2>${config.section}</h2><p>${config.sectionSub}</p></div></div><div class="hub-grid">${config.cards.map(card).join('')}</div>${config.quick?`<div class="hub-subsection"><div class="hub-sectionhead"><div><h2>Quick access</h2><p>Pick up where your work is moving.</p></div></div><div class="hub-minirow">${config.quick.map(([label,href])=>`<a class="hub-mini" href="${href}"><span><b>${label}</b><small>Open the latest items</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div></div>`:''}</section><section id="hub-results" class="hub-results" hidden aria-live="polite"></section></main><footer class="hub-footer"><span>ALIE ${config.brand}</span><span>A clearer home for ALIE.</span></footer></div>`;
  const input = document.querySelector('#hub-search'), results = document.querySelector('#hub-results'), cards = document.querySelector('#hub-cards'), clear = document.querySelector('#hub-clear');
  const form = document.querySelector('.hub-search');
  if (screen === 'product') {
    form.onsubmit = event => {event.preventDefault();if(input.value.trim())location.href='/product.html?q='+encodeURIComponent(input.value.trim())+'#/today';};
    input.oninput = () => {clear.hidden = !input.value;};
  } else {
    let indexPromise;
    const normalize = text => String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const loadIndex = () => indexPromise || (indexPromise = Promise.all([fetch('/api/state'),fetch('/api/kb/records')]).then(async ([stateRes,docsRes]) => {
      if(stateRes.status===401||docsRes.status===401){location.href='/login.html';throw new Error('Sign in first.');}
      if(!stateRes.ok||!docsRes.ok)throw new Error('Search is unavailable right now.');
      const state=(await stateRes.json()).state || {}, docs=await docsRes.json(), entries=[];
      for(const pilot of state.pilots||[]){
        entries.push({type:'Pilot',title:pilot.name,summary:pilot.description||'',href:'/product.html#/pilots/'+encodeURIComponent(pilot.id)+'/overview'});
        for(const meeting of pilot.sessions||[])entries.push({type:'Meeting · '+pilot.name,title:meeting.title||meeting.purpose||'Meeting',summary:meeting.purpose||'',href:'/product.html#/pilots/'+encodeURIComponent(pilot.id)+'/meetings'});
        for(const request of pilot.requests||[])entries.push({type:'Improvement · '+pilot.name,title:request.title,summary:request.problem||request.description||'',href:'/product.html#/pilots/'+encodeURIComponent(pilot.id)+'/delivery/requests'});
      }
      for(const feature of state.features||[])entries.push({type:'Feature',title:feature.name,summary:feature.note||'',href:'/product.html#/feature/'+encodeURIComponent(feature.id)});
      for(const doc of Array.isArray(docs)?docs:[])if(doc.kind==='feature')entries.push({type:'Documentation',title:doc.title,summary:doc.sections?.overview||'',href:'/knowledge.html#feature/'+encodeURIComponent(doc.featureId||doc.id)+'/overview'});
      return entries;
    }));
    let sequence=0;
    const update=async()=>{
      const q=normalize(input.value.trim()),token=++sequence;clear.hidden=!q;cards.hidden=!!q;results.hidden=!q;
      if(!q)return;
      results.innerHTML='<p>Searching…</p>';
      try{const entries=await loadIndex();if(token!==sequence)return;const hits=entries.filter(item=>normalize(item.title+' '+item.summary+' '+item.type).includes(q)).slice(0,20);results.innerHTML=`<div class="hub-sectionhead"><div><h2>Search results</h2><p>${hits.length} ${hits.length===1?'result':'results'} shown</p></div></div>`+(hits.length?hits.map(item=>`<a class="hub-result" href="${item.href}"><small>${escape(item.type)}</small><strong>${escape(item.title)}</strong><p>${escape(item.summary).slice(0,180)}</p></a>`).join(''):'<div class="hub-empty">Nothing matches. Try another search term.</div>');}
      catch(error){if(token===sequence)results.innerHTML=`<div class="hub-empty">${escape(error.message)}</div>`;}
    };
    input.oninput=update;
    form.onsubmit=event=>{event.preventDefault();update();};
  }
  clear.onclick=()=>{input.value='';input.dispatchEvent(new Event('input'));input.focus();};
})();

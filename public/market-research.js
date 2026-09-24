(function () {
  'use strict';
  var selected = null;
  window.AlieMarket = { render: function (host, api) {
    var data = window.ALIE_MARKET_RESEARCH;
    var root = api.el('section', 'mr'); host.appendChild(root);
    function button(text, action, cls) { var b=api.el('button',cls||'btn ghost',text); b.type='button'; b.onclick=action; return b; }
    function markdown(text) { var n=api.el('div','mr-copy'); n.innerHTML=api.html(text); n.querySelectorAll('a').forEach(function(a){a.target='_blank';a.rel='noopener noreferrer';}); return n; }
    function draw(id) { selected=id; root.replaceChildren(); root.closest('.scroll').scrollTop=0; if(id) profile(data.profiles.find(function(p){return p.id===id;})); else overview(); }
    function heading(kicker,title,lead) {root.appendChild(api.el('p','mr-kicker',kicker));var h=api.el('h2','mr-title',title);h.tabIndex=-1;root.appendChild(h);if(lead)root.appendChild(api.el('p','mr-lead',lead));return h;}
    function box(title,text){var s=api.el('section','mr-section');s.appendChild(api.el('h3',null,title));s.appendChild(markdown(text));root.appendChild(s);return s;}
    function overview(){
      heading('CUSTOMERS · RESEARCH IN PROGRESS','Follow the case. Find the customer.','Who touches the file, where the work gets difficult, and who could pay for an improvement.');
      var intro=api.el('div','mr-callout');intro.appendChild(api.el('strong',null,'Start with three segments'));intro.appendChild(api.el('p',null,'Law firms, medical experts and assessment companies. This is our discovery priority, not a proven market ranking.'));root.appendChild(intro);
      var grid=api.el('div','mr-grid');
      data.profiles.forEach(function(p){var b=button('',function(){draw(p.id);root.querySelector('.mr-title').focus();},'mr-card');b.appendChild(api.avatar(p.icon,'lg'));b.appendChild(api.el('span','mr-badge',p.priority?'Research first':p.id==='K'?'Participant':'To explore'));b.appendChild(api.el('h3',null,p.title));b.appendChild(api.el('p',null,p.summary));b.appendChild(api.el('span','mr-open','View profile →'));grid.appendChild(b);});root.appendChild(grid);
      var details=api.el('details','mr-section');details.appendChild(api.el('summary',null,'Existing profiles & supporting tools'));details.appendChild(api.el('p',null,'Your earlier notes, regimes, market estimates and feature links remain here.'));
      var list=api.el('div','mr-records');api.records().filter(function(r){return !/^research-2026-/.test(r.id);}).forEach(function(r){list.appendChild(button(r.name,function(){api.openRecord(r.id);}));});details.appendChild(list);details.appendChild(button('Open existing market tools',api.legacy));root.appendChild(details);
      root.appendChild(api.el('p','mr-foot','Research snapshot: '+data.date+'. Company examples are research references, not confirmed ALIE prospects.'));
    }
    function profile(p){
      root.appendChild(button('← All customer segments',function(){draw(null);}));
      root.appendChild(api.avatar(p.icon,'lg'));
      var h=heading(p.priority?'RESEARCH FIRST · HYPOTHESIS':'CUSTOMER RESEARCH',p.title,p.summary);
      var strip=api.el('div','mr-status');['Confirmed: source-backed activities','Estimated: ALIE fit & buying roles','Unknown: pricing & qualified market size'].forEach(function(t){strip.appendChild(api.el('span',null,t));});root.appendChild(strip);
      var parts=p.body.split(/\n\n+/);
      var roles=parts.filter(function(t){return /\*\*(Who touches|Avatars|Role)/.test(t);});
      box('Who touches the file',roles.join('\n\n')||'Roles and budget ownership still need direct validation.');
      box('The work, the problem & the opportunity',parts.filter(function(t){return roles.indexOf(t)<0;}).join('\n\n'));
      box('Example organizations',p.examples+'\n\nResearch examples only. Their interest in ALIE and purchasing authority have not been confirmed.');
      var fin=p.financial;
      var econ=box('The financial picture',fin?fin.summary:'**Unknown — to establish through discovery.** Count unique purchasing units, not everyone who touches a file.');
      var metrics=api.el('div','mr-metrics');
      var metricRows=fin?fin.metrics:['Relevant files / month','Preparation hours / file','Current spend · CAD','Willingness to pay · CAD','Sales cycle','ALIE cost to serve'].map(function(t){return [t,'Not yet validated','Unknown'];});
      metricRows.forEach(function(row){var m=api.el('div');m.appendChild(api.el('span',null,row[0]));m.appendChild(api.el('strong',null,row[1]));m.appendChild(api.el('small','mr-metric-status',row[2]));metrics.appendChild(m);});econ.appendChild(metrics);
      if(fin){econ.appendChild(markdown(fin.evidence));var scenario=api.el('details','mr-section');scenario.appendChild(api.el('summary',null,'How the economics could work · assumptions visible'));scenario.appendChild(markdown(fin.scenario));econ.appendChild(scenario);econ.appendChild(api.el('h4',null,'What would validate this'));econ.appendChild(markdown(fin.next));}
      var more=api.el('details','mr-section');more.appendChild(api.el('summary',null,'Investment questions to validate'));more.appendChild(markdown('- **Market:** How many unique organizations do this work frequently enough?\n- **Buying:** Who has the budget, what triggers a purchase, and how long does approval take?\n- **Value:** Does the product release usable capacity or avoid an actual cost?\n- **Economics:** What remains after processing, storage, support and human review?\n- **Retention:** What brings the team back, and where could use expand?\n- **Defensibility:** Why choose ALIE over current software, staff processes or general AI?\n- **Evidence:** What result would justify a paid trial?'));root.appendChild(more);
      var note=box('Discovery notes','Add what you learn here. Label it confirmed, estimated or unknown, and include the date and source.');var record=api.records().find(function(r){return r.id==='research-2026-'+p.id;});note.appendChild(api.editor(record?record.notes:'',function(v){api.saveNote(p,v);},'Capture an interview, a number, a source or the next question…','writer'));
      var refs=[...new Set(((p.body+' '+p.examples).match(/\b(?:S\d+|L1)\b/g)||[]).concat(fin?fin.refs:[]))];
      var sourceBox=api.el('details','mr-section');sourceBox.appendChild(api.el('summary',null,'Sources & evidence · '+data.date));refs.forEach(function(id){var s=data.sources[id];if(!s)return;var entry=api.el('p');entry.appendChild(api.el('strong',null,id+' · '));if(s.url){var a=api.el('a',null,s.title);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';entry.appendChild(a);}else entry.appendChild(api.el('span',null,s.title));entry.appendChild(api.el('span',null,' — '+s.detail));sourceBox.appendChild(entry);});root.appendChild(sourceBox);
      root.appendChild(api.el('p','mr-foot','Public descriptions confirm advertised activities. ALIE fit is a research hypothesis. No invented revenue, pricing or market-size figures.'));
    }
    draw(selected);
  }};
})();

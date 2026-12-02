/* Local-only ALIE Portal concept. No network requests or real delivery. */
const STORAGE_KEY = 'alie-portal-concept-v1';
const dateString = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today = () => dateString(new Date());
const daysFrom = (date, days) => { const d=new Date(`${date}T12:00:00`); d.setDate(d.getDate()+days); return dateString(d); };
const linkStatus = c => !c?.dropoffExpiresAt ? 'Not assigned' : c.dropoffExpiresAt < today() ? 'Expired' : c.dropoffActive ? 'Active' : 'Paused';
const demoBaseUrl = () => location.href.split('#')[0];
const seed = () => ({
  cases: [
    { id: '2048', title: 'Workplace evaluation', files: ['Evaluation request.pdf', 'Job description.pdf', 'Draft opinion.pdf'] },
    { id: '1932', title: 'Return-to-work review', files: ['Clinical summary.pdf', 'Work duties.pdf'] }
  ],
  contacts: [
    { id: 'c1', name: 'Équipe RH · Atelier Nord', email: 'hr@example.invalid', phone: '', address: '', kind: 'employer', responsibleName: 'RH coordinator', responsibleEmail: 'hr@example.invalid', responsiblePhone: '', dropoffActive: true, dropoffExpiresAt: daysFrom(today(),30) },
    { id: 'c2', name: 'Clinique des Rives', email: 'contact@example.invalid', phone: '', address: '' },
    { id: 'c3', name: 'Service RH · Centre Sud', email: 'team@example.invalid', phone: '', address: '', kind: 'employer', responsibleName: 'HR contact', responsibleEmail: 'team@example.invalid', responsiblePhone: '', dropoffActive: true, dropoffExpiresAt: daysFrom(today(),30) }
  ],
  templates: [
    { id: 'p1', name: 'Clarification of duties', subject: 'A question about current duties', body: 'Hello,\n\nCould you clarify the employee’s current duties?\n\nThank you,\nDre Grégoire' },
    { id: 'p2', name: 'Documents received', subject: 'Documents received', body: 'Hello,\n\nThank you. I have received the documents and will review them.\n\nDre Grégoire' },
    { id: 'p3', name: 'Request missing records', subject: 'Additional records requested', body: 'Hello,\n\nCould you send the missing records for this evaluation?\n\nThank you,\nDre Grégoire' }
  ],
  threads: [
    {
      id: 't1', subject: 'Follow-up on evaluation', participant: 'Équipe RH · Atelier Nord', address: 'hr@example.invalid', caseId: '2048', stamp: 'Today · 9:42', folder: 'inbox', status: 'Question received',
      messages: [
        { from: 'Équipe RH', date: 'Nov 24 · 10:16', body: 'Please review the documents for this workplace evaluation.', files: ['Evaluation request.pdf'] },
        { from: 'Dre Grégoire', date: 'Nov 26 · 14:05', body: 'Thank you. I have reviewed the documents and have a question before I finalize my opinion.', files: [] },
        { from: 'Équipe RH', date: 'Today · 9:42', body: 'Can you clarify how the restrictions apply to the employee’s usual duties?', files: [] }
      ]
    },
    {
      id: 't2', subject: 'New evaluation request', participant: 'Clinique des Rives', address: 'contact@example.invalid', caseId: '', stamp: 'Yesterday', folder: 'inbox', status: 'Needs a case',
      messages: [{ from: 'Clinique des Rives', date: 'Yesterday · 15:10', body: 'We have a new file for review. Could you let us know what information you need next?', files: ['Intake packet.pdf'] }]
    },
    {
      id: 't3', subject: 'Records requested', participant: 'Service RH · Centre Sud', address: 'team@example.invalid', caseId: '1932', stamp: 'Nov 25', folder: 'sent', status: 'Accessed',
      messages: [{ from: 'Dre Grégoire', date: 'Nov 25 · 11:20', body: 'Please send the updated work duties and the most recent clinical summary.', files: [], request: { what: 'Updated work duties and clinical summary', formats: 'PDF or image', max: 5, due: '' } }],
      audit: ['Email delivered', 'Code verified', 'Secure link viewed']
    },
    {
      id: 't4', subject: 'Updated duties for review', participant: 'Équipe RH · Atelier Nord', address: 'hr@example.invalid', caseId: '1932', stamp: 'Mon · 14:18', folder: 'inbox', status: 'Files received',
      messages: [{ from: 'Équipe RH', date: 'Mon · 14:18', body: 'The revised duties are attached. Please let us know if you need anything else.', files: ['Revised duties.pdf'] }]
    },
    {
      id: 't5', subject: 'Question about the next step', participant: 'Service RH · Centre Sud', address: 'team@example.invalid', caseId: '2048', stamp: 'Nov 28', folder: 'inbox', status: 'Question received',
      messages: [{ from: 'Service RH', date: 'Nov 28 · 11:07', body: 'Could you confirm what information you need to complete the review?', files: [] }]
    },
    {
      id: 't6', subject: 'Additional records available', participant: 'Clinique des Rives', address: 'contact@example.invalid', caseId: '', stamp: 'Nov 27', folder: 'inbox', status: 'Needs a case',
      messages: [{ from: 'Clinique des Rives', date: 'Nov 27 · 8:30', body: 'We can provide the additional records when you are ready.', files: [] }]
    }
  ],
  nextId: 7
});

let db;
try { db = JSON.parse(localStorage.getItem(STORAGE_KEY)) || seed(); } catch { db = seed(); }
if (!db?.threads || !db?.cases || !db?.contacts || !db?.templates) db = seed();
for (const c of db.contacts) if(['c1','c3'].includes(c.id)) { if(!c.kind)c.kind='employer'; if(c.kind==='employer'&&!c.dropoffExpiresAt&&c.dropoffActive) c.dropoffExpiresAt=daysFrom(today(),30); if(!c.responsibleEmail)c.responsibleEmail=c.email; if(!c.responsibleName)c.responsibleName='HR contact'; }
const freshCompose = () => ({ audience: 'external', to: '', toName: '', organization: '', mobile: '', attention: '', caseId: '', subject: '', body: '', files: [], requestOn: false, requestWhat: '', requestType: 'Documents', requestFormats: 'PDF, TIFF or JPEG', requestMax: 5, requestDue: '', patientInitials: '', mode: 'new', threadId: '' });
let ui = {
  screen: 'mail', folder: 'inbox', selected: '', category: 'all', selectedRows: [], search: '', sidePane: '', focusExpanded: false, replyOpen: false, messageOpen: {},
  focusFiles: ['Evaluation request.pdf'], focusFile: 'Evaluation request.pdf', focusPage: 1, focusPicking: false,
  askQuestion: '', askAnswer: '', replyDrafts: {}, modal: '', modalSelected: [], toast: '',
  compose: freshCompose(), reviewSecurity: { channel: 'Separate email code', expiry: 14, views: 5 }, pendingAction: '',
  reviewFrom: 'compose', selectedContact: 'c1', selectedTemplate: 'p1', importRows: [], dropoffContact: '', dropoffDraft: { sender: '', email: '', question: '', files: [] }, dropoffSubmitted: '',
  replyExtras: {}, sideWidth: 50, fullScreen: false, fileTarget: 'compose'
};
const replyExtras = id => ui.replyExtras[id] ||= {files:[],requestOn:false,requestWhat:''};
const dropoffId = () => decodeURIComponent(location.hash.match(/^#dropoff=([^&]+)/)?.[1] || '');
if (dropoffId()) { ui.screen = 'dropoff'; ui.dropoffContact = dropoffId(); }

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const br = v => esc(v).replace(/\n/g, '<br>');
const attr = v => esc(v).replace(/`/g, '&#96;');
const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch { /* The standalone file remains usable when browser storage is disabled. */ } };
const getThread = () => db.threads.find(t => t.id === ui.selected);
const getCase = id => db.cases.find(c => c.id === id);
const fileIntoCase = (thread, caseId) => {
  const target=getCase(caseId);
  if(!target)return;
  for(const file of thread.messages.flatMap(m=>m.files||[]))if(!target.files.includes(file))target.files.push(file);
  thread.caseId=caseId;
  thread.status='Case linked';
};
const inFolder = (thread, folder) => folder === 'inbox'
  ? thread.messages.some(m => m.from !== 'Dre Grégoire')
  : thread.messages.some(m => m.from === 'Dre Grégoire');
const showToast = message => { ui.toast = message; render(); setTimeout(() => { if (ui.toast === message) { ui.toast = ''; render(); } }, 2700); };
const setScreen = (screen, folder = ui.folder) => { ui.screen = screen; ui.folder = folder; ui.modal = ''; render(); };
const newCompose = (mode = 'new', thread = null) => {
  ui.compose = freshCompose();
  ui.compose.mode = mode;
  if (thread) {
    ui.compose.threadId = thread.id;
    ui.compose.to = thread.address;
    ui.compose.toName = thread.participant;
    ui.compose.caseId = thread.caseId;
    ui.compose.subject = `Re: ${thread.subject.replace(/^Re:\s*/i, '')}`;
    ui.compose.body = ui.replyDrafts[thread.id] || '';
  }
  setScreen('compose');
};

function shell(content) {
  const nav = [
    ['Command Center', '▦', 'other'], ['Schedule', '▣', 'other'], ['Cases', '▢', 'other'],
    ['Documents', '▤', 'other'], ['Ask ALIE', '⌕', 'askNav'], ['Workflows', '☷', 'other'],
    ['Library', '▧', 'other'], ['Contacts', '♧', 'contacts'], ['Portal', '✧', 'mail']
  ];
  return `<div class="shell ${ui.fullScreen&&ui.screen==='mail'&&getThread()?'thread-fullscreen':''}"><aside class="sidebar"><div class="brand"><span class="monogram">A</span>ALIE<span class="collapse">«</span></div>
    <div class="workspace"><span class="status-dot"></span>Gestion Optimed<small>Medical workspace · concept</small></div><div class="nav-label">MAIN</div>
    ${nav.map(([name, icon, action]) => `<button class="nav-item ${(ui.screen === action || (action === 'mail' && ['compose','review','templates'].includes(ui.screen))) ? 'active' : ''}" data-action="nav" data-screen="${action}" title="${name}" aria-label="${name}"><span class="icon">${icon}</span><span>${name}</span>${name === 'Portal' ? '<span class="count">2</span>' : ''}</button>`).join('')}
    <div class="nav-spacer"></div><button class="nav-item" data-action="templates" title="Reply templates" aria-label="Reply templates"><span class="icon">▤</span><span>Reply templates</span></button>
    <button class="nav-item" data-action="reset" title="Reset demo" aria-label="Reset demo"><span class="icon">↺</span><span>Reset demo</span></button>
    <div class="sidebar-foot"><span class="avatar">GG</span>Dre Grégoire<small>demo@example.invalid</small>LOCAL PROTOTYPE · NO DELIVERY</div></aside>
    <div class="main"><header class="top"><span class="top-link">Cases</span><span class="top-link active">Portal</span><span class="top-link">Documents</span><span class="top-right">Gestion Optimed &nbsp; · &nbsp; EN / FR</span><span class="concept">INTERACTIVE CONCEPT · NO SEND</span></header><div class="view">${content}</div></div></div>
    ${ui.modal ? modal() : ''}${ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : ''}`;
}

function mail() {
  const all = db.threads.filter(t => inFolder(t, ui.folder));
  const threads = all.filter(t => `${t.participant} ${t.subject} ${t.caseId} ${t.messages.at(-1)?.body||''}`.toLowerCase().includes(ui.search.toLowerCase()))
    .filter(t => ui.folder === 'sent' || ui.category === 'all' || (ui.category === 'needs-case' && !t.caseId) || (ui.category === 'files' && t.messages.some(m => (m.files||[]).length || m.request)));
  const t = getThread();
  const folders = `<aside class="portal-folders"><button class="portal-compose" data-action="new">✎ &nbsp; Compose</button><div class="portal-folder-label">MAIL</div>
    <button class="portal-folder ${ui.folder==='inbox'?'active':''}" data-action="folder" data-folder="inbox"><span>▣ &nbsp; Inbox</span><b>${db.threads.filter(x=>inFolder(x,'inbox')).length}</b></button>
    <button class="portal-folder ${ui.folder==='sent'?'active':''}" data-action="folder" data-folder="sent"><span>➤ &nbsp; Sent</span><b>${db.threads.filter(x=>inFolder(x,'sent')).length}</b></button>
    <div class="portal-folder-label lower">TOOLS</div><button class="portal-folder" data-action="nav" data-screen="contacts">♧ &nbsp; Contacts</button><button class="portal-folder" data-action="templates">▤ &nbsp; Reply templates</button>
    <div class="portal-folder-foot">Secure messages stay linked to their case.</div></aside>`;
  const list = `<section class="inbox-page"><div class="inbox-top"><div><h1>${ui.folder==='inbox'?'Inbox':'Sent'}</h1><small>${ui.folder==='inbox'?'Secure conversations in your workspace':'Messages and delivery history'}</small></div>
    <input class="inbox-search" data-field="search" placeholder="Search messages, people or cases" value="${attr(ui.search)}"></div>
    <div class="inbox-toolbar"><button class="icon-btn" data-action="refreshList" aria-label="Refresh list" title="Refresh list">⟳</button><span>${ui.selectedRows.length?`${ui.selectedRows.length} selected`: `${threads.length} conversation${threads.length===1?'':'s'}`}</span><span class="spacer"></span><span>${threads.length?`1–${threads.length} of ${threads.length}`:'0 conversations'}</span></div>
    ${ui.folder==='inbox'?`<div class="inbox-categories">${[['all','All'],['needs-case','Needs filing'],['files','With files']].map(([key,label])=>`<button class="${ui.category===key?'active':''}" data-action="category" data-value="${key}">${label}</button>`).join('')}</div>`:''}
    <div class="inbox-rows">${threads.map(x=>{const last=x.messages.at(-1)||{};const fileCount=x.messages.reduce((n,m)=>n+(m.files||[]).length,0);return `<div class="inbox-row ${x.unread?'unread':''}">
      <input type="checkbox" aria-label="Select ${attr(x.subject)}" data-row-check="${attr(x.id)}" ${ui.selectedRows.includes(x.id)?'checked':''}><button class="row-star ${x.starred?'on':''}" data-action="star" data-id="${attr(x.id)}" aria-label="${x.starred?'Unstar':'Star'} ${attr(x.subject)}">${x.starred?'★':'☆'}</button>
      <button class="row-open" data-action="thread" data-id="${attr(x.id)}"><strong>${esc(x.participant)}</strong><span class="row-subject">${esc(x.subject)} <span class="row-snippet">– ${esc((last.body||'').replace(/\s+/g,' ').slice(0,150))}</span></span>
      <span class="row-meta">${fileCount?`<span title="${fileCount} file${fileCount===1?'':'s'}">▧</span>`:''}<span class="row-case">${x.caseId?`#${esc(x.caseId)}`:'Needs filing'}</span><time>${esc(x.stamp)}</time></span></button></div>`}).join('') || '<div class="inbox-empty">No conversations match this view.</div>'}</div></section>`;
  return `<div class="portal-layout ${t&&inFolder(t,ui.folder)?'thread-open':''}">${folders}<div class="portal-work">${t&&inFolder(t,ui.folder)?conversation(t):list}</div></div>`;
}

function conversation(t) {
  const c = getCase(t.caseId);
  const pane = ui.sidePane==='focus' ? focusPane(t,c) : ui.sidePane==='ask' ? askPane(t,c) : '';
  const latestSender=t.messages.filter(m=>m.from!=='Dre Grégoire').at(-1);
  const contact=db.contacts.find(x=>x.id===t.sourceContactId) || db.contacts.find(x=>x.email && x.email.toLowerCase()===t.address?.toLowerCase());
  const contactMatch=t.sourceContactId?'Submitted through this employer link':'Matches a saved contact';
  const senderCard=`<div class="thread-sender-card"><div class="thread-sender-main"><span class="circle">${esc((latestSender?.from||t.participant||'?')[0])}</span><div><span class="thread-sender-label">SENDER</span><strong>${esc(latestSender?.from||t.participant)}</strong><small>${esc(t.address||'No sender email saved')}</small></div></div><div class="thread-sender-related">${contact?`<span class="thread-sender-label">${contact.kind==='employer'?'EMPLOYER':'CONTACT'} ON FILE</span><strong>${esc(contact.name||'Unnamed contact')}</strong><small>${esc(contactMatch)} · Identity not verified</small>${contact.kind==='employer'&&contact.responsibleName?`<small>Responsible contact: ${esc(contact.responsibleName)}</small>`:''}`:`<span class="thread-sender-label">CONTACT</span><strong>Not in Contacts</strong><small>Sender identity not verified</small>`}</div>${contact?`<button class="button compact" data-action="openThreadContact" data-id="${attr(contact.id)}">View contact</button>`:''}</div>`;
  return `<section class="reading"><div class="thread-toolbar"><button class="icon-btn" data-action="backList" aria-label="Back to ${ui.folder}" title="Back to ${ui.folder}">←</button><span class="toolbar-separator"></span><button class="icon-btn" data-action="star" data-id="${attr(t.id)}" aria-label="${t.starred?'Unstar':'Star'} conversation" title="${t.starred?'Unstar':'Star'} conversation">${t.starred?'★':'☆'}</button><span class="spacer"></span><button class="button compact" data-action="fullScreen" aria-label="${ui.fullScreen?'Exit full screen':'Full screen'} conversation">${ui.fullScreen?'↙ Exit full screen':'⤢ Full screen'}</button>
    <button class="button compact ${ui.sidePane==='focus'?'gold':''}" data-action="focus">▣ &nbsp; Focus</button><button class="button compact ${ui.sidePane==='ask'?'gold':''}" data-action="ask">⌕ &nbsp; Ask ALIE</button></div>
    <div class="thread-title"><h1>${esc(t.subject)}</h1><span class="thread-tag">External</span><span class="thread-tag subtle">${ui.folder==='inbox'?'Inbox':'Sent'}</span><span class="spacer"></span><span class="thread-count">${t.messages.length} messages</span></div>
    <div class="case-bar">${c ? `Linked to <b>Case #${esc(c.id)} · ${esc(c.title)}</b><button class="button text compact" data-action="changeCase">Change</button>` : `<b>Needs filing</b><button class="button gold compact" data-action="changeCase">Add to case</button>`}<span class="spacer"></span>${t.sourceContactId ? `Via ${esc(db.contacts.find(x=>x.id===t.sourceContactId)?.name || 'employer link')} · ` : ''}${esc(t.status)}</div>
    ${senderCard}
    <div class="reading-inner" style="--side-width:${ui.sideWidth}%"><div class="messages thread-messages">
    ${t.messages.map((m,i)=>{const key=`${t.id}:${i}`;const open=ui.messageOpen[key]??(i===0||i===t.messages.length-1);const own=m.from==='Dre Grégoire';return `<article class="thread-message ${open?'':'collapsed'}"><div class="thread-message-header"><span class="circle ${own?'out':''}">${esc(m.from[0])}</span>
      <button class="thread-message-toggle" data-action="toggleMessage" data-index="${i}" aria-label="${open?'Collapse':'Expand'} message from ${attr(m.from)}"><strong>${esc(m.from)}</strong><small>${own?`to ${esc(t.participant)}`:'to Dre Grégoire'}</small>${open?'':`<span class="message-preview">${esc(m.body.replace(/\s+/g,' ').slice(0,140))}</span>`}</button>
      <time>${esc(m.date)}</time><button class="thread-message-star" data-action="messageStar" data-index="${i}" aria-label="${m.starred?'Unstar':'Star'} message">${m.starred?'★':'☆'}</button></div>
      ${open?`<div class="thread-message-body"><p>${br(m.body)}</p>${(m.files||[]).map(f=>`<span class="attachment">▧ ${esc(f)} <button data-action="openFile" data-file="${attr(f)}">Open</button></span>`).join('')}${m.request?`<div class="notice" style="margin-top:10px">Files requested: ${esc(m.request.what)} · ${esc(m.request.formats)} · up to ${esc(m.request.max)}</div>`:''}</div>`:''}</article>`}).join('')}
    ${t.audit ? `<div class="thread-audit">Delivery history: ${t.audit.map(esc).join(' · ')}</div>` : ''}
    ${ui.folder==='sent' ? `<div class="sent-actions"><button class="button compact" data-action="sentAction" data-value="Resend">Resend</button><button class="button compact" data-action="sentAction" data-value="Extend">Extend</button><button class="button compact" data-action="sentAction" data-value="Revoke">Revoke</button></div>` : ''}
    ${ui.replyOpen ? `<div class="reply-card"><div class="reply-to">Reply to ${esc(t.participant)} <small>· ${esc(t.address)}</small></div><div class="editor" contenteditable="true" data-reply="${attr(t.id)}" data-placeholder="Write a reply…">${br(ui.replyDrafts[t.id] || '')}</div>
      ${replyExtras(t.id).files.length?`<div class="reply-attachments">${replyExtras(t.id).files.map((f,i)=>`<span class="attachment">▧ ${esc(f)} <button data-action="replyRemoveFile" data-index="${i}">Remove ×</button></span>`).join('')}</div>`:''}
      ${replyExtras(t.id).requestOn?`<div class="reply-request"><label>Request files or information</label><textarea data-reply-request="${attr(t.id)}" placeholder="What do you need from them?">${esc(replyExtras(t.id).requestWhat)}</textarea></div>`:''}
      <div class="reply-actions"><button class="button compact" data-action="templatePicker" data-target="reply">▤ Template</button><button class="button compact" data-action="replyAttach">▧ From case</button><button class="button compact" data-action="replyLocalFile">⇧ Upload</button><button class="button compact ${replyExtras(t.id).requestOn?'gold':''}" data-action="replyRequest">＋ Request files or information</button><span class="spacer"></span><button class="button text compact" data-action="replyClose">Close</button><button class="button primary" data-action="replyReview">Review &amp; send →</button></div></div>`
      : `<div class="thread-bottom-actions"><button class="button" data-action="replyOpen">↩ &nbsp; Reply</button><button class="button" data-action="replyRequest">＋ &nbsp; Request files or information</button></div>`}
    </div>${pane?`<div class="pane-resizer" role="separator" tabindex="0" aria-label="Resize side panel" aria-orientation="vertical" title="Drag to resize or use arrow keys"><span></span></div>${pane}`:''}</div></section>`;
}

function askPane(t,c) {
  return `<aside class="focus ask-pane ${ui.focusExpanded?'expanded':''}"><div class="focus-head"><strong><span class="ask-head-icon">✦</span> Ask ALIE</strong><span class="spacer"></span><button class="icon-btn" data-action="focusExpand" aria-label="Expand Ask ALIE" title="Expand pane">⤢</button><button class="icon-btn" data-action="ask" aria-label="Close Ask ALIE" title="Close pane">×</button></div>
    <div class="ask-context">${c?`Case #${esc(c.id)} · ${esc(c.title)}`:'This conversation is not linked to a case yet'}</div>
    <div class="ask-content">${ui.askAnswer?`<div class="ask-answer"><small>EXAMPLE RESPONSE · FICTIONAL</small><p>${esc(ui.askAnswer)}</p></div>`:''}<div class="ask-empty-spacer"></div>
    <div class="ask-prompt-group"><h2>Find information</h2><div class="ask-suggestions"><button data-action="askSuggestion" data-question="What does the employer need answered?">↳ &nbsp; What does the employer need answered?</button><button data-action="askSuggestion" data-question="Which documents relate to the current duties?">↳ &nbsp; Which documents relate to the current duties?</button><button data-action="askSuggestion" data-question="Summarize this conversation for me.">↳ &nbsp; Summarize this conversation for me</button></div></div></div>
    <div class="ask-compose"><textarea data-field="askQuestion" placeholder="Ask ALIE…">${esc(ui.askQuestion)}</textarea><button class="button primary" data-action="askDemo" aria-label="Ask ALIE">↑</button><small>Local concept · No AI call or case analysis</small></div></aside>`;
}

function focusPane(t, c) {
  const all = c?.files || [...new Set(t.messages.flatMap(m => m.files || []))];
  const shown = ui.focusFiles.filter(f => all.includes(f));
  const current = shown.includes(ui.focusFile) ? ui.focusFile : shown[0];
  return `<aside class="focus ${ui.focusExpanded ? 'expanded' : ''}"><div class="focus-head"><strong>${c ? `Case #${esc(c.id)} · Sources` : 'Message files'}</strong><span class="spacer"></span><button class="icon-btn" title="Add sources" data-action="focusPick">＋</button><button class="icon-btn" title="Expand panel" data-action="focusExpand">⤢</button><button class="icon-btn" title="Collapse Focus" data-action="focus">−</button></div>
    ${ui.focusPicking ? `<div class="focus-picker"><b class="small">Add case documents</b>${all.map(f => `<label><input type="checkbox" data-focus-check="${attr(f)}" ${ui.modalSelected.includes(f) ? 'checked' : ''}> ${esc(f)}</label>`).join('') || '<p>No files linked yet.</p>'}<button class="button primary" data-action="focusAdd">Add selected</button><button class="button text" data-action="focusPick">Cancel</button></div>` :
    !current ? `<div class="focus-empty"><div>Add case documents to read beside the conversation.<br><button class="button gold" data-action="focusPick">＋ Add sources</button></div></div>` :
    `<div class="focus-tabs">${shown.map(f=>`<button class="${current===f?'active':''}" data-action="focusTab" data-file="${attr(f)}">▧ ${esc(f)}</button>`).join('')}<button data-action="focusPick">＋</button></div>
    <div class="focus-pages"><span><button class="icon-btn" data-action="focusPrev">‹</button> ${ui.focusPage} / 4 <button class="icon-btn" data-action="focusNext">›</button></span><span>⌕ &nbsp; 100% &nbsp; ⊕</span></div>
    <div class="focus-body"><div class="fake-pdf"><div class="eyebrow">FICTIONAL CASE DOCUMENT</div><h2>${esc(current.replace(/\.pdf$/i,''))}</h2><div class="rule"></div><div class="field-row">CASE REFERENCE<br><b>${c ? esc(c.id) : 'Unlinked exchange'}</b></div><div class="field-row">DOCUMENT PAGE<br><b>${ui.focusPage} of 4</b></div><p>This placeholder lets reviewers test reading a case document beside an employer conversation. No actual patient record is displayed or transmitted.</p><p>Use the page controls, switch tabs, collapse Focus, or ask ALIE about the case.</p></div></div>`}</aside>`;
}

function compose() {
  const d = ui.compose;
  const caseOptions = `<option value="">No case yet</option>${db.cases.map(c=>`<option value="${attr(c.id)}" ${d.caseId===c.id?'selected':''}>#${esc(c.id)} · ${esc(c.title)}</option>`).join('')}`;
  return `<div class="compose-page"><div class="compose-width"><div class="page-heading"><div><h1>${d.mode === 'reply' ? 'Reply securely' : 'New secure message'}</h1><small>Write once, then review delivery</small></div><button class="button text" data-action="cancelCompose">← Back to conversation</button></div>
    <div class="compose-card"><div class="delivery-modes"><span>Delivery</span>${[['external','External'],['team','Team'],['private','Private']].map(([value,label])=>`<button class="button compact ${d.audience===value?'gold':''}" data-action="audience" data-value="${value}">${label}</button>`).join('')}</div>
    ${d.audience==='private' ? '<div class="notice">Private keeps this item in your workspace. Nothing is sent to another person.</div>' : `<div class="form-row"><label>${d.audience==='team'?'Teammate':'To'}</label><input data-field="to" placeholder="${d.audience==='team'?'Choose a workspace teammate':'Search contacts or enter an email'}" value="${attr(d.to)}">${d.audience==='external'?'<button class="button compact" data-action="contactPicker">Contacts</button>':'<button class="button compact" data-action="teamPicker">Team</button>'}</div>`}
    ${d.audience==='external' ? `<details class="details-row"><summary>Recipient details</summary><div class="detail-fields"><label>Name<input data-field="toName" placeholder="Optional" value="${attr(d.toName)}"></label><label>Organization<input data-field="organization" placeholder="Optional" value="${attr(d.organization)}"></label><label>Mobile for access code<input data-field="mobile" placeholder="Optional" value="${attr(d.mobile)}"></label></div></details>` : ''}
    <div class="form-row"><label>Case</label><select data-field="caseId">${caseOptions}</select></div><div class="form-row"><label>Subject</label><input data-field="subject" placeholder="Subject" value="${attr(d.subject)}"></div>
    <div class="compose-editor" contenteditable="true" data-compose-body="true" data-placeholder="Write your message…">${br(d.body)}</div>
    <div class="compose-tools"><button class="button compact" data-action="templatePicker" data-target="compose">▤ Template</button><button class="button compact" data-action="caseFiles">▧ Attach from case</button><button class="button compact" data-action="localFile">⇧ Upload</button><button class="button ${d.requestOn?'gold':''} compact" data-action="requestToggle">＋ Request files</button><span class="spacer"></span><button class="button compact" data-action="format" data-format="bold">B</button><button class="button compact" data-action="format" data-format="italic"><i>I</i></button><button class="button compact" data-action="format" data-format="underline"><u>U</u></button></div>
    ${d.files.length ? `<div class="attached-row">${d.files.map((f,i)=>`<span class="attachment">▧ ${esc(f)} <button data-action="removeFile" data-index="${i}">Remove ×</button></span>`).join('')}</div>`:''}
    ${d.requestOn ? `<div class="request-card"><h3>Files requested <button class="button text compact" style="float:right" data-action="requestToggle">Remove ×</button></h3><textarea data-field="requestWhat" placeholder="What files do you need?">${esc(d.requestWhat)}</textarea><div class="request-options"><label>Request type<select data-field="requestType"><option>Documents</option><option>Medical records</option><option>Other files</option></select></label><label>Formats<select data-field="requestFormats"><option ${d.requestFormats==='PDF, TIFF or JPEG'?'selected':''}>PDF, TIFF or JPEG</option><option ${d.requestFormats==='PDF only'?'selected':''}>PDF only</option></select></label><label>Maximum files<select data-field="requestMax"><option value="5" ${Number(d.requestMax)===5?'selected':''}>5</option><option value="10" ${Number(d.requestMax)===10?'selected':''}>10</option></select></label><label>Due date<input type="date" data-field="requestDue" value="${attr(d.requestDue)}"></label><label>Patient initials · optional<input data-field="patientInitials" maxlength="6" value="${attr(d.patientInitials)}"></label><label>Internal attention · optional<input data-field="attention" placeholder="Workspace recipient" value="${attr(d.attention)}"></label></div></div>`:''}
    <div class="compose-footer"><span class="security">${d.audience==='external'?'♢ Secure delivery · separate code · '+ui.reviewSecurity.expiry+' days · '+ui.reviewSecurity.views+' views':d.audience==='team'?'♢ Workspace access · notification and audit':'♢ Private workspace item · no delivery'}</span><button class="button primary" data-action="review">${d.audience==='private'?'Review & save':'Review & send'} →</button></div></div></div></div>`;
}

function review() {
  const d = ui.compose;
  return `<div class="compose-page"><div class="compose-width"><div class="page-heading"><div><h1>${d.audience==='private'?'Review private item':'Review secure delivery'}</h1><small>One last check before the local simulation</small></div><button class="button text" data-action="backCompose">← Back to message</button></div>
    <div class="review-grid"><section class="review-card"><h2>${esc(d.subject || '(No subject)')}</h2><div class="review-line"><b>TO</b>${d.audience==='private'?'Only me':esc(d.toName || d.to)}</div><div class="review-line"><b>CASE ROUTING</b>${d.caseId ? `#${esc(d.caseId)} · ${esc(getCase(d.caseId)?.title || '')}` : 'Workspace inbox · no case linked yet'}</div><div class="review-line"><b>MESSAGE</b>${br(d.body || '(No message)')}</div>
    <div class="review-line"><b>DELIVERY</b>${esc(d.audience==='external'?'External secure link':d.audience==='team'?'Team workspace access':'Private, no recipient')}</div>${d.organization?`<div class="review-line"><b>ORGANIZATION</b>${esc(d.organization)}</div>`:''}${d.mobile?`<div class="review-line"><b>MOBILE</b>${esc(d.mobile)}</div>`:''}
    ${d.files.length ? `<div class="review-line"><b>FILES SHARED</b>${d.files.map(esc).join(' · ')}</div>`:''}${d.requestOn ? `<div class="review-line"><b>FILES REQUESTED</b>${esc(d.requestWhat)} · ${esc(d.requestType)} · ${esc(d.requestFormats)} · up to ${esc(d.requestMax)}${d.requestDue ? ` · due ${esc(d.requestDue)}`:''}${d.patientInitials ? ` · initials ${esc(d.patientInitials)}`:''}</div>`:''}${d.attention?`<div class="review-line"><b>INTERNAL ATTENTION</b>${esc(d.attention)} · hidden from recipient</div>`:''}
    <div class="review-line"><b>INTERNAL HISTORY</b>This exchange will appear in the case-linked conversation in this demo.</div></section>
    <aside class="review-card"><h2>${d.audience==='external'?'Secure access':d.audience==='team'?'Team access':'Private copy'}</h2>${d.audience==='external'?`<div class="review-line"><b>VERIFICATION</b><select data-security="channel"><option ${ui.reviewSecurity.channel==='Separate email code'?'selected':''}>Separate email code</option><option ${ui.reviewSecurity.channel==='SMS code'?'selected':''}>SMS code</option></select></div>
    <div class="review-line"><b>LINK EXPIRES</b><select data-security="expiry">${[7,14,30].map(n=>`<option value="${n}" ${Number(ui.reviewSecurity.expiry)===n?'selected':''}>${n} days</option>`).join('')}</select></div>
    <div class="review-line"><b>MAXIMUM VIEWS</b><select data-security="views">${[1,5,10,25].map(n=>`<option value="${n}" ${Number(ui.reviewSecurity.views)===n?'selected':''}>${n}</option>`).join('')}</select></div>`:d.audience==='team'?'<p>Would grant access to the selected workspace member and notify them.</p>':'<p>Would save this item in the workspace without sending a link.</p>'}
    <p>${d.audience==='private'?'This local demo saves a private item only.':'Delivery and access would be recorded in Sent. This local demo makes no delivery.'}</p><button class="button primary" data-action="send">${d.audience==='private'?'Simulate private save':'Simulate send'}</button><button class="button text" data-action="backCompose" style="width:100%">Edit message</button></aside></div></div></div>`;
}

function contacts() {
  const c = db.contacts.find(x=>x.id===ui.selectedContact) || db.contacts[0];
  const status=c?.kind==='employer'?linkStatus(c):'';
  const demoUrl=c?`${demoBaseUrl()}#dropoff=${encodeURIComponent(c.id)}`:'';
  const quickLink=c?.kind==='employer'?`<div class="contact-link-quick"><div class="contact-link-heading"><strong>Employer communication link</strong><span class="${status==='Active'?'dropoff-on':'dropoff-off'}">${status}</span></div>${status==='Not assigned'?`<p>Enter the employer and responsible contact below, then assign a link.</p><button class="button gold" data-action="assignDropoff" data-id="${attr(c.id)}">Assign link · 30 days</button>`:`<label for="employer-demo-link">Local demo link</label><div class="contact-link-copy"><input id="employer-demo-link" readonly value="${attr(demoUrl)}" aria-label="Local demo link"><button class="button primary" data-action="copyDropoff" data-id="${attr(c.id)}">Copy link</button></div><small>Expires ${esc(c.dropoffExpiresAt)} · This local address is for preview only.</small>`}</div>`:'';
  return `<div class="library-page"><div class="library-wrap"><div class="page-heading"><div><h1>Contacts</h1><small>People and employers across ALIE</small></div><div><button class="button" data-action="csv">⇧ Import CSV</button> <button class="button primary" data-action="newContact">＋ Add contact</button></div></div>
    <div class="library-grid"><div class="list-panel">${db.contacts.map(x=>`<button class="row ${c?.id===x.id?'selected':''}" data-action="selectContact" data-id="${attr(x.id)}"><b>${esc(x.name||x.email||x.phone||'Unnamed contact')}</b><small>${x.kind==='employer'?'Employer · ':''}${esc(x.email||x.phone||'No delivery channel saved')}</small></button>`).join('')}</div>
    <div class="detail-panel">${c?`<h2>${c.kind==='employer'?'Employer details':'Contact details'}</h2>${quickLink}<label>${c.kind==='employer'?'Employer name · required for link':'Name · optional'}</label><input data-contact="name" value="${attr(c.name)}"><label>Email · optional</label><input data-contact="email" value="${attr(c.email)}"><label>Phone · optional</label><input data-contact="phone" value="${attr(c.phone)}"><label>Address · optional</label><input data-contact="address" value="${attr(c.address)}"><label>Contact type</label><select data-contact="kind"><option value="person" ${c.kind!=='employer'?'selected':''}>Person or other</option><option value="employer" ${c.kind==='employer'?'selected':''}>Employer organization</option></select>
    ${c.kind==='employer'?`<div class="responsible-contact"><h3>Responsible contact</h3><div class="responsible-grid"><label>Name<input data-contact="responsibleName" value="${attr(c.responsibleName||'')}" placeholder="Name"></label><label>Email<input data-contact="responsibleEmail" type="email" value="${attr(c.responsibleEmail||'')}" placeholder="name@employer.com"></label><label>Phone · optional<input data-contact="responsiblePhone" value="${attr(c.responsiblePhone||'')}" placeholder="Phone"></label></div></div>`:''}
    <button class="button primary" data-action="saveContact">Save contact</button><p class="muted small">A recipient email is needed to send a secure message.</p>
    ${c.kind==='employer'?`<div class="dropoff-card"><div class="dropoff-head"><div><b>Employer communication link</b><small>Assigned to ${esc(c.name||'this employer')} · No employer login</small></div><span class="${status==='Active'?'dropoff-on':'dropoff-off'}">${status}</span></div><p>Questions and files from this link arrive in Gabrielle's inbox. Each sender gives their name and email.</p><label>Link expires</label><input type="date" data-contact="dropoffExpiresAt" value="${attr(c.dropoffExpiresAt||'')}" min="${today()}"><div class="dropoff-actions">${status==='Not assigned'?`<button class="button gold compact" data-action="assignDropoff" data-id="${attr(c.id)}">Assign link · 30 days</button>`:`<button class="button gold compact" data-action="extendDropoff" data-id="${attr(c.id)}">Extend 30 days</button><button class="button compact" data-action="previewDropoff" data-id="${attr(c.id)}">Preview sender view</button><button class="button compact" data-action="copyDropoff" data-id="${attr(c.id)}">Copy local demo link</button>${status!=='Expired'?`<button class="button text compact" data-action="toggleDropoff" data-id="${attr(c.id)}">${c.dropoffActive?'Pause link':'Resume link'}</button>`:''}`}</div><small>Prototype only. Expiry and pause work locally; this link does not grant real access or deliver data.</small></div>`:''}`:'No contacts yet.'}</div></div>
    ${ui.importRows.length ? `<div class="import-panel"><h2>Import preview</h2><p class="small muted">Nothing is saved until you select Import contacts.</p><table><tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th></tr>${ui.importRows.slice(0,8).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.email)}</td><td>${esc(r.phone)}</td><td>${esc(r.address)}</td></tr>`).join('')}</table><p>${ui.importRows.length} row(s) ready for review.</p><button class="button primary" data-action="importSave">Import contacts</button> <button class="button" data-action="importCancel">Cancel</button></div>`:''}</div></div>`;
}

function dropoff() {
  const c=db.contacts.find(x=>x.id===ui.dropoffContact && x.kind==='employer');
  if(!c) return `<div class="dropoff-page"><div class="dropoff-form"><h1>Link unavailable</h1><p>This local prototype has no employer for this link.</p><button class="button" data-action="backContacts">Back to Contacts</button></div></div>`;
  if(linkStatus(c)!=='Active') return `<div class="dropoff-page"><div class="dropoff-form"><h1>Link ${linkStatus(c).toLowerCase()}</h1><p>${esc(c.name)} is not accepting submissions through this link. Gabrielle can extend or resume it from Contacts.</p><button class="button" data-action="backContacts">Back to Contacts · demo</button></div></div>`;
  const d=ui.dropoffDraft;
  return `<div class="dropoff-page"><div class="dropoff-form"><div class="eyebrow">ALIE · LOCAL PROTOTYPE</div><h1>Send to Dre Grégoire</h1><p>For ${esc(c.name)}. Write a question, attach files, or both.</p><label>Your name</label><input data-dropoff="sender" value="${attr(d.sender)}" placeholder="Name"><label>Your email</label><input data-dropoff="email" type="email" value="${attr(d.email)}" placeholder="name@company.com"><label>Your question or message</label><textarea data-dropoff="question" placeholder="What would you like to ask?">${esc(d.question)}</textarea><button class="button" data-action="dropoffFiles">▧ Add files</button>${d.files.length?`<div class="attached-row">${d.files.map(esc).join(' · ')}</div>`:''}<div class="dropoff-actions"><button class="button primary" data-action="submitDropoff">Simulate submission</button><button class="button text" data-action="backContacts">Back to Contacts</button></div><small>Local demonstration only. File names are saved, but file contents are not uploaded. No email or secure link is sent.</small></div></div>`;
}

function dropoffSuccess(){return `<div class="dropoff-page"><div class="dropoff-form"><div class="eyebrow">ALIE · LOCAL PROTOTYPE</div><h1>Submission received</h1><p>This is a local demonstration. The sender sees only this confirmation, not Gabrielle's internal conversation.</p></div></div>`;}

function templates() {
  const p = db.templates.find(x=>x.id===ui.selectedTemplate) || db.templates[0];
  return `<div class="library-page"><div class="library-wrap"><div class="page-heading"><div><h1>Reply templates</h1><small>Reusable starting points, always editable before send</small></div><button class="button primary" data-action="newTemplate">＋ New template</button></div><div class="library-grid"><div class="list-panel">${db.templates.map(x=>`<button class="row ${x.id===p?.id?'selected':''}" data-action="selectTemplate" data-id="${attr(x.id)}"><b>${esc(x.name)}</b><small>${esc(x.subject)}</small></button>`).join('')}</div><div class="detail-panel">${p?`<h2>Template details</h2><label>Name</label><input data-template="name" value="${attr(p.name)}"><label>Subject</label><input data-template="subject" value="${attr(p.subject)}"><label>Message</label><textarea data-template="body">${esc(p.body)}</textarea><button class="button primary" data-action="saveTemplate">Save template</button><p class="small muted">Selecting a template never sends a message.</p>`:'No templates yet.'}</div></div></div></div>`;
}

function modal() {
  const t = getThread();
  const close = '<div class="modal-actions"><button class="button" data-action="modalClose">Cancel</button></div>';
  let inner = '';
  if (ui.modal === 'case') inner = `<h2>Link this conversation to a case</h2><p>The question and files stay in the thread. Choose an existing case or create a fictional case.</p><div class="modal-list">${db.cases.map(c=>`<button data-action="linkCase" data-id="${attr(c.id)}">#${esc(c.id)} · ${esc(c.title)}</button>`).join('')}</div><label>New case title</label><input id="new-case-title" placeholder="For example, Workplace evaluation"><div class="modal-actions"><button class="button" data-action="modalClose">Cancel</button><button class="button primary" data-action="createCase">Create & link case</button></div>`;
  if (ui.modal === 'contacts') inner = `<h2>Choose a contact</h2><p>Contact details fill the recipient field. No message is sent.</p><div class="modal-list">${db.contacts.map(c=>`<button data-action="pickContact" data-id="${attr(c.id)}">${esc(c.name||c.email)} <span class="muted">· ${esc(c.email||c.phone||'No delivery address')}</span></button>`).join('')}</div>${close}`;
  if (ui.modal === 'team') inner = `<h2>Choose a teammate</h2><p>This concept shows a fictional workspace member. Team access would be granted and audited in the live product.</p><div class="modal-list"><button data-action="pickTeam" data-email="colleague@example.invalid">Medical coordinator · colleague@example.invalid</button></div>${close}`;
  if (ui.modal === 'templates') inner = `<h2>Use a reply template</h2><p>It becomes editable text in the composer.</p><div class="modal-list">${db.templates.map(p=>`<button data-action="pickTemplate" data-id="${attr(p.id)}">${esc(p.name)} <span class="muted">· ${esc(p.subject)}</span></button>`).join('')}</div>${close}`;
  if (ui.modal === 'caseFiles') inner = `<h2>Attach from case</h2><p>Choose case files to share through a secure link.</p><div class="modal-list">${(getCase(ui.compose.caseId)?.files||[]).map(f=>`<button data-action="attachCaseFile" data-file="${attr(f)}">▧ ${esc(f)}</button>`).join('') || '<div class="notice">Choose a case first to see its files.</div>'}</div>${close}`;
  if (ui.modal === 'replyFiles') inner = `<h2>Attach from case</h2><p>Select a file to include in this reply.</p><div class="modal-list">${(getCase(t?.caseId)?.files||[]).map(f=>`<button data-action="attachReplyFile" data-file="${attr(f)}">▧ ${esc(f)}</button>`).join('') || '<div class="notice">Link this conversation to a case first, or use Upload in the reply.</div>'}</div>${close}`;
  if (ui.modal === 'replyReview' && t) { const x=replyExtras(t.id); inner=`<h2>Review secure reply</h2><p>One check before the local send simulation. Your reply stays in this conversation.</p><div class="review-line"><b>TO</b>${esc(t.participant)} · ${esc(t.address)}</div><div class="review-line"><b>MESSAGE</b>${br(ui.replyDrafts[t.id]||'(No message)')}</div>${x.files.length?`<div class="review-line"><b>FILES</b>${x.files.map(esc).join(' · ')}</div>`:''}${x.requestOn?`<div class="review-line"><b>REQUEST</b>${esc(x.requestWhat)}</div>`:''}<div class="reply-security"><label>Verification<select data-security="channel"><option ${ui.reviewSecurity.channel==='Separate email code'?'selected':''}>Separate email code</option><option ${ui.reviewSecurity.channel==='SMS code'?'selected':''}>SMS code</option></select></label><label>Expires in<select data-security="expiry">${[7,14,30].map(n=>`<option value="${n}" ${Number(ui.reviewSecurity.expiry)===n?'selected':''}>${n} days</option>`).join('')}</select></label><label>Maximum views<select data-security="views">${[1,5,10,25].map(n=>`<option value="${n}" ${Number(ui.reviewSecurity.views)===n?'selected':''}>${n}</option>`).join('')}</select></label></div><p>No email, code, or file is transmitted by this prototype.</p><div class="modal-actions"><button class="button" data-action="modalClose">Edit reply</button><button class="button primary" data-action="sendReply">Simulate send</button></div>`; }
  if (ui.modal === 'file') inner = `<h2>Case file preview</h2><p>${esc(ui.focusFile)} · fictional page preview</p><div class="fake-pdf" style="min-height:250px"><div class="eyebrow">LOCAL DEMO ONLY</div><h2>${esc(ui.focusFile.replace(/\.pdf$/i,''))}</h2><div class="rule"></div><p>This is a placeholder. Actual case content is not loaded into this prototype.</p></div>${close}`;
  if (ui.modal === 'reset') inner = `<h2>Reset the local demo?</h2><p>This clears only this browser's prototype contacts, templates, threads, and simulated sends. It does not affect ALIE.</p><div class="modal-actions"><button class="button" data-action="modalClose">Cancel</button><button class="button danger" data-action="resetConfirm">Reset demo</button></div>`;
  if (ui.modal === 'sentAction') inner = `<h2>${esc(ui.pendingAction)} secure exchange</h2><p>This is a local interaction demo. It will add a simulated entry to this thread's audit history and will not contact the recipient.</p><div class="modal-actions"><button class="button" data-action="modalClose">Cancel</button><button class="button primary" data-action="confirmSentAction">Simulate ${esc(ui.pendingAction.toLowerCase())}</button></div>`;
  if (ui.modal === 'other') inner = `<h2>Outside this prototype</h2><p>This prototype focuses on Portal conversation, case routing, file exchange, contacts, templates, and Focus Mode. Other ALIE areas are not simulated.</p>${close}`;
  return `<div class="modal-backdrop" data-action="modalBackdrop"><div class="modal" role="dialog" aria-modal="true">${inner}</div></div>`;
}

function render() {
  const messageScroll=document.querySelector('.messages')?.scrollTop;
  const focusScroll=document.querySelector('.focus-body')?.scrollTop;
  let content = ui.screen === 'mail' ? mail() : ui.screen === 'compose' ? compose() : ui.screen === 'review' ? review() : ui.screen === 'contacts' ? contacts() : ui.screen === 'templates' ? templates() : ui.screen === 'dropoff' ? dropoff() : ui.screen === 'dropoffSuccess' ? dropoffSuccess() : mail();
  document.getElementById('app').innerHTML = ['dropoff','dropoffSuccess'].includes(ui.screen) ? content : shell(content);
  if(messageScroll!==undefined && document.querySelector('.messages'))document.querySelector('.messages').scrollTop=messageScroll;
  if(focusScroll!==undefined && document.querySelector('.focus-body'))document.querySelector('.focus-body').scrollTop=focusScroll;
}

function csvParse(text) {
  const rows = []; let row = [], field = '', quoted = false;
  for (let i=0;i<text.length;i++) { const ch=text[i]; if(ch==='"'){ if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted; }
    else if(ch===','&&!quoted){row.push(field);field='';} else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field='';} else field+=ch; }
  row.push(field); if(row.some(x=>x.trim()))rows.push(row);
  if(!rows.length)return[];
  const headers=rows.shift().map(x=>x.trim().toLowerCase());
  const key=(h,names)=>names.includes(h);
  return rows.map(r=>({ name:r[headers.findIndex(h=>key(h,['name','full name','nom']))]||'',email:r[headers.findIndex(h=>key(h,['email','e-mail','courriel']))]||'',phone:r[headers.findIndex(h=>key(h,['phone','telephone','téléphone']))]||'',address:r[headers.findIndex(h=>key(h,['address','adresse']))]||'' })).filter(r=>Object.values(r).some(x=>x.trim()));
}

document.addEventListener('click', e => {
  const btn=e.target.closest('[data-action]'); if(!btn)return;
  const action=btn.dataset.action;
  if(action==='modalBackdrop' && e.target!==btn)return;
  if(action==='nav'){const s=btn.dataset.screen;if(s==='other')ui.modal='other';else if(s==='askNav'){ui.screen='mail';if(ui.selected)ui.sidePane='ask';else showToast('Open a conversation to use Ask ALIE.');}else{if(s==='mail'){ui.selected='';ui.sidePane='';}setScreen(s);}render();}
  else if(action==='folder'){ui.folder=btn.dataset.folder;ui.selected='';ui.sidePane='';ui.selectedRows=[];ui.category='all';ui.search='';render();}
  else if(action==='category'){ui.category=btn.dataset.value;ui.selected='';ui.selectedRows=[];render();}
  else if(action==='backList'){ui.selected='';ui.sidePane='';ui.replyOpen=false;ui.fullScreen=false;render();}
  else if(action==='fullScreen'){ui.fullScreen=!ui.fullScreen;render();}
  else if(action==='refreshList'){showToast('Local demo is up to date.');}
  else if(action==='star'){const t=db.threads.find(x=>x.id===btn.dataset.id);t.starred=!t.starred;save();render();}
  else if(action==='thread'){ui.selected=btn.dataset.id;ui.sidePane='';ui.replyOpen=false;ui.messageOpen={};ui.focusPage=1;ui.focusFiles=[];ui.focusFile='';ui.askAnswer='';render();}
  else if(action==='new')newCompose();
  else if(action==='audience'){ui.compose.audience=btn.dataset.value;ui.compose.to='';ui.compose.toName='';if(ui.compose.audience==='private')ui.compose.requestOn=false;render();}
  else if(action==='focus'){ui.sidePane=ui.sidePane==='focus'?'':'focus';ui.focusPicking=false;if(ui.sidePane==='focus'&&!ui.focusFiles.length){const t=getThread();ui.focusFiles=(getCase(t?.caseId)?.files||t?.messages.flatMap(m=>m.files||[])||[]).slice(0,1);ui.focusFile=ui.focusFiles[0]||'';}render();}
  else if(action==='focusExpand'){ui.focusExpanded=!ui.focusExpanded;render();}
  else if(action==='focusPick'){ui.focusPicking=!ui.focusPicking;ui.modalSelected=[];render();}
  else if(action==='focusAdd'){ui.focusFiles=[...new Set([...ui.focusFiles,...ui.modalSelected])];ui.focusFile=ui.modalSelected[0]||ui.focusFile;ui.focusPage=1;ui.focusPicking=false;ui.modalSelected=[];render();}
  else if(action==='focusTab'){ui.focusFile=btn.dataset.file;ui.focusPage=1;render();}
  else if(action==='focusPrev'){ui.focusPage=Math.max(1,ui.focusPage-1);render();}
  else if(action==='focusNext'){ui.focusPage=Math.min(4,ui.focusPage+1);render();}
  else if(action==='openFile'){ui.focusFile=btn.dataset.file;ui.modal='file';render();}
  else if(action==='sentAction'){ui.pendingAction=btn.dataset.value;ui.modal='sentAction';render();}
  else if(action==='confirmSentAction'){const t=getThread();t.audit=[...(t.audit||[]),`${ui.pendingAction} simulated locally`];if(ui.pendingAction==='Revoke')t.status='Revoked · local demo';save();ui.modal='';render();showToast(`${ui.pendingAction} added to the local audit only.`);}
  else if(action==='changeCase'){ui.modal='case';render();}
  else if(action==='openThreadContact'){ui.selectedContact=btn.dataset.id;ui.fullScreen=false;setScreen('contacts');}
  else if(action==='linkCase'){fileIntoCase(getThread(),btn.dataset.id);save();ui.modal='';render();showToast('Conversation and file names added to case.');}
  else if(action==='createCase'){const title=document.getElementById('new-case-title')?.value.trim();if(!title){showToast('Enter a case title.');return;}const id=String(2050+db.nextId++);db.cases.push({id,title,files:[]});fileIntoCase(getThread(),id);save();ui.modal='';render();showToast('Fictional case created and conversation linked.');}
  else if(action==='ask'){ui.sidePane=ui.sidePane==='ask'?'':'ask';render();}
  else if(action==='askSuggestion'){ui.askQuestion=btn.dataset.question;render();document.querySelector('.ask-compose textarea')?.focus();}
  else if(action==='askDemo'){if(!ui.askQuestion.trim()){showToast('Enter a question about the case.');return;}ui.askAnswer='This is a fictional example. In ALIE, an answer would identify relevant case facts and cite the source pages for professional review. No case analysis was performed.';render();}
  else if(action==='toggleMessage'){const t=getThread();const i=Number(btn.dataset.index),key=`${t.id}:${i}`;ui.messageOpen[key]=!(ui.messageOpen[key]??(i===0||i===t.messages.length-1));render();}
  else if(action==='messageStar'){const t=getThread();const m=t.messages[Number(btn.dataset.index)];m.starred=!m.starred;save();render();}
  else if(action==='replyOpen'){ui.replyOpen=true;render();const list=document.querySelector('.messages');if(list)list.scrollTop=list.scrollHeight;}
  else if(action==='replyClose'){ui.replyOpen=false;render();}
  else if(action==='replyReview'){const t=getThread(),x=replyExtras(t.id);if(!ui.replyDrafts[t.id]?.trim()&&!x.files.length&&!x.requestOn){showToast('Write a reply, attach a file, or request information.');return;}if(x.requestOn&&!x.requestWhat.trim()){showToast('Describe what you need.');return;}ui.modal='replyReview';render();}
  else if(action==='replyAttach'){ui.modal='replyFiles';render();}
  else if(action==='replyRequest'){const t=getThread();ui.replyOpen=true;replyExtras(t.id).requestOn=!replyExtras(t.id).requestOn;render();}
  else if(action==='replyLocalFile'){ui.fileTarget='reply';document.getElementById('local-file').click();}
  else if(action==='replyRemoveFile'){replyExtras(getThread().id).files.splice(Number(btn.dataset.index),1);render();}
  else if(action==='templatePicker'){ui.modal='templates';ui.templateTarget=btn.dataset.target;render();}
  else if(action==='contactPicker'){ui.modal='contacts';render();}
  else if(action==='teamPicker'){ui.modal='team';render();}
  else if(action==='pickTeam'){ui.compose.to=btn.dataset.email;ui.compose.toName='Medical coordinator';ui.modal='';render();}
  else if(action==='pickContact'){const c=db.contacts.find(x=>x.id===btn.dataset.id);if(!c.email){showToast('This contact needs an email to receive this message.');return;}ui.compose.to=c.email;ui.compose.toName=c.name;ui.modal='';render();}
  else if(action==='pickTemplate'){const p=db.templates.find(x=>x.id===btn.dataset.id);if(ui.templateTarget==='reply'&&ui.screen==='mail'){const t=getThread();ui.replyDrafts[t.id]=p.body;render();}else{ui.compose.body=p.body;if(!ui.compose.subject)ui.compose.subject=p.subject;ui.modal='';render();}ui.modal='';render();}
  else if(action==='caseFiles'){ui.modal='caseFiles';render();}
  else if(action==='attachCaseFile'){if(!ui.compose.files.includes(btn.dataset.file))ui.compose.files.push(btn.dataset.file);ui.modal='';render();}
  else if(action==='attachReplyFile'){const x=replyExtras(getThread().id);if(!x.files.includes(btn.dataset.file))x.files.push(btn.dataset.file);ui.modal='';render();}
  else if(action==='localFile'){ui.fileTarget='compose';document.getElementById('local-file').click();}
  else if(action==='removeFile'){ui.compose.files.splice(Number(btn.dataset.index),1);render();}
  else if(action==='requestToggle'){ui.compose.requestOn=!ui.compose.requestOn;render();}
  else if(action==='format'){document.execCommand(btn.dataset.format,false,null);}
  else if(action==='review'){const d=ui.compose;if(d.audience!=='private'&&!d.to.trim()){showToast('Choose a recipient.');return;}if(d.audience==='external'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to.trim())){showToast('Enter a valid recipient email.');return;}if(!d.subject.trim()){showToast('Add a subject.');return;}if(!d.body.trim()&&!d.files.length&&!d.requestOn){showToast('Write a message, attach a file, or request files.');return;}if(d.requestOn&&!d.requestWhat.trim()){showToast('Describe the files requested.');return;}setScreen('review');}
  else if(action==='backCompose')setScreen('compose');
  else if(action==='cancelCompose')setScreen('mail');
  else if(action==='send'){const d=ui.compose;let t=d.threadId?db.threads.find(x=>x.id===d.threadId):null;const msg={from:'Dre Grégoire',date:'Just now · simulated',body:d.body,files:[...d.files]};if(d.requestOn)msg.request={what:d.requestWhat,formats:d.requestFormats,max:d.requestMax,due:d.requestDue};if(t){t.messages.push(msg);t.status='Simulated · not delivered';t.stamp='Just now';}else{const id=`t${db.nextId++}`;t={id,subject:d.subject,participant:d.audience==='private'?'Only me':d.toName||d.to,address:d.to,caseId:d.caseId,stamp:'Just now',folder:'sent',status:d.audience==='private'?'Private · local demo':'Simulated · not delivered',messages:[msg]};db.threads.unshift(t);}t.audit=d.audience==='private'?['Local private save only','No email, SMS or secure link sent']:['Local simulation only','No email, SMS or secure link sent'];save();ui.selected=t.id;ui.folder='sent';ui.compose=freshCompose();setScreen('mail','sent');showToast(d.audience==='private'?'Saved a private item in this local prototype.':'Added to Sent in this local prototype. Nothing was delivered.');}
  else if(action==='sendReply'){const t=getThread(),x=replyExtras(t.id);const msg={from:'Dre Grégoire',date:'Just now · simulated',body:ui.replyDrafts[t.id]||'',files:[...x.files]};if(x.requestOn)msg.request={what:x.requestWhat,formats:'PDF or image',max:5,due:''};t.messages.push(msg);t.status='Simulated · not delivered';t.stamp='Just now';t.audit=[...(t.audit||[]),'Reply saved locally; nothing delivered'];save();ui.replyDrafts[t.id]='';delete ui.replyExtras[t.id];ui.replyOpen=false;ui.modal='';render();showToast('Reply added to this conversation locally. Nothing was delivered.');}
  else if(action==='modalClose'||action==='modalBackdrop'){ui.modal='';render();}
  else if(action==='templates')setScreen('templates');
  else if(action==='selectContact'){ui.selectedContact=btn.dataset.id;render();}
  else if(action==='newContact'){const id=`c${db.nextId++}`;db.contacts.push({id,name:'',email:'',phone:'',address:'',kind:'person',responsibleName:'',responsibleEmail:'',responsiblePhone:'',dropoffActive:false,dropoffExpiresAt:''});ui.selectedContact=id;save();render();}
  else if(action==='saveContact'){save();render();showToast('Contact saved in this browser.');}
  else if(action==='assignDropoff'){const c=db.contacts.find(x=>x.id===btn.dataset.id);if(!c.name.trim()||!c.responsibleName?.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.responsibleEmail||'')){showToast('Add the employer name and responsible contact name and email first.');return;}c.dropoffExpiresAt=daysFrom(today(),30);c.dropoffActive=true;save();render();showToast('Local employer link assigned for 30 days. Nothing was sent.');}
  else if(action==='extendDropoff'){const c=db.contacts.find(x=>x.id===btn.dataset.id);c.dropoffExpiresAt=daysFrom(c.dropoffExpiresAt>today()?c.dropoffExpiresAt:today(),30);c.dropoffActive=true;save();render();showToast(`Local link extended to ${c.dropoffExpiresAt}.`);}
  else if(action==='previewDropoff'){ui.dropoffContact=btn.dataset.id;ui.dropoffDraft={sender:'',email:'',question:'',files:[]};ui.screen='dropoff';location.hash=`dropoff=${encodeURIComponent(btn.dataset.id)}`;render();}
  else if(action==='copyDropoff'){const c=db.contacts.find(x=>x.id===btn.dataset.id);if(linkStatus(c)!=='Active'){showToast('Extend or resume this link before copying it.');return;}const url=`${demoBaseUrl()}#dropoff=${encodeURIComponent(c.id)}`;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>showToast('Local demo link copied.')).catch(()=>showToast('Copy unavailable in this browser.'));else showToast('Copy unavailable in this browser.');}
  else if(action==='toggleDropoff'){const c=db.contacts.find(x=>x.id===btn.dataset.id);c.dropoffActive=!c.dropoffActive;save();render();showToast(c.dropoffActive?'Local demo link resumed.':'Local demo link paused.');}
  else if(action==='backContacts'){history.replaceState(null,'',location.pathname);ui.screen='contacts';ui.dropoffContact='';render();}
  else if(action==='dropoffFiles'){document.getElementById('dropoff-file').click();}
  else if(action==='submitDropoff'){const d=ui.dropoffDraft,c=db.contacts.find(x=>x.id===ui.dropoffContact);if(linkStatus(c)!=='Active'){showToast('This link is expired or paused.');return;}if(!d.sender.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())){showToast('Enter your name and a valid email.');return;}if(!d.question.trim()&&!d.files.length){showToast('Write a question or add a file.');return;}const id=`t${db.nextId++}`;db.threads.unshift({id,subject:d.question.trim().split('\n')[0].slice(0,72)||'New files from employer',participant:`${d.sender.trim()} · ${c.name}`,address:d.email.trim(),caseId:'',sourceContactId:c.id,stamp:'Just now',folder:'inbox',status:'Needs filing',unread:true,messages:[{from:d.sender.trim(),date:'Just now · simulated',body:d.question.trim(),files:[...d.files]}],audit:['Submitted through local employer link','Sender identity and files not verified']});save();history.replaceState(null,'',location.pathname);ui.dropoffSubmitted=id;ui.dropoffContact='';ui.dropoffDraft={sender:'',email:'',question:'',files:[]};ui.screen='dropoffSuccess';render();}
  else if(action==='csv'){document.getElementById('csv-file').click();}
  else if(action==='importSave'){let added=0;for(const row of ui.importRows){if(db.contacts.some(c=>c.email&&c.email.toLowerCase()===row.email.toLowerCase()))continue;db.contacts.push({id:`c${db.nextId++}`,...row});added++;}ui.importRows=[];save();showToast(`${added} contact(s) added to this browser.`);}
  else if(action==='importCancel'){ui.importRows=[];render();}
  else if(action==='selectTemplate'){ui.selectedTemplate=btn.dataset.id;render();}
  else if(action==='newTemplate'){const id=`p${db.nextId++}`;db.templates.push({id,name:'New template',subject:'',body:''});ui.selectedTemplate=id;save();render();}
  else if(action==='saveTemplate'){save();showToast('Template saved in this browser.');}
  else if(action==='reset'){ui.modal='reset';render();}
  else if(action==='resetConfirm'){db=seed();save();ui={...ui,screen:'mail',folder:'inbox',selected:'',sidePane:'',replyOpen:false,messageOpen:{},askAnswer:'',category:'all',selectedRows:[],modal:'',compose:freshCompose(),replyDrafts:{},replyExtras:{},importRows:[],fullScreen:false,sideWidth:50,dropoffSubmitted:''};render();showToast('Local demo reset.');}
});

document.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.reply){ui.replyDrafts[el.dataset.reply]=el.innerText;return;}
  if(el.dataset.replyRequest){replyExtras(el.dataset.replyRequest).requestWhat=el.value;return;}
  if(el.dataset.composeBody){ui.compose.body=el.innerText;return;}
  if(el.dataset.field){const k=el.dataset.field;if(k==='search'){ui.search=el.value;const pos=el.selectionStart;render();const n=document.querySelector('[data-field="search"]');n?.focus();n?.setSelectionRange(pos,pos);}else if(k==='askQuestion'){ui.askQuestion=el.value;}else ui.compose[k]=el.value;return;}
  if(el.dataset.contact){const c=db.contacts.find(x=>x.id===ui.selectedContact);if(c){c[el.dataset.contact]=el.value;if(el.dataset.contact==='kind'||el.dataset.contact==='dropoffExpiresAt')render();}return;}
  if(el.dataset.dropoff){ui.dropoffDraft[el.dataset.dropoff]=el.value;return;}
  if(el.dataset.template){const p=db.templates.find(x=>x.id===ui.selectedTemplate);if(p)p[el.dataset.template]=el.value;return;}
  if(el.dataset.security){ui.reviewSecurity[el.dataset.security]=el.value;return;}
  if(el.dataset.focusCheck){if(el.checked)ui.modalSelected.push(el.dataset.focusCheck);else ui.modalSelected=ui.modalSelected.filter(x=>x!==el.dataset.focusCheck);}
  if(el.dataset.rowCheck){if(el.checked)ui.selectedRows.push(el.dataset.rowCheck);else ui.selectedRows=ui.selectedRows.filter(x=>x!==el.dataset.rowCheck);render();}
});

document.getElementById('local-file').addEventListener('change',e=>{const files=ui.fileTarget==='reply'?replyExtras(getThread().id).files:ui.compose.files;for(const file of e.target.files){if(!files.includes(file.name))files.push(file.name);}e.target.value='';render();showToast('Only file names were added locally; no file was uploaded.');});
document.getElementById('dropoff-file').addEventListener('change',e=>{for(const file of e.target.files){if(!ui.dropoffDraft.files.includes(file.name))ui.dropoffDraft.files.push(file.name);}e.target.value='';render();showToast('Only file names were added locally; no file was uploaded.');});
document.getElementById('csv-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;ui.importRows=csvParse(await file.text());e.target.value='';setScreen('contacts');showToast(ui.importRows.length?`${ui.importRows.length} CSV row(s) ready to review.`:'No recognized contact rows found.');});

let activeResizer=null;
document.addEventListener('pointerdown',e=>{const handle=e.target.closest('.pane-resizer');if(!handle)return;activeResizer=handle;handle.setPointerCapture(e.pointerId);});
document.addEventListener('pointermove',e=>{if(!activeResizer)return;const inner=activeResizer.parentElement,rect=inner.getBoundingClientRect();ui.sideWidth=Math.max(28,Math.min(72,Math.round((rect.right-e.clientX)/rect.width*100)));ui.focusExpanded=false;inner.style.setProperty('--side-width',`${ui.sideWidth}%`);});
document.addEventListener('pointerup',()=>{activeResizer=null;});
document.addEventListener('pointercancel',()=>{activeResizer=null;});
document.addEventListener('keydown',e=>{if(!e.target.classList.contains('pane-resizer')||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();ui.sideWidth=Math.max(28,Math.min(72,ui.sideWidth+(e.key==='ArrowLeft'?5:-5)));ui.focusExpanded=false;render();document.querySelector('.pane-resizer')?.focus();});

render();

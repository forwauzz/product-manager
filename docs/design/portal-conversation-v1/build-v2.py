from pathlib import Path

root = Path(__file__).parent
source = (root / "portal-mockups.html").read_text(encoding="utf-8")

css = """
/* V2 follows the ALIE bone, charcoal and gold tokens, with quiet Mac-style surfaces. */
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.frame{background:#fbfaf9}.top{background:#181711;height:62px}.layout,.compose-page,.contact-shell{height:838px}
.nav{background:#f0efea;color:#181711;border-right:1px solid #e5e4de}.nav .eyebrow{color:#8a897f}
.nav-item{color:#4d4c44;border-radius:9px}.nav-item.active{background:#e6e3db;color:#181711;border-left:3px solid #ad9f48}
.nav .bottom{color:#85847a}.nav .count{background:#ad9f48;color:#181711}
.mailbar,.reading-head{background:#fff}.content,.focus{background:#fbfaf9}.case-strip{background:#f5f4f0}
.form,.rightbox,.contact-list,.contact-edit,.msg,.focus-card{border-radius:13px;box-shadow:0 2px 10px #1817110c}
.new,.sendbtn,.replybar button,.contact-edit button{background:#181711;border-radius:8px}
.template-action{display:inline-flex;align-items:center;gap:6px;border:1px solid #dedbd2;background:#fff;color:#282822;padding:8px 11px;border-radius:8px;font-size:11px;font-weight:650}
.template-label{color:#806927;background:#f7f1db;border:1px solid #e5d7a4;border-radius:6px;padding:5px 7px;font-size:10px;font-weight:650}
.template-popover{position:absolute;z-index:3;background:#fff;border:1px solid #dddcd3;border-radius:13px;box-shadow:0 17px 34px #18171125;padding:10px;width:316px}
.template-popover b{font-size:11px}.template-popover small{display:block;color:#827f75;font-size:10px;margin-top:4px}
.template-popover .item{padding:11px;border-radius:8px;border-bottom:1px solid #eeece7}.template-popover .item.selected{background:#f7f4e9}
.template-popover .item:last-child{border:0;color:#7e6625;font-weight:700}
.template-toast{font-size:10px;color:#6e6753;background:#fbf7e8;border:1px solid #e9dec0;border-radius:7px;padding:9px 11px;margin:12px 0}
.library-main{padding:27px 32px;min-width:0}.library-head{display:flex;align-items:center;justify-content:space-between}
.library-head h1{font-size:25px;letter-spacing:-.025em;margin:0}.library-head p{font-size:11px;color:#807f75;margin:5px 0}
.library-grid{display:grid;grid-template-columns:345px 1fr;gap:20px;margin-top:20px;height:710px}
.library-panel{background:#fff;border:1px solid #e5e4de;border-radius:13px;box-shadow:0 2px 10px #1817110c;overflow:hidden}
.library-search{padding:16px;border-bottom:1px solid #eceae5}.library-search span{display:block;padding:11px;border:1px solid #e5e4de;border-radius:8px;color:#aaa79e;font-size:11px}
.library-item{padding:17px 18px;border-bottom:1px solid #eceae5}.library-item.on{background:#f7f4e9;border-left:3px solid #ad9f48;padding-left:15px}
.library-item strong{display:block;font-size:12px}.library-item p{font-size:10px;color:#77776f;margin:6px 0 0}
.library-edit{padding:22px 26px}.library-edit h2{font-size:19px;margin:0 0 5px}.library-edit .sub{color:#85837a;font-size:11px}
.section-label{display:block;color:#847e6c;letter-spacing:.08em;font-size:9px;font-weight:700;margin:22px 0 7px}
.line-input{border:1px solid #e2e0d8;border-radius:8px;padding:11px 13px;font-size:11px;background:#fff}
.template-body{height:270px;line-height:1.85;white-space:pre-line}.template-footer{border-top:1px solid #e8e6df;margin-top:15px;padding-top:16px;display:flex;justify-content:space-between;align-items:center}
.template-footer small{color:#8b897e}.template-footer button{background:#181711;color:#fff;border:0;padding:10px 16px;border-radius:8px;font-size:11px}
.flow-card{border-top-color:#ad9f48}.flow-card .num{color:#9a8338}.flow-footer{background:#f8f2df}
"""
source = source.replace("</style>", css + "\n</style>")
source = source.replace('<div class="nav-item">Contacts</div>', '<div class="nav-item">Contacts</div><div class="nav-item">Reply templates</div>')
source = source.replace('Write a reply…<div class="replybar"><span>◧ &nbsp; Attach file', 'Write a reply…<div class="replybar"><span><span class="template-label">▤ Use template</span> &nbsp; ◧ &nbsp; Attach file')
source = source.replace('<div class="editor">Hello,', '<div class="editor"><div class="template-toast">▤ &nbsp; Template inserted: Clarification of current duties &nbsp; · &nbsp; Edit before sending</div>Hello,')
source = source.replace('<div class="toolbar">𝐁', '<div class="toolbar"><span class="template-label">▤ Templates</span> &nbsp; 𝐁')
source = source.replace('<div class="dropdown"><div class="item"><b>Équipe RH', '<div class="template-popover" style="top:592px;left:312px"><div class="item selected"><b>Clarification of current duties</b><small>Employer reply · EN · Edited Nov 28</small></div><div class="item"><b>Documents received</b><small>Employer reply · EN / FR</small></div><div class="item">View all reply templates →</div></div><div class="dropdown"><div class="item"><b>Équipe RH')
source = source.replace('<div class="dropdown"><div class="item"><b>Équipe RH · Atelier Nord</b><small>Saved contact · email available · phone available</small></div><div class="item"><b>Clinique des Rives</b><small>Saved contact · email available</small></div><div class="item">＋ Add a contact</div></div>', '')
source = source.replace('<li>Optional Focus Mode beside the conversation</li>', '<li>Optional Focus Mode beside the conversation</li><li>Reusable employer reply templates, always editable before send</li>')

templates = '''const templates=`<div class="frame">${topbar}<div class="contact-shell">${nav}<main class="library-main"><div class="library-head"><div><h1>Reply templates</h1><p>Write once, personalize for each employer and case</p></div><button class="new">＋ New template</button></div><div class="library-grid"><section class="library-panel"><div class="library-search"><span>⌕ &nbsp; Search templates</span></div><div class="library-item on"><strong>Clarification of current duties</strong><p>Employer reply · English · Updated Nov 28</p></div><div class="library-item"><strong>Documents received</strong><p>Employer reply · English and French</p></div><div class="library-item"><strong>Request for missing information</strong><p>Employer reply · English and French</p></div><div class="library-item"><strong>Report ready to share</strong><p>Employer reply · Draft</p></div></section><section class="library-panel library-edit"><div style="display:flex;justify-content:space-between;align-items:start"><div><h2>Clarification of current duties</h2><div class="sub">Reusable draft · Employer replies · EN</div></div><span class="template-label">ACTIVE</span></div><label class="section-label">SUBJECT</label><div class="line-input">A question about [employee]’s current duties</div><label class="section-label">MESSAGE</label><div class="line-input template-body">Hello [contact name],<br><br>Thank you for the documents about [employee]. Before I complete my evaluation, could you confirm whether their current duties include [specific activity]?<br><br>Thank you,<br>[sender name]</div><div class="template-toast">Placeholders are prompts for the sender. The message stays editable and requires review before secure send.</div><div class="template-footer"><small>Owner: Dr. Grégoire · Last edited Nov 28 · Version 3</small><div><button style="background:#fff;color:#272923;border:1px solid #dedbd2;margin-right:8px">Preview</button><button>Save template</button></div></div></section></div></main></div><div class="concept">CONCEPT · NOT LIVE</div></div>`;
'''
source = source.replace("let v=new URLSearchParams", templates + "let v=new URLSearchParams")
source = source.replace("({inbox,compose,contacts,flow})", "({inbox,compose,contacts,templates,flow})")
(root / "portal-mockups-v2.html").write_text(source, encoding="utf-8")

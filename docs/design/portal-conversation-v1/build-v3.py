from pathlib import Path
import re

root = Path(__file__).parent
source = (root / "portal-mockups-v2.html").read_text(encoding="utf-8")

nav = '''const nav=`<aside class="nav alie-nav"><div class="nav-brand"><span class="brand-a">A</span><span class="brand-name">ALIE</span><span class="collapse">«</span></div><div class="workspace-switch"><span class="status-dot"></span><span>Gestion Optimed<small>Medical</small></span><span class="switch-caret">⌄</span></div><div class="eyebrow">MAIN</div><div class="nav-item"><span class="glyph">▦</span>Command Center</div><div class="nav-item"><span class="glyph">▣</span>Schedule</div><div class="nav-item"><span class="glyph">▢</span>Cases</div><div class="nav-item"><span class="glyph">▤</span>Documents</div><div class="nav-item"><span class="glyph">▢</span>Ask ALIE</div><div class="nav-item"><span class="glyph">☷</span>Workflows</div><div class="nav-item"><span class="glyph">▧</span>Library</div><div class="nav-item contacts-nav"><span class="glyph">♧</span>Contacts</div><div class="nav-item active"><span class="glyph">♧</span>Portal <span class="count">2</span></div><div class="nav-divider"></div><div class="nav-item"><span class="glyph">⚙</span>Settings</div><div class="nav-item"><span class="glyph">ⓘ</span>Need help?</div><div class="nav-bottom"><div class="nav-user"><span class="user-dot">GG</span><span>Dre Grégoire<small>demo@example.invalid</small></span></div><div class="signout">↪ &nbsp; Sign out</div><div class="env">DESIGN · NOT LIVE</div></div></aside>`;'''
source, count = re.subn(r'const nav=`.*?`;', lambda _: nav, source, count=1, flags=re.S)
assert count == 1

css = """
/* V3: use the actual dark ALIE left rail seen in the supplied live screenshot. */
.layout{grid-template-columns:220px 306px 1fr}.compose-page,.contact-shell{grid-template-columns:220px 1fr}
.layout:before,.compose-page:before,.contact-shell:before{content:"";grid-column:1;grid-row:1}
.top{padding-left:242px}.top-left .logo{display:none}.top-left{gap:30px}
.alie-nav{position:absolute;left:0;top:0;width:220px;height:900px;z-index:8;background:#171812;color:#b7b8ae;padding:0 14px;border-right:1px solid #31332d}
.nav-brand{height:67px;display:flex;align-items:center;gap:11px;border-bottom:1px solid #2a2c25;padding:0 5px}
.brand-a{height:32px;width:32px;background:#ad9f48;color:#1c1c15;display:grid;place-items:center;font-family:Georgia,serif;font-size:18px}
.brand-name{font-family:Georgia,serif;color:#eee9dd;letter-spacing:.11em;font-size:18px}.collapse{margin-left:auto;color:#777a70;font-size:17px}
.workspace-switch{height:58px;display:flex;align-items:center;gap:11px;padding:0 9px;color:#c7c8bd;font-size:11px}
.workspace-switch small,.nav-user small{display:block;color:#787c72;font-size:9px;margin-top:3px}
.status-dot{height:8px;width:8px;background:#3387ee;border-radius:50%}.switch-caret{margin-left:auto;color:#747a71}
.alie-nav .eyebrow{font-size:9px;color:#72776d;margin:13px 10px 9px;letter-spacing:.2em}
.alie-nav .nav-item{height:42px;margin:1px 0;padding:0 11px;border-radius:0;background:transparent;color:#969b91;font-size:11px;gap:10px}
.alie-nav .nav-item.active{color:#e9e9e1;background:#2d2f28;border-left:3px solid #ad9f48;padding-left:8px}
.alie-nav .nav-item.contacts-nav{color:#c3c5ba}
.alie-nav .glyph{width:18px;color:#737a70;font-size:15px}.alie-nav .active .glyph{color:#ad9f48}
.alie-nav .count{margin-left:auto;background:#ad9f48;color:#1b1c15;min-width:17px;text-align:center}
.nav-divider{height:1px;background:#292b25;margin:8px 4px}.nav-bottom{position:absolute;bottom:0;left:0;width:100%;height:116px;border-top:1px solid #292b25;padding:12px 15px}
.nav-user{display:flex;gap:9px;align-items:center;font-size:10px;color:#d2d3c9}.user-dot{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#34351e;color:#e3dba2;font-size:10px}
.signout{font-size:10px;color:#777c72;margin:13px 0 0 7px}.env{font-size:8px;letter-spacing:.11em;color:#686e64;margin:10px 0 0 7px}
.alie-nav .bottom{display:none}
.contact-main{padding:26px 31px}.contact-grid{grid-template-columns:1fr 340px}
.contacts-actions{display:flex;align-items:center;gap:9px}.secondary-btn{border:1px solid #d9d7ce;border-radius:8px;background:#fff;color:#3e4138;font-size:11px;font-weight:650;padding:11px 14px}
.import-grid{display:grid;grid-template-columns:1fr 360px;gap:22px;margin-top:22px;height:685px}
.import-card{background:#fff;border:1px solid #e5e4de;border-radius:13px;box-shadow:0 2px 10px #1817110c;padding:22px}
.import-card h2{font-size:18px;margin:0 0 5px}.import-card p{font-size:11px;color:#83847a;line-height:1.6}
.import-steps{display:flex;gap:12px;margin:20px 0}.import-step{border-bottom:2px solid #e5e3da;padding-bottom:10px;flex:1;color:#8a8d83;font-size:10px}.import-step.on{border-color:#ad9f48;color:#24251e;font-weight:700}
.dropzone{border:1px dashed #bdb8a6;border-radius:11px;background:#faf9f5;padding:24px;text-align:center;font-size:12px;font-weight:700}
.dropzone small{display:block;font-weight:400;color:#8a8d83;margin:7px 0}.dropzone button{background:#181711;color:#fff;border:0;border-radius:7px;padding:9px 14px;margin-top:6px;font-size:11px}
.method{display:flex;align-items:center;gap:10px;margin:17px 0;color:#85867d;font-size:10px}.method:before,.method:after{content:"";height:1px;background:#e5e4de;flex:1}
.pastebox{border:1px solid #dddcd4;border-radius:8px;padding:12px;height:80px;font-size:10px;color:#85867d;background:#fff}
.mapping{width:100%;border-collapse:collapse;margin-top:18px;font-size:10px}.mapping th{text-align:left;color:#8a8b81;font-weight:600;padding:8px;border-bottom:1px solid #e9e7e0}.mapping td{padding:9px 8px;border-bottom:1px solid #eeece7}
.pill{display:inline-block;border-radius:5px;padding:4px 7px;background:#f4f0df;color:#816c27;font-size:9px}
.sample-table{width:100%;border-collapse:collapse;font-size:10px;margin-top:14px}.sample-table th{text-align:left;color:#8b8c82;font-weight:600;border-bottom:1px solid #e5e4de;padding:8px 5px}.sample-table td{border-bottom:1px solid #eeece7;padding:11px 5px}
.review-info{border:1px solid #e8dfbd;background:#fbf8e9;border-radius:8px;padding:11px;font-size:10px;line-height:1.55;margin-top:16px}
.import-footer{display:flex;justify-content:space-between;align-items:center;margin-top:18px}.import-footer button{background:#181711;color:#fff;border:0;border-radius:8px;padding:10px 15px;font-size:11px}
"""
source = source.replace("</style>", css + "\n</style>")
source = source.replace('Find a person or organization when composing a secure message', 'Shared address book for Portal, cases, and future workflows')
source = source.replace('<button class="new">＋ Add contact</button></div><div class="contact-grid">', '<div class="contacts-actions"><button class="secondary-btn">⇧ Import CSV / batch</button><button class="new">＋ Add contact</button></div></div><div class="contact-grid">')

import_view = '''const importContacts=`<div class="frame">${topbar}<div class="contact-shell">${nav}<main class="contact-main"><div class="compose-top"><div><h1>Import contacts</h1><div class="small">Shared contacts · Available across ALIE</div></div><button class="secondary-btn">← Contacts</button></div><div class="import-grid"><section class="import-card"><h2>Add a batch</h2><p>Upload a CSV or paste rows from a spreadsheet. We will show a preview before anything is saved.</p><div class="import-steps"><div class="import-step on">1 &nbsp; Add contacts</div><div class="import-step">2 &nbsp; Match fields</div><div class="import-step">3 &nbsp; Review and save</div></div><div class="dropzone">⇧ &nbsp; Drop a CSV file here<small>or select one from your computer</small><button>Choose CSV</button></div><div class="method">OR PASTE MULTIPLE CONTACTS</div><div class="pastebox">Paste names, emails, phone numbers, or addresses from a spreadsheet. Each row becomes one contact to review.</div><h2 style="font-size:13px;margin-top:22px">Example field matching</h2><table class="mapping"><tr><th>CSV column</th><th>ALIE contact field</th></tr><tr><td>Full name</td><td><span class="pill">Name · optional ▾</span></td></tr><tr><td>Email address</td><td><span class="pill">Email · optional ▾</span></td></tr><tr><td>Telephone</td><td><span class="pill">Phone · optional ▾</span></td></tr><tr><td>Mailing address</td><td><span class="pill">Address · optional ▾</span></td></tr></table></section><aside class="import-card"><h2>Preview before save</h2><p>Example only. The file has not been uploaded.</p><div class="review-info">8 rows found &nbsp; · &nbsp; 6 ready &nbsp; · &nbsp; 1 possible duplicate &nbsp; · &nbsp; 1 empty row skipped</div><table class="sample-table"><tr><th>Name</th><th>Email</th><th>Status</th></tr><tr><td>Atelier Nord</td><td>hr@example.invalid</td><td>Ready</td></tr><tr><td>Clinique des Rives</td><td>contact@example.invalid</td><td>Review match</td></tr><tr><td>Marie L.</td><td>—</td><td>Ready</td></tr></table><p>Every field can be left empty, though an entirely blank row is skipped. Choose how to handle possible duplicates before saving. A delivery address or phone number is needed only when sending a message.</p><div class="import-footer"><span style="font-size:10px;color:#8b8c81">Nothing saved yet</span><button>Continue to review →</button></div></aside></div></main></div><div class="concept">CONCEPT · NOT LIVE</div></div>`;
'''
source = source.replace("let v=new URLSearchParams", import_view + "let v=new URLSearchParams")
source = source.replace("({inbox,compose,contacts,templates,flow})", "({inbox,compose,contacts,importContacts,templates,flow})")
source = source.replace("[v]||inbox;", "[v]||inbox;if(v==='contacts'||v==='importContacts'){document.querySelector('.alie-nav .nav-item.active')?.classList.remove('active');document.querySelector('.alie-nav .contacts-nav')?.classList.add('active');const link=document.querySelector('.top-link.on');if(link)link.textContent='Contacts';}")
(root / "portal-mockups-v3.html").write_text(source, encoding="utf-8")

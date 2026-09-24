export const ACADEMY_ROLES = [
  {id:'receptionist',en:'Receptionist',fr:'Réceptionniste',design:'notebook'},
  {id:'administrator',en:'Admin',fr:'Administration',design:'horizon'},
];
export const ACADEMY_STAGES = [
  {id:'start',en:'Get started',fr:'Bien démarrer'},
  {id:'requests',en:'Handle a request',fr:'Traiter une demande'},
  {id:'prepare',en:'Prepare for the appointment',fr:'Préparer le rendez-vous'},
  {id:'changes',en:'Handle changes',fr:'Gérer les changements'},
];
export function normalizeRolePaths(value = []) {
  const invalid = () => {throw Object.assign(new Error('Choose valid roles, workflow stages and whole-number positions from 1 to 999.'),{status:400});};
  if (!Array.isArray(value) || value.length > 4) invalid();
  const seen = new Set();
  return value.map(p=>{
    if (!p || !ACADEMY_ROLES.some(r=>r.id===canonicalRole(p.role)) || seen.has(p.role) || !ACADEMY_STAGES.some(s=>s.id===p.stage) || !Number.isInteger(p.order) || p.order<1 || p.order>999) invalid();
    seen.add(p.role);
    return {role:canonicalRole(p.role),stage:p.stage,order:p.order};
  }).filter((p,i,rows)=>rows.findIndex(other=>other.role===p.role)===i);
}
export function roleGroups(guides, role, language = 'en') {
  return ACADEMY_STAGES.map(stage=>({...stage,guides:guides.filter(g=>g.rolePaths?.some(p=>p.role===role&&p.stage===stage.id)).sort((a,b)=>a.rolePaths.find(p=>p.role===role).order-b.rolePaths.find(p=>p.role===role).order || a.locales[language].title.localeCompare(b.locales[language].title) || a.id.localeCompare(b.id))})).filter(s=>s.guides.length);
}

export const canonicalRole = role => ['secretary','assistant'].includes(role) ? 'receptionist' : role === 'admin' ? 'administrator' : role;

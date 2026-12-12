const SUPABASE_URL = 'https://zzljtztbzqydltsztxuo.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_Gyk7CB0hIzQlRJYgggd3cw_ec7D5tSB';
const $ = (id) => document.getElementById(id);
const storeKey = 'beekeeper-v1';
let db = JSON.parse(localStorage.getItem(storeKey) || '{"colonies":[],"inspections":[]}');
let supabase = null;
let activeUser = null;
let selectedColony = null;
const save = () => localStorage.setItem(storeKey, JSON.stringify(db));
const uuid = () => crypto.randomUUID();
const escapeHtml = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(){ $('connection').textContent = navigator.onLine ? '● Online' : '● Offline'; $('connection').style.color = navigator.onLine ? '#245b36' : '#6f5840'; }
function msg(t){$('authMessage').textContent=t;}
async function client(){ if(!supabase){ const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2'); supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}); } return supabase; }
function showApp(){ $('auth').hidden=true; $('app').hidden=false; render(); }
function render(){
  $('colonies').innerHTML = db.colonies.map(c=>`<article class="colony-card"><div class="card-head"><h3>🐝 ${escapeHtml(c.name)}</h3><span class="tag">${db.inspections.filter(i=>i.colony_id===c.id).length} Kontrollen</span></div><button class="secondary" data-inspect="${c.id}">＋ Kontrolle eintragen</button>${selectedColony===c.id?inspectionForm(c.id):''}</article>`).join('') || '<div class="panel muted">Noch keine Völker angelegt. Fügt euer erstes Volk hinzu.</div>';
  document.querySelectorAll('[data-inspect]').forEach(b=>b.onclick=()=>{selectedColony=selectedColony===b.dataset.inspect?null:b.dataset.inspect;render();});
  document.querySelectorAll('[data-save-inspection]').forEach(b=>b.onclick=()=>addInspection(b.dataset.saveInspection));
  const recent=[...db.inspections].sort((a,b)=>b.inspected_at.localeCompare(a.inspected_at)).slice(0,12);
  $('diary').innerHTML=recent.map(i=>{const c=db.colonies.find(x=>x.id===i.colony_id);return `<div class="entry"><strong>${escapeHtml(c?.name||'Gelöschtes Volk')} · ${escapeHtml(i.inspected_by)}</strong><p>${escapeHtml(i.inspected_at)} · Königin: ${i.queen_seen?'Ja':'Nein'} · Brut: ${i.brood?'Ja':'Nein'} · Futter: ${escapeHtml(i.food_status)} · Schwarmzellen: ${i.swarm_cells?'Ja':'Nein'} · Honig: ${escapeHtml(i.honey_status)}</p>${i.notes?`<p>${escapeHtml(i.notes)}</p>`:''}</div>`}).join('') || '<p class="muted">Noch keine Kontrollen gespeichert.</p>';
  $('countLabel').textContent=`${db.inspections.length} Einträge`;
}
function inspectionForm(id){return `<div class="inspection"><div class="grid"><label class="check"><input type="checkbox" id="queen"> Königin gesehen</label><label class="check"><input type="checkbox" id="brood"> Brut vorhanden</label><label class="check"><input type="checkbox" id="swarm"> Schwarmzellen</label><label>Futter<select id="food"><option>Gut</option><option>Wenig</option><option>Leer</option></select></label><label>Honig<select id="honey"><option>Gut</option><option>Wenig</option><option>Kein</option></select></label><label>Kontrolliert von<select id="inspector"><option>Elli</option><option>Nils</option></select></label></div><label>Notizen<textarea id="notes" placeholder="Optionale Notizen …"></textarea></label><button class="primary" data-save-inspection="${id}">Kontrolle speichern</button></div>`;}
function addInspection(id){const item={id:uuid(),colony_id:id,inspected_by:$('inspector').value,inspected_at:new Date().toISOString().slice(0,10),queen_seen:$('queen').checked,brood:$('brood').checked,food_status:$('food').value,swarm_cells:$('swarm').checked,honey_status:$('honey').value,notes:$('notes').value,created_at:new Date().toISOString(),_pending:true};db.inspections.unshift(item);save();selectedColony=null;render();sync();}
async function sync(){status();if(!navigator.onLine){$('syncText').textContent='Offline – Einträge sicher auf diesem Gerät gespeichert';return;}try{const s=await client();if(!activeUser||activeUser.offline){const {data,error}=await s.auth.getSession();if(error)throw error;if(!data.session){$('syncText').textContent='Bitte online anmelden, um zu synchronisieren.';return;}activeUser=data.session.user;} $('syncText').textContent='Synchronisiere …';
  for(const c of db.colonies.filter(x=>x._pending)){const {error}=await supabase.from('colonies').upsert({id:c.id,name:c.name});if(error)throw error;c._pending=false;}
  for(const i of db.inspections.filter(x=>x._pending)){const row={id:i.id,colony_id:i.colony_id,inspected_by:i.inspected_by,inspected_at:i.inspected_at,queen_seen:i.queen_seen,brood:i.brood,food_status:i.food_status,swarm_cells:i.swarm_cells,honey_status:i.honey_status,notes:i.notes,created_at:i.created_at};const {error}=await supabase.from('inspections').upsert(row);if(error)throw error;i._pending=false;}
  const {data:cs,error:ce}=await supabase.from('colonies').select('*').order('created_at');if(ce)throw ce;
  const {data:is,error:ie}=await supabase.from('inspections').select('*').order('inspected_at',{ascending:false});if(ie)throw ie;
  const cm=new Map(db.colonies.map(x=>[x.id,x]));for(const c of cs||[])if(!cm.has(c.id))db.colonies.push({...c,_pending:false});
  const im=new Map(db.inspections.map(x=>[x.id,x]));for(const i of is||[])if(!im.has(i.id))db.inspections.push({...i,_pending:false});
  save();$('syncText').textContent='Zuletzt synchronisiert: '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});render();
 }catch(e){$('syncText').textContent='Sync nicht möglich: '+(e.message||'Bitte später erneut versuchen');}}
$('loginBtn').onclick=async()=>{try{const s=await client();const {data,error}=await s.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});if(error)throw error;activeUser=data.user;localStorage.setItem('beekeeper-last-login','yes');showApp();sync();}catch(e){msg(e.message);}};
$('signupBtn').onclick=async()=>{try{const s=await client();const {data,error}=await s.auth.signUp({email:$('email').value.trim(),password:$('password').value});if(error)throw error;msg(data.session?'Konto erstellt! Ihr seid angemeldet.':'Konto erstellt. Bitte bestätigt die E-Mail, falls Supabase euch eine Bestätigung schickt, und meldet euch danach an.');if(data.session){activeUser=data.user;localStorage.setItem('beekeeper-last-login','yes');showApp();sync();}}catch(e){msg(e.message);}};
$('addColonyBtn').onclick=()=>{const name=$('colonyName').value.trim();if(!name)return;db.colonies.push({id:uuid(),name,created_at:new Date().toISOString(),_pending:true});$('colonyName').value='';save();render();sync();};
$('syncBtn').onclick=sync;$('logoutBtn').onclick=async()=>{if(supabase)await supabase.auth.signOut();localStorage.removeItem('beekeeper-last-login');activeUser=null;$('app').hidden=true;$('auth').hidden=false;msg('Abgemeldet. Lokale Daten bleiben auf diesem Gerät erhalten.');};
window.addEventListener('online',()=>{status();sync();});window.addEventListener('offline',status);status();
(async()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});if(!navigator.onLine&&localStorage.getItem('beekeeper-last-login')==='yes'){activeUser={offline:true};showApp();status();return;}try{const s=await client();const {data}=await s.auth.getSession();if(data.session){activeUser=data.session.user;localStorage.setItem('beekeeper-last-login','yes');showApp();sync();}}catch(e){if(localStorage.getItem('beekeeper-last-login')==='yes'){activeUser={offline:true};showApp();status();}}})();

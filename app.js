const $=id=>document.getElementById(id);
const CFG=window.NB_CONFIG||{};
let supa=null,user=null,demo=false;
let data=JSON.parse(localStorage.getItem('nbdh_online_demo')||'{"jobs":[],"forms":[],"printing":[],"cash":[]}');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function saveLocal(){localStorage.setItem('nbdh_online_demo',JSON.stringify(data))}
function status(msg){$('authMsg').textContent=msg}
if(CFG.supabaseUrl&&CFG.supabaseAnonKey&&window.supabase){supa=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseAnonKey);$('connection').textContent='Cloud configured'}
else $('connection').textContent='Demo / Local';
function showApp(){ $('authPanel').classList.add('hidden');$('appShell').classList.remove('hidden');$('logoutBtn').classList.remove('hidden');renderAll()}
function showPage(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.page===id))}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$('demoBtn').onclick=()=>{demo=true;showApp()};
$('signupBtn').onclick=async()=>{if(!supa)return status('Cloud config নাই। config.js আৰু Supabase setup কৰক।');const {error}=await supa.auth.signUp({email:$('email').value,password:$('password').value});status(error?error.message:'Account created. Email verification লাগিব পাৰে।')};
$('loginBtn').onclick=async()=>{if(!supa)return status('Cloud config নাই। Demo Mode ব্যৱহাৰ কৰক বা Cloud setup কৰক।');const {data:d,error}=await supa.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error)return status(error.message);user=d.user;demo=false;showApp();await loadCloud()};
$('logoutBtn').onclick=async()=>{if(supa&&user)await supa.auth.signOut();user=null;demo=false;$('appShell').classList.add('hidden');$('authPanel').classList.remove('hidden');$('logoutBtn').classList.add('hidden')};
if(supa)supa.auth.getSession().then(async({data:d})=>{if(d.session){user=d.session.user;showApp();await loadCloud()}});
async function loadCloud(){if(!supa||!user)return;for(const t of ['jobs','forms','printing','cash']){const {data:rows,error}=await supa.from('cafe_records').select('*').eq('user_id',user.id).eq('kind',t).order('created_at',{ascending:false});if(!error)data[t]=(rows||[]).map(r=>({...r.payload,id:r.id,created_at:r.created_at}));}renderAll()}
async function addCloud(kind,obj){if(!supa||!user)return false;const {error}=await supa.from('cafe_records').insert({user_id:user.id,kind,payload:obj});if(error){alert('Cloud save error: '+error.message);return true}await loadCloud();return true}
async function addRecord(kind,prefix){
 const get=id=>$(prefix+id).value;const name=get('Name').trim();if(!name){alert('Customer name দিয়ক');return}
 let obj={date:new Date().toLocaleDateString(),name,phone:get('Phone'),status:get('Status')||'Pending',notes:get('Notes')||'',amount:+get('Amount')||0};
 if(kind==='jobs')obj.service=get('Service');
 if(kind==='forms'){obj.type=get('Type');obj.portal=get('Portal');obj.deadline=get('Deadline')}
 if(kind==='printing'){obj.service=get('Service');obj.qty=+get('Qty')||1;obj.rate=+get('Rate')||0;obj.total=obj.qty*obj.rate}
 if(!demo&&await addCloud(kind,obj))return;
 data[kind].unshift({...obj,id:Date.now()});saveLocal();renderAll();
 ['Name','Phone','Notes','Amount','Portal','Deadline'].forEach(k=>{let e=$(prefix+k);if(e)e.value=''});
}
async function setRecordStatus(kind,id,value){
 const x=data[kind].find(r=>String(r.id)===String(id));if(!x)return;
 if(!demo&&supa&&user){
   const payload={...x,status:value};delete payload.id;delete payload.created_at;
   const {error}=await supa.from('cafe_records').update({payload}).eq('id',id).eq('user_id',user.id);
   if(error){alert('Status update error: '+error.message);return}
   await loadCloud();return;
 }
 x.status=value;saveLocal();renderAll();
}
function tableRows(kind){const arr=data[kind]||[];return arr.map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.name||'')}</td>${kind==='jobs'?`<td>${esc(x.phone)}</td><td>${esc(x.service)}</td><td>₹${x.amount||0}</td>`:''}${kind==='forms'?`<td>${esc(x.type)}</td><td>${esc(x.portal)}</td><td>${esc(x.deadline)}</td>`:''}${kind==='printing'?`<td>${esc(x.service)}</td><td>${x.qty||1}</td><td>₹${x.total||0}</td>`:''}<td><span class="status">${esc(x.status||'Pending')}</span></td><td><select onchange="setRecordStatus('${kind}','${x.id}',this.value)">${['Pending','Processing','Completed','Delivered'].map(s=>`<option ${x.status===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')||'<tr><td colspan="8">No records</td></tr>'}
function renderAll(){$('jobsTable').innerHTML=tableRows('jobs');$('formsTable').innerHTML=tableRows('forms');$('printingTable').innerHTML=tableRows('printing');$('cashTable').innerHTML=(data.cash||[]).map(x=>`<tr><td>${esc(x.date)}</td><td>${esc(x.type)}</td><td>${esc(x.category)}</td><td>₹${x.amount}</td><td>${esc(x.mode)}</td></tr>`).join('');let all=[...data.jobs,...data.forms,...data.printing];$('mJobs').textContent=all.length;$('mPending').textContent=all.filter(x=>x.status==='Pending').length;$('mDelivered').textContent=all.filter(x=>x.status==='Delivered').length;$('mIncome').textContent='₹'+data.cash.filter(x=>x.type==='Income').reduce((a,x)=>a+(+x.amount||0),0).toFixed(2)}
async function addCash(){let amount=+$('cAmount').value;if(!(amount>0)){alert('Amount দিয়ক');return}let obj={date:new Date().toLocaleDateString(),type:$('cType').value,category:$('cCategory').value,amount,mode:$('cMode').value};if(!demo&&await addCloud('cash',obj))return;data.cash.unshift({...obj,id:Date.now()});saveLocal();renderAll();$('cAmount').value=''}
async function askAI(){let prompt=$('aiPrompt').value.trim();if(!prompt)return;$('aiStatus').textContent='AI-ৰ উত্তৰ আহি আছে...';$('aiAnswer').textContent='';try{const r=await fetch('/.netlify/functions/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});const j=await r.json();if(!r.ok)throw new Error(j.error||'AI service not configured');$('aiAnswer').textContent=j.answer||'উত্তৰ পোৱা নগল';$('aiStatus').textContent='Complete'}catch(e){$('aiStatus').textContent='AI setup বাকী আছে: '+e.message}}
function exportBackup(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='NB_Digital_Hub_Backup.json';a.click();URL.revokeObjectURL(a.href)}
function restoreBackup(){const f=$('restoreFile').files[0];if(!f)return alert('JSON backup বাছনি কৰক');const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);for(const k of ['jobs','forms','printing','cash'])if(Array.isArray(x[k]))data[k]=x[k];saveLocal();renderAll();$('backupMsg').textContent='Backup restored'}catch(e){$('backupMsg').textContent='Invalid backup file'}};r.readAsText(f)}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

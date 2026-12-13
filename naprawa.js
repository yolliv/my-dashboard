/* Study OS — naprawa listy tematów przedmiotu (Przedmioty → dół strony przedmiotu → „Naprawa listy tematów”).
   Porównuje Twoją listę z listą wzorcową z kodu aplikacji (bioSyl() dla biologii, phSyl() dla fizyki, seedSyl() dla pozostałych) i:
   • dodaje brakujące działy i tematy (na właściwym miejscu), z „co musisz umieć” (z) i odnośnikami do źródeł (q),
   • uzupełnia/poprawia pola z podstawy programowej (z, q) w istniejących tematach — także w tematach dodanych ręcznie (dopasowanie po nazwie),
   • NIE usuwa niczego i NIE rusza statusów, notatek ani własnych tematów.
   Przed zmianą pobiera kopię zapasową i zapisuje punkt przywracania (S.bak['rep-…']) — „Cofnij ostatnią naprawę”. */
const NAPR={
 USER:['id','n','st','d','note','pr','hard','u','_p'],   // pola użytkownika / tożsamości — nigdy nie nadpisywane
 norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9ąćęłńóśźż]+/g,' ').trim()},
 canon(subj){try{if(typeof extraSyl=='function'){const x=extraSyl(subj);if(x)return x}if(subj=='bio'&&typeof bioSyl=='function')return bioSyl();if(subj=='fiz'&&typeof phSyl=='function')return phSyl();
  }catch(e){}return null},   // tylko biologia i fizyka (mają „co musisz umieć” i odnośniki); pozostałe przedmioty obsługuje przywracanie z podstawy w script.js
 same(a,b){return JSON.stringify(a)===JSON.stringify(b)},
 empty(v){return v==null||v===''||(Array.isArray(v)&&!v.length)},
 plan(subj){const cn=this.canon(subj);if(!cn)return null;const cur=S.syl[subj]||[],all=[];cur.forEach(sec=>sec.t.forEach(t=>all.push({t,sec})));
  const byId=new Map(all.map(x=>[x.t.id,x])),cIds=new Set(cn.flatMap(s=>s.t.map(t=>t.id))),used=new Set();
  const P={cn,add:[],fix:[],byName:0,legacy:new Map(),custom:0,secNew:new Set()};
  const leg=(typeof legacyRaw=='function'&&legacyRaw())||null;if(leg&&leg.syl&&leg.syl[subj])leg.syl[subj].forEach(sc=>(sc.t||[]).forEach(t=>P.legacy.set(t.id,t)));
  for(const cs of cn){
   for(const ct of cs.t){
    let f=byId.get(ct.id);
    if(!f){const c=all.find(x=>!cIds.has(x.t.id)&&!used.has(x.t.id)&&this.norm(x.t.n)==this.norm(ct.n));if(c){f=c;used.add(c.t.id);P.byName++}}
    if(f){const keys=Object.keys(ct).filter(k=>!this.USER.includes(k)&&!this.same(ct[k],f.t[k])&&!(this.empty(ct[k])&&this.empty(f.t[k])));if(keys.length)P.fix.push({f,ct,keys})}
    else{P.add.push({cs,ct});if(!cur.some(x=>x.id==cs.id||this.norm(x.n)==this.norm(cs.n)))P.secNew.add(cs.id)}}}
  P.custom=all.filter(x=>!cIds.has(x.t.id)&&!used.has(x.t.id)&&this.empty(x.t.q)).length;
  P.legacy=new Map([...P.legacy].filter(([id])=>P.add.some(a=>a.ct.id==id)));return P},
 describe(subj,P){const nm=NAME[subj],cn=this.canon(subj),L=[];
  L.push('Naprawa listy tematów — '+nm+'.\n\nZnalazłem:');
  if(P.add.length){const secs=[...new Set(P.add.map(a=>a.cs.n))];L.push('• brakujących tematów: '+P.add.length+' (np. „'+P.add.slice(0,3).map(a=>a.ct.n).join('”, „')+(P.add.length>3?'”…':'”')+') w działach: '+secs.slice(0,4).join('; ')+(secs.length>4?'…':''))}
  if(P.secNew.size)L.push('• brakujących działów: '+P.secNew.size+' (zostaną utworzone)');
  if(P.fix.length){const z=P.fix.filter(x=>x.keys.includes('z')).length,q=P.fix.filter(x=>x.keys.includes('q')).length;L.push('• tematów z brakującym lub błędnym opisem z podstawy: '+P.fix.length+(z?' (co musisz umieć: '+z+')':'')+(q?' (odnośnik do źródła: '+q+')':''))}
  if(P.byName)L.push('• dopasowanych po nazwie (dodane ręcznie, inne id): '+P.byName);
  if(P.legacy.size)L.push('• statusy i notatki z kopii sprzed synchronizacji znalazłem dla '+P.legacy.size+' brakujących tematów — zostaną przywrócone');
  if(P.custom)L.push('• własne tematy bez odnośnika do źródła (zostają bez zmian): '+P.custom);
  L.push('\nTwoje statusy, notatki i własne tematy zostaną zachowane. Nic nie zostanie usunięte.\nPrzed zmianą pobiorę kopię zapasową całych danych (plik JSON), a w aplikacji zostanie punkt przywracania.\n\nKontynuować?');
  return L.join('\n')},
 apply(subj,P,opt){opt=opt||{};const cur=S.syl[subj]=S.syl[subj]||[],cn=P.cn||this.canon(subj),deep=x=>JSON.parse(JSON.stringify(x));
  S.bak=S.bak||{};S.bak['rep-'+subj]={at:new Date().toISOString(),syl:deep(cur)};   // punkt przywracania
  P.fix.forEach(({f,ct,keys})=>keys.forEach(k=>{f.t[k]=deep(ct[k])}));
  const touched=new Set();
  for(const cs of cn){const items=P.add.filter(a=>a.cs.id==cs.id);if(!items.length)continue;
   let sec=cur.find(x=>x.id==cs.id)||cur.find(x=>this.norm(x.n)==this.norm(cs.n));
   if(!sec){sec={id:cs.id,n:cs.n,t:[]};let idx=-1;
    for(let i=cn.indexOf(cs)-1;i>=0;i--){const j=cur.findIndex(x=>x.id==cn[i].id||this.norm(x.n)==this.norm(cn[i].n));if(j>=0){idx=j;break}}
    cur.splice(idx+1,0,sec)}
   const order=cs.t.map(x=>x.id);
   for(const a of items){const t=deep(a.ct),l=P.legacy.get(t.id);if(l)['st','d','note','pr','hard','u'].forEach(k=>{if(l[k]!==undefined)t[k]=deep(l[k])});
    let at=0;for(let i=order.indexOf(t.id)-1;i>=0;i--){const j=sec.t.findIndex(x=>x.id==order[i]);if(j>=0){at=j+1;break}}
    sec.t.splice(at,0,t)}
   touched.add(sec)}
  cur.forEach((s,i)=>{s._p=i;s.t.forEach((t,j)=>{t._p=j})});   // kolejność identyczna na każdym urządzeniu
  S.napr=S.napr||{};S.napr[subj]={at:new Date().toISOString(),added:P.add.length,fixed:P.fix.length};
  return{added:P.add.length,fixed:P.fix.length}},
 run(){const subj=sub,P=this.plan(subj);if(!P){toast('Dla tego przedmiotu nie ma wzorcowej listy tematów');return}
  if(!P.add.length&&!P.fix.length){toast('Lista tematów jest kompletna — nic do naprawy ✓');return}
  if(!confirm(this.describe(subj,P)))return;
  try{if(typeof exportD=='function')exportD()}catch(e){}
  const r=this.apply(subj,P);save();render();toast('Naprawiono: dodano '+r.added+' tematów, uzupełniono '+r.fixed+'. Kopia zapasowa została pobrana.')},
 undo(){const b=(S.bak||{})['rep-'+sub];if(!b)return;
  if(!confirm('Cofnąć ostatnią naprawę listy tematów ('+NAME[sub]+') z '+new Date(b.at).toLocaleString('pl-PL')+'?\n\nLista wróci do stanu sprzed naprawy. Zmiany w statusach wprowadzone od tamtej pory dla tej listy zostaną utracone.'))return;
  S.syl[sub]=JSON.parse(JSON.stringify(b.syl));delete S.bak['rep-'+sub];save();render();toast('Przywrócono listę sprzed naprawy')},
 panel(){if(!this.canon(sub)||LOCKED(sub))return'';const P=this.plan(sub),bad=P&&(P.add.length||P.fix.length),b=(S.bak||{})['rep-'+sub];
  return`<div class="card" style="margin-top:14px"><h3>Naprawa listy tematów</h3>
   <div class="mu">Porównuje Twoją listę z wzorcową: działy, tematy, „co musisz umieć” i odnośniki do źródeł. Najpierw pokaże, co znalazł; niczego nie usuwa i nie rusza statusów ani notatek.</div>
   <div style="margin:8px 0">${bad?`<b style="color:var(--wn)">Wykryto braki: ${P.add.length} tematów do dodania, ${P.fix.length} do uzupełnienia</b>`:'<span class="mu">Lista wygląda kompletnie ✓</span>'}</div>
   <div class="f"><button class="${bad?'pr':''}" onclick="NAPR.run()">Sprawdź i przywróć braki</button>${b?`<button onclick="NAPR.undo()">Cofnij ostatnią naprawę</button>`:''}</div></div>`}};
{const b=subjV;subjV=function(){return b()+NAPR.panel()}}

/* ===== STAŁA PODSTAWA: biologia i fizyka =====
   Lista działów i tematów jest zawsze identyczna ze wzorcem (cała podstawa programowa liceum).
   Zapisywany jest tylko postęp: status, data, notatka, priorytet, „trudne”, data opanowania.
   Własne działy/tematy nie są kasowane — trafiają do S.bak['wlasne-<przedmiot>']; pełna kopia listy sprzed
   ujednolicenia jest w S.bak['przed-<przedmiot>']. */
const PROG=['st','d','note','pr','hard','u','lc','lp','wk'];
NAPR.sig=l=>JSON.stringify((l||[]).map(d=>[d.id,d.n,d.t.map(t=>[t.id,t.n,t.q,t.z])]));
NAPR.inSync=subj=>{const cn=NAPR.canon(subj);return !cn||NAPR.sig(cn)===NAPR.sig(S.syl[subj])};
NAPR.lock=function(subj){
 const cn=this.canon(subj);if(!cn)return false;
 const deep=x=>JSON.parse(JSON.stringify(x)),cur=S.syl[subj]||[],all=[];
 cur.forEach(sec=>sec.t.forEach(t=>all.push({t,sec})));
 const byId=new Map(),byName=new Map();
 all.forEach(x=>{if(!byId.has(x.t.id))byId.set(x.t.id,x.t);const k=this.norm(x.t.n);if(!byName.has(k))byName.set(k,x.t)});
 const leg=new Map(),lr=(typeof legacyRaw=='function'&&legacyRaw())||null;
 if(lr&&lr.syl&&lr.syl[subj])lr.syl[subj].forEach(sc=>(sc.t||[]).forEach(t=>leg.set(t.id,t)));
 const used=new Set(),out=[];
 for(const cs of cn){
  const sec={id:cs.id,n:cs.n,t:[]};
  for(const ct of cs.t){
   const t=deep(ct);let src=byId.get(ct.id);
   if(!src||used.has(src))src=byName.get(this.norm(ct.n));
   if(!src||used.has(src))src=leg.get(ct.id);
   if(src){used.add(src);PROG.forEach(k=>{if(src[k]!==undefined)t[k]=deep(src[k])})}
   sec.t.push(t)}
  out.push(sec)}
 const extra=[];
 cur.forEach(sec=>{const t=sec.t.filter(x=>!used.has(x));
  if(t.length){const known=out.find(o=>o.id==sec.id||this.norm(o.n)==this.norm(sec.n));extra.push({sec:known?known.n:sec.n,n:sec.n,t:deep(t)})}});
 out.forEach((s,i)=>{s._p=i;s.t.forEach((t,j)=>{t._p=j})});
 S.bak=S.bak||{};
 S.bak['przed-'+subj]={at:new Date().toISOString(),syl:deep(cur)};
 if(extra.length)S.bak['wlasne-'+subj]={at:new Date().toISOString(),items:extra};
 S.syl[subj]=out;return true};
NAPR.enforce=function(){
 if(this._busy||typeof S=='undefined'||!S||!S.syl)return;this._busy=true;
 try{let ch=[];['bio','mat','pol','ang','che'].forEach(k=>{if(!this.inSync(k)&&this.lock(k))ch.push(k)});
  if(ch.length){save();toast('Przywrócono stałą listę tematów ('+ch.map(k=>NAME[k]).join(', ')+'). Twój postęp i notatki zostały zachowane.',5000)}}
 catch(e){console.error('NAPR.enforce',e)}finally{this._busy=false}};
{const r=render;render=function(){NAPR.enforce();return r.apply(this,arguments)}}

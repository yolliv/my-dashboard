/* ===== zycie.js — wspólny rdzeń modułów: Finanse, Pies, Zdrowie + pulpit =====
   Dane nowych modułów to dodatkowe klucze S ('lf:<kolekcja>[:<fragment>]'), więc synchronizują się
   automatycznie (jako rekordy „settings” x:<klucz>) — bez zmian w bazie. Nic z istniejących danych nie jest ruszane.
   Zdarzenia kalendarzy „Ja” i „Pies” leżą w S.plan / S.series z polem cal ('me' | 'dog'); nauka ma cal 'study'. */
const LF={get(c,s,def){const v=S['lf:'+c+(s?':'+s:'')];return v===undefined||v===null?def:v},ref(c,s,def){const k='lf:'+c+(s?':'+s:'');if(S[k]===undefined||S[k]===null)S[k]=def;return S[k]}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const num=s=>{let t=String(s??'').replace(/\s/g,'');if(t.includes(',')&&t.includes('.'))t=t.replace(/\./g,'');const n=parseFloat(t.replace(',','.'));return isFinite(n)?n:NaN};
const money=n=>(Math.round(n*100)/100).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2})+' zł';
const mOf=d=>d.slice(0,7),addM=(m,n)=>{const[y,k]=m.split('-').map(Number),x=new Date(y,k-1+n,1);return x.getFullYear()+'-'+pad(x.getMonth()+1)};
const MONN=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
const mLab=m=>{const[y,k]=m.split('-').map(Number);return MONN[k-1]+' '+y};
const dShort=d=>d.slice(8)+'.'+d.slice(5,7);
window.HHD=46;const LFC=()=>S.lifeCfg=S.lifeCfg||{};

/* ---- kalendarze i typy jednostek ---- */
const CAL={study:{n:'Nauka',c:'#9DC6E8'},me:{n:'Ja',c:'#A6D2B2'},dog:{n:'Pies',c:'#E9B58C'}};
const TYPES={
 me:{str:['Trening siłowy','#E69DA3'],climb:['Wspinaczka','#9DC6E8'],cardio:['Bieg / cardio','#E8D795'],oth:['Inne','#A6D2B2']},
 dog:{frisbee:['Frisbee','#9DC6E8'],agility:['Agility','#E9B58C'],obed:['Obedience','#E5A9C9'],sheep:['Owce','#A6D2B2'],fit:['Fitness','#E8D795'],oth:['Inny trening','#b8b8c4'],walk:['Dłuższy spacer','#8fd0c4'],int:['Interwały','#E69DA3'],vet:['Weterynarz','#d98a8a']}};
/* własne rodzaje jednostek: S['lf:types'] {dog:{ov:{id:{n,c}},add:[{id,n,c}]},me:{...}}; wbudowane można edytować (nazwa, kolor), nie usuwać */
const TYPES0=JSON.parse(JSON.stringify(TYPES));
/* czy rodzaj jednostki psa jest treningiem (liczy się do „treningów psa”): domyślnie tak, poza spacerem i weterynarzem; do zmiany w konfiguracji rodzajów */
const TRK={dog:{}},trDef=k=>!['walk','vet'].includes(k);
function applyTypes(){const C=S['lf:types']||{};['me','dog'].forEach(cal=>{const T=TYPES[cal],cf=C[cal]||{ov:{},add:[]};Object.keys(T).forEach(k=>delete T[k]);TRK[cal]={};
 Object.entries(TYPES0[cal]).forEach(([k,v])=>{const o=(cf.ov||{})[k];T[k]=[o&&o.n?o.n:v[0],o&&o.c?o.c:v[1]];TRK[cal][k]=o&&o.tr!=null?!!o.tr:trDef(k)});(cf.add||[]).forEach(a=>{T[a.id]=[a.n,a.c];TRK[cal][a.id]=a.tr!==false})})}
applyTypes();
let tys=null;
function tyOpen(cal){const cf=((S['lf:types']||{})[cal])||{ov:{},add:[]};tys={cal,rows:Object.entries(TYPES0[cal]).map(([k,v])=>({id:k,n:(TYPES[cal][k]||v)[0],c:(TYPES[cal][k]||v)[1],built:1,tr:TRK[cal][k]!==false})).concat((cf.add||[]).map(a=>({id:a.id,n:a.n,c:a.c,tr:a.tr!==false})))};tyRender()}
function tyRead(){if(!tys||!document.getElementById('ty_0'))return;tys.rows.forEach((r,i)=>{r.n=gv('ty_'+i);r.c=gv('tc_'+i)||r.c;const t=document.getElementById('tt_'+i);if(t)r.tr=t.checked})}
function tyRender(){lfModal(`<h3 style="margin-top:0">Rodzaje jednostek · ${CAL[tys.cal].n}</h3><div class="mu" style="margin-bottom:10px;font-size:12px">Zmień nazwy i kolory albo dodaj własne rodzaje.${tys.cal=='dog'?' „Trening” decyduje, czy jednostka liczy się do treningów psa (spacer i weterynarz domyślnie nie).':''}${tys.cal=='me'?' Rodzaj „Wspinaczka” zachowuje pola na boulderów niezależnie od nazwy.':''}</div>
 ${tys.rows.map((r,i)=>`<div class="f" style="align-items:center;margin-bottom:6px"><input type="color" id="tc_${i}" value="${r.c}" style="width:38px;padding:0;height:32px"><input type="text" id="ty_${i}" value="${esc(r.n)}" style="flex:1">${tys.cal=='dog'?`<label class="chk" style="font-size:12px;white-space:nowrap;display:flex;flex-direction:row;align-items:center;gap:5px;flex:none" title="Zaznaczone: liczy się do treningów psa w podsumowaniach"><input type="checkbox" id="tt_${i}" ${r.tr?'checked':''}> trening</label>`:''}${r.built?'<span class="mu" style="font-size:11px;width:54px;flex:none">wbudowany</span>':`<button onclick="tyRead();tyDel(${i})" title="Usuń">✕</button>`}</div>`).join('')}
 <button onclick="tyRead();tys.rows.push({id:'u'+uid(),n:'',c:'#9DC6E8',tr:true});tyRender()">+ Dodaj własny rodzaj</button>
 <div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="tySave()">Zapisz</button></div>`)}
function tyDel(i){const r=tys.rows[i];if(!confirm('Usunąć rodzaj „'+(r.n||'bez nazwy')+'”? Jednostki tego rodzaju zostaną zamienione na „Inne”.'))return;tys.rows.splice(i,1);tyRender()}
function tySave(){tyRead();const cal=tys.cal,C=S['lf:types']=S['lf:types']||{},old=((C[cal]||{}).add||[]).map(a=>a.id),ov={},add=[];
 tys.rows.forEach(r=>{const n=r.n.trim();if(r.built){const T0=TYPES0[cal][r.id],ch=(n&&n!=T0[0])||r.c!=T0[1]||(cal=='dog'&&!!r.tr!=trDef(r.id));if(ch){ov[r.id]={n:n||T0[0],c:r.c};if(cal=='dog')ov[r.id].tr=!!r.tr}}else if(n)add.push(cal=='dog'?{id:r.id,n,c:r.c,tr:!!r.tr}:{id:r.id,n,c:r.c})});
 const keep=add.map(a=>a.id),gone=old.filter(id=>!keep.includes(id));
 if(gone.length){PL().forEach(b=>{if(b.cal==cal&&gone.includes(b.kind))b.kind='oth'});SER().forEach(s=>{if(s.cal==cal&&gone.includes(s.kind))s.kind='oth'})}
 C[cal]={ov,add};applyTypes();lfClose();save();render()}
const tyOf=e=>(TYPES[e.cal]||{})[e.kind]||['Inne','#b8b8c4'];

/* ---- zrobione (kalendarze Ja / Pies) ---- */
const lfDoneMap=d=>LF.ref('done',mOf(d),{});
const lfIsDone=e=>!!LF.get('done',mOf(e.d),{})[e.key];
function lfToggle(key,d){const m=lfDoneMap(d);if(m[key])delete m[key];else m[key]=1;save();render()}
const evDone=e=>e.cal=='study'?doneMin(e.key)>0:lfIsDone(e);
/* zaległe: czas bloku minął w bieżącym tygodniu, a nie został wykonany — nie liczy się do planu tygodnia; co tydzień zaczyna się od zera */
const isLate=e=>e.kind!='tutor'&&e.d>=wsOf(today())&&!evDone(e)&&(e.d<today()||(e.d==today()&&t2m(e.t)+e.m<=nowM()));
function lateList(){const t=today();return evs(wsOf(t),t,'*').filter(isLate)}

/* ---- modal własny (nie koliduje z render()) ---- */
function lfModal(h){let m=document.getElementById('lfm');if(!m){m=document.createElement('div');m.id='lfm';document.body.appendChild(m)}
 m.innerHTML=`<div class="ov" onclick="if(event.target==this)lfClose()"><div class="sheet">${h}<button class="x" onclick="lfClose()" aria-label="Zamknij">✕</button></div></div>`}
function lfClose(){const m=document.getElementById('lfm');if(m)m.remove()}
document.addEventListener('keydown',e=>{if(e.key=='Escape')lfClose()});
const gv=id=>{const e=document.getElementById(id);return e?e.value:''};

/* ---- edytor zdarzeń (Ja / Pies) ---- */
let led=null;
function lfOpen(cal,d,t){led={cal,key:null,d,t:t||'18:00',m:60,kind:Object.keys(TYPES[cal])[0],n:'',nt:'',rep:false,dows:[dowOf(d)],to:'',scope:'one',done:false,d0:null};if(typeof clLoad=='function')clLoad(led,null);lfEdRender()}
function lfEdit(key,d){const e=evs(d,d,'*').find(x=>x.key==key);if(!e)return;
 const src=e.src=='blk'?PL().find(b=>b.id==e.id):SER().find(s=>s.id==e.id),ser=e.sid?SER().find(s=>s.id==e.sid):null;
 led={cal:e.cal,key,src:e.src,id:e.id,sid:e.sid,od:e.od,d:e.d,t:e.t,m:e.m,kind:e.kind,n:e.n,nt:(src&&src.nt)||'',rep:false,dows:ser?[...ser.dows]:[],to:'',scope:'one',done:lfIsDone(e),d0:e.d};if(typeof clLoad=='function')clLoad(led,key);lfEdRender()}
function lfRead(){if(!led)return;const g=id=>document.getElementById(id);if(!g('le_d'))return;
 led.kind=gv('le_k');led.n=gv('le_n');led.d=gv('le_d')||led.d;led.t=gv('le_t')||led.t;led.m=Math.max(5,parseInt(gv('le_m'))||60);led.nt=gv('le_nt');
 if(g('le_rep'))led.rep=g('le_rep').checked;led.dows=[...document.querySelectorAll('#lfm .dw.on')].map(b=>+b.dataset.d);led.to=gv('le_to');
 const sc=document.querySelector('#lfm input[name=le_sc]:checked');if(sc)led.scope=sc.value;if(g('le_dn'))led.done=g('le_dn').checked;if(typeof clReadEd=='function')clReadEd()}
function lfEdRender(){const l=led,T=TYPES[l.cal],isSer=!!l.sid,all=l.scope=='all'&&isSer;
 lfModal(`<div class="mh" style="--sc:${CAL[l.cal].c}"><h3 style="margin:0">${l.key?'Edytuj':'Nowe'} · ${CAL[l.cal].n}</h3></div>
 <div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
 ${isSer?`<div class="chips" style="gap:10px"><label class="chk"><input type="radio" name="le_sc" value="one" ${l.scope=='one'?'checked':''} onchange="lfRead();lfEdRender()"> Tylko to wystąpienie</label><label class="chk"><input type="radio" name="le_sc" value="all" ${all?'checked':''} onchange="lfRead();lfEdRender()"> Cała seria</label></div>`:''}
 <label>Rodzaj<select id="le_k" onchange="lfRead();lfEdRender()">${Object.entries(T).map(([k,v])=>`<option value="${k}" ${l.kind==k?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label>Nazwa${l.cal=='me'?' (np. nazwa treningu)':''}<input type="text" id="le_n" value="${esc(l.n)}" placeholder="opcjonalnie"></label>
 <div class="f"><label>Data<input type="date" id="le_d" value="${l.d}" ${all?'disabled':''}></label><label>Godzina<input type="time" id="le_t" value="${l.t}"></label><label>Czas (min)<input type="text" id="le_m" size="5" value="${l.m}"></label></div>
 <label>Notatka<textarea id="le_nt" rows="3">${esc(l.nt)}</textarea></label>
 ${typeof clShow=='function'&&clShow()?clEdHtml():''}
 <label class="chk"><input type="checkbox" id="le_dn" ${l.done?'checked':''}> Zrobione</label>
 ${!l.key?`<label class="chk"><input type="checkbox" id="le_rep" ${l.rep?'checked':''} onchange="lfRead();lfEdRender()"> Powtarzaj co tydzień</label>
 ${l.rep?`<div class="chips">${WD.map((w,i)=>`<button class="dw ${l.dows.includes(i)?'on':''}" data-d="${i}" onclick="this.classList.toggle('on')">${w}</button>`).join('')}</div><label>Do (opcjonalnie)<input type="date" id="le_to" value="${l.to}"></label>`:''}`:''}
 </div><div class="f" style="margin-top:14px">${l.key?`<button onclick="lfDel()">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="lfSave()">Zapisz</button></div>`)}
function lfSave(){lfRead();const l=led;if(!l.d||!l.t){toast('Podaj datę i godzinę');return}
 const o={cal:l.cal,kind:l.kind,n:l.n.trim(),nt:l.nt,t:l.t,m:l.m};let kid=l.key;
 if(!l.key){if(l.rep&&l.dows.length){SER().push({id:'sr'+uid(),...o,dows:l.dows,from:l.d,to:l.to||'',skip:[],on:true});kid=null}else{kid='b'+uid();PL().push({id:kid,...o,d:l.d})}}
 else if(!l.sid)Object.assign(PL().find(b=>b.id==l.id),o,{d:l.d});
 else if(l.scope=='all'){const s=SER().find(x=>x.id==l.sid);if(s)Object.assign(s,o);kid=null}
 else if(l.src=='blk')Object.assign(PL().find(b=>b.id==l.id),o,{d:l.d});
 else{kid='b'+uid();PL().push({id:kid,sid:l.sid,od:l.od,...o,d:l.d})}
 if(kid){if(l.key&&l.d0){const m0=LF.get('done',mOf(l.d0),{});delete m0[l.key]}if(l.done)lfDoneMap(l.d)[kid]=1;else delete lfDoneMap(l.d)[kid]}
 if(typeof clAfterSave=='function')clAfterSave(l,kid);
 lfClose();save();render()}
function lfDel(){lfRead();const l=led;if(!l||!l.key)return;
 const all=l.sid&&l.scope=='all',cs_=typeof CL!='undefined'&&!all?CL.all().find(x=>x.ek==l.key):null;if(!confirm(all?'Usunąć całą serię (wszystkie wystąpienia)?':'Usunąć to zdarzenie?'+(cs_?' Zapisane wejście boulderowe też zostanie usunięte.':'')))return;if(cs_)Object.keys(S).filter(k=>k.startsWith('lf:climb:')).forEach(k=>{S[k]=S[k].filter(x=>x.id!=cs_.id)});
 if(!l.sid)S.plan=PL().filter(b=>b.id!=l.id);
 else if(all){S.series=SER().filter(x=>x.id!=l.sid);S.plan=PL().filter(b=>b.sid!=l.sid)}
 else{if(l.src=='blk')S.plan=PL().filter(b=>b.id!=l.id);const s=SER().find(x=>x.id==l.sid);if(s)s.skip=[...(s.skip||[]),l.od]}
 lfClose();save();render()}

/* ---- siatka tygodnia dla kalendarzy życia ---- */
let lfw=0;
/* zmiana długości bloku: chwyć górną lub dolną krawędź */
const rzH=(cal,key,d,hh)=>`<i class="rz rt" onmousedown="rzStart(event,'${cal}','${key}','${d}','t',${hh})"></i><i class="rz rb" onmousedown="rzStart(event,'${cal}','${key}','${d}','b',${hh})"></i>`;
let rz=null;
function rzStart(ev,cal,key,d,edge,hh){if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();const el=ev.currentTarget.parentElement,e=evs(d,d,'*').find(x=>x.key==key);if(!e)return;
 rz={cal,key,d,edge,hh,el,y:ev.clientY,t0:t2m(e.t),m0:e.m,top0:parseFloat(el.style.top),h0:parseFloat(el.style.height),t:t2m(e.t),m:e.m,moved:false}}
document.addEventListener('mousemove',e=>{const r=rz;if(!r)return;let dm=Math.round((e.clientY-r.y)/r.hh*60/15)*15;if(Math.abs(e.clientY-r.y)>3)r.moved=true;
 if(r.edge=='b'){r.t=r.t0;r.m=Math.max(15,Math.min(r.m0+dm,1440-r.t0))}else{const s=Math.max(0,Math.min(r.t0+dm,r.t0+r.m0-15));r.t=s;r.m=r.m0-(s-r.t0)}
 r.el.style.top=(r.top0+(r.t-r.t0)/60*r.hh)+'px';r.el.style.height=Math.max((r.m)/60*r.hh-2,20)+'px';
 const b=r.el.querySelector('b');if(b)b.textContent=hm(r.t)});
document.addEventListener('mouseup',()=>{const r=rz;if(!r)return;rz=null;
 const stop=e=>e.stopPropagation();document.addEventListener('click',stop,true);setTimeout(()=>document.removeEventListener('click',stop,true),60);
 if(!r.moved||(r.t==r.t0&&r.m==r.m0)){render();return}
 const e=evs(r.d,r.d,'*').find(x=>x.key==r.key);if(!e){render();return}
 if(e.kind=='tutor'&&typeof tab!='undefined'&&tab=='dash'&&!confirm('Na pewno zmienić czas stałego bloku korepetycji (ten termin)?')){render();return}
 if(e.src=='blk'){const b=PL().find(x=>x.id==e.id);b.t=hm(r.t);b.m=r.m}
 else{const s=SER().find(x=>x.id==e.id);PL().push({id:'b'+uid(),sid:e.sid,od:e.od,cal:e.cal,kind:e.kind,subj:e.subj,top:e.top,n:e.n,nt:(s&&s.nt)||'',d:r.d,t:hm(r.t),m:r.m})}
 save();render();toast(e.src=='ser'?'Zmieniono tylko to wystąpienie':'Zmieniono czas trwania')});
let lgD=null;
function lgDrag(ev,cal,key,d){lgD={cal,key,d,off:ev.offsetY};ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',key)}
function lgDrop(ev,d,a,hh){ev.preventDefault();const g=lgD;lgD=null;if(!g)return;const y=ev.clientY-ev.currentTarget.getBoundingClientRect().top-g.off;let m=Math.round((a*60+y/hh*60)/15)*15;m=Math.max(0,Math.min(m,1425));
 if(g.cal=='study'){const e0=evs(g.d,g.d,'*').find(x=>x.key==g.key);if(e0&&e0.kind=='tutor'&&!confirm('Na pewno przenieść stały blok korepetycji?\n'+dlab(g.d)+' '+e0.t+'  →  '+dlab(d)+' '+hm(m)+'\n(zmieni się tylko ten jeden termin)'))return;return moveEv(g.key,g.d,d,hm(m))}
 const e=evs(g.d,g.d,'*').find(x=>x.key==g.key);if(!e)return;
 if(e.src=='blk'){const b=PL().find(x=>x.id==e.id);b.d=d;b.t=hm(m)}
 else{const s=SER().find(x=>x.id==e.id);PL().push({id:'b'+uid(),sid:e.sid,od:e.od,cal:e.cal,kind:e.kind,n:e.n,nt:(s&&s.nt)||'',d,t:hm(m),m:e.m})}
 save();render();toast(e.src=='ser'?'Przeniesiono tylko to wystąpienie':'Przeniesiono')}
let lsel=null;
const lsM=(s,y)=>Math.round((s.a*60+y/s.hh*60)/15)*15;
function lsStart(ev,d,a,cal,hh){if(ev.button!==0||ev.target!==ev.currentTarget)return;const col=ev.currentTarget,r=col.getBoundingClientRect(),y=ev.clientY-r.top;
 lsel={d,a,cal,hh,col,top:r.top,h:col.clientHeight,y0:y,y1:y,moved:false,el:null};ev.preventDefault()}
document.addEventListener('mousemove',e=>{const s=lsel;if(!s)return;s.y1=Math.max(0,Math.min(e.clientY-s.top,s.h));
 if(!s.moved&&Math.abs(s.y1-s.y0)<6)return;s.moved=true;
 if(!s.el){s.el=document.createElement('div');s.el.className='gsel';s.col.appendChild(s.el)}
 const st=lsM(s,Math.min(s.y0,s.y1)),en=Math.max(lsM(s,Math.max(s.y0,s.y1)),st+15);
 s.el.style.top=((st-s.a*60)/60*s.hh)+'px';s.el.style.height=((en-st)/60*s.hh)+'px';s.el.textContent=hm(st)+'–'+hm(en)+' · '+fmt(en-st)});
document.addEventListener('mouseup',()=>{const s=lsel;if(!s)return;lsel=null;if(s.el)s.el.remove();
 if(!s.moved){const t=hm(Math.min(Math.round((s.a*60+s.y0/s.hh*60)/30)*30,1380));if(s.cal=='study')newEv(s.d,t);else lfOpen(s.cal,s.d,t);return}
 const st=Math.min(lsM(s,Math.min(s.y0,s.y1)),1425),en=Math.max(lsM(s,Math.max(s.y0,s.y1)),st+15);
 if(s.cal=='study'){newEv(s.d,hm(st));medit.m=en-st;render()}else{lfOpen(s.cal,s.d,hm(st));led.m=Math.min(en-st,1440-st);lfEdRender()}});
function lfEvOpen(e){if(e.cal=='study')openDm(e.key,e.d);else lfEdit(e.key,e.d)}
let LFEV={};
/* wyjazdy: cienki znacznik w nagłówku dnia (nie zasłania bloków) */
function trChips(d,o,i){if(!o||!o.trips||typeof TRIP=='undefined')return'';
 const ev=TRIP.G().list.filter(t=>t.k&&evOn(t,d)).map(t=>{const s=evSpan(t,+d.slice(0,4)),k=EVK[t.k]||EVK.ot;return`<span class="trb ev" title="${esc(k[1])}: ${esc(t.name)}${t.time?' · '+esc(t.time):''}" onclick="event.stopPropagation();go('trip');evEdit('${t.id}')">${k[0]} ${esc(t.name)}${t.time?' '+esc(t.time):''}</span>`}).join('');
 return ev+TRIP.G().list.filter(t=>!t.k&&t.from&&t.from<=d&&d<=(t.to||t.from)).map(t=>`<span class="trb" title="Wyjazd: ${esc(t.name||t.dest)}" onclick="event.stopPropagation();TRIP.D().sel='${t.id}';go('trip')">✈${d==t.from||i==0?' '+esc(t.name||t.dest):''}</span>`).join('')}
function lifeGrid(ws,cals,o={}){const HH=o.hh||window.HHD,days=[...Array(7)].map((_,i)=>addD(ws,i)),all=evs(ws,addD(ws,6),'*').filter(e=>cals.includes(e.cal));
 const sub=e=>{if(e.cal!='study')return'';const t=calSub(e);return t?'<br><span>'+esc(t)+'</span>':(typeof recFor=='function'&&recFor(e)?'<br>'+recTag(recFor(e)):'')};
 const color=e=>o.mono?CAL[e.cal].c:(e.cal=='study'?CAL.study.c:tyOf(e)[1]),label=e=>e.cal=='study'?ttl(e):(e.n||tyOf(e)[0]);
 LFEV={};all.forEach(e=>LFEV[e.cal+'|'+e.key+'|'+e.d]=e);
 let a=7,b=21;all.forEach(e=>{a=Math.min(a,Math.floor(t2m(e.t)/60));b=Math.max(b,Math.min(24,Math.ceil((t2m(e.t)+e.m)/60)))});
 const hrs=[...Array(b-a)].map((_,i)=>`<span style="top:${i*HH}px">${pad(a+i)}:00</span>`).join(''),td=today(),now=nowM(),dc=o.cal||(cals.length==1?cals[0]:'me');
 const cols=days.map((d,i)=>{const items=lanes(all.filter(e=>e.d==d).map(ev=>({ev,s:t2m(ev.t),e:Math.min(t2m(ev.t)+ev.m,1440)})));
  const head=`<div class="dh ${d==td?'today':''}"><small>${WD[i]}</small><b>${pd(d).getDate()}</b>${trChips(d,o,i)}</div>`;
  const evh=items.map(({ev,s,e,c,n})=>{const dn=evDone(ev),col=color(ev);
   return`<div class="gev${isLate(ev)?' late':''}" draggable="true" ondragstart="lgDrag(event,'${ev.cal}','${ev.key}','${ev.d}')" style="--sc:${col};top:${(s-a*60)/60*HH}px;height:${Math.max((e-s)/60*HH-2,20)}px;left:calc(${c/n*100}% + 1px);width:calc(${100/n}% - 3px);padding-right:22px;${dn?'opacity:.6;':''}cursor:pointer" onclick="event.stopPropagation();lfEvOpen(LFEV['${ev.cal}|${ev.key}|${ev.d}'])"><b>${ev.t}</b> ${esc(label(ev))}${sub(ev)}<span onclick="event.stopPropagation();${ev.cal=='study'?`markDone('${ev.key}','${ev.d}')`:`lfToggle('${ev.key}','${ev.d}')`}" title="Zaznacz jako zrobione" style="pointer-events:auto;position:absolute;right:3px;top:3px;width:17px;height:17px;border-radius:50%;border:1.5px solid ${col};${dn?`background:${col};color:#fff;`:''}font-size:11px;line-height:14px;text-align:center;cursor:pointer">${dn?'✓':''}</span>${rzH(ev.cal,ev.key,ev.d,HH)}</div>`}).join('');
  const nl=d==td&&now>=a*60&&now<=b*60?`<div class="gnow" style="top:${(now-a*60)/60*HH}px"></div>`:'';
  return{head,body:`<div class="dcol" ondragover="event.preventDefault()" ondrop="lgDrop(event,'${d}',${a},${HH})" onmousedown="lsStart(event,'${d}',${a},'${dc}',${HH})" style="height:${(b-a)*HH}px">${evh}${nl}</div>`}});
 const mob=days.map((d,i)=>{const L=all.filter(e=>e.d==d);return`<div class="lgd ${d==td?'today':''}"><div class="lgh"><b>${DAYS[i]}</b> <span class="mu">${pd(d).getDate()} ${MON[pd(d).getMonth()].slice(0,3)}</span>${trChips(d,o)}</div>${L.map(e=>`<div class="evrow${isLate(e)?' late':''}" style="--sc:${color(e)};opacity:${evDone(e)?.6:1}" onclick="lfEvOpen(LFEV['${e.cal}|${e.key}|${e.d}'])"><span class="mu">${e.t}</span><span><b>${esc(label(e))}</b>${sub(e)} ${e.cal!='study'&&cals.length>1?`<span class="mu">· ${CAL[e.cal].n}</span>`:''}</span><span class="mu">${fmt(e.m)}</span></div>`).join('')||'<div class="mu" style="font-size:12px;padding:2px 0 6px">—</div>'}</div>`}).join('');
 return`<div class="cal lgdesk" style="--hh:${HH}px"><div class="dh"></div>${cols.map(c=>c.head).join('')}<div class="tcol" style="height:${(b-a)*HH}px">${hrs}</div>${cols.map(c=>c.body).join('')}</div><div class="lgm">${mob}</div>`}

/* ---- wykres: ile jednostek jakiego rodzaju w tygodniu ---- */
/* czy jednostka psa jest treningiem — ustawienie przy rodzajach jednostek (TRK) */
const isDogTrain=k=>TRK.dog[k]!==false;
function weekCard(cal,ws,tgt){const all=evs(ws,addD(ws,6),cal),T=TYPES[cal],rows=Object.entries(T).map(([k,v])=>{const e=all.filter(x=>x.kind==k&&!isLate(x));return{k,n:v[0],c:v[1],p:e.length,d:e.filter(lfIsDone).length,late:all.filter(x=>x.kind==k&&isLate(x)).length,t:(tgt||{})[k]||0}}).filter(r=>r.p||r.t||r.late),mx=Math.max(1,...rows.map(r=>Math.max(r.p,r.t)));const cnt=r=>cal=='dog'&&!isDogTrain(r.k)?0:1,P=rows.reduce((a,r)=>a+r.p*cnt(r),0),D=rows.reduce((a,r)=>a+r.d*cnt(r),0),oth=cal=='dog'?rows.filter(r=>!cnt(r)):[];
 const miss=rows.filter(r=>r.t>r.p);
 return`<div class="card"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">Jednostki w tygodniu</h3><span class="mu">${cal=='dog'?'treningi: ':''}${D} zrobione · ${P} zaplanowane${oth.length?` · ${oth.map(r=>r.n.toLowerCase()+' '+r.d+'/'+r.p).join(', ')}`:''}</span></div>${rows.length?rows.map(r=>`<div class="wr"><div class="row"><span><i class="dot" style="background:${r.c}"></i> ${r.n}</span><span class="mu"><b style="color:var(--tx)">${r.d}</b> / ${r.p}${r.t?' · cel '+r.t:''}${r.late?` · <span class="st-bad">${r.late} zaległe</span>`:''}</span></div><div class="wbar"><i style="width:${r.p/mx*100}%;background:${r.c};opacity:.4"></i><i style="width:${r.d/mx*100}%;background:${r.c}"></i>${r.t?`<b style="left:${r.t/mx*100}%" title="cel"></b>`:''}</div></div>`).join(''):'<div class="mu">Brak jednostek w tym tygodniu.</div>'}
 ${miss.length?`<div class="mu" style="font-size:12px;margin-top:8px">Do celu brakuje: ${miss.map(r=>r.n+' ×'+(r.t-r.p)).join(', ')}</div>`:''}<div class="mu" style="font-size:11px;margin-top:6px">jasny pasek = zaplanowane, pełny = zrobione${tgt?', kreska = cel':''}</div></div>`}

/* ---- wykres liniowy (SVG) ---- */
function lfLine(series,o={}){const all=series.flatMap(s=>s.pts);if(!all.length)return'<div class="mu" style="padding:14px 0">Brak danych do wykresu.</div>';
 const W=620,H=o.h||200,L=40,R=12,T=12,B=26,tm=d=>pd(d).getTime(),t0=Math.min(...all.map(p=>tm(p.x))),t1=Math.max(...all.map(p=>tm(p.x)));
 let lo=Math.min(...all.map(p=>p.y)),hi=Math.max(...all.map(p=>p.y));if(o.lo!=null)lo=Math.min(lo,o.lo);if(o.hi!=null)hi=Math.max(hi,o.hi);if(hi==lo){hi+=1;lo-=1}
 const pd_=(hi-lo)*.12;lo-=pd_;hi+=pd_;if(o.int){lo=Math.floor(lo);hi=Math.ceil(hi)}
 const X=x=>L+(t1==t0?(W-L-R)/2:(tm(x)-t0)/(t1-t0)*(W-L-R)),Y=y=>T+(1-(y-lo)/(hi-lo))*(H-T-B),fy=o.fy||(v=>Math.round(v*10)/10);
 const ticks=[0,1,2,3].map(i=>lo+(hi-lo)*i/3).map(v=>o.int?Math.round(v):v);
 const grid=ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" fill="var(--mu)" font-size="11">${esc(fy(v))}</text>`).join('');
 const xl=[...new Set(all.map(p=>p.x))].sort(),xs=xl.length>1?[xl[0],xl[xl.length-1]]:xl;
 const xt=xs.map((x,i)=>`<text x="${X(x)}" y="${H-6}" text-anchor="${xs.length>1?(i?'end':'start'):'middle'}" fill="var(--mu)" font-size="11">${dShort(x)}</text>`).join('');
 const lines=series.map(s=>{const p=[...s.pts].sort((a,b)=>a.x<b.x?-1:1),path=p.map((q,i)=>(i?'L':'M')+X(q.x).toFixed(1)+' '+Y(q.y).toFixed(1)).join(' ');
  return`<path d="${path}" fill="none" stroke="${s.c}" stroke-width="2.2" stroke-linejoin="round" ${s.dash?'stroke-dasharray="5 4"':''}/>`+p.map(q=>`<circle cx="${X(q.x).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="3.4" fill="${s.c}"><title>${dShort(q.x)} · ${esc(q.l||fy(q.y))}</title></circle>`).join('')}).join('');
 const leg=series.length>1?`<div class="f" style="gap:14px;margin-top:4px;font-size:12px;color:var(--mu)">${series.map(s=>`<span><i style="display:inline-block;width:14px;height:3px;background:${s.c};border-radius:2px;vertical-align:middle;margin-right:5px"></i>${esc(s.name)}</span>`).join('')}</div>`:'';
 return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img">${grid}${xt}${lines}</svg>${leg}`}

/* ---- dzisiejsze zadania i postęp ---- */
const SUPP=()=>LF.ref('hl','',{supp:[],scale:'font'});
const suppLog=m=>LF.ref('supp',m,{});
function suppDue(d){return(SUPP().supp||[]).filter(s=>(s.dows||[0,1,2,3,4,5,6]).includes(dowOf(d)))}
const suppTaken=(d,id)=>((LF.get('supp',mOf(d),{})[d])||[]).includes(id);
function suppToggle(d,id){const L=suppLog(mOf(d)),a=L[d]||[];L[d]=a.includes(id)?a.filter(x=>x!=id):[...a,id];if(!L[d].length)delete L[d];save();render()}
function lfToday(){const d=today(),ev=evs(d,d,'*'),su=suppDue(d);
 /* korepetycje liczą się do dnia; są zaliczone automatycznie, gdy ich czas minął */
 const done=ev.filter(e=>e.kind=='tutor'?t2m(e.t)+e.m<=nowM():evDone(e)).length+su.filter(s=>suppTaken(d,s.id)).length,total=ev.length+su.length;return{done,total,pct:total?Math.round(done/total*100):0}}
function ringHtml(){const t=lfToday(),r=46,c=2*Math.PI*r,col=t.pct==100?'var(--gr)':'var(--ac)';
 return`<div class="card ringc"><svg viewBox="0 0 110 110" width="110" height="110"><circle cx="55" cy="55" r="${r}" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="55" cy="55" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c*t.pct/100} ${c}" transform="rotate(-90 55 55)"/><text x="55" y="61" text-anchor="middle" font-size="22" font-weight="700" fill="var(--tx)">${t.total?t.pct+'%':'—'}</text></svg>
 <div><h3 style="margin:0 0 4px">Dziś zrobione</h3><div class="mu">${t.total?`${t.done} z ${t.total} zadań`:'Brak zadań na dziś'}</div><div class="mu" style="font-size:12px;margin-top:2px">nauka · treningi · pies · suplementy · zadania</div></div></div>`}
function suppCard(){const d=today(),L=suppDue(d),all=SUPP().supp||[];
 if(!all.length)return`<div class="tile" onclick="hseg='supp';go('health')"><span class="tl">Suplementy i leki</span><span class="ts">Skonfiguruj listę →</span></div>`;
 const n=L.filter(s=>suppTaken(d,s.id)).length;
 return`<div class="tile"><span class="tl">Suplementy i leki${L.length?' · '+n+'/'+L.length:''}</span><div class="pills">${L.length?L.map(s=>`<button class="pill sp ${suppTaken(d,s.id)?'on':''}" title="${esc(s.dose||'')}" onclick="suppToggle('${d}','${s.id}')">${esc(s.n)}</button>`).join(''):'<span class="ts">Na dziś nic.</span>'}</div></div>`}
function miniCards(){let h='';
 if(typeof FIN!='undefined'&&FIN.configured())h+=FIN.mini();
 if(typeof DOG!='undefined')h+=DOG.mini();
 return h}

/* ---- pulpit: połączony kalendarz ---- */
function homeCal(){const ws=addD(wsOf(today()),lfw*7),C=LFC(),W=!!C.wide,F=C.filt||{study:1,me:1,dog:1},on=Object.keys(CAL).filter(k=>F[k]!==0);
 return`<div class="homecal"><div class="row" style="margin-bottom:10px;flex-wrap:wrap;gap:8px"><h3 style="margin:0">Tydzień · ${pd(ws).getDate()} ${MON[pd(ws).getMonth()].slice(0,3)} – ${pd(addD(ws,6)).getDate()} ${MON[pd(addD(ws,6)).getMonth()].slice(0,3)}</h3>
 <div class="f"><div class="f wn"><button onclick="lfw--;render()" aria-label="Poprzedni tydzień">←</button><button onclick="lfw=0;render()">Dziś</button><button onclick="lfw++;render()" aria-label="Następny tydzień">→</button></div><button class="ghost" onclick="LFC().wide=!LFC().wide;save();render()" title="${W?'Zmniejsz kalendarz':'Powiększ kalendarz na całą szerokość'}">${W?'⤡':'⤢'}</button></div></div>
 <div class="chips" style="margin-bottom:10px">${Object.entries(CAL).map(([k,v])=>`<button class="fchip ${F[k]===0?'':'on'}" style="--sc:${v.c}" onclick="lfFilt('${k}')"><i></i>${v.n}</button>`).join('')}<span class="sp"></span>
 <details class="addm"><summary>+ Dodaj</summary><div><button onclick="this.closest('details').open=false;newEv('${today()}')">Nauka</button><button onclick="this.closest('details').open=false;lfOpen('me','${today()}')">Trening</button><button onclick="this.closest('details').open=false;lfOpen('dog','${today()}')">Pies</button></div></details></div>
 ${on.length?lifeGrid(ws,on,{mono:true,cal:'me',hh:36,trips:true}):'<div class="mu">Włącz przynajmniej jeden kalendarz.</div>'}</div>`}
function lfFilt(k){const C=LFC();C.filt=C.filt||{study:1,me:1,dog:1};C.filt[k]=C.filt[k]===0?1:0;save();render()}

/* ---- zakładki ---- */
TABS.length=0;TABS.push(['dash','Dzisiaj','◷'],['school','Szkoła','▦'],['fin','Finanse','＄'],['health','Ja','☺'],['dog','Pies','🐾']);
{const g=go;go=function(t){if(t=='school')t=window.SCH||'plan';if(['plan','subj','sessions'].includes(t))window.SCH=t;return g.call(this,t)}}
const schNav=()=>`<div class="row planhead schnav"><div class="seg2">${[['plan','Plan'],['subj','Przedmioty'],['sessions','Sesje']].map(([k,n])=>`<button class="${(tab=='topic'?'subj':tab)==k?'on':''}" onclick="go('${k}')">${n}</button>`).join('')}</div></div>`;
['plan','subj','sessions','topic'].forEach(k=>{const f=views[k];views[k]=()=>schNav()+f()});

/* ---- pulpit: kompaktowy układ ---- */
function ringMini(){const t=lfToday(),r=26,c=2*Math.PI*r,col=t.pct==100?'var(--gr)':'var(--ac)';
 return`<div class="ringm" title="${t.done} z ${t.total}"><svg viewBox="0 0 64 64" width="62" height="62"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c*t.pct/100} ${c}" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="14" font-weight="700" fill="var(--tx)">${t.total?t.pct+'%':'—'}</text></svg><small>Dzisiejszy postęp</small></div>`}
function homeLayout(c){const d=c.d,nx=c.exT[0]||c.exN[0];
 const exC=`<div class="tile" onclick="go('plan');pseg='g';render()"><span class="tl">Najbliższy egzamin</span>${nx?`<span class="tv" style="font-size:19px">${NAME[nx.subj]}</span><span class="ts">${c.exT.length?'dziś':c.dl(nx)} · ${nx.date.slice(5).split('-').reverse().join('.')}</span>`:'<span class="ts">Brak zaplanowanych</span>'}</div>`;
 const life=['me','dog'].flatMap(k=>evs(d,d,k));window.LFEV0={};life.forEach(e=>LFEV0[e.key]=e);
 const lh=life.length?`<div class="hsec"><div class="tl">Jednostki dziś</div>${life.map(e=>`<label class="lrow" style="--sc:${CAL[e.cal].c}"><input type="checkbox" ${lfIsDone(e)?'checked':''} onchange="lfToggle('${e.key}','${e.d}')"><span class="mu">${e.t}</span><b onclick="event.preventDefault();lfEvOpen(LFEV0['${e.key}'])">${esc(e.n||tyOf(e)[0])}</b><span class="mu">${CAL[e.cal].n}</span></label>`).join('')}</div>`:'';
 const LT=lateList().reverse();window.LFEV1={};LT.forEach(e=>LFEV1[e.cal+'|'+e.key+'|'+e.d]=e);
 const lt=LT.length?`<div class="hsec"><div class="tl" style="color:#e5737d">Zaległe · ${LT.length}</div>${LT.slice(0,6).map(e=>`<label class="lrow late" style="--sc:#e5737d"><input type="checkbox" onchange="${e.cal=='study'?`markDone('${e.key}','${e.d}')`:`lfToggle('${e.key}','${e.d}')`}"><span class="mu">${dShort(e.d)}</span><b onclick="event.preventDefault();lfEvOpen(LFEV1['${e.cal}|${e.key}|${e.d}'])">${esc(e.cal=='study'?ttl(e):(e.n||tyOf(e)[0]))}</b><span class="mu">${CAL[e.cal].n}</span></label>`).join('')}${LT.length>6?`<div class="mu" style="font-size:12px">…i ${LT.length-6} więcej</div>`:''}<div class="mu" style="font-size:11px">Zaznacz jako zrobione albo przenieś w kalendarzu. Zaległe nie liczą się do planu tygodnia.</div></div>`:'';
 const tu=c.tu.length?`<div class="hsec"><div class="tl">Korepetycje dziś</div>${c.tu.map(e=>`<div class="row sd" style="--sc:${COL[e.subj]}" onclick="openDm('${e.key}','${e.d}')"><span><b>${NAME[e.subj]}</b></span><span>${e.t}–${hm(t2m(e.t)+e.m)}</span></div>`).join('')}</div>`:'';
 return`<div class="hgrid${LFC().wide?' wide':''}"><div class="dh1 ga-hd"><div style="flex:1;min-width:200px"><h1>${dlab(d)}</h1><div class="mu wkp" onclick="go('plan');pseg='w';render()">Nauka w tym tygodniu: ${fmt(c.st.total)} z ${fmt(c.tg)} · ${c.p}%</div></div>
 <div class="f quick"><select id="qs">${[...SUBJ.map(x=>[x[0],x[1]]),['lek','Lektury']].map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select><button class="pr" onclick="quick()">▶ Szybka sesja</button></div></div>
 <div class="hstrip ga-ti">${exC}${suppCard()}<div class="tile ringt">${ringMini()}</div></div>
 <div class="ga-ca">${isWeekend()&&typeof wsBanner=='function'?wsBanner():''}${homeCal()}</div><div class="hday ga-dy"><div class="tl" style="margin-bottom:8px">Plan dnia</div>${lt}${lh}${tu}<div class="dgrid"><section>${c.rail}${c.fr}</section></div></div></div>`}

{const b=render;render=function(){applyTypes();return b.apply(this,arguments)}}

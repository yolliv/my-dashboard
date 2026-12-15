/* ===== pies.js — Pies: plan treningów, szczepienia, wizyty u weterynarza, waga =====
   Dane: S['lf:dog'] {name,birth,weights:[{id,d,kg}],vacc:[{id,n,d,next}],vet:[{id,d,why,vet,cost,n}],tgt:{typ:ile/tydz}}; zdarzenia kalendarza w S.plan/S.series (cal:'dog') */
const DOG={
 d(){return LF.ref('dog','',{name:'',birth:'',weights:[],vacc:[],vet:[],tgt:{}})},
 vs(v){if(!v.next)return['ok','brak terminu'];const n=Math.round((pd(v.next)-pd(today()))/864e5);return n<0?['bad','po terminie · '+(-n)+' dni']:n<=30?['wn','za '+n+' dni']:['ok','za '+n+' dni']},
 week(ws){const all=evs(ws,addD(ws,6),'dog').filter(e=>!isLate(e)),o={};Object.keys(TYPES.dog).forEach(k=>o[k]={p:0,d:0});all.forEach(e=>{if(!o[e.kind])return;o[e.kind].p++;if(lfIsDone(e))o[e.kind].d++});return o},
 mini(){const D=DOG.d(),ws=wsOf(today()),w=DOG.week(ws),tg=Object.entries(D.tgt).filter(([k,v])=>v>0);
  const nx=D.vacc.filter(v=>v.next).sort((a,b)=>a.next<b.next?-1:1)[0];if(!tg.length&&!nx)return'';
  const tt=tg.reduce((a,[,v])=>a+v,0),dn=tg.reduce((a,[k,v])=>a+Math.min(v,(w[k]||{d:0}).d),0);
  return`<div class="tile" onclick="go('dog')"><span class="tl">Pies${D.name?' · '+esc(D.name):''}</span>${tg.length?`<span class="tv">${dn} <span class="mu" style="font-weight:400">/ ${tt}</span></span><span class="ts">treningów w tygodniu</span>`:''}${nx?`<span class="ts st-${DOG.vs(nx)[0]}">${esc(nx.n)}: ${DOG.vs(nx)[1]}</span>`:''}</div>`}
};
let dseg='plan',dw=0;
/* dowód psa: portret, imię, wiek z daty urodzenia; zakładka przyjmuje imię psa */
const DIMG=()=>LF.ref('dogimg','',{src:''});
function dogAge(b){if(!b)return'';const n=new Date(),x=pd(b);if(x>n)return'';let y=n.getFullYear()-x.getFullYear(),m=n.getMonth()-x.getMonth();if(n.getDate()<x.getDate())m--;if(m<0){y--;m+=12}
 const pl=k=>k==1?'rok':(k%10>=2&&k%10<=4&&!(k%100>=12&&k%100<=14))?'lata':'lat';
 if(!y&&!m)return Math.max(1,Math.floor((n-x)/864e5))+' dni';return[y?y+' '+pl(y):'',m?m+' mies.':''].filter(Boolean).join(' ')}
function dogCard(){const D=DOG.d(),im=DIMG().src,W=[...D.weights].sort((a,b)=>a.d<b.d?-1:1),last=W[W.length-1],age=dogAge(D.birth);
 return`<div class="card dogid" onclick="dogProf()" title="Edytuj profil"><div class="dpic">${im?`<img src="${im}" alt="">`:'<span>🐾</span>'}</div><div class="dinfo"><div class="tl">Dowód psa</div><div class="dn">${D.name?esc(D.name):'Bez imienia'}</div><div>Wiek: <b>${age||'—'}</b></div>${D.birth?`<div class="mu">ur. ${D.birth.split('-').reverse().join('.')}</div>`:''}${last?`<div class="mu">Waga: ${String(last.kg).replace('.',',')} kg</div>`:''}</div></div>`}
const addY=d=>{const x=pd(d);x.setFullYear(x.getFullYear()+1);return ymd(x)};

function dogV(){const D=DOG.d(),seg=[['plan','Plan i treningi'],['hl','Zdrowie i waga']].map(([k,n])=>`<button class="${dseg==k?'on':''}" onclick="dseg='${k}';render()">${n}</button>`).join('');
 return`<div class="row planhead"><div class="seg2">${seg}</div><button onclick="dogProf()">⚙ ${D.name?esc(D.name):'Profil psa'}</button></div>${dseg=='plan'?dogPlan():dogHealth()}`}
views.dog=()=>dogV();

function dogPlan(){const ws=addD(wsOf(today()),dw*7),D=DOG.d();
 const nav=`<div class="f wn"><button onclick="dw--;render()">←</button><button onclick="dw=0;render()">Dziś</button><button onclick="dw++;render()">→</button><b>${pd(ws).getDate()} ${MON[pd(ws).getMonth()].slice(0,3)} – ${pd(addD(ws,6)).getDate()} ${MON[pd(addD(ws,6)).getMonth()].slice(0,3)}</b></div><button class="pr" onclick="lfOpen('dog','${dw==0?today():ws}')">+ Dodaj jednostkę</button>`;
 const legend=`<div class="chips" style="margin-top:10px">${Object.entries(TYPES.dog).map(([k,v])=>`<span class="pill" style="border-color:${v[1]}"><i class="dot" style="background:${v[1]}"></i> ${v[0]}</span>`).join('')}</div>`;
 return`<div class="row planhead" style="margin-top:0">${nav}</div><div class="cols2"><div class="card">${lifeGrid(ws,['dog'],{cal:'dog'})}${legend}</div><div>${dogCard()}${weekCard('dog',ws,D.tgt)}<div class="f" style="margin-bottom:12px"><button onclick="dogTgt()">Ustaw cele tygodniowe</button><button onclick="tyOpen('dog')">Rodzaje jednostek</button></div></div></div>`}
function dogTgt(){const D=DOG.d();lfModal(`<h3 style="margin-top:0">Cele tygodniowe</h3><div class="mu" style="margin-bottom:10px">Ile jednostek danego rodzaju w tygodniu (0 = bez celu).</div><div class="f" style="flex-direction:column;align-items:stretch;gap:8px">${Object.entries(TYPES.dog).filter(([k])=>k!='vet').map(([k,v])=>`<label style="flex-direction:row;align-items:center;justify-content:space-between"><span><i class="dot" style="background:${v[1]}"></i> ${v[0]}</span><input type="text" id="tg_${k}" size="3" value="${D.tgt[k]||0}"></label>`).join('')}</div><div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="dogTgtSave()">Zapisz</button></div>`)}
function dogTgtSave(){const D=DOG.d();D.tgt={};Object.keys(TYPES.dog).forEach(k=>{const v=parseInt(gv('tg_'+k));if(v>0)D.tgt[k]=Math.min(v,50)});lfClose();save();render()}

let dimgTmp=null;
function dogProf(){const D=DOG.d();dimgTmp=undefined;lfModal(`<h3 style="margin-top:0">Profil psa</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Imię<input type="text" id="dp_n" value="${esc(D.name)}"></label><label>Data urodzenia<input type="date" id="dp_b" value="${D.birth||''}"></label>
 <div class="f" style="align-items:center"><div class="dpic" id="dp_prev" style="width:70px;height:90px">${DIMG().src?`<img src="${DIMG().src}">`:'<span>🐾</span>'}</div><div style="flex:1"><label>Zdjęcie<input type="file" id="dp_f" accept="image/*" onchange="dogImg(this)"></label>${DIMG().src?'<button style="margin-top:6px" onclick="dimgTmp=\'\';document.getElementById(\'dp_prev\').innerHTML=\'<span>🐾</span>\'">Usuń zdjęcie</button>':''}</div></div></div>
 <div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="dogProfSave()">Zapisz</button></div>`)}
function dogImg(inp){const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const M=480,k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);dimgTmp=c.toDataURL('image/jpeg',.82);document.getElementById('dp_prev').innerHTML='<img src="'+dimgTmp+'">'};im.onerror=()=>toast('Nie udało się wczytać zdjęcia');im.src=r.result};r.readAsDataURL(f)}
function dogProfSave(){const D=DOG.d();D.name=gv('dp_n').trim();D.birth=gv('dp_b');if(dimgTmp!==undefined)DIMG().src=dimgTmp;lfClose();save();render()}

function dogHealth(){const D=DOG.d(),W=[...D.weights].sort((a,b)=>a.d<b.d?-1:1),last=W[W.length-1];
 const vac=[...D.vacc].sort((a,b)=>(a.next||'9')<(b.next||'9')?-1:1).map(v=>{const s=DOG.vs(v);return`<div class="row sd txr"><span onclick="vaccEdit('${v.id}')" style="flex:1;cursor:pointer"><b>${esc(v.n)}</b><br><span class="mu">ostatnio ${v.d?dlab(v.d).split(', ')[1]+' '+v.d.slice(0,4):'—'}${v.next?' · następne '+v.next:''}</span></span><b class="st-${s[0]}">${s[1]}</b><button style="margin-left:8px" onclick="vaccEdit('${v.id}',1)">Odnów</button></div>`}).join('')||'<div class="mu">Brak wpisów. Dodaj coroczne szczepienia.</div>';
 const vets=[...D.vet].sort((a,b)=>a.d<b.d?1:-1).map(v=>`<div class="row sd txr" onclick="vetEdit('${v.id}')" style="cursor:pointer"><span><b>${esc(v.why||'Wizyta')}</b> <span class="mu">${v.d>today()?'· zaplanowana ':''}· ${v.d}${v.vet?' · '+esc(v.vet):''}</span>${v.n?`<br><span class="mu">${esc(v.n)}</span>`:''}</span>${v.cost?`<span>${money(v.cost)}</span>`:''}</div>`).join('')||'<div class="mu">Brak wizyt.</div>';
 const wl=W.length?[...W].reverse().slice(0,6).map(w=>`<span class="pill" onclick="wtEdit('${w.id}')" style="cursor:pointer">${w.d.slice(5).split('-').reverse().join('.')} · ${String(w.kg).replace('.',',')} kg</span>`).join(' '):'';
 const diff=W.length>1?W[W.length-1].kg-W[W.length-2].kg:0;
 return`<div class="finl"><div>${dogCard()}<div class="card"><div class="row" style="margin-bottom:6px"><h3 style="margin:0">Waga${last?` · ${String(last.kg).replace('.',',')} kg`:''}</h3><button class="pr" onclick="wtEdit()">+ Pomiar</button></div>${W.length>1?`<div class="mu" style="margin-bottom:4px">Ostatnia zmiana: ${diff>0?'+':''}${(Math.round(diff*100)/100).toString().replace('.',',')} kg</div>`:''}${lfLine([{pts:W.map(w=>({x:w.d,y:w.kg})),c:'var(--ac)',name:'Waga'}],{fy:v=>(Math.round(v*10)/10).toString().replace('.',',')+' kg'})}<div class="chips" style="margin-top:8px">${wl}</div></div></div>
 <div><div class="card"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">Szczepienia</h3><button class="pr" onclick="vaccEdit()">+ Dodaj</button></div>${vac}</div>
 <div class="card"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">Weterynarz</h3><button class="pr" onclick="vetEdit()">+ Wizyta</button></div>${vets}</div></div></div>`}

function vaccEdit(id,renew){const v=id?DOG.d().vacc.find(x=>x.id==id):{n:'',d:today(),next:addY(today())};if(!v)return;const d=renew?today():v.d,nx=renew?addY(today()):v.next;
 lfModal(`<h3 style="margin-top:0">${id?(renew?'Odnów szczepienie':'Edytuj szczepienie'):'Nowe szczepienie'}</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Nazwa (np. wścieklizna, nosówka)<input type="text" id="vc_n" value="${esc(v.n)}"></label><label>Data podania<input type="date" id="vc_d" value="${d||''}" onchange="if(this.value)document.getElementById('vc_x').value=addY(this.value)"></label><label>Następne szczepienie<input type="date" id="vc_x" value="${nx||''}"></label></div>
 <div class="f" style="margin-top:14px">${id&&!renew?`<button onclick="vaccDel('${id}')">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="vaccSave('${id||''}')">Zapisz</button></div>`)}
function vaccSave(id){const n=gv('vc_n').trim(),d=gv('vc_d'),x=gv('vc_x');if(!n){toast('Podaj nazwę szczepienia');return}const D=DOG.d();
 if(id){const v=D.vacc.find(y=>y.id==id);if(v.d&&v.d!=d)v.hist=[...(v.hist||[]),v.d];Object.assign(v,{n,d,next:x})}else D.vacc.push({id:'v'+uid(),n,d,next:x});lfClose();save();render()}
function vaccDel(id){if(!confirm('Usunąć to szczepienie z listy?'))return;const D=DOG.d();D.vacc=D.vacc.filter(x=>x.id!=id);lfClose();save();render()}

function vetEdit(id){const v=id?DOG.d().vet.find(x=>x.id==id):{d:today(),why:'',vet:'',cost:'',n:''};if(!v)return;
 lfModal(`<h3 style="margin-top:0">${id?'Wizyta u weterynarza':'Nowa wizyta'}</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Data<input type="date" id="vt_d" value="${v.d}"></label><label>Powód<input type="text" id="vt_w" value="${esc(v.why)}"></label><label>Lekarz / klinika<input type="text" id="vt_v" value="${esc(v.vet)}"></label><label>Koszt (zł, opcjonalnie)<input type="text" id="vt_c" value="${v.cost?String(v.cost).replace('.',','):''}" inputmode="decimal"></label><label>Notatki (zalecenia, leki)<textarea id="vt_n" rows="3">${esc(v.n)}</textarea></label>
 ${!id&&typeof FIN!='undefined'?`<label class="chk"><input type="checkbox" id="vt_f"> Dodaj koszt do wydatków (Finanse)</label>`:''}</div>
 <div class="f" style="margin-top:14px">${id?`<button onclick="vetDel('${id}')">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="vetSave('${id||''}')">Zapisz</button></div>`)}
function vetSave(id){const d=gv('vt_d');if(!d){toast('Podaj datę');return}const c=num(gv('vt_c')),o={d,why:gv('vt_w').trim(),vet:gv('vt_v').trim(),cost:c>0?Math.round(c*100)/100:0,n:gv('vt_n')},D=DOG.d();
 if(id)Object.assign(D.vet.find(x=>x.id==id),o);else{D.vet.push({id:'w'+uid(),...o});const f=document.getElementById('vt_f');if(f&&f.checked&&o.cost>0)FIN.addTx({d,a:o.cost,t:'exp',n:'Weterynarz'+(o.why?': '+o.why:'')})}lfClose();save();render()}
function vetDel(id){if(!confirm('Usunąć tę wizytę?'))return;const D=DOG.d();D.vet=D.vet.filter(x=>x.id!=id);lfClose();save();render()}

function wtEdit(id){const w=id?DOG.d().weights.find(x=>x.id==id):{d:today(),kg:''};if(!w)return;
 lfModal(`<h3 style="margin-top:0">Pomiar wagi</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Data<input type="date" id="wt_d" value="${w.d}"></label><label>Waga (kg)<input type="text" id="wt_k" value="${String(w.kg).replace('.',',')}" inputmode="decimal"></label></div><div class="f" style="margin-top:14px">${id?`<button onclick="wtDel('${id}')">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="wtSave('${id||''}')">Zapisz</button></div>`)}
function wtSave(id){const d=gv('wt_d'),k=num(gv('wt_k'));if(!d||!(k>0&&k<150)){toast('Podaj datę i wagę w kg');return}const D=DOG.d();if(id)Object.assign(D.weights.find(x=>x.id==id),{d,kg:k});else D.weights.push({id:'k'+uid(),d,kg:k});lfClose();save();render()}
function wtDel(id){if(!confirm('Usunąć ten pomiar?'))return;const D=DOG.d();D.weights=D.weights.filter(x=>x.id!=id);lfClose();save();render()}

{const b=render;render=function(){const t=TABS.find(x=>x[0]=='dog');if(t)t[1]=(DOG.d().name||'Pies');return b.apply(this,arguments)}}

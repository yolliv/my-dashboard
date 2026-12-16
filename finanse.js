/* ===== finanse.js — Finanse: budżet miesięczny z przenoszeniem reszty, wydatki/zarobki, długi =====
   Dane: S['lf:fin'] {cfg:[{from:'RRRR-MM',inc,goal}],red,amb}, S['lf:tx:RRRR'] [{id,d,a,t:'exp'|'inc',n}], S['lf:debts'] [...] */
const FIN={
 d(){return LF.ref('fin','',{cfg:[],red:90,amb:70})},
 txs(y){return LF.ref('tx',y,[])},
 inM(m){return[...LF.get('tx',m.slice(0,4),[]).filter(t=>mOf(t.d)==m),...FIN.virt().filter(t=>mOf(t.d)==m)]},
 /* długi wpływają na budżet: pożyczyłem komuś / ktoś mi oddał → odejmuje / dodaje; ktoś mi pożyczył / oddałem → dodaje / odejmuje (liczone na bieżąco z listy długów) */
 virt(){const o=[];DEBTS().forEach(x=>{const lent=x.dir=='toMe';o.push({id:'v'+x.id,debt:x.id,d:x.d,a:x.a,t:lent?'exp':'inc',n:(lent?'Pożyczyłem: ':'Pożyczka od: ')+x.who});(x.log||[]).forEach((l,i)=>o.push({id:'v'+x.id+'_'+i,debt:x.id,d:l.d,a:l.a,t:lent?'inc':'exp',n:(lent?'Zwrot od: ':'Oddałem: ')+x.who}))});return o},
 cfgFor(m){const c=FIN.d().cfg.filter(x=>x.from<=m).sort((a,b)=>a.from<b.from?-1:1);return c.length?c[c.length-1]:null},
 configured(){return FIN.d().cfg.length>0},
 start(){const c=FIN.d().cfg.map(x=>x.from).sort();return c.length?c[0]:mOf(today())},
 /* wiersze od pierwszego miesiąca konfiguracji do m (reszta przechodzi na następny miesiąc, może być ujemna) */
 chain(m){const st=FIN.start(),rows=[];let carry=FIN.d().start||0,k=st>m?m:st;
  for(let i=0;i<240&&k<=m;i++,k=addM(k,1)){const c=FIN.cfgFor(k),T=FIN.inM(k),extra=T.filter(t=>t.t=='inc').reduce((a,t)=>a+t.a,0),spent=T.filter(t=>t.t=='exp').reduce((a,t)=>a+t.a,0),
   budget=c?c.inc-c.goal:0,adj=(FIN.d().adj||{})[k]||0,avail=budget+extra+carry+adj,left=avail-spent;
   rows.push({m:k,inc:c?c.inc:0,goal:c?c.goal:0,budget,extra,carry,adj,avail,spent,left});carry=left}
  return rows},
 row(m){const r=FIN.chain(m);return r.length&&r[r.length-1].m==m?r[r.length-1]:{m,inc:0,goal:0,budget:0,extra:0,carry:0,avail:0,spent:FIN.inM(m).filter(t=>t.t=='exp').reduce((a,t)=>a+t.a,0),left:0}},
 st(r){const f=FIN.d();if(r.avail<=0)return r.spent>0?'bad':(r.budget>0?'bad':'ok');const q=r.spent/r.avail;return q>=f.red/100?'bad':q>=f.amb/100?'wn':'ok'},
 addTx(t){FIN.txs(t.d.slice(0,4)).push({id:'t'+uid(),...t})},
 mini(){const m=mOf(today()),r=FIN.row(m),s=FIN.st(r);
  return`<div class="tile" onclick="go('fin')"><span class="tl">Finanse · ${MONN[+m.slice(5)-1]}</span><span class="tv st-${s}">${money(r.left)}</span><div class="bar thin fb-${s}"><i style="width:${r.avail>0?Math.min(100,r.spent/r.avail*100):100}%"></i></div><span class="ts">z ${money(r.avail)} dostępnych</span></div>`}
};
let fm=mOf(today()),finT='exp',finSet=null;
const fmoney=(n,sg)=>(sg&&n>0?'+':'')+money(n);

function finV(){const f=FIN.d(),r=FIN.row(fm),s=FIN.st(r),cur=fm==mOf(today()),T=FIN.inM(fm).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
 const nav=`<div class="row planhead"><div class="f wn"><button onclick="fm=addM(fm,-1);render()">←</button><button onclick="fm=mOf(today());render()">Ten miesiąc</button><button onclick="fm=addM(fm,1);render()">→</button><b>${mLab(fm)}</b></div><button onclick="finCfg()">⚙ Ustawienia</button></div>`;
 let days=0,hint='';if(cur){const n=new Date(),dim=new Date(n.getFullYear(),n.getMonth()+1,0).getDate();days=dim-n.getDate()+1;if(r.left>0)hint=`Do końca miesiąca (${days} ${days==1?'dzień':'dni'}) możesz wydawać średnio <b>${money(r.left/days)}</b> dziennie.`;else if(r.avail>0||r.budget>0)hint='Limit na ten miesiąc jest wyczerpany.'}
 const setup=!FIN.configured()?`<div class="card alert"><b>Zacznij od ustawień</b><div class="mu">Wpisz miesięczną kwotę, którą dostajesz, i ile chcesz odkładać. Reszta niewydanych pieniędzy będzie przechodzić na następny miesiąc.</div><button class="pr" style="margin-top:8px" onclick="finCfg()">Ustaw budżet</button></div>`:'';
 const pct=r.avail>0?Math.min(100,r.spent/r.avail*100):(r.spent>0?100:0);
 const stat=`<div class="card finc fin-${s}"><div class="row" style="align-items:flex-end;gap:12px;flex-wrap:wrap"><div><div class="mu">Zostało w tym miesiącu <a href="#" class="mu" onclick="finFix();return false" style="margin-left:6px">✎ popraw</a></div><div class="finbig st-${s}">${money(r.left)}</div></div><div class="mu" style="text-align:right">Wydano <b>${money(r.spent)}</b><br>z dostępnych <b>${money(r.avail)}</b></div></div>
  <div class="bar fb-${s}" style="height:12px;margin:12px 0 8px"><i style="width:${pct}%"></i></div>
  <div class="finsum"><span>Dochód ${money(r.inc)}</span><span>− odkładane ${money(r.goal)}</span><span>= budżet ${money(r.budget)}</span>${r.extra?`<span>+ dodatkowe wpływy ${money(r.extra)}</span>`:''}${r.carry?`<span ${r.m==FIN.start()&&FIN.d().start?'onclick="finStart()" style="cursor:pointer;text-decoration:underline dotted" title="Edytuj kwotę początkową"':''}>${r.m==FIN.start()&&FIN.d().start?'+ kwota początkowa ✎':r.carry>0?'+ przeniesione':'− niedobór z poprzedniego'} ${money(Math.abs(r.carry))}</span>`:''}</div>
  ${r.adj?`<div class="finsum" style="margin-top:6px"><span style="cursor:pointer;text-decoration:underline dotted" onclick="finFix()" title="Edytuj korektę">${r.adj>0?'+':'−'} ręczna korekta ${money(Math.abs(r.adj))} ✎</span></div>`:''}${hint?`<div style="margin-top:8px">${hint}</div>`:''}${FIN.configured()&&!FIN.d().start&&r.m==FIN.start()?`<div style="margin-top:6px"><a href="#" onclick="finStart();return false" class="mu">+ dodaj kwotę początkową</a></div>`:''}${r.left>0&&!cur&&fm<mOf(today())?`<div class="mu" style="margin-top:6px">Ta kwota przeszła na następny miesiąc.</div>`:''}</div>`;
 const form=`<div class="card"><h3>Dodaj wpis</h3><div class="chips" style="margin-bottom:10px"><button class="${finT=='exp'?'on':''}" onclick="finT='exp';render()">Wydatek</button><button class="${finT=='inc'?'on':''}" onclick="finT='inc';render()">Zarobek / wpływ</button></div>
  <div class="f"><label>Kwota (zł)<input type="text" id="fa" size="9" inputmode="decimal" placeholder="0,00" onkeydown="if(event.key=='Enter')finAdd()"></label><label>Data<input type="date" id="fd" value="${cur?today():fm+'-01'}"></label><label style="flex:1;min-width:140px">Podpis<input type="text" id="fn" placeholder="np. zakupy, korepetycje" onkeydown="if(event.key=='Enter')finAdd()"></label><button class="pr" onclick="finAdd()">Dodaj</button></div></div>`;
 const g={};T.forEach(t=>(g[t.d]=g[t.d]||[]).push(t));
 const list=T.length?Object.keys(g).sort().reverse().map(d=>`<div class="mu" style="font-size:12px;margin:10px 0 2px">${dlab(d)}</div>${g[d].map(t=>`<div class="row sd txr" onclick="${t.debt?`debtEdit('${t.debt}')`:`finEdit('${t.id}')`}"><span>${esc(t.n)||'<span class="mu">(bez podpisu)</span>'}${t.debt?' <span class="mu" style="font-size:11px">· z długów</span>':''}</span><b class="${t.t=='inc'?'st-ok':''}">${t.t=='inc'?'+':'−'}${money(t.a)}</b></div>`).join('')}`).join(''):'<div class="mu">Brak wpisów w tym miesiącu.</div>';
 const hist=FIN.configured()?FIN.chain(mOf(today())>fm?mOf(today()):fm).slice(-12).reverse():[];
 const ht=hist.length?`<div class="card"><h3>Historia miesięcy</h3><div class="tblw"><table class="tbl"><tr><th>Miesiąc</th><th>Budżet</th><th>Wpływy</th><th>Przeniesione</th><th>Wydano</th><th>Zostało</th></tr>${hist.map(h=>`<tr onclick="fm='${h.m}';render()" class="${h.m==fm?'sel':''}"><td>${mLab(h.m)}</td><td>${money(h.budget)}</td><td>${h.extra?money(h.extra):'—'}</td><td>${h.carry?money(h.carry):'—'}</td><td>${money(h.spent)}</td><td><b class="st-${FIN.st(h)}">${money(h.left)}</b></td></tr>`).join('')}</table></div></div>`:'';
 return`${nav}${setup}<div class="finl"><div>${stat}${form}<div class="card"><h3>Wpisy · ${MONN[+fm.slice(5)-1]}</h3>${list}</div></div><div>${debtsCard()}${ht}</div></div>`}
views.fin=()=>finV();

function finAdd(){const a=num(gv('fa')),d=gv('fd'),n=gv('fn').trim();if(!(a>0)){toast('Podaj kwotę większą od zera');return}if(!d){toast('Podaj datę');return}
 FIN.addTx({d,a:Math.round(a*100)/100,t:finT,n});if(mOf(d)!=fm)fm=mOf(d);save();render()}
function finEdit(id){const t=Object.keys(S).filter(k=>k.startsWith('lf:tx:')).flatMap(k=>S[k]).find(x=>x.id==id);if(!t)return;
 lfModal(`<h3 style="margin-top:0">Edytuj wpis</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><div class="chips"><button id="ft_e" class="${t.t=='exp'?'on':''}" onclick="this.classList.add('on');ft_i.classList.remove('on')">Wydatek</button><button id="ft_i" class="${t.t=='inc'?'on':''}" onclick="this.classList.add('on');ft_e.classList.remove('on')">Zarobek</button></div>
 <label>Kwota (zł)<input type="text" id="fe_a" value="${String(t.a).replace('.',',')}"></label><label>Data<input type="date" id="fe_d" value="${t.d}"></label><label>Podpis<input type="text" id="fe_n" value="${esc(t.n)}"></label></div>
 <div class="f" style="margin-top:14px"><button onclick="finDel('${id}')">Usuń</button><span class="sp"></span><button class="pr" onclick="finEditSave('${id}')">Zapisz</button></div>`)}
function finFind(id){for(const k of Object.keys(S))if(k.startsWith('lf:tx:')){const i=S[k].findIndex(x=>x.id==id);if(i>=0)return{k,i}}return null}
function finEditSave(id){const a=num(gv('fe_a')),d=gv('fe_d');if(!(a>0)||!d){toast('Podaj kwotę i datę');return}const f=finFind(id);if(!f)return;const t=S[f.k][f.i];
 const nt={...t,a:Math.round(a*100)/100,d,n:gv('fe_n').trim(),t:document.getElementById('ft_i').classList.contains('on')?'inc':'exp'};
 S[f.k].splice(f.i,1);FIN.txs(d.slice(0,4)).push(nt);lfClose();save();render()}
function finDel(id){if(!confirm('Usunąć ten wpis?'))return;const f=finFind(id);if(f)S[f.k].splice(f.i,1);lfClose();save();render()}

function finCfg(){const f=FIN.d(),c=FIN.cfgFor(mOf(today()))||{inc:'',goal:''};
 lfModal(`<h3 style="margin-top:0">Ustawienia budżetu</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
 <label>Miesięczna kwota, którą dostajesz (zł)<input type="text" id="fc_i" value="${c.inc===''?'':String(c.inc).replace('.',',')}" inputmode="decimal"></label>
 <label>Ile chcesz odkładać co miesiąc (zł)<input type="text" id="fc_g" value="${c.goal===''?'':String(c.goal).replace('.',',')}" inputmode="decimal"></label>
 <label>Kwota początkowa — to, co masz już na starcie (zł, opcjonalnie)<input type="text" id="fc_s" value="${f.start?String(f.start).replace('.',','):''}" inputmode="decimal"></label>
 <label>Obowiązuje od miesiąca<input type="month" id="fc_f" value="${FIN.configured()?mOf(today()):mOf(today())}"></label>
 <div class="mu" style="font-size:12px">Zmiana działa od wskazanego miesiąca; wcześniejsze miesiące zostają tak, jak były. Budżet = dochód − odkładane.</div>
 <div class="f"><label>Czerwony od (% wydanych)<input type="text" id="fc_r" size="4" value="${f.red}"></label><label>Żółty od (%)<input type="text" id="fc_a" size="4" value="${f.amb}"></label></div></div>
 <div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="finCfgSave()">Zapisz</button></div>`)}
function finCfgSave(){const i=num(gv('fc_i')),g=num(gv('fc_g')),fr=gv('fc_f'),r=parseInt(gv('fc_r')),a=parseInt(gv('fc_a'));
 if(!(i>=0)||!(g>=0)||!fr){toast('Podaj kwotę dochodu, kwotę do odłożenia i miesiąc');return}
 const f=FIN.d(),sv=num(gv('fc_s'));f.start=sv>0?Math.round(sv*100)/100:0;f.cfg=f.cfg.filter(x=>x.from!=fr);f.cfg.push({from:fr,inc:i,goal:g});f.cfg.sort((x,y)=>x.from<y.from?-1:1);
 if(r>0&&r<=200)f.red=r;if(a>0&&a<=200)f.amb=Math.min(a,f.red);lfClose();save();render()}

/* ---- długi ---- */
const DEBTS=()=>LF.ref('debts','',[]);
function debtsCard(){const L=DEBTS(),open=L.filter(x=>x.a-(x.paid||0)>0.004),done=L.filter(x=>x.a-(x.paid||0)<=0.004),rem=x=>x.a-(x.paid||0),
 toMe=open.filter(x=>x.dir=='toMe').reduce((a,x)=>a+rem(x),0),fromMe=open.filter(x=>x.dir=='fromMe').reduce((a,x)=>a+rem(x),0);
 const row=x=>`<div class="row sd txr"><span onclick="debtEdit('${x.id}')" style="flex:1;cursor:pointer"><b>${esc(x.who)}</b> <span class="mu">${x.dir=='toMe'?'jest mi winien':'jestem winien'}${x.n?' · '+esc(x.n):''} · ${dShort(x.d)}</span></span><span style="text-align:right"><b class="${x.dir=='toMe'?'st-ok':'st-bad'}">${money(rem(x))}</b>${x.paid?`<br><span class="mu" style="font-size:11px">z ${money(x.a)}</span>`:''}</span>${rem(x)>0.004?`<button style="margin-left:8px" onclick="debtPay('${x.id}')">Rozlicz</button>`:''}</div>`;
 return`<div class="card"><h3>Długi i rozliczenia</h3>
 <div class="finsum" style="margin-bottom:8px"><span>Mają mi oddać: <b class="st-ok">${money(toMe)}</b></span><span>Ja jestem winien: <b class="st-bad">${money(fromMe)}</b></span><span>Saldo: <b>${fmoney(toMe-fromMe,1)}</b></span></div>
 ${open.map(row).join('')||'<div class="mu">Brak otwartych rozliczeń.</div>'}
 ${done.length?`<details style="margin-top:8px"><summary class="mu">Rozliczone (${done.length})</summary>${done.map(x=>`<div class="row sd txr" style="opacity:.6"><span onclick="debtEdit('${x.id}')" style="cursor:pointer"><b>${esc(x.who)}</b> <span class="mu">${x.dir=='toMe'?'oddał(a) mi':'oddałem'} · ${dShort(x.d)}</span></span><b>${money(x.a)}</b></div>`).join('')}</details>`:''}
 <div class="f" style="margin-top:12px"><button class="pr" onclick="debtEdit()">+ Dodaj</button></div></div>`}
function debtEdit(id){const x=id?DEBTS().find(y=>y.id==id):{who:'',a:'',dir:'toMe',n:'',d:today()};if(!x)return;
 lfModal(`<h3 style="margin-top:0">${id?'Edytuj':'Nowe'} rozliczenie</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
 <label>Kto<input type="text" id="db_w" value="${esc(x.who)}"></label>
 <label>Kierunek<select id="db_r"><option value="toMe" ${x.dir=='toMe'?'selected':''}>Pożyczyłem komuś (ma mi oddać)</option><option value="fromMe" ${x.dir=='fromMe'?'selected':''}>Ktoś mi pożyczył (ja oddaję)</option></select></label>
 <label>Kwota (zł)<input type="text" id="db_a" value="${x.a===''?'':String(x.a).replace('.',',')}" inputmode="decimal"></label><label>Data pożyczki<input type="date" id="db_d" value="${x.d}"></label><div class="mu" style="font-size:12px">Budżet: pożyczyłem komuś → odejmuje się od budżetu do czasu zwrotu; ktoś mi pożyczył → dodaje się do budżetu.</div><label>Za co (opcjonalnie)<input type="text" id="db_n" value="${esc(x.n)}"></label></div>
 <div class="f" style="margin-top:14px">${id?`<button onclick="debtDel('${id}')">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="debtSave('${id||''}')">Zapisz</button></div>`)}
function debtSave(id){const w=gv('db_w').trim(),a=num(gv('db_a')),d=gv('db_d');if(!w||!(a>0)||!d){toast('Podaj osobę, kwotę i datę');return}
 const o={who:w,dir:gv('db_r'),a:Math.round(a*100)/100,d,n:gv('db_n').trim()};if(id)Object.assign(DEBTS().find(x=>x.id==id),o);else DEBTS().push({id:'d'+uid(),paid:0,...o});lfClose();save();render()}
function debtDel(id){if(!confirm('Usunąć to rozliczenie? Cofnie to też jego wpływ na budżet (pożyczkę i spłaty).'))return;S['lf:debts']=DEBTS().filter(x=>x.id!=id);lfClose();save();render()}
function debtPay(id){const x=DEBTS().find(y=>y.id==id),rem=x.a-(x.paid||0);
 lfModal(`<h3 style="margin-top:0">Rozlicz: ${esc(x.who)}</h3><div class="mu" style="margin-bottom:10px">Pozostało ${money(rem)}</div><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Ile zostało ${x.dir=='toMe'?'oddane Tobie':'oddane przez Ciebie'} (zł)<input type="text" id="dp_a" value="${String(Math.round(rem*100)/100).replace('.',',')}" inputmode="decimal"></label><label>Data<input type="date" id="dp_d" value="${today()}"></label>
 <div class="mu" style="font-size:12px">${x.dir=='toMe'?'Kwota doda się do budżetu (zwrot).':'Kwota odejmie się od budżetu (spłata).'}</div></div><div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="debtPaySave('${id}')">Zapisz</button></div>`)}
function debtPaySave(id){const x=DEBTS().find(y=>y.id==id),a=num(gv('dp_a')),d=gv('dp_d')||today();if(!(a>0)){toast('Podaj kwotę');return}const v=Math.min(Math.round(a*100)/100,Math.round((x.a-(x.paid||0))*100)/100);
 x.paid=Math.round(((x.paid||0)+v)*100)/100;x.log=[...(x.log||[]),{d,a:v}];lfClose();save();render()}

function finStart(){const v=FIN.d().start||'';lfModal(`<h3 style="margin-top:0">Kwota początkowa</h3><div class="mu" style="margin-bottom:10px">To, co masz już na starcie — dolicza się do dostępnych środków w pierwszym miesiącu budżetu (${mLab(FIN.start())}).</div><label>Kwota (zł)<input type="text" id="fs_v" value="${v===''?'':String(v).replace('.',',')}" inputmode="decimal" onkeydown="if(event.key=='Enter')finStartSave()"></label><div class="f" style="margin-top:14px"><button onclick="document.getElementById('fs_v').value='';finStartSave()">Wyzeruj</button><span class="sp"></span><button class="pr" onclick="finStartSave()">Zapisz</button></div>`)}
function finStartSave(){const v=num(gv('fs_v'));FIN.d().start=v>0?Math.round(v*100)/100:0;lfClose();save();render()}

/* ręczna korekta salda miesiąca: wpisujesz, ile faktycznie zostało; różnica zapisuje się jako korekta i przechodzi dalej */
function finFix(){const r=FIN.row(fm);lfModal(`<h3 style="margin-top:0">Popraw kwotę, która została · ${mLab(fm)}</h3><div class="mu" style="margin-bottom:10px;font-size:13px">Teraz wyliczone: <b>${money(r.left)}</b>. Wpisz, ile faktycznie Ci zostało — różnica zapisze się jako ręczna korekta tego miesiąca i przejdzie na następne.</div><label>Faktycznie zostało (zł)<input type="text" id="ff_v" value="${String(Math.round(r.left*100)/100).replace('.',',')}" inputmode="decimal" onkeydown="if(event.key=='Enter')finFixSave()"></label><div class="f" style="margin-top:14px">${r.adj?'<button onclick="finFixSave(1)">Usuń korektę</button>':''}<span class="sp"></span><button class="pr" onclick="finFixSave()">Zapisz</button></div>`)}
function finFixSave(clear){const r=FIN.row(fm),v=num(gv('ff_v'));if(!clear&&!isFinite(v)){toast('Podaj kwotę');return}const A=FIN.d().adj=FIN.d().adj||{};
 if(clear)delete A[fm];else{const d=Math.round((v-(r.left-(r.adj||0)))*100)/100;if(Math.abs(d)<0.005)delete A[fm];else A[fm]=d}lfClose();save();render()}


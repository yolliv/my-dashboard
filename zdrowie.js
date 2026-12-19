/* ===== zdrowie.js — Zdrowie: moje treningi, wspinaczka (boulder) z wykresami, suplementy i leki =====
   Dane: S['lf:hl'] {supp:[{id,n,dose,slot,dows}],scale:'font'|'v'}, S['lf:supp:RRRR-MM'] {data:[id]}, S['lf:climb:RRRR'] [{id,d,t,m,rows:[{g,a,s,n}],inj,note}] (g = ranga w GR) */
const GR=[['3','VB'],['4','V0'],['5','V1'],['5+','V2'],['6A','V3'],['6A+','V3'],['6B','V4'],['6B+','V4'],['6C','V5'],['6C+','V5'],['7A','V6'],['7A+','V7'],['7B','V8'],['7B+','V8'],['7C','V9'],['7C+','V10'],['8A','V11'],['8A+','V12'],['8B','V13']];
const gsc=()=>SUPP().scale=='v'?1:0,gl=r=>GR[Math.max(0,Math.min(GR.length-1,Math.round(r)))][gsc()];
const gOpts=()=>GR.map((g,i)=>i).filter(i=>gsc()==0||i==0||GR[i][1]!=GR[i-1][1]);
const gKey=r=>gl(r);
let hseg='tr',hw=0,cs=null;

const CL={
 all(){return Object.keys(S).filter(k=>k.startsWith('lf:climb:')).flatMap(k=>S[k]).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.t||'')<(b.t||'')?-1:1)},
 shard(d){return LF.ref('climb',d.slice(0,4),[])},
 sent(s){return s.rows.filter(r=>r.s).map(r=>r.g)},
 max(s){const a=CL.sent(s);return a.length?Math.max(...a):null},
 top3(s){const a=CL.sent(s).sort((x,y)=>y-x).slice(0,3);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null},
 trend(){const L=CL.all().filter(s=>CL.top3(s)!=null);if(L.length<2)return null;const k=Math.min(4,Math.floor(L.length/2)),av=A=>A.reduce((x,s)=>x+CL.top3(s),0)/A.length,
  a=av(L.slice(-k)),b=av(L.slice(-2*k,-k)),df=a-b;return{df,k,dir:df>=.4?'up':df<=-.4?'down':'flat'}}
};
const TRN={up:['▲','Progres','st-ok'],down:['▼','Spadek','st-bad'],flat:['▬','Bez zmian','mu']};
const evNote=e=>{const s=e.src=='blk'?PL().find(b=>b.id==e.id):SER().find(x=>x.id==e.id);return(s&&s.nt)||''};

const hNav=a=>`<div class="row planhead"><div class="seg2">${[['tr','Treningi'],['supp','Suplementy i leki'],['todo','Zadania']].map(([k,n])=>`<button class="${a==k?'on':''}" onclick="hseg='${k}';go('health')">${n}</button>`).join('')}</div></div>`;
function healthV(){const a=hseg=='supp'?'supp':hseg=='todo'?'todo':'tr';return hNav(a)+(a=='supp'?hSupp():a=='todo'?hTodo():hTrain())}
views.health=()=>healthV();

function hTrain(){const ws=addD(wsOf(today()),hw*7),L=evs(addD(today(),-90),today(),'me').filter(e=>e.kind=='str').reverse().slice(0,12);
 const nav=`<div class="f wn"><button onclick="hw--;render()">←</button><button onclick="hw=0;render()">Dziś</button><button onclick="hw++;render()">→</button><b>${pd(ws).getDate()} ${MON[pd(ws).getMonth()].slice(0,3)} – ${pd(addD(ws,6)).getDate()} ${MON[pd(addD(ws,6)).getMonth()].slice(0,3)}</b></div><button class="pr" onclick="lfOpen('me','${hw==0?today():ws}')">+ Dodaj trening</button>`;
 const legend=`<div class="chips" style="margin-top:10px">${Object.entries(TYPES.me).map(([k,v])=>`<span class="pill" style="border-color:${v[1]}"><i class="dot" style="background:${v[1]}"></i> ${v[0]}</span>`).join('')}</div>`;
 return`<div class="row planhead" style="margin-top:0">${nav}</div><div class="cols2"><div><div class="card">${lifeGrid(ws,['me'],{cal:'me'})}${legend}</div>
 <div class="card"><h3>Ostatnie treningi siłowe</h3>${L.length?L.map(e=>`<div class="row sd txr" onclick="lfEdit('${e.key}','${e.d}')" style="cursor:pointer"><span><b>${esc(e.n||'Trening siłowy')}</b>${evNote(e)?`<br><span class="mu">${esc(evNote(e)).replace(/\n/g,'<br>')}</span>`:''}</span><span class="mu">${dlab(e.d)}</span></div>`).join(''):'<div class="mu">Brak. Dodaj trening rodzaju „Trening siłowy” — wpisz nazwę i opcjonalnie notatkę.</div>'}</div></div>
 <div>${weekCard('me',ws,SUPP().tgt||{})}<div class="f" style="margin-bottom:12px"><button onclick="meTgt()">Ustaw cele tygodniowe</button><button onclick="tyOpen('me')">Rodzaje jednostek</button></div>${climbStats()}</div></div>`}

/* ---- wspinaczka ---- */
function climbStats(){const L=CL.all(),tr=CL.trend(),td=today(),d30=addD(td,-30),d60=addD(td,-60);
 const sc=`<select onchange="SUPP().scale=this.value;save();render()"><option value="font" ${gsc()==0?'selected':''}>Skala Font (6A…)</option><option value="v" ${gsc()==1?'selected':''}>Skala V (V3…)</option></select>`;
 const head='';
 if(!L.length)return'<div class="card"><h3>Wspinaczka</h3><div class="mu">Dodaj trening typu „Wspinaczka” — pojawią się pola na boulderów (poziom, podejścia, urazy), a tu wykresy i trend.</div></div>';
 const ses=L.filter(s=>CL.max(s)!=null).slice(-30);
 const tbadge=tr?`<div class="card trendc"><div class="trarr ${TRN[tr.dir][2]}">${TRN[tr.dir][0]}</div><div><h3 style="margin:0">${TRN[tr.dir][1]}</h3><div class="mu">Ostatnie ${tr.k} wejść wobec poprzednich ${tr.k}: średnia z 3 najtrudniejszych zrobionych ${tr.df>0?'+':''}${(Math.round(tr.df*10)/10).toString().replace('.',',')} „półstopnia” (np. 6A → 6A+).</div></div></div>`:`<div class="card"><div class="mu">Trend pojawi się po co najmniej 2 wejściach z zaliczonym boulderem.</div></div>`;
 const chart=ses.length?lfLine([{pts:ses.map(s=>({x:s.d,y:CL.max(s),l:'max '+gl(CL.max(s))})),c:'var(--ac)',name:'Najtrudniejszy zrobiony'},{pts:ses.map(s=>({x:s.d,y:CL.top3(s),l:'średnia top 3 ≈ '+gl(CL.top3(s))})),c:'var(--gr)',name:'Średnia 3 najtrudniejszych',dash:1}],{fy:v=>gl(v),int:1,h:210}):'';
 /* liczba zrobionych na poziom: ostatnie 30 dni vs poprzednie 30 */
 const cnt=(a,b)=>{const o={};L.filter(s=>s.d>a&&s.d<=b).forEach(s=>s.rows.forEach(r=>{if(r.s)o[gKey(r.g)]=(o[gKey(r.g)]||0)+1}));return o},A=cnt(d30,td),B=cnt(d60,d30),labs=[...new Set(gOpts().map(i=>GR[i][gsc()]))],ks=labs.filter(l=>A[l]||B[l]);
 const mx=Math.max(1,...ks.map(k=>Math.max(A[k]||0,B[k]||0))),bars=ks.length?`<div class="bchart">${ks.map(k=>`<div class="bc"><div class="bb"><i style="height:${(B[k]||0)/mx*100}%;background:var(--mu);opacity:.45" title="Poprzednie 30 dni: ${B[k]||0}"></i><i style="height:${(A[k]||0)/mx*100}%;background:var(--ac)" title="Ostatnie 30 dni: ${A[k]||0}"></i></div><small>${k}</small><small class="mu">${B[k]||0}→<b style="color:var(--tx)">${A[k]||0}</b></small></div>`).join('')}</div><div class="f" style="gap:14px;margin-top:6px;font-size:12px;color:var(--mu)"><span><i class="dot" style="background:var(--ac)"></i> ostatnie 30 dni</span><span><i class="dot" style="background:var(--mu);opacity:.45"></i> poprzednie 30 dni</span></div>`:'<div class="mu">Brak zrobionych boulderów w ostatnich 60 dniach.</div>';
 const tot=L.reduce((a,s)=>a+s.rows.filter(r=>r.s).length,0),fl=L.reduce((a,s)=>a+s.rows.filter(r=>r.s&&r.a==1).length,0);
 const inj=[...L].reverse().filter(s=>s.inj&&s.inj.trim()).slice(0,8);
 const list=[...L].reverse().slice(0,15).map(s=>{const sent=s.rows.filter(r=>r.s).length,mxr=CL.max(s);return`<div class="row sd txr" onclick="clOpenS('${s.id}')" style="cursor:pointer"><span><b>${dlab(s.d)}</b>${s.m?` <span class="mu">· ${fmt(s.m)}</span>`:''}<br><span class="mu">${sent}/${s.rows.length} zrobionych${mxr!=null?' · max '+gl(mxr):''}</span>${s.inj&&s.inj.trim()?`<br><span class="st-bad">⚠ ${esc(s.inj)}</span>`:''}</span><span class="mu">›</span></div>`}).join('');
 return`${head}${tbadge}<div><div><div class="card"><div class="row" style="margin-bottom:6px"><h3 style="margin:0">Poziom w czasie</h3>${sc}</div>${chart||'<div class="mu">Za mało danych.</div>'}</div><div class="card"><h3>Ile zrobionych na poziom</h3>${bars}</div></div>
 <div><div class="card"><h3>Podsumowanie</h3><div class="finsum"><span>Wejść: <b>${L.length}</b></span><span>Zrobionych boulderów: <b>${tot}</b></span><span>Flashe (1. podejście): <b>${fl}</b></span></div></div>
 ${inj.length?`<div class="card alert"><h3>Urazy i dolegliwości</h3>${inj.map(s=>`<div class="row sd txr" onclick="clOpenS('${s.id}')" style="cursor:pointer"><span>${esc(s.inj)}</span><span class="mu">${dShort(s.d)}</span></div>`).join('')}</div>`:''}
 <div class="card"><h3>Ostatnie wejścia</h3>${list}</div></div></div>`}

function clRead(){if(!cs||!document.getElementById('cl_d'))return;cs.d=gv('cl_d')||cs.d;cs.t=gv('cl_t');cs.m=Math.max(0,parseInt(gv('cl_m'))||0);cs.inj=gv('cl_i');cs.note=gv('cl_n');
 cs.rows=cs.rows.map((r,i)=>({g:parseInt(gv('cr_g'+i)),a:Math.max(1,parseInt(gv('cr_a'+i))||1),s:document.getElementById('cr_s'+i).checked,n:gv('cr_n'+i)}))}
function clOpen(id){const s=id?CL.all().find(x=>x.id==id):null;cs=s?JSON.parse(JSON.stringify(s)):{d:today(),t:'',m:90,rows:[{g:gOpts().find(i=>GR[i][0]=='6A'),a:1,s:true,n:''}],inj:'',note:''};cs._new=!s;clRender()}
function clRender(){const o=gOpts();
 lfModal(`<h3 style="margin-top:0">${cs._new?'Nowe wejście na ściankę':'Wejście na ściankę'}</h3><div class="f"><label>Data<input type="date" id="cl_d" value="${cs.d}"></label><label>Godzina<input type="time" id="cl_t" value="${cs.t||''}"></label><label>Czas (min)<input type="text" id="cl_m" size="5" value="${cs.m||''}"></label></div>
 <div class="mu" style="margin:12px 0 4px;font-size:12px">Boulder: poziom · liczba podejść · zrobiony · notatka</div>
 ${cs.rows.map((r,i)=>`<div class="clr"><div class="f" style="align-items:center"><select id="cr_g${i}">${o.map(k=>`<option value="${k}" ${(gKey(r.g)==GR[k][gsc()])?'selected':''}>${GR[k][gsc()]}</option>`).join('')}</select><input type="text" id="cr_a${i}" size="3" value="${r.a}" inputmode="numeric" title="Liczba podejść"><label class="chk"><input type="checkbox" id="cr_s${i}" ${r.s?'checked':''}> zrobiony</label><span class="sp"></span><button onclick="clRead();cs.rows.splice(${i},1);clRender()" title="Usuń wiersz">✕</button></div><input type="text" id="cr_n${i}" placeholder="notatka" value="${esc(r.n)}" style="width:100%;margin-top:4px"></div>`).join('')}
 <button onclick="clRead();const l=cs.rows[cs.rows.length-1];cs.rows.push({g:l?l.g:5,a:1,s:true,n:''});clRender()">+ Dodaj boulder</button>
 <label style="margin-top:12px;display:flex;flex-direction:column;font-size:12px;color:var(--mu)">Urazy / coś bolało / inne problemy<input type="text" id="cl_i" value="${esc(cs.inj)}" placeholder="np. bolał palec serdeczny"></label>
 <label style="margin-top:8px;display:flex;flex-direction:column;font-size:12px;color:var(--mu)">Notatka<textarea id="cl_n" rows="2">${esc(cs.note)}</textarea></label>
 <div class="f" style="margin-top:14px">${cs._new?'':`<button onclick="clDel()">Usuń</button>`}<span class="sp"></span><button class="pr" onclick="clSave()">Zapisz</button></div>`)}
function clSave(){clRead();if(!cs.d){toast('Podaj datę');return}
 const o={id:cs.id||'c'+uid(),d:cs.d,t:cs.t,m:cs.m,rows:cs.rows,inj:cs.inj.trim(),note:cs.note};
 Object.keys(S).filter(k=>k.startsWith('lf:climb:')).forEach(k=>{S[k]=S[k].filter(x=>x.id!=o.id)});CL.shard(o.d).push(o);lfClose();save();render()}
function clDel(){if(!confirm('Usunąć to wejście?'))return;Object.keys(S).filter(k=>k.startsWith('lf:climb:')).forEach(k=>{S[k]=S[k].filter(x=>x.id!=cs.id)});lfClose();save();render()}

/* ---- suplementy i leki ---- */
const SLOTS=['','Rano','Południe','Wieczór','Do posiłku','Przed snem'];
function hSupp(){const L=SUPP().supp||[],td=today(),days=[...Array(14)].map((_,i)=>addD(td,i-13));
 return`<div class="card"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">Suplementy i leki</h3><button class="pr" onclick="suppEdit()">+ Dodaj</button></div><div class="mu" style="margin-bottom:10px">Lista pojawia się na stronie głównej; odhaczenia zerują się każdego dnia.</div>
 ${L.map(s=>`<div class="row sd txr"><span onclick="suppEdit('${s.id}')" style="flex:1;cursor:pointer"><b>${esc(s.n)}</b>${s.dose?' <span class="mu">· '+esc(s.dose)+'</span>':''}${s.slot?' <span class="mu">· '+esc(s.slot)+'</span>':''}<br><span class="mu" style="font-size:12px">${(s.dows||[]).length==7?'codziennie':(s.dows||[]).map(i=>WD[i]).join(' ')}</span></span><span class="dots" title="Ostatnie 14 dni">${days.map(d=>{const due=(s.dows||[]).includes(dowOf(d)),tk=suppTaken(d,s.id);return`<i class="${due?(tk?'y':'n'):'o'}"></i>`}).join('')}</span></div>`).join('')||'<div class="mu">Brak pozycji.</div>'}</div>`}
function suppEdit(id){const s=id?SUPP().supp.find(x=>x.id==id):{n:'',dose:'',slot:'',dows:[0,1,2,3,4,5,6]};if(!s)return;
 lfModal(`<h3 style="margin-top:0">${id?'Edytuj':'Nowa pozycja'}</h3><div class="f" style="flex-direction:column;align-items:stretch;gap:10px"><label>Nazwa<input type="text" id="su_n" value="${esc(s.n)}"></label><label>Dawka (opcjonalnie)<input type="text" id="su_d" value="${esc(s.dose)}" placeholder="np. 2000 j.m., 1 tabletka"></label>
 <label>Pora<select id="su_s">${SLOTS.map(x=>`<option ${s.slot==x?'selected':''} value="${x}">${x||'— dowolna —'}</option>`).join('')}</select></label>
 <div class="mu" style="font-size:12px">Dni tygodnia</div><div class="chips">${WD.map((w,i)=>`<button class="dw ${(s.dows||[]).includes(i)?'on':''}" data-d="${i}" onclick="this.classList.toggle('on')">${w}</button>`).join('')}</div></div>
 <div class="f" style="margin-top:14px">${id?`<button onclick="suppDel('${id}')">Usuń</button>`:''}<span class="sp"></span><button class="pr" onclick="suppSave('${id||''}')">Zapisz</button></div>`)}
function suppSave(id){const n=gv('su_n').trim(),dows=[...document.querySelectorAll('#lfm .dw.on')].map(b=>+b.dataset.d);if(!n){toast('Podaj nazwę');return}if(!dows.length){toast('Wybierz przynajmniej jeden dzień');return}
 const o={n,dose:gv('su_d').trim(),slot:gv('su_s'),dows},H=SUPP();if(id)Object.assign(H.supp.find(x=>x.id==id),o);else H.supp.push({id:'s'+uid(),...o});lfClose();save();render()}
function suppDel(id){if(!confirm('Usunąć tę pozycję? Historia odhaczeń zostanie, ale pozycja zniknie z listy.'))return;SUPP().supp=SUPP().supp.filter(x=>x.id!=id);lfClose();save();render()}

/* ---- wspinaczka wpięta w edytor zdarzeń ---- */
const clShow=()=>led&&led.cal=='me'&&led.kind=='climb'&&!led.rep&&!(led.sid&&led.scope=='all');
const clDef=()=>({rows:[{g:gOpts().find(i=>GR[i][0]=='6A'),a:1,s:true,n:''}],inj:''});
function clLoad(l,key){const s=key?CL.all().find(x=>x.ek==key):null;l.cl=s?{rows:JSON.parse(JSON.stringify(s.rows)),inj:s.inj||''}:clDef();l.clid=s?s.id:null}
function clEdHtml(){const o=gOpts(),c=led.cl;
 return`<div class="clbox"><div class="tl" style="margin-bottom:6px">Boulder: poziom · podejścia · zrobiony · notatka</div>${c.rows.map((r,i)=>`<div class="clr"><div class="f" style="align-items:center"><select id="cr_g${i}">${o.map(k=>`<option value="${k}" ${(gKey(r.g)==GR[k][gsc()])?'selected':''}>${GR[k][gsc()]}</option>`).join('')}</select><input type="text" id="cr_a${i}" size="3" value="${r.a}" inputmode="numeric" title="Liczba podejść"><label class="chk"><input type="checkbox" id="cr_s${i}" ${r.s?'checked':''}> zrobiony</label><span class="sp"></span><button onclick="lfRead();led.cl.rows.splice(${i},1);lfEdRender()" title="Usuń wiersz">✕</button></div><input type="text" id="cr_n${i}" placeholder="notatka" value="${esc(r.n)}" style="width:100%;margin-top:4px"></div>`).join('')}
 <button onclick="lfRead();const l=led.cl.rows[led.cl.rows.length-1];led.cl.rows.push({g:l?l.g:5,a:1,s:true,n:''});lfEdRender()">+ Dodaj boulder</button>
 <label style="margin-top:10px;display:flex;flex-direction:column;font-size:12px;color:var(--mu)">Urazy / coś bolało / inne problemy<input type="text" id="cl_i" value="${esc(led.cl.inj)}" placeholder="np. bolał palec serdeczny"></label></div>`}
function clReadEd(){if(!led||!led.cl||!document.getElementById('cl_i'))return;led.cl.rows=led.cl.rows.map((r,i)=>({g:parseInt(gv('cr_g'+i)),a:Math.max(1,parseInt(gv('cr_a'+i))||1),s:document.getElementById('cr_s'+i).checked,n:gv('cr_n'+i)}));led.cl.inj=gv('cl_i')}
function clAfterSave(l,kid){if(l.cal!='me'||!kid)return;const had=l.key?CL.all().find(x=>x.ek==l.key):null;
 if(l.kind=='climb'&&l.cl&&l.cl.rows.length&&!l.rep){const o={id:had?had.id:'c'+uid(),ek:kid,d:l.d,t:l.t,m:l.m,rows:l.cl.rows,inj:(l.cl.inj||'').trim(),note:l.nt};
  Object.keys(S).filter(k=>k.startsWith('lf:climb:')).forEach(k=>{S[k]=S[k].filter(x=>x.id!=o.id)});CL.shard(o.d).push(o);
  if(o.rows.some(r=>r.s)&&!l.key)lfDoneMap(l.d)[kid]=1}
 else if(had){Object.keys(S).filter(k=>k.startsWith('lf:climb:')).forEach(k=>S[k].forEach(x=>{if(x.id==had.id)x.ek=''}))}}
function clOpenS(id){const s=CL.all().find(x=>x.id==id);if(s&&s.ek&&evs(s.d,s.d,'me').some(e=>e.key==s.ek))lfEdit(s.ek,s.d);else clOpen(id)}

/* ---- cele tygodniowe: treningi ---- */
function meTgt(){const t=SUPP().tgt||{};lfModal(`<h3 style="margin-top:0">Cele tygodniowe</h3><div class="mu" style="margin-bottom:10px">Ile jednostek danego rodzaju w tygodniu (0 = bez celu).</div><div class="f" style="flex-direction:column;align-items:stretch;gap:8px">${Object.entries(TYPES.me).map(([k,v])=>`<label style="flex-direction:row;align-items:center;justify-content:space-between"><span><i class="dot" style="background:${v[1]}"></i> ${v[0]}</span><input type="text" id="mt_${k}" size="3" value="${t[k]||0}"></label>`).join('')}</div><div class="f" style="margin-top:14px"><span class="sp"></span><button class="pr" onclick="meTgtSave()">Zapisz</button></div>`)}
function meTgtSave(){const H=SUPP();H.tgt={};Object.keys(TYPES.me).forEach(k=>{const v=parseInt(gv('mt_'+k));if(v>0)H.tgt[k]=Math.min(v,50)});lfClose();save();render()}

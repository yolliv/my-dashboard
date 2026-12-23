/* my-dashboard — Biologia (matura, zakres rozszerzony): przygotowanie do nauki + biologiczny styl strony.
   Tylko wyświetlanie i powtórki: tematy, statusy i notatki zostają w S.syl.bio / S.notes (bez zmian);
   fiszki „z pamięci” zapisują postęp w S['lf:bio:cards'] (synchronizowane jak lf:*). Dotyczy wyłącznie przedmiotu „bio”. */
const BIOG=[['Chemia życia i komórka',[1,2,3,4],'🧪'],['Różnorodność organizmów',[5,6,7,8,9,10,11],'🌿'],['Genetyka i biotechnologia',[12,13,14,15],'🧬'],['Ewolucja i ekologia',[16,17,18],'🌍']];
const BIOI={1:'🧪',2:'🔬',3:'⚡',4:'🧫',5:'🌳',6:'🦠',7:'🍄',8:'💧',9:'🌿',10:'🦎',11:'🫀',12:'☣️',13:'🧬',14:'🌱',15:'✂️',16:'🦴',17:'🌍',18:'🦋'};
const ROM={I:1,V:5,X:10};const romNum=r=>{let n=0;for(let i=0;i<r.length;i++){const a=ROM[r[i]],b=ROM[r[i+1]]||0;n+=a<b?-a:a}return n};
const bioNo=x=>{const m=/^([IVX]+)\./.exec(x.n||'');return m?romNum(m[1]):0};
const bioName=x=>(x.n||'').replace(/^[IVX]+\.\s*/,'');
const BIOS={q:[],i:0,sh:0,ok:0,n:0,on:0};
const BIOC=()=>LF.ref('bio','cards',{});
const bioAll=()=>(S.syl.bio||[]).flatMap(x=>x.t.map(t=>({t,x})));
const bioAgo=t=>t.d?Math.max(0,Math.round((pd(today())-pd(t.d))/864e5)):null;
/* ---- ilustracje (SVG generowane w JS, ustawiane jako zmienne CSS) ---- */
(function(){const enc=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")',c='#fff';
 const svg=(vb,body,col)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 const leaf=`<path d="M40 188C66 142 96 94 150 24"/><path d="M68 134C44 134 30 118 28 96 50 98 66 112 68 134Z"/><path d="M92 98C68 100 52 84 50 62 72 62 90 76 92 98Z"/><path d="M120 62C98 64 82 50 80 30 100 30 118 42 120 62Z"/><path d="M78 140C102 134 124 142 134 162 112 166 90 160 78 140Z"/><path d="M104 102C128 96 148 104 158 124 136 130 116 122 104 102Z"/><path d="M130 66C152 60 170 68 178 88 158 94 140 86 130 66Z"/>`;
 let a='',b='',r='';for(let i=0;i<=60;i++){const y=8+i*4.7,t=i/60*3.2*Math.PI*2,x1=50+30*Math.sin(t),x2=50-30*Math.sin(t);a+=(i?'L':'M')+x1.toFixed(1)+' '+y.toFixed(1);b+=(i?'L':'M')+x2.toFixed(1)+' '+y.toFixed(1);if(i%3==0&&Math.abs(Math.sin(t))>.35)r+=`M${x1.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y.toFixed(1)}`}
 const dna=`<path d="${a}"/><path d="${b}"/><path d="${r}" stroke-width="1.6"/>`;
 const cell=`<path d="M100 14C150 8 190 40 188 96 186 152 148 190 98 188 46 186 10 150 14 98 16 50 52 18 100 14Z"/><circle cx="96" cy="94" r="28"/><circle cx="100" cy="90" r="9"/><ellipse cx="146" cy="58" rx="17" ry="9" transform="rotate(30 146 58)"/><path d="M134 54c6 6 10 6 16 2"/><ellipse cx="50" cy="132" rx="17" ry="9" transform="rotate(-25 50 132)"/><path d="M40 134c6-6 10-6 16-2"/><ellipse cx="144" cy="146" rx="15" ry="8" transform="rotate(-20 144 146)"/><path d="M60 62c10-10 20 4 30-6M52 78c10-10 20 4 30-6"/><circle cx="150" cy="110" r="2.5"/><circle cx="160" cy="124" r="2.5"/><circle cx="62" cy="108" r="2.5"/>`;
 const bone=`<g fill="${c}" fill-opacity=".9" stroke="none"><rect x="40" y="25" width="140" height="22" rx="10"/><circle cx="34" cy="22" r="15"/><circle cx="34" cy="50" r="15"/><circle cx="186" cy="22" r="15"/><circle cx="186" cy="50" r="15"/></g>`;
 const st=document.createElement('style');st.textContent=`:root{--bio-leaf:${enc(svg('0 0 200 200',leaf,c))};--bio-dna:${enc(svg('0 0 100 300',dna,c))};--bio-cell:${enc(svg('0 0 200 200',cell,c))};--bio-bone:${enc(svg('0 0 220 72',bone,c))}}`;document.head.appendChild(st)})();
/* ---- styl: klasa na <body> tylko na stronach biologii ---- */
const isBioPage=()=>sub=='bio'&&(tab=='subj'||tab=='topic'||tab=='epoka');
{const r=render;render=function(){document.body.classList.toggle('bio-theme',isBioPage());return r.apply(this,arguments)}}
/* ---- co powtórzyć / czego jeszcze nie ruszałem ---- */
function bioDue(){const L=bioAll().filter(o=>o.t.st>=1&&o.t.st<4).map(o=>{const ago=bioAgo(o.t),sc=(o.t.st==2?1000:0)+(o.t.st==3?(ago!=null&&ago>=14?400+ago:0):200)+(o.t.hard?50:0)+(ago||0);return{...o,ago,sc}}).filter(o=>o.t.st==2||o.ago==null||o.ago>=(o.t.st==3?14:5));
 return L.sort((a,b)=>b.sc-a.sc)}
const bioNext=()=>bioAll().filter(o=>o.t.st==0).sort((a,b)=>(b.t.hard?1:0)-(a.t.hard?1:0)||(b.t.pr=='wysoki')-(a.t.pr=='wysoki')).slice(0,4);
/* ---- fiszki „z pamięci” ---- */
function bioStart(){const C=BIOC(),td=today(),all=bioAll().filter(o=>(o.t.z||[]).length);let pool=all.filter(o=>o.t.st>=1);if(!pool.length)pool=all;
 const due=pool.filter(o=>!C[o.t.id]||C[o.t.id].due<=td);for(let i=due.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[due[i],due[j]]=[due[j],due[i]]}
 BIOS.on=1;BIOS.q=due.slice(0,10);BIOS.i=0;BIOS.sh=0;BIOS.ok=0;BIOS.n=due.length;render()}
function bioRate(good){const o=BIOS.q[BIOS.i];if(!o)return;const C=BIOC(),r=C[o.t.id]||{box:0};
 if(good){r.box=Math.min(5,(r.box||0)+1);r.due=addD(today(),EPINT[r.box]);BIOS.ok++}else{r.box=0;r.due=today();if(BIOS.q.length<20)BIOS.q.push(o)}
 C[o.t.id]=r;BIOS.i++;BIOS.sh=0;save();render()}
function bioPractice(){const o=BIOS.q[BIOS.i],C=BIOC(),td=today();
 const pool=bioAll().filter(x=>(x.t.z||[]).length),known=pool.filter(x=>C[x.t.id]&&C[x.t.id].box>=3).length,left=pool.filter(x=>x.t.st>=1&&(!C[x.t.id]||C[x.t.id].due<=td)).length;
 const stat=`<div class="mu" style="margin-top:8px;font-size:12px">Opanowane z pamięci: ${known}/${pool.length} · do powtórki dziś: ${left}</div>`;
 if(!BIOS.on)return`<div class="mu" style="margin:6px 0 10px">Aktywne przypominanie: najpierw próbujesz wyjaśnić temat z pamięci, dopiero potem sprawdzasz zakres. Karty wracają po 1, 3, 7, 21 i 60 dniach.</div><button class="pr" onclick="bioStart()">▶ Zacznij serię</button>${stat}`;
 if(!o){const done=BIOS.i>0;return`<div class="bio-q">${done?`Koniec serii 🌱<br><span class="mu">Umiem: ${BIOS.ok} z ${BIOS.i}</span>`:'Na dziś nie ma kart do powtórki 🌱<br><span class="mu">Zmień status tematów na „w trakcie” lub „opanowany”, a pojawią się tutaj.</span>'}</div><div class="f"><button class="pr" onclick="bioStart()">Nowa seria</button><button onclick="BIOS.on=0;render()">Zamknij</button></div>${stat}`}
 const t=o.t;return`<div class="mu" style="font-size:12px">Karta ${BIOS.i+1} z ${BIOS.q.length} · ${esc(bioName(o.x))}</div><div class="bio-q">Wyjaśnij z pamięci:<br><b>${esc(t.n)}</b><div class="mu" style="font-size:13px;margin-top:4px">punktów zakresu: ${(t.z||[]).length}</div></div>
 ${BIOS.sh?`<ul class="bio-a">${(t.z||[]).map(z=>`<li>${esc(z)}</li>`).join('')}</ul><div class="f"><button class="pr" onclick="bioRate(1)">✓ Umiem</button><button onclick="bioRate(0)">↻ Jeszcze raz</button><button class="ghost" onclick="NT.open('${t.id}')">📝 Notatki</button></div>`:`<div class="f"><button class="pr" onclick="BIOS.sh=1;render()">Pokaż zakres</button><button class="ghost" onclick="BIOS.on=0;render()">Zakończ</button></div>`}${stat}`}
/* ---- widok ---- */
const BIOD={sec:null};
function bioOpen(id){xp[id]=true;BIOD.sec=id;render();scrollTo(0,0)}
function bioClose(){BIOD.sec=null;render();scrollTo(0,0)}
{const g=goTopicList;goTopicList=function(id){if(sub!='bio'){const w=NT.subjOf(id);if(w&&w.k=='bio')BIOD.sec=w.sec.id}else{const w=NT.subjOf(id);if(w)BIOD.sec=w.sec.id}return g(id)}}
function bioHero(){const all=bioAll(),n=all.length,um=all.filter(o=>o.t.st==4).length,wt=all.filter(o=>o.t.st>=1&&o.t.st<4).length,due=bioDue().length,pc=n?Math.round(all.reduce((a,o)=>a+(MW[o.t.st]||0),0)/n*100):0;
 const ex=(S.exams||[]).filter(e=>e.subj=='bio'&&e.date>=today()).sort((a,b)=>a.date<b.date?-1:1)[0],dl=ex?Math.max(0,Math.round((pd(ex.date)-pd(today()))/864e5)):null,left=n-um;
 const pace=dl!=null&&left?Math.ceil(left/Math.max(1,dl/7)):null;
 return`<div class="bio-hero"><div class="bio-art"><i class="a-leaf"></i><i class="a-dna"></i><i class="a-cell"></i><i class="a-bone"></i></div>
  <div class="bio-hl"><span class="bio-kick">MATURA · ZAKRES ROZSZERZONY</span><h2>Biologia</h2>
  <div class="bio-chips"><span><b>${um}</b>/${n} opanowane</span><span><b>${wt}</b> w trakcie</span><span><b>${due}</b> do powtórki</span>${dl!=null?`<span>egzamin za <b>${dl}</b> dni${pace?` · ok. <b>${pace}</b> tem./tydz.`:''}</span>`:''}</div></div></div>`}
function bioMap(){const S_=S.syl.bio||[],by=Object.fromEntries(S_.map(x=>[bioNo(x),x]));
 return`<div class="card bio-map"><div class="row"><b>Mapa działów</b><span class="mu" style="font-size:12px">kliknij, żeby przejść do tematów</span></div>${BIOG.map(([g,ns,ic])=>{const xs=ns.map(i=>by[i]).filter(Boolean);if(!xs.length)return'';
  return`<div class="bio-g"><div class="bio-gh"><span>${ic}</span>${esc(g)}</div><div class="bio-grid">${xs.map(x=>{const pc=prog(x.t),um=x.t.filter(t=>t.st==4).length;return`<button class="bio-c" onclick="bioOpen('${x.id}')" style="--p:${pc}"><span class="bio-ci">${BIOI[bioNo(x)]||'🌱'}</span><span class="bio-cn"><em>${bioNo(x)}.</em> ${esc(bioName(x))}</span><span class="bio-cb"><i style="width:${pc}%"></i></span><small>${um}/${x.t.length} umiem · ${pc}%</small></button>`}).join('')}</div></div>`}).join('')}</div>`}
function bioBoard(){const due=bioDue().slice(0,6),nx=bioNext();
 const row=o=>`<div class="bio-r" onclick="goTopicList('${o.t.id}')"><span class="bio-dot s${o.t.st}"></span><div><b>${esc(o.t.n)}</b><span class="mu">${esc(bioName(o.x))} · ${MS[o.t.st]}${o.ago!=null?' · '+(o.ago==0?'dziś':o.ago+' dni temu'):''}</span></div></div>`;
 return`<div class="bio-two"><div class="card"><b>Do powtórki</b><div class="mu" style="font-size:12px;margin:2px 0 6px">tematy „wymaga powtórki” oraz te, których dawno nie ruszałeś</div>${due.length?due.map(row).join(''):'<div class="mu" style="padding:8px 0">Na razie nic nie czeka na powtórkę 🌱</div>'}
  ${nx.length?`<div class="mu" style="font-size:12px;margin:12px 0 2px">Do rozpoczęcia</div>${nx.map(o=>row({...o,ago:null})).join('')}`:''}</div>
  <div class="card"><b>Ćwicz z pamięci</b>${bioPractice()}</div></div>`}
{const b=subjV;subjV=function(){const h=b();if(sub!='bio')return h;
 try{const d=document.createElement('div');d.innerHTML=h;const kids=[...d.children],i=kids.findIndex(k=>k.classList.contains('snote'));if(i<0||!kids[i+1])throw 0;
  const before=kids.slice(0,i),sn=kids[i],pr=kids[i+1],rest=kids.slice(i+2);
  rest.forEach(c=>{const r=c.querySelector(':scope>.row[onclick^="xp["]');if(r){const m=/xp\['([^']+)'\]/.exec(r.getAttribute('onclick'));if(m)c.id='sec_'+m[1]}});
  if(BIOD.sec){const x=(S.syl.bio||[]).find(y=>y.id==BIOD.sec),el=rest.find(c=>c.id=='sec_'+BIOD.sec);
   if(x&&el){const pc=prog(x.t),um=x.t.filter(t=>t.st==4).length;
    const L=S.syl.bio||[],k=L.indexOf(x),pv=L[k-1],nx=L[k+1],ar=(o,c,t)=>o?`<button class="wn-b" title="${esc(o.n)}" onclick="bioOpen('${o.id}')">${t}</button>`:`<button class="wn-b" disabled>${t}</button>`;
    return before.map(y=>y.outerHTML).join('')+`<div class="bio-sech"><button onclick="bioClose()">← Wszystkie działy</button><span class="bio-nav">${ar(pv,0,'‹')}<small class="mu">${k+1}/${L.length}</small>${ar(nx,0,'›')}</span></div>`+el.outerHTML}BIOD.sec=null}
  return before.map(x=>x.outerHTML).join('')+bioHero()+`<div class="pol-top">${pr.outerHTML}${sn.outerHTML}</div>`+bioMap()+bioBoard()}
 catch(e){return h}}}

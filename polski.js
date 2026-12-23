/* my-dashboard — Język polski (matura, poziom podstawowy): ciepły styl „księgarnia/archiwum”, mapa działów i widok działu.
   „SK” to wspólny zestaw funkcji (hero, mapa działów, widok działu ze strzałkami, plansza „do powtórki”), z którego korzystają kolejne przedmioty.
   Tylko wyświetlanie: tematy, statusy, lektury i notatki zostają w S.syl / S.notes / lektury bez zmian. */
const SK={sec:{},cfg:{}};
SK.cfg.pol={cls:'pol-theme',kick:'MATURA · POZIOM PODSTAWOWY',title:'Język polski',icons:{pols0:'📜',pols1:'✒️',pols2:'📝',pols3:'🔎',lek:'📚'},hero:'pol'};
const skAll=k=>(S.syl[k]||[]).flatMap(x=>x.t.map(t=>({t,x})));
const skAgo=t=>t.d?Math.max(0,Math.round((pd(today())-pd(t.d))/864e5)):null;
function skDue(k){return skAll(k).filter(o=>o.t.st>=1&&o.t.st<4).map(o=>{const ago=skAgo(o.t),sc=(o.t.st==2?1000:0)+(o.t.st==3?(ago!=null&&ago>=14?400+ago:0):200)+(o.t.hard?50:0)+(ago||0);return{...o,ago,sc}}).filter(o=>o.t.st==2||o.ago==null||o.ago>=(o.t.st==3?14:5)).sort((a,b)=>b.sc-a.sc)}
const skNext=k=>skAll(k).filter(o=>o.t.st==0).sort((a,b)=>(b.t.hard?1:0)-(a.t.hard?1:0)||(b.t.pr=='wysoki')-(a.t.pr=='wysoki')).slice(0,4);
const skName=x=>(x.n||'').replace(/^[IVX]+\.\s*/,'');
/* ilustracje (SVG → zmienne CSS) */
(function(){const enc=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")',c='#fff';
 const svg=(vb,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
 const books='<rect x="26" y="142" width="148" height="30" rx="4"/><path d="M42 142v30M158 142v30M60 157h80"/><g transform="rotate(-3 100 124)"><rect x="38" y="108" width="124" height="30" rx="4"/><path d="M54 108v30M146 108v30M72 123h56"/></g><g transform="rotate(2 100 92)"><rect x="48" y="74" width="104" height="30" rx="4"/><path d="M64 74v30M136 74v30M82 89h36"/></g><path d="M100 70c-6-14 6-24 0-36"/>';
 const book='<path d="M100 56C80 40 48 38 20 48V154C48 144 80 146 100 162 120 146 152 144 180 154V48C152 38 120 40 100 56Z"/><path d="M100 56V162"/><path d="M36 70c18-4 38-3 54 5M36 92c18-4 38-3 54 5M36 114c18-4 38-3 54 5M164 70c-18-4-38-3-54 5M164 92c-18-4-38-3-54 5M164 114c-18-4-38-3-54 5"/>';
 const quill='<path d="M176 16C112 26 70 78 54 152 100 142 154 100 176 16Z"/><path d="M54 152L26 190"/><path d="M68 124C102 102 134 72 156 38"/><path d="M92 132c18-2 34-10 46-22"/>';
 const scroll='<rect x="42" y="38" width="116" height="124" rx="6"/><ellipse cx="42" cy="100" rx="11" ry="62"/><ellipse cx="158" cy="100" rx="11" ry="62"/><path d="M62 68h78M62 90h78M62 112h58M62 134h70"/>';
 const st=document.createElement('style');st.textContent=`:root{--pol-books:${enc(svg('0 0 200 200',books))};--pol-book:${enc(svg('0 0 200 200',book))};--pol-quill:${enc(svg('0 0 200 200',quill))};--pol-scroll:${enc(svg('0 0 200 200',scroll))}}`;document.head.appendChild(st)})();
/* klasa motywu na <body> */
const isPolPage=()=>sub=='pol'&&(tab=='subj'||tab=='topic'||tab=='epoka');
{const r=render;render=function(){document.body.classList.toggle('pol-theme',isPolPage());return r.apply(this,arguments)}}
/* hero, mapa, plansza */
function skHero(k,chips){const c=SK.cfg[k],all=skAll(k),n=all.length,um=all.filter(o=>o.t.st==4).length,wt=all.filter(o=>o.t.st>=1&&o.t.st<4).length,due=skDue(k).length;
 const ex=(S.exams||[]).filter(e=>e.subj==k&&e.date>=today()).sort((a,b)=>a.date<b.date?-1:1)[0],dl=ex?Math.max(0,Math.round((pd(ex.date)-pd(today()))/864e5)):null,left=n-um,pace=dl!=null&&left?Math.ceil(left/Math.max(1,dl/7)):null;
 return`<div class="bio-hero sk-hero ${c.hero}"><div class="bio-art sk-art"><i class="a-b1"></i><i class="a-b2"></i><i class="a-b3"></i><i class="a-b4"></i></div>
  <div class="bio-hl"><span class="bio-kick">${esc(c.kick)}</span><h2>${esc(c.title)}</h2>
  <div class="bio-chips"><span><b>${um}</b>/${n} opanowane</span><span><b>${wt}</b> w trakcie</span><span><b>${due}</b> do powtórki</span>${chips||''}${dl!=null?`<span>egzamin za <b>${dl}</b> dni${pace?` · ok. <b>${pace}</b> tem./tydz.`:''}</span>`:''}</div></div></div>`}
function skTile(k,x){const c=SK.cfg[k],pc=prog(x.t),um=x.t.filter(t=>t.st==4).length;
 return`<button class="bio-c" onclick="skOpen('${k}','${x.id}')" style="--p:${pc}"><span class="bio-ci">${c.icons[x.id]||'📖'}</span><span class="bio-cn">${esc(x.n)}</span><span class="bio-cb"><i style="width:${pc}%"></i></span><small>${um}/${x.t.length} umiem · ${pc}%</small></button>`}
function skMap(k,title,extra){const c=SK.cfg[k],L=S.syl[k]||[],by=Object.fromEntries(L.map(x=>[x.id,x]));
 const head=`<div class="row"><b>${esc(title)}</b><span class="mu" style="font-size:12px">kliknij, żeby otworzyć</span></div>`;
 if(c.groups)return`<div class="card bio-map">${head}${c.groups.map(([g,ic,ids])=>{const xs=ids.map(i=>by[i]).filter(Boolean);return xs.length?`<div class="bio-g"><div class="bio-gh"><span>${ic}</span>${esc(g)}</div><div class="bio-grid">${xs.map(x=>skTile(k,x)).join('')}</div></div>`:''}).join('')}</div>`;
 return`<div class="card bio-map">${head}<div class="bio-grid" style="margin-top:10px">${L.map(x=>skTile(k,x)).join('')+(extra||'')}</div></div>`}
function skBoard(k){const due=skDue(k).slice(0,6),nx=skNext(k);
 const row=o=>`<div class="bio-r" onclick="goTopicList('${o.t.id}')"><span class="bio-dot s${o.t.st}"></span><div><b>${esc(o.t.n)}</b><span class="mu">${esc(skName(o.x))} · ${MS[o.t.st]}${o.ago!=null?' · '+(o.ago==0?'dziś':o.ago+' dni temu'):''}</span></div></div>`;
 return`<div class="card"><b>Do powtórki</b><div class="mu" style="font-size:12px;margin:2px 0 6px">tematy „wymaga powtórki” oraz te, których dawno nie ruszałeś</div>${due.length?due.map(row).join(''):'<div class="mu" style="padding:8px 0">Na razie nic nie czeka na powtórkę</div>'}${nx.length?`<div class="mu" style="font-size:12px;margin:12px 0 2px">Do rozpoczęcia</div>${nx.map(o=>row({...o,ago:null})).join('')}`:''}</div>`}
const skIds=k=>[...(S.syl[k]||[]).map(x=>x.id),...(SK.cfg[k].extraIds||[])];
function skOpen(k,id){SK.sec[k]=id;xp[id]=true;render();scrollTo(0,0)}
function skClose(k){SK.sec[k]=null;render();scrollTo(0,0)}
function skNav(k,id,names){const ids=skIds(k),i=ids.indexOf(id),ar=(j,t)=>ids[j]?`<button class="wn-b" title="${esc(names[ids[j]]||'')}" onclick="skOpen('${k}','${ids[j]}')">${t}</button>`:`<button class="wn-b" disabled>${t}</button>`;
 return`<div class="bio-sech"><button onclick="skClose('${k}')">← Wszystkie działy</button><span class="bio-nav">${ar(i-1,'‹')}<small class="mu">${i+1}/${ids.length}</small>${ar(i+1,'›')}</span></div>`}
{const g=goTopicList;goTopicList=function(id){const w=NT.subjOf(id);if(w&&w.k=='pol')SK.sec.pol=w.sec.id;return g(id)}}
/* strona „Język polski” */
SK.cfg.pol.extraIds=['lek'];
{const b=subjV;subjV=function(){const h=b();if(sub!='pol')return h;
 try{const d=document.createElement('div');d.innerHTML=h;const kids=[...d.children],it=kids.findIndex(x=>x.classList.contains('pol-top')),pg=d.querySelector('.polgrid'),ep=kids.find(x=>x.classList.contains('ep-wrap'));
  if(it<0||!pg||!ep)throw 0;const left=pg.children[0],lek=pg.children[1];if(!left||!lek)throw 0;
  const lc=[...left.children],cur=lc.find(c=>c.classList.contains('card')&&!c.querySelector(':scope>.row[onclick^="xp["]')&&!c.classList.contains('snote')),secs=lc.filter(c=>c.querySelector(':scope>.row[onclick^="xp["]'));
  secs.forEach(c=>{const m=/xp\['([^']+)'\]/.exec(c.querySelector(':scope>.row').getAttribute('onclick'));if(m)c.id='sec_'+m[1]});
  const before=kids.slice(0,it),top=kids[it],names=Object.fromEntries((S.syl.pol||[]).map(x=>[x.id,x.n]));names.lek='Lektury do matury';
  const mm=/Przeczytane (\d+) z (\d+)/.exec(lek.innerHTML||''),rd=mm?+mm[1]:0,tot=mm?+mm[2]:0;
  const cs=SK.sec.pol;
  if(cs){const el=cs=='lek'?lek:secs.find(c=>c.id=='sec_'+cs);
   if(el)return before.map(x=>x.outerHTML).join('')+skNav('pol',cs,names)+`<div class="${cs=='lek'?'sk-lek':''}">${el.outerHTML}</div>`;SK.sec.pol=null}
  const lekTile=`<button class="bio-c" onclick="skOpen('pol','lek')" style="--p:${tot?Math.round(rd/tot*100):0}"><span class="bio-ci">📚</span><span class="bio-cn">Lektury do matury</span><span class="bio-cb"><i style="width:${tot?Math.round(rd/tot*100):0}%"></i></span><small>przeczytane ${rd}/${tot}</small></button>`;
  return before.map(x=>x.outerHTML).join('')+skHero('pol',tot?`<span><b>${rd}</b>/${tot} lektur</span>`:'')+top.outerHTML+ep.outerHTML+skMap('pol','Działy materiału',lekTile)+`<div class="bio-two">${skBoard('pol')}${cur?cur.outerHTML:''}</div>`}
 catch(e){return h}}}

/* prosta strona przedmiotu (notatka, postęp, „aktualnie się uczę”, lista działów) → hero + mapa + widok działu */
function skPlain(k,h,o){o=o||{};try{const d=document.createElement('div');d.innerHTML=h;const kids=[...d.children],i=kids.findIndex(x=>x.classList.contains('snote'));if(i<0||!kids[i+1])throw 0;
  const sn=kids[i],pr=kids[i+1],rest=kids.slice(i+2),before=kids.slice(0,i),secs=rest.filter(c=>c.querySelector&&c.querySelector(':scope>.row[onclick^="xp["]')),cur=rest.find(c=>c.classList.contains('card')&&!secs.includes(c));
  secs.forEach(c=>{const m=/xp\['([^']+)'\]/.exec(c.querySelector(':scope>.row').getAttribute('onclick'));if(m)c.id='sec_'+m[1]});
  const names=Object.fromEntries((S.syl[k]||[]).map(x=>[x.id,x.n])),cs=SK.sec[k];
  if(cs){const el=secs.find(c=>c.id=='sec_'+cs);if(el)return before.map(x=>x.outerHTML).join('')+skNav(k,cs,names)+el.outerHTML;SK.sec[k]=null}
  return before.map(x=>x.outerHTML).join('')+skHero(k)+`<div class="pol-top">${pr.outerHTML}${sn.outerHTML}</div>`+skMap(k,o.title||'Działy materiału')+(o.mid?o.mid():'')+`<div class="bio-two">${skBoard(k)}${cur?cur.outerHTML:''}</div>`}
 catch(e){return h}}
{const g=goTopicList;goTopicList=function(id){const w=NT.subjOf(id);if(w&&SK.cfg[w.k]&&w.k!='pol')SK.sec[w.k]=w.sec.id;return g(id)}}

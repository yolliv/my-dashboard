/* ===== podsumowanie.js — podsumowanie tygodnia (cały weekend na pulpicie + w menu ⋯ zawsze) =====
   Liczone z istniejących danych. Jedyny nowy zapis: ocena i notatka tygodnia w S['lf:wrev'] {poniedziałek:{r,n}}. */
const WREV=()=>LF.ref('wrev','',{});
const wsEnd=e=>e.kind!='tutor'&&!evDone(e)&&(e.d<today()||(e.d==today()&&t2m(e.t)+e.m<=nowM()));
const isWeekend=()=>dowOf(today())>=5;
function wsData(ws){const we=addD(ws,6),t=today(),days=[...Array(7)].map((_,i)=>addD(ws,i)),all=evs(ws,we,'*').filter(e=>e.kind!='tutor');
 const per=days.map((d,i)=>{const E=all.filter(e=>e.d==d),su=d<=t?suppDue(d):[];return{d,n:WD[i],done:E.filter(evDone).length+su.filter(s=>suppTaken(d,s.id)).length,total:E.length+su.length}});
 const done=per.reduce((a,x)=>a+x.done,0),total=per.reduce((a,x)=>a+x.total,0),best=[...per].sort((a,b)=>b.done-a.done)[0];
 return{ws,we,all,per,done,total,pct:total?Math.round(done/total*100):0,best:best&&best.done?best:null,missed:all.filter(wsEnd)}}
function wsRing(p){const r=22,c=2*Math.PI*r;return`<svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="${p==100?'var(--gr)':'var(--ac)'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 28 28)"/><text x="28" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="var(--tx)">${p}%</text></svg>`}
function wsBanner(){const ws=wsOf(today()),D=wsData(ws),st=wk(ws),cl=evs(ws,addD(ws,6),'me').filter(evDone).length,cd=evs(ws,addD(ws,6),'dog').filter(e=>isDogTrain(e.kind)&&evDone(e)).length;
 return`<div class="wsban"><div class="wsring">${wsRing(D.pct)}</div><div style="flex:1;min-width:0"><div class="tl">Podsumowanie tygodnia</div><div style="margin-top:2px"><b>${D.done}</b> z ${D.total} zadań · nauka <b>${fmt(st.total)}</b> · moje treningi <b>${cl}</b> · treningi psa <b>${cd}</b>${D.best?` · najlepszy dzień: <b>${D.best.n}</b>`:''}</div></div><button class="pr" onclick="wsOpen()">Zobacz</button></div>`}

function wsOpen(ws){ws=ws||wsOf(today());window.wsCur=ws;lfModal(wsHtml(ws),true)}
function wsRate(ws,n){const R=WREV();R[ws]=R[ws]||{r:0,n:''};R[ws].n=gv('ws_n')||R[ws].n;R[ws].r=R[ws].r==n?0:n;save();wsOpen(ws)}
function wsNote(ws){const R=WREV();R[ws]=R[ws]||{r:0,n:''};R[ws].n=gv('ws_n');save()}
function wsHtml(ws){const D=wsData(ws),we=D.we,t=today(),cur=ws==wsOf(t),R=WREV()[ws]||{r:0,n:''},prev=wsData(addD(ws,-7)),dd=D.pct-prev.pct;
 const lab=`${pd(ws).getDate()} ${MON[pd(ws).getMonth()].slice(0,3)} – ${pd(we).getDate()} ${MON[pd(we).getMonth()].slice(0,3)}`;
 const hd=`<div class="f" style="margin-bottom:12px;padding-right:36px;gap:10px"><button onclick="wsOpen('${addD(ws,-7)}')">←</button>${cur?'':`<button onclick="wsOpen('${addD(ws,7)}')">→</button>`}<h3 style="margin:0">Podsumowanie tygodnia · ${lab}</h3></div>`;
 const top=`<div class="wsx"><div class="wsring big">${wsRing(D.pct)}</div><div><div style="font-size:16px"><b>${D.done} z ${D.total}</b> zadań wykonanych</div><div class="mu">${prev.total?`${dd>=0?'▲ +':'▼ '}${dd} pp względem poprzedniego tygodnia`:''}${D.best?` · najlepszy dzień: ${D.best.n} (${D.best.done})`:''}</div><div class="wsdays">${D.per.map(x=>`<div title="${x.n}: ${x.done}/${x.total}"><i style="height:${x.total?Math.max(6,x.done/x.total*34):3}px;opacity:${x.total?1:.3}"></i><small>${x.n}</small></div>`).join('')}</div></div></div>`;
 /* nauka */
 const st=wk(ws),g=goals(ws),rows=SUBJ.filter(x=>g[x[0]]||st.by[x[0]]).map(x=>{const id=x[0],a=st.by[id]||0,G=g[id]||0,p=G?Math.min(100,a/G*100):0;return`<div class="wr"><div class="row"><span><i class="dot" style="background:${COL[id]}"></i> ${x[1]}</span><span class="mu"><b style="color:var(--tx)">${fmt(a)}</b>${G?' / '+fmt(G):''}</span></div><div class="wbar"><i style="width:${p}%;background:${COL[id]}"></i></div></div>`}).join('');
 const sNau=`<div class="wsec"><h4>Nauka</h4>${rows||'<div class="mu">Brak sesji ani celów w tym tygodniu.</div>'}<div class="mu" style="font-size:12px">Razem ${fmt(st.total)}${st.read?' · lektura '+fmt(st.read):''} · ${st.count} sesji</div></div>`;
 /* treningi + wspinaczka */
 const cs=CL.all().filter(s=>s.d>=ws&&s.d<=we),doneCl=evs(ws,we,'me').filter(e=>e.kind=='climb'&&evDone(e)).length,mx=cs.map(CL.max).filter(x=>x!=null),sent=cs.reduce((a,s)=>a+s.rows.filter(r=>r.s).length,0),inj=cs.filter(s=>s.inj&&s.inj.trim()),tr=CL.trend();
 const sTr=`<div class="wsec"><h4>Moje treningi</h4>${weekCard('me',ws,SUPP().tgt||{}).replace('<div class="card">','<div>')}${cs.length?`<div class="finsum" style="margin-top:6px"><span>Wspinaczka: <b>${cs.length}</b> ${cs.length==1?'sesja':'sesje'} z zapisanymi boulderami</span>${doneCl!=cs.length?`<span title="Jednostki „Wspinaczka” oznaczone jako zrobione w kalendarzu">zrobione jednostki: <b>${doneCl}</b></span>`:''}<span>boulderów zrobionych: <b>${sent}</b></span>${mx.length?`<span>najtrudniejszy: <b>${gl(Math.max(...mx))}</b></span>`:''}${tr?`<span class="${TRN[tr.dir][2]}">${TRN[tr.dir][0]} ${TRN[tr.dir][1]}</span>`:''}</div>`:''}${inj.length?`<div class="st-bad" style="font-size:13px;margin-top:6px">⚠ ${inj.map(s=>dShort(s.d)+': '+esc(s.inj)).join(' · ')}</div>`:''}</div>`;
 /* pies */
 const dg=DOG.d(),vets=dg.vet.filter(v=>v.d>=ws&&v.d<=we),sPi=`<div class="wsec"><h4>Pies${dg.name?' · '+esc(dg.name):''}</h4>${weekCard('dog',ws,dg.tgt).replace('<div class="card">','<div>')}${vets.length?`<div class="mu" style="font-size:13px">Weterynarz: ${vets.map(v=>esc(v.why||'wizyta')+' ('+dShort(v.d)+')').join(', ')}</div>`:''}</div>`;
 /* suplementy */
 const su=(SUPP().supp||[]).map(s=>{const days=D.per.filter(x=>x.d<=t&&(s.dows||[]).includes(dowOf(x.d)));const tk=days.filter(x=>suppTaken(x.d,s.id)).length;return`<div class="row sd"><span><b>${esc(s.n)}</b></span><span class="dots">${D.per.map(x=>{const due=(s.dows||[]).includes(dowOf(x.d))&&x.d<=t;return`<i class="${due?(suppTaken(x.d,s.id)?'y':'n'):'o'}"></i>`}).join('')}</span><span class="mu">${tk}/${days.length}</span></div>`}).join('');
 const sSu=su?`<div class="wsec"><h4>Suplementy i leki</h4>${su}</div>`:'';
 /* finanse */
 const tx=[...Object.keys(S).filter(k=>k.startsWith('lf:tx:')).flatMap(k=>S[k]),...FIN.virt()].filter(x=>x.d>=ws&&x.d<=we),ex=tx.filter(x=>x.t=='exp'),inc=tx.filter(x=>x.t=='inc'),sp=ex.reduce((a,x)=>a+x.a,0);
 const fm_=FIN.configured()?FIN.row(mOf(we<t?we:t)):null;
 const sFi=tx.length||fm_?`<div class="wsec"><h4>Finanse</h4><div class="finsum"><span>Wydano: <b>${money(sp)}</b></span>${inc.length?`<span>Wpływy: <b class="st-ok">${money(inc.reduce((a,x)=>a+x.a,0))}</b></span>`:''}${fm_?`<span>Zostało w miesiącu: <b class="st-${FIN.st(fm_)}">${money(fm_.left)}</b></span>`:''}</div>${ex.length?`<div class="mu" style="font-size:13px;margin-top:4px">Największe: ${[...ex].sort((a,b)=>b.a-a.a).slice(0,3).map(x=>esc(x.n||'(bez podpisu)')+' '+money(x.a)).join(' · ')}</div>`:''}</div>`:'';
 /* następny tydzień */
 const nx=addD(ws,7),ng=goals(nx),recs=typeof recList=='function'?SUBJ.filter(x=>x[0]!='lek'&&ng[x[0]]&&(S.syl[x[0]]||[]).length).flatMap(x=>recList(x[0]).slice(0,1).map(r=>`${x[1]}: ${esc(r.t.n)} <span class="mu">(${RWHY[r.why][0]})</span>`)):[];
 const exs=S.exams.filter(e=>e.date>t).sort((a,b)=>a.date<b.date?-1:1).slice(0,2),vac=dg.vacc.filter(v=>v.next).map(v=>({v,s:DOG.vs(v)})).filter(x=>x.s[0]!='ok');
 const li=[];D.missed.length&&li.push(`<div><b class="st-bad">Niewykonane (${D.missed.length}):</b> ${D.missed.slice(0,8).map(e=>esc(e.cal=='study'?ttl(e):(e.n||tyOf(e)[0]))+' <span class="mu">'+dShort(e.d)+'</span>').join(' · ')}${D.missed.length>8?' …':''}</div>`);
 recs.length&&li.push(`<div><b>Polecane tematy na start:</b><br>${recs.join('<br>')}</div>`);
 exs.forEach(e=>li.push(`<div>Egzamin: <b>${NAME[e.subj]}</b> <span class="mu">${e.date.slice(5).split('-').reverse().join('.')}</span></div>`));
 vac.forEach(x=>li.push(`<div class="st-${x.s[0]}">Szczepienie: ${esc(x.v.n)} — ${x.s[1]}</div>`));
 const sNx=`<div class="wsec"><h4>Na następny tydzień</h4>${li.join('')||'<div class="mu">Nic pilnego.</div>'}</div>`;
 const rev=`<div class="wsec"><h4>Jak poszedł tydzień?</h4><div class="f" style="gap:6px">${[1,2,3,4,5].map(n=>`<button class="star ${R.r>=n?'on':''}" onclick="wsRate('${ws}',${n})">★</button>`).join('')}</div><textarea id="ws_n" rows="2" placeholder="Co poszło dobrze, co do poprawy…" style="width:100%;margin-top:8px" onchange="wsNote('${ws}')">${esc(R.n)}</textarea></div>`;
 return`${hd}${top}<div class="wsgrid">${sNau}${sTr}${sPi}${sSu}${sFi}</div>${sNx}${rev}`}
{const m=lfModal;lfModal=function(h,wide){m(h);const s=document.querySelector('#lfm .sheet');if(s&&wide)s.classList.add('wide')}}

/* Study OS — „Sprawdź się": samoocena z listy „co musisz umieć” (bez pisania osobnych sprawdzianów).
   Aplikacja losuje kilka tematów (najpierw wymagające powtórki, w trakcie, najdawniej sprawdzane), pokazuje pytanie „co wiesz o temacie?”,
   a po odkryciu listy punktów oceniasz każdy: umiem / częściowo / nie umiem. Wynik (%) ustawia status tematu, datę nauki i listę słabych punktów.
   Dane zapisują się w polach tematu: lc (data sprawdzenia), lp (wynik %), wk (numery słabych punktów). Nic nie jest zapisywane, dopóki nie klikniesz „Zapisz wyniki”. */
let CHK=null;
const chkItems=t=>t.z&&t.z.length?t.z:[t.n];
const chkPct=(t,g)=>{const n=chkItems(t).length;let s=0;for(let i=0;i<n;i++)s+=(g[i]==null?0:g[i]);return Math.round(s/(2*n)*100)};
const chkSt=p=>p>=100?4:p>=75?3:p>=40?2:1;
function chkPick(subj,n){
 const c=[];(S.syl[subj]||[]).forEach(sec=>sec.t.forEach(t=>{if(t.st>=1)c.push(t)}));
 const sc=t=>(t.st==2?0:t.wk&&t.wk.length?1:t.st==1?2:t.st==3?3:4);
 c.sort((a,b)=>sc(a)-sc(b)||((a.lc||a.d||'')<(b.lc||b.d||'')?-1:(a.lc||a.d||'')>(b.lc||b.d||'')?1:0));
 const top=c.slice(0,n);for(let i=top.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[top[i],top[j]]=[top[j],top[i]]}return top}
function chkSubj(subj,n){subj=subj||sub;n=n||5;const L=chkPick(subj,n);
 if(!L.length){toast('Najpierw oznacz kilka tematów jako rozpoczęte (status „W trakcie nauki” lub wyższy) albo sprawdź pojedynczy temat przyciskiem 🧠');return}
 chkStart(L.map(t=>t.id),subj)}
function chkStart(ids,subj){const L=ids.filter(id=>findT(id));if(!L.length)return;CHK={subj:subj||sub,ids:L,i:0,step:'recall',g:{},res:[]};render()}
function chkClose(force){if(!CHK)return;if(!force&&(CHK.res.length||Object.keys(CHK.g).length)&&!confirm('Przerwać sprawdzanie? Wyniki, których jeszcze nie zapisano, przepadną.'))return;CHK=null;render()}
function chkGrade(ii,v){const id=CHK.ids[CHK.i];(CHK.g[id]=CHK.g[id]||{})[ii]=v;render()}
function chkReveal(){CHK.step='grade';render()}
function chkNext(){const id=CHK.ids[CHK.i],t=findT(id),g=CHK.g[id]||{},n=chkItems(t).length;
 if(Object.keys(g).length<n){toast('Oceń wszystkie punkty (zostało '+(n-Object.keys(g).length)+')');return}
 const p=chkPct(t,g);CHK.res=CHK.res.filter(r=>r.id!=id);CHK.res.push({id,p,wk:chkItems(t).map((_,i)=>i).filter(i=>g[i]<2),old:t.st,nw:chkSt(p)});
 if(CHK.i+1<CHK.ids.length){CHK.i++;CHK.step='recall'}else CHK.step='sum';render()}
function chkBack(){if(CHK.step=='grade'){CHK.step='recall'}else if(CHK.step=='sum'){CHK.step='grade';CHK.i=CHK.ids.length-1}else if(CHK.i>0){CHK.i--;CHK.step='grade'}render()}
function chkSave(){let ch=0;CHK.res.forEach(r=>{const t=findT(r.id);if(!t)return;t.lc=today();t.lp=r.p;t.wk=r.wk;
  if(t.st!=r.nw){t.st=r.nw;ch++;if(r.nw==4){if(!t.u)t.u=today()}else delete t.u}t.d=today()});
 const n=CHK.res.length;CHK=null;save();render();toast(`Zapisano wyniki (${n} ${n==1?'temat':'tematy'}${ch?', zmieniono status: '+ch:''})`)}
const chkBtn=(ii,v,cur,l,c)=>`<button class="ck ${c}${cur===v?' on':''}" onclick="chkGrade(${ii},${v})">${l}</button>`;
function chkHtml(){
 if(!CHK)return'';const wrap=h=>`<div class="ov" id="chk" onclick="if(event.target==this)chkClose()"><div class="sheet chk">${h}<button class="x" onclick="chkClose()" aria-label="Zamknij">✕</button></div></div>`;
 const tot=CHK.ids.length;
 if(CHK.step=='sum'){
  const rows=CHK.res.map(r=>{const t=findT(r.id),it=chkItems(t);return`<div style="padding:10px 0;border-top:1px solid var(--line)"><div class="row"><b>${esc(t.n)}</b><span><b>${r.p}%</b> <span class="mu">${r.old!=r.nw?MS[r.old]+' → <b>'+MS[r.nw]+'</b>':MS[r.old]+' (bez zmiany)'}</span></span></div>
   ${r.wk.length?`<div class="mu" style="margin-top:4px">Do powtórki: ${r.wk.map(i=>esc(it[i])).join(' · ')}</div>`:'<div class="mu" style="margin-top:4px">Wszystko opanowane ✓</div>'}</div>`}).join('');
  const avg=Math.round(CHK.res.reduce((a,r)=>a+r.p,0)/Math.max(1,CHK.res.length));
  return wrap(`<h2>Wynik sprawdzenia</h2><div class="mu" style="margin-bottom:6px">Średnio ${avg}% · ${CHK.res.length} ${CHK.res.length==1?'temat':'tematy'}. Status tematu ustawia się według wyniku: 100% = opanowany, od 75% = w większości opanowany, od 40% = wymaga powtórki, poniżej = w trakcie nauki.</div>${rows}
   <div class="f" style="margin-top:16px"><button class="pr" onclick="chkSave()">Zapisz wyniki</button><button onclick="chkBack()">← Wróć</button><button onclick="chkClose(true)">Odrzuć</button></div>`)}
 const id=CHK.ids[CHK.i],t=findT(id),w=t&&((S.syl[CHK.subj]||[]).find(d=>d.t.some(x=>x.id==id))||{}).n||'',it=chkItems(t),g=CHK.g[id]||{},done=Object.keys(g).length;
 const head=`<div class="mu">${NAME[CHK.subj]} · temat ${CHK.i+1} z ${tot}${t.hard?' · ★':''}</div><h2 style="margin:4px 0 2px">${esc(t.n)}</h2><div class="mu" style="margin-bottom:12px">${esc(w)}${t.lp!=null&&t.lc?` · ostatnio ${t.lc}: ${t.lp}%`:''}</div>
  <div style="height:4px;background:var(--line);border-radius:4px;margin-bottom:14px"><div style="height:4px;border-radius:4px;background:var(--ac);width:${Math.round((CHK.i+(CHK.step=='grade'?.5:0))/tot*100)}%"></div></div>`;
 if(CHK.step=='recall')return wrap(head+`<div class="card" style="text-align:center;padding:22px 16px"><div style="font-size:17px;margin-bottom:8px">Co wiesz o tym temacie?</div><div class="mu">Powiedz na głos albo zapisz z pamięci wszystko, co potrafisz. Dopiero potem odkryj listę punktów i oceń się uczciwie — to działa tylko wtedy, gdy najpierw sam sobie przypomnisz.</div><div class="mu" style="margin-top:8px">Do oceny: ${it.length} ${it.length==1?'punkt':it.length<5?'punkty':'punktów'}</div></div>
  <div class="f" style="margin-top:14px"><button class="pr" onclick="chkReveal()">Pokaż punkty</button>${CHK.i>0||CHK.res.length?'<button onclick="chkBack()">← Poprzedni</button>':''}<button onclick="chkClose()">Przerwij</button></div>`);
 const nh=(S.notes||[]).find(n=>n.id==id&&n.h);
 const rows=it.map((x,i)=>`<div class="ckrow"><div style="flex:1;min-width:0">${esc(x)}</div><div class="cks">${chkBtn(i,2,g[i],'✓ Umiem','ok')}${chkBtn(i,1,g[i],'~ Częściowo','mid')}${chkBtn(i,0,g[i],'✗ Nie umiem','no')}</div></div>`).join('');
 return wrap(head+`<div class="mu" style="margin-bottom:6px">Oceń każdy punkt — ${done}/${it.length}</div>${rows}${nh&&typeof NT!='undefined'?`<details style="margin-top:12px"><summary class="mu" style="cursor:pointer">Moja notatka do tego tematu</summary><div class="nt-doc nt-view" style="margin-top:8px">${NT.clean(nh.h)}</div></details>`:''}
  <div class="f" style="margin-top:16px"><button class="pr" onclick="chkNext()">${CHK.i+1<tot?'Dalej →':'Zakończ'}</button><button onclick="chkBack()">← Wróć</button><button onclick="chkClose()">Przerwij</button></div>`)}
/* podpięcie */
{const b=render;render=function(){b.apply(this,arguments);const o=document.getElementById('chk');if(o)o.remove();if(CHK)document.body.insertAdjacentHTML('beforeend',chkHtml())}}
{const b=topicRow;topicRow=function(t){let h=b(t);const wk=(t.wk||[]).length?`<div class="mu" style="margin-top:4px">Do powtórki${t.lc?' (sprawdzono '+t.lc+', '+t.lp+'%)':''}: ${(t.wk||[]).map(i=>esc(chkItems(t)[i]||'')).filter(Boolean).join(' · ')}</div>`:t.lc?`<div class="mu" style="margin-top:4px">Sprawdzono ${t.lc}: ${t.lp}%</div>`:'';
 const btn=`<button onclick="chkStart(['${t.id}'],sub)" title="Sprawdź się z tego tematu">🧠 Sprawdź</button>`;
 h=h.includes('<button onclick="NT.open(')?h.replace('<button onclick="NT.open(',btn+'<button onclick="NT.open('):h;
 return wk?h.replace(/<\/div>\s*$/,wk+'</div>'):h}}
{const b=subjV;subjV=function(){const h=b.apply(this,arguments),n=(S.syl[sub]||[]).reduce((a,d)=>a+d.t.filter(t=>t.st>=1).length,0);
 return`<div class="card" style="margin-bottom:12px"><div class="row"><div><b>Sprawdź swoją wiedzę</b><div class="mu">Losuje tematy, które już zacząłeś (najpierw do powtórki), a Ty oceniasz się z listy „co musisz umieć”. Rozpoczętych tematów: ${n}.</div></div></div>
  <div class="f" style="margin-top:10px"><button class="pr" onclick="chkSubj('${sub}',5)">🧠 Sprawdź się: 5 tematów</button><button onclick="chkSubj('${sub}',10)">10 tematów</button></div></div>`+h}}
if(document.head){const st=document.createElement('style');st.textContent=`
.sheet.chk{max-width:640px;max-height:90vh;overflow:auto}.ckrow{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:9px 0;border-top:1px solid var(--line)}
.cks{display:flex;gap:6px;flex-wrap:wrap}.ck{padding:5px 10px;font-size:13px}.ck.ok.on{background:#3D5948;border-color:#A6D2B2;color:#A6D2B2}.ck.mid.on{background:#655B37;border-color:#E8D795;color:#E8D795}.ck.no.on{background:#633B40;border-color:#E69DA3;color:#E69DA3}`;document.head.appendChild(st)}

/* my-dashboard — polecane tematy do planu tygodnia.
   Dla każdego przedmiotu program ustawia tematy w kolejności podstawy i podpowiada: kontynuuj (w trakcie), powtórz (wymaga powtórki
   albo „w większości opanowany” sprzed 30+ dni) oraz nowy (nierozpoczęty, od początku listy). Tematy „opanowane” nie są polecane.
   Nic się nie zapisuje samo: polecenia są liczone na bieżąco, a przypisanie tematu do bloku to Twoja decyzja (klik). */
const REC_REV_DAYS=30;
let RC={},recOpen=false,recMore={};
const RWHY={cont:['Kontynuuj','●'],rev:['Powtórka','↻'],nw:['Nowy','✦']};
function recList(subj){
 if(RC.l&&RC.l[subj])return RC.l[subj];
 const td=today(),age=t=>t.d?Math.round((pd(td)-pd(t.d))/864e5):9999,cont=[],rev=[],nw=[];
 (S.syl[subj]||[]).forEach(sec=>sec.t.forEach(t=>{const r={t,sec};
  if(t.st==1)cont.push({...r,why:'cont'});
  else if(t.st==2||(t.st==3&&age(t)>=REC_REV_DAYS))rev.push({...r,why:'rev'});
  else if(!t.st)nw.push({...r,why:'nw'})}));
 rev.sort((a,b)=>((b.t.pr=='wysoki')-(a.t.pr=='wysoki'))||((a.t.d||'')<(b.t.d||'')?-1:(a.t.d||'')>(b.t.d||'')?1:0));
 const out=[],n=Math.max(cont.length,rev.length,nw.length);
 for(let i=0;i<n;i++)[cont[i],rev[i],nw[i]].forEach(x=>{if(x)out.push(x)});
 (RC.l=RC.l||{})[subj]=out;return out}
/* które nieprzypisane bloki nauki dostają jaki polecany temat (po kolei, według daty i godziny) */
function recWeek(ws){
 const all=evs(ws,addD(ws,6)).filter(e=>e.kind=='study'&&e.subj!='lek'&&S.syl[e.subj]&&!isLate(e)),used=new Set(all.filter(e=>e.top).map(e=>e.top)),L={},p={},map=new Map();
 all.forEach(e=>{if(e.top||doneMin(e.key))return;const l=L[e.subj]||(L[e.subj]=recList(e.subj).filter(r=>!used.has(r.t.id))),i=p[e.subj]||0;if(l[i]){map.set(e.key,l[i]);p[e.subj]=i+1}});
 return map}
function recFor(e){if(!e||e.kind!='study'||e.top||e.subj=='lek')return null;const ws=wsOf(e.d);return((RC.w=RC.w||{})[ws]||(RC.w[ws]=recWeek(ws))).get(e.key)||null}
const recTag=r=>r?`<span class="rec rec-${r.why}" title="Polecany temat (${RWHY[r.why][0].toLowerCase()}) — kliknij blok, by go przypisać">${RWHY[r.why][1]} ${esc(r.t.n)}</span>`:'';
function recAssign(key,d,id){const e=evOf(key,d);if(!e)return;
 if(e.src=='blk')PL().find(b=>b.id==e.id).top=id;
 else PL().push({id:'b'+Date.now(),sid:e.sid,od:e.od,kind:e.kind,subj:e.subj,top:id,n:e.n,d:e.d,t:e.t,m:e.m});
 mdet=null;save();render();toast(e.src=='ser'?'Przypisano temat tylko do tego wystąpienia':'Przypisano temat do bloku')}
function recPlan(subj,id){const ws=addD(wsOf(today()),pw*7);newEv(pw==0?(pdy||today()):ws);medit.subj=subj;medit.top=id;render()}
function recCounts(subj){const c=[0,0,0,0,0];(S.syl[subj]||[]).forEach(s=>s.t.forEach(t=>c[t.st||0]++));return c}
function recCard(ws){
 if(pw<0)return'';
 const g=goals(ws),ev=evs(ws,addD(ws,6)).filter(e=>!isLate(e)),rows=[];
 SUBJ.forEach(([id,name])=>{if(id=='lek'||!(S.syl[id]||[]).length)return;
  const blocks=ev.filter(e=>e.kind=='study'&&e.subj==id),G=g[id]||0;if(!G&&!blocks.length)return;
  const planned=new Set(blocks.map(e=>e.top).filter(Boolean)),L=recList(id).filter(r=>!planned.has(r.t.id)),
   want=Math.max(3,blocks.length+1)+(recMore[id]||0),show=L.slice(0,want),c=recCounts(id),tot=c.reduce((a,b)=>a+b,0);
  const pl=[...planned].map(findT).filter(Boolean).map(t=>`<span class="rc rc-plan" title="Już w planie tego tygodnia">✓ ${esc(t.n)}</span>`).join('');
  const chips=show.map(r=>`<button class="rc rc-${r.why}" title="${RWHY[r.why][0]} · ${esc(r.sec.n)} — kliknij, by zaplanować blok z tym tematem" onclick="recPlan('${id}','${r.t.id}')">${RWHY[r.why][1]} ${r.t.hard?'★ ':''}${esc(r.t.n)}</button>`).join('');
  rows.push(`<div class="recrow" style="--sc:${COL[id]}"><div class="rh"><b><i class="dot"></i>${name}</b><span class="mu">${c[4]}/${tot} opanowane · ${c[1]} w trakcie · ${c[2]} do powtórki · ${c[0]} nie zaczęte${blocks.length?` · ${blocks.length} ${blocks.length==1?'blok':'bloki'} w tygodniu`:''}</span></div>
   <div class="rcs">${pl}${chips||(L.length?'':'<span class="mu">Brak tematów do polecenia — wszystko opanowane 🎉</span>')}${L.length>show.length?`<button class="rc rc-more" onclick="recMore['${id}']=(recMore['${id}']||0)+3;render()">+${L.length-show.length} więcej</button>`:''}<button class="rc rc-more" onclick="openS('${id}')">Cała lista →</button></div></div>`)});
 if(!rows.length)return'';
 return`<details class="card recbox" ${recOpen?'open':''} ontoggle="recOpen=this.open"><summary><b>Polecane tematy na ten tydzień</b> <span class="mu">— od początku podstawy, bez opanowanych</span></summary>
  <div class="mu" style="margin:8px 0 10px"><span class="rec-cont">● Kontynuuj</span> (w trakcie) · <span class="rec-rev">↻ Powtórka</span> (wymaga powtórki lub opanowany 30+ dni temu) · <span class="rec-nw">✦ Nowy</span> (kolejny nierozpoczęty). Kliknij temat, żeby dodać blok nauki. Bloki bez tematu w kalendarzu pokazują kolejne polecane tematy jako <i>↳</i>.</div>${rows.join('')}</details>`}
/* podpięcie do planera */
{const b=planWeek;planWeek=function(ws){return b(ws)+recCard(ws)}}
{const b=render;render=function(){RC={};return b.apply(this,arguments)}}
{const b=dmHtml;dmHtml=function(){let h=b();if(!mdet)return h;const e=evOf(mdet.key,mdet.d);if(!e||e.kind!='study'||e.top)return h;
 const doneN=doneMin(e.key),L=recList(e.subj).slice(0,4);if(doneN||!L.length)return h;
 const cur=recFor(e),ch=L.map(r=>`<button class="rc rc-${r.why}${cur&&cur.t.id==r.t.id?' rc-sel':''}" onclick="recAssign('${e.key}','${e.d}','${r.t.id}')">${RWHY[r.why][1]} ${esc(r.t.n)}</button>`).join('');
 return h.replace('<div class="f" style="margin-top:16px">',`<div class="recdm"><div class="mu" style="margin-bottom:6px">Polecane tematy — kliknij, by przypisać do tego bloku${e.sid?' (tylko to wystąpienie)':''}</div><div class="rcs">${ch}</div></div><div class="f" style="margin-top:16px">`)}}
if(document.head){const st=document.createElement('style');st.textContent=`
.rec{opacity:.85;font-style:italic;font-size:inherit}.rec-cont{color:#9DC6E8}.rec-rev{color:#E9B58C}.rec-nw{color:#A6D2B2}
.recbox>summary{cursor:pointer}.recrow{padding:10px 0;border-top:1px solid var(--line)}.recrow:first-of-type{border-top:0}
.recrow .rh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:6px}.recrow .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--sc);margin-right:7px}
.recpick{margin-bottom:12px}
.rcs{display:flex;gap:6px;flex-wrap:wrap}.rc{font-size:13px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--tx);text-align:left;cursor:pointer}
.rc-cont{border-color:color-mix(in srgb,#9DC6E8 60%,transparent);background:color-mix(in srgb,#9DC6E8 12%,transparent)}
.rc-rev{border-color:color-mix(in srgb,#E9B58C 60%,transparent);background:color-mix(in srgb,#E9B58C 12%,transparent)}
.rc-nw{border-color:color-mix(in srgb,#A6D2B2 60%,transparent);background:color-mix(in srgb,#A6D2B2 12%,transparent)}
.rc-plan{cursor:default;color:var(--mu);border-style:dashed}.rc-more{color:var(--mu)}.rc-sel{outline:2px solid var(--ac)}.recdm{margin-top:12px}
.gev .rec{font-size:10.5px;line-height:1.2}`;document.head.appendChild(st)}

/* polecane tematy w oknie bloku i w edytorze: kliknięcie przypisuje temat */
function recPick(subj,act,cur){if(!S.syl[subj]||subj=='lek')return'';const L=recList(subj).filter(x=>x.t.id!=cur).slice(0,6);if(!L.length)return'';
 return`<div class="recpick"><div class="mu" style="font-size:12px;margin-bottom:6px">Polecane tematy — kliknij, aby przypisać:</div><div class="f" style="gap:6px;flex-wrap:wrap">${L.map(x=>`<button type="button" class="rc rc-${x.why}" title="${RWHY[x.why][0]}" onclick="${act(x.t.id)}">${RWHY[x.why][1]} ${esc(x.t.n)}</button>`).join('')}</div></div>`}

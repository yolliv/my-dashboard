/* my-dashboard — Arkusze maturalne: wgrywasz 2 pliki PDF (arkusz + klucz odpowiedzi), wypełniasz odpowiedzi z timerem,
   „Sprawdź” ocenia zadania zamknięte automatycznie, a otwarte porównujesz z kluczem i sam przyznajesz punkty. Wszystko trafia do archiwum.
   Pliki i wyniki są w IndexedDB TEJ przeglądarki (osobna baza „studyos-arkusze”), nie w Supabase i nie w localStorage – nic nie rusza istniejących danych.
   PDF-y czyta biblioteka pdf.js ładowana z CDN dopiero przy pierwszym użyciu. */
const ARK={cfg:{bio:['Biologia (rozszerzony)',180],mat:['Matematyka (podstawowy)',180],pol:['Język polski (podstawowy)',240],ang:['Język angielski (rozszerzony)',150],che:['Chemia (rozszerzony)',180],fiz:['Fizyka (rozszerzony)',180],his:['Hiszpański',120]},
 db:null,list:[],cur:null,att:null,view:'list',tab:'arkusz',tick:null,pdf:{},open:false,subj:null};
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
function arkDB(){return ARK.db?Promise.resolve(ARK.db):new Promise((ok,no)=>{const r=indexedDB.open('studyos-arkusze',1);r.onupgradeneeded=()=>{r.result.createObjectStore('ark',{keyPath:'id'})};r.onsuccess=()=>{ARK.db=r.result;ok(ARK.db)};r.onerror=()=>no(r.error)})}
function arkTx(m,f){return arkDB().then(d=>new Promise((ok,no)=>{const t=d.transaction('ark',m),s=t.objectStore('ark'),q=f(s);t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)}))}
const arkAll=()=>arkTx('readonly',s=>s.getAll()).then(a=>{ARK.list=(a||[]).sort((x,y)=>y.created-x.created);return ARK.list});
const arkPut=r=>arkTx('readwrite',s=>s.put(r));
const arkDel=id=>arkTx('readwrite',s=>s.delete(id));
function arkLib(){return window.pdfjsLib?Promise.resolve(window.pdfjsLib):new Promise((ok,no)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';s.onload=async()=>{try{const w=await fetch(PDFJS+'pdf.worker.min.js').then(r=>r.blob());pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(w);ok(pdfjsLib)}catch(e){no(e)}};s.onerror=()=>no(new Error('Nie udało się pobrać biblioteki pdf.js (brak internetu?)'));document.head.appendChild(s)})}
async function arkText(blob){const lib=await arkLib(),d=await lib.getDocument({data:await blob.arrayBuffer()}).promise;let t='';for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),c=await p.getTextContent();let y=null,l='';c.items.forEach(it=>{const yy=Math.round(it.transform[5]);if(y!==null&&Math.abs(yy-y)>3)l+='\n';l+=it.str+(it.hasEOL?'\n':' ');y=yy});t+=l+'\n'}return t}
/* Parser klucza: czysta funkcja tekst → lista zadań. Wynik jest tylko propozycją – użytkownik poprawia go w tabeli przed zapisem. */
function arkParse(text){
 const t=text.replace(/\r/g,'').replace(/[ \t]+/g,' ');
 const re=/Zadanie\s+(\d+(?:\.\d+)?)\.?\s*\(\s*0\s*[–—-]\s*(\d+)\s*\)/gi,hs=[];let m;
 while((m=re.exec(t)))hs.push({n:m[1],max:+m[2],i:m.index,e:re.lastIndex});
 const out=[],seen={};
 hs.forEach((h,k)=>{if(seen[h.n])return;seen[h.n]=1;const seg=t.slice(h.e,k+1<hs.length?hs[k+1].i:t.length);
  let key='',type='open';
  const sing=[...seg.matchAll(/(?:Rozwiązanie|Poprawna odpowiedź|Odpowiedź)\s*:?\s*\n?\s*([A-F])(?![A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż])/g)].map(x=>x[1]);
  const wyb=[...seg.matchAll(/za wybór (?:poprawnej )?odpowiedzi\s+([A-F])\b/g)].map(x=>x[1]);
  const c=sing.length?sing:wyb;
  if(h.max===1&&c.length===1&&new Set(c).size===1){type='closed';key=c[0]}
  out.push({n:h.n,max:h.max,type,key,txt:seg.replace(/\n{3,}/g,'\n\n').trim().slice(0,1800)})});
 return out}
const arkTot=r=>r.tasks.reduce((s,x)=>s+x.max,0);
const arkUid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const arkFmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':':'')+String(m).padStart(h?2:1,'0')+':'+String(x).padStart(2,'0')};
const arkDate=ts=>new Date(ts).toLocaleString('pl-PL',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function arkElapsed(a){return(a.paused?a.pausedAt:Date.now())-a.started-(a.pausedMs||0)}
function arkOpen(subj){ARK.subj=subj;ARK.view='list';ARK.open=true;arkAll().then(arkRender).catch(e=>toast('Archiwum arkuszy: '+e.message,4000));arkRender()}
function arkClose(){if(ARK.att&&ARK.att.status=='w trakcie'&&!confirm('Zamknąć? Trwające podejście zostanie zapisane i możesz do niego wrócić z archiwum.'))return;clearInterval(ARK.tick);ARK.open=false;const o=document.getElementById('ark');if(o)o.remove();document.body.style.overflow='';if(typeof render=='function')render()}
function arkShell(title,body,right){let o=document.getElementById('ark');if(!o){o=document.createElement('div');o.id='ark';document.body.appendChild(o);document.body.style.overflow='hidden'}
 o.innerHTML=`<div class="ark-h"><button class="ark-x" onclick="arkClose()">✕ Zamknij</button><b>${esc(title)}</b><span class="ark-r">${right||''}</span></div><div class="ark-b">${body}</div>`}
function arkRender(){if(!ARK.open)return;({list:arkList,nowy:arkNew,mapa:arkMap,solve:arkSolve,wynik:arkResult}[ARK.view])()}
/* ---- lista / archiwum ---- */
function arkList(){const rows=ARK.list.filter(r=>r.subj==ARK.subj),nm=(ARK.cfg[ARK.subj]||[ARK.subj])[0];
 const body=`<div class="ark-c"><button class="btn" onclick="ARK.view='nowy';arkRender()">＋ Nowy arkusz (2 pliki PDF)</button><div class="mu" style="margin:6px 0 14px;font-size:12.5px">Archiwum jest zapisane w tej przeglądarce (pliki PDF i wyniki). Na innym urządzeniu go nie zobaczysz.</div>${rows.length?rows.map(r=>{const at=(r.attempts||[]).slice().sort((a,b)=>b.started-a.started),done=at.filter(a=>a.status=='zakończone'),best=done.length?Math.max(...done.map(a=>a.score)):null,run=at.find(a=>a.status=='w trakcie');
  return`<div class="card ark-i"><div class="row"><b>${esc(r.title)}</b><span class="mu">${arkDate(r.created)}</span></div><div class="mu" style="font-size:12.5px">${r.tasks.length} zadań · ${arkTot(r)} pkt · ${r.minutes} min${best!=null?` · najlepszy wynik ${best}/${arkTot(r)} (${Math.round(best/arkTot(r)*100)}%)`:''} · podejść: ${done.length}</div>
  <div class="ark-btns">${run?`<button class="btn" onclick="arkResume('${r.id}','${run.id}')">▶ Dokończ podejście</button>`:`<button class="btn" onclick="arkStart('${r.id}')">▶ Rozwiąż</button>`}${done.length?`<button class="btn sec" onclick="arkHist('${r.id}')">Historia (${done.length})</button>`:''}<button class="btn sec" onclick="arkEditMap('${r.id}')">Klucz</button><button class="btn sec" onclick="arkRemove('${r.id}')">Usuń</button></div></div>`}).join(''):'<div class="mu">Brak arkuszy. Dodaj pierwszy.</div>'}</div>`;
 arkShell('Arkusze · '+nm,body)}
function arkHist(id){const r=ARK.list.find(x=>x.id==id);ARK.cur=r;const at=(r.attempts||[]).filter(a=>a.status=='zakończone').sort((a,b)=>b.started-a.started);
 arkShell('Historia · '+r.title,`<div class="ark-c"><button class="btn sec" onclick="ARK.view='list';arkRender()">← Wróć</button>${at.map(a=>`<div class="card ark-i"><div class="row"><b>${a.score}/${arkTot(r)} pkt (${Math.round(a.score/arkTot(r)*100)}%)</b><span class="mu">${arkDate(a.started)}</span></div><div class="mu" style="font-size:12.5px">czas: ${arkFmt(a.elapsed/1000)} z ${r.minutes} min</div><button class="btn sec" onclick="arkReview('${r.id}','${a.id}')">Przejrzyj odpowiedzi</button></div>`).join('')}</div>`)}
async function arkRemove(id){if(!confirm('Usunąć arkusz wraz z plikami PDF i całą historią podejść? Tego nie da się cofnąć.'))return;await arkDel(id);await arkAll();arkRender()}
/* ---- nowy arkusz ---- */
function arkNew(){const c=ARK.cfg[ARK.subj]||['',120];
 arkShell('Nowy arkusz · '+c[0],`<div class="ark-c"><label class="ark-l">Nazwa<input id="ark-n" placeholder="np. Matura maj 2025" ></label><label class="ark-l">Arkusz (PDF)<input id="ark-fa" type="file" accept="application/pdf"></label><label class="ark-l">Klucz odpowiedzi / zasady oceniania (PDF)<input id="ark-fk" type="file" accept="application/pdf"></label><label class="ark-l">Czas na rozwiązanie (minuty)<input id="ark-m" type="number" min="1" value="${c[1]}"></label><div class="mu" style="font-size:12px;margin:4px 0 10px">Domyślny czas wg przedmiotu i poziomu – zmień, jeśli arkusz ma inny (informator CKE).</div><div class="ark-btns"><button class="btn" onclick="arkImport()">Wczytaj i rozpoznaj zadania</button><button class="btn sec" onclick="ARK.view='list';arkRender()">Anuluj</button></div><div id="ark-st" class="mu" style="margin-top:10px"></div></div>`)}
async function arkImport(){const fa=document.getElementById('ark-fa').files[0],fk=document.getElementById('ark-fk').files[0],st=document.getElementById('ark-st');
 if(!fa||!fk){st.textContent='Wybierz oba pliki PDF.';return}
 st.textContent='Czytam klucz…';try{const tx=await arkText(fk),tasks=arkParse(tx);
  ARK.cur={id:arkUid(),subj:ARK.subj,title:document.getElementById('ark-n').value.trim()||fa.name.replace(/\.pdf$/i,''),created:Date.now(),minutes:+document.getElementById('ark-m').value||120,files:{arkusz:fa,klucz:fk},tasks,attempts:[],isNew:true};
  ARK.view='mapa';arkRender()}catch(e){st.textContent='Błąd: '+e.message}}
function arkEditMap(id){ARK.cur=ARK.list.find(x=>x.id==id);ARK.cur.isNew=false;ARK.view='mapa';arkRender()}
function arkMap(){const r=ARK.cur,sum=arkTot(r);
 arkShell('Klucz · '+r.title,`<div class="ark-c"><div class="mu" style="font-size:13px;margin-bottom:8px">Rozpoznano <b>${r.tasks.length}</b> zadań, razem <b>${sum}</b> pkt. To tylko propozycja z odczytu PDF – <b>sprawdź ją z kluczem</b> i popraw. „Zamknięte” = jedna litera A–F oceniana automatycznie; „otwarte” = porównujesz z kluczem i przyznajesz punkty sam.</div><div class="ark-tw"><table class="ark-t"><tr><th>Nr</th><th>Pkt</th><th>Typ</th><th>Klucz</th><th></th></tr>${r.tasks.map((x,i)=>`<tr><td><input value="${esc(x.n)}" onchange="ARK.cur.tasks[${i}].n=this.value" size="5"></td><td><input type="number" min="1" value="${x.max}" onchange="ARK.cur.tasks[${i}].max=+this.value||1;arkMapSum()" style="width:56px"></td><td><select onchange="ARK.cur.tasks[${i}].type=this.value"><option value="closed"${x.type=='closed'?' selected':''}>zamknięte</option><option value="open"${x.type=='open'?' selected':''}>otwarte</option></select></td><td><input value="${esc(x.key)}" maxlength="3" onchange="ARK.cur.tasks[${i}].key=this.value.toUpperCase()" style="width:56px"></td><td><button class="ark-s" onclick="ARK.cur.tasks.splice(${i},1);arkRender()">✕</button></td></tr>`).join('')}</table></div><div class="ark-btns"><button class="btn sec" onclick="ARK.cur.tasks.push({n:String(ARK.cur.tasks.length+1),max:1,type:'closed',key:'',txt:''});arkRender()">＋ Dodaj zadanie</button><button class="btn" onclick="arkSaveMap()">Zapisz arkusz</button><button class="btn sec" onclick="ARK.view='list';arkRender()">Anuluj</button></div><div id="ark-sum" class="mu" style="margin-top:8px">Suma punktów: ${sum}</div></div>`)}
function arkMapSum(){const e=document.getElementById('ark-sum');if(e)e.textContent='Suma punktów: '+arkTot(ARK.cur)}
async function arkSaveMap(){const r=ARK.cur;if(!r.tasks.length){toast('Dodaj przynajmniej jedno zadanie');return}if(r.tasks.some(x=>x.type=='closed'&&!/^[A-F]$/.test(x.key))){toast('Zadania zamknięte wymagają klucza: jedna litera A–F');return}
 delete r.isNew;await arkPut(r);await arkAll();ARK.view='list';arkRender();toast('Zapisano w archiwum')}
/* ---- rozwiązywanie ---- */
async function arkStart(id){const r=ARK.list.find(x=>x.id==id);r.attempts=r.attempts||[];const a={id:arkUid(),started:Date.now(),pausedMs:0,paused:false,answers:{},grades:{},status:'w trakcie',score:0,elapsed:0};r.attempts.push(a);await arkPut(r);arkResume(id,a.id)}
function arkResume(id,aid){ARK.cur=ARK.list.find(x=>x.id==id);ARK.att=ARK.cur.attempts.find(x=>x.id==aid);ARK.view='solve';ARK.tab='arkusz';arkRender();clearInterval(ARK.tick);ARK.tick=setInterval(arkTimer,1000)}
function arkTimer(){const e=document.getElementById('ark-timer');if(!e||!ARK.att){clearInterval(ARK.tick);return}const left=ARK.cur.minutes*60-arkElapsed(ARK.att)/1000;e.textContent=(left<0?'+':'')+arkFmt(Math.abs(left));e.className='ark-tm'+(left<0?' over':left<600?' low':'')}
function arkPause(){const a=ARK.att;if(a.paused){a.pausedMs+=Date.now()-a.pausedAt;a.paused=false}else{a.paused=true;a.pausedAt=Date.now()}arkPut(ARK.cur);arkRender()}
function arkAns(n,v){ARK.att.answers[n]=v;clearTimeout(arkAns.t);arkAns.t=setTimeout(()=>arkPut(ARK.cur),500)}
function arkPick(n,l){ARK.att.answers[n]=ARK.att.answers[n]==l?'':l;arkPut(ARK.cur);document.querySelectorAll('[data-q="'+n+'"] button').forEach(b=>b.classList.toggle('on',b.dataset.l==ARK.att.answers[n]))}
function arkAnswers(done){const r=ARK.cur,a=ARK.att;return r.tasks.map(x=>{const v=a.answers[x.n]||'',ok=x.type=='closed'&&v==x.key;
  return`<div class="ark-q ${done?(x.type=='closed'?(ok?'ok':'bad'):''):''}" data-q="${esc(x.n)}"><div class="row"><b>Zadanie ${esc(x.n)}</b><span class="mu">${x.max} pkt</span></div>${x.type=='closed'?`<div class="ark-ch">${'ABCDEF'.slice(0,4).split('').map(l=>`<button data-l="${l}" class="${v==l?'on':''}" ${done?'disabled':''} onclick="arkPick('${esc(x.n)}','${l}')">${l}</button>`).join('')}</div>`:`<textarea ${done?'readonly':''} oninput="arkAns('${esc(x.n)}',this.value)" placeholder="Twoja odpowiedź / notatki (arkusz rozwiązujesz na papierze lub tutaj)">${esc(v)}</textarea>`}${done?arkQDone(x,v):''}</div>`}).join('')}
function arkQDone(x,v){const a=ARK.att;if(x.type=='closed')return`<div class="ark-fb">${v==x.key?'✓ poprawnie':'✗ Twoja: '+(esc(v)||'brak')+' · klucz: <b>'+esc(x.key)+'</b>'} · <b>${v==x.key?x.max:0}</b>/${x.max} pkt</div>`;
 const g=a.grades[x.n]??0;return`<details class="ark-key"><summary>Pokaż klucz</summary><pre>${esc(x.txt)}</pre></details><div class="ark-fb">Przyznaj punkty: ${Array.from({length:x.max+1},(_,p)=>`<button class="ark-g ${g==p?'on':''}" onclick="arkGrade('${esc(x.n)}',${p})">${p}</button>`).join('')}</div>`}
function arkGrade(n,p){ARK.att.grades[n]=p;arkPut(ARK.cur);const t=arkScore();document.getElementById('ark-live').textContent=t.sc+'/'+t.mx;document.querySelectorAll('[data-q="'+n+'"] .ark-g').forEach(b=>b.classList.toggle('on',+b.textContent==p))}
function arkScore(){const a=ARK.att;let sc=0;ARK.cur.tasks.forEach(x=>{sc+=x.type=='closed'?(a.answers[x.n]==x.key?x.max:0):Math.min(x.max,a.grades[x.n]||0)});return{sc,mx:arkTot(ARK.cur)}}
function arkSolve(){const r=ARK.cur,a=ARK.att,done=a.status=='zakończone'||a.checked;
 arkShell(r.title,`<div class="ark-tabs"><button class="${ARK.tab=='arkusz'?'on':''}" onclick="ARK.tab='arkusz';arkRender()">Arkusz</button><button class="${ARK.tab=='odp'?'on':''}" onclick="ARK.tab='odp';arkRender()">Odpowiedzi</button>${done?`<button class="${ARK.tab=='klucz'?'on':''}" onclick="ARK.tab='klucz';arkRender()">Klucz PDF</button>`:''}</div>
 <div class="ark-split t-${ARK.tab}"><div class="ark-pdf" id="ark-pdf"></div><div class="ark-ans">${arkAnswers(done)}<div class="ark-btns" style="margin:12px 0 30px">${done?`<div class="card" style="width:100%"><b>Wynik: <span id="ark-live">${arkScore().sc}/${arkScore().mx}</span></b><div class="mu" style="font-size:12.5px">Zadania otwarte oceń sam według klucza (przyciski 0–max przy zadaniu).</div></div><button class="btn" onclick="arkFinish()">Zakończ i zapisz w archiwum</button>`:`<button class="btn" onclick="arkCheck()">Sprawdź</button>`}</div></div></div>`,
 `<button class="ark-p" onclick="arkPause()">${a.paused?'▶ Wznów':'⏸ Pauza'}</button><span id="ark-timer" class="ark-tm"></span>`);
 arkTimer();arkShowPdf(ARK.tab=='klucz'?'klucz':'arkusz')}
function arkCheck(){if(!confirm('Sprawdzić odpowiedzi? Po sprawdzeniu nie zmienisz zaznaczeń zamkniętych.'))return;const a=ARK.att;a.checked=true;a.elapsed=arkElapsed(a);clearInterval(ARK.tick);arkPut(ARK.cur);arkRender()}
async function arkFinish(){const a=ARK.att,t=arkScore();a.score=t.sc;a.status='zakończone';a.finished=Date.now();if(!a.elapsed)a.elapsed=arkElapsed(a);await arkPut(ARK.cur);await arkAll();ARK.att=null;ARK.view='wynik';ARK.res=t;arkRender()}
function arkResult(){const r=ARK.cur,t=ARK.res;arkShell('Wynik · '+r.title,`<div class="ark-c"><div class="card" style="text-align:center"><div style="font-size:44px;font-weight:800">${t.sc}/${t.mx}</div><div class="mu">${Math.round(t.sc/t.mx*100)}% – zapisano w archiwum</div></div><div class="ark-btns" style="margin-top:12px"><button class="btn" onclick="ARK.view='list';ARK.cur=null;arkAll().then(arkRender)">Do archiwum</button></div></div>`)}
function arkReview(id,aid){ARK.cur=ARK.list.find(x=>x.id==id);ARK.att=ARK.cur.attempts.find(x=>x.id==aid);ARK.view='solve';ARK.tab='odp';arkRender()}
/* ---- podgląd PDF (canvas – działa też na iPadzie, gdzie iframe pokazuje tylko 1. stronę) ---- */
async function arkShowPdf(which){const box=document.getElementById('ark-pdf');if(!box)return;box.innerHTML='<div class="mu" style="padding:14px">Ładuję PDF…</div>';
 try{const lib=await arkLib(),f=ARK.cur.files[which],d=await lib.getDocument({data:await f.arrayBuffer()}).promise;box.innerHTML='';const w=Math.max(300,box.clientWidth-8);
  for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),v0=p.getViewport({scale:1}),sc=Math.min(2,w/v0.width)*(window.devicePixelRatio>1?1.5:1),v=p.getViewport({scale:sc}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.width='100%';c.style.height='auto';box.appendChild(c);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;if(!document.getElementById('ark-pdf'))return}}
 catch(e){box.innerHTML='<div class="mu" style="padding:14px">Nie udało się wyświetlić PDF: '+esc(e.message)+'</div>'}}
/* ---- karta na stronie przedmiotu ---- */
{const b=subjV;subjV=function(){const h=b();if(typeof sub!='string'||!ARK.cfg[sub])return h;
 return h+`<div class="card ark-card"><div class="row"><b>📄 Arkusze maturalne</b><button class="btn" onclick="arkOpen('${sub}')">Otwórz</button></div><div class="mu" style="font-size:12.5px">Wgraj arkusz i klucz (PDF), rozwiąż z timerem (${ARK.cfg[sub][1]} min), sprawdź wynik i wróć do niego z archiwum.</div></div>`}}

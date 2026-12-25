/* my-dashboard — strefa wyjazdu: dokąd i kiedy, rezerwacje, pogoda, pakowanie, plan dni, budżet, notatki.
   Dane: S['lf:trips'] = {sel, list:[{id,name,dest,lat,lon,geo,from,to,notes,book:[],pack:[],plan:{data:[]},bud:[]}]} (synchronizowane jak lf:*).
   Pogoda i wyszukiwanie miejsca: Open-Meteo (bez klucza, zapytania z przeglądarki). */
const TRIP={
 D:()=>LF.ref('trips','',{sel:'',list:[]}),G:()=>LF.get('trips','',{sel:'',list:[]}),
 big(){return this.G().list.filter(t=>!t.k)},
 cur(){const D=this.G(),B=this.big();return B.find(t=>t.id==D.sel)||B[0]||null},
 days(t){if(!t.from||!t.to||t.to<t.from)return[];const n=Math.min(31,Math.round((pd(t.to)-pd(t.from))/864e5)+1);return[...Array(n)].map((_,i)=>addD(t.from,i))}
};
let tripDay='',WX={};
/* ---- wydarzenia: spotkania, krótkie wyjazdy, święta (lekkie wpisy w tej samej liście; wpis bez pola k = pełny wyjazd) ---- */
const EVK={sp:['🤝','Spotkanie'],out:['🧳','Krótki wyjazd'],hol:['🎄','Święto / okazja'],ev:['🎉','Wydarzenie'],ot:['📌','Inne']};
const evList=()=>TRIP.G().list.filter(x=>x.k);
const evSpan=(e,y)=>{const f=e.from,t=e.to&&e.to>=f?e.to:f;if(!e.yr)return[f,t];const dy=+t.slice(0,4)-+f.slice(0,4);return[y+f.slice(4),(y+dy)+t.slice(4)]};
const evOn=(e,d)=>{if(!e.from)return false;const y=+d.slice(0,4);for(const yy of(e.yr?[y-1,y,y+1]:[y])){const s=evSpan(e,yy);if(s[0]<=d&&d<=s[1])return true}return false};
function evNext(e,td){const y=+td.slice(0,4);if(!e.yr)return evSpan(e,y);for(const yy of[y-1,y,y+1]){const s=evSpan(e,yy);if(s[1]>=td)return s}return evSpan(e,y+1)}
const trDiff=(a,b)=>Math.round((pd(a)-pd(b))/864e5);
const trShort=d=>pd(d).getDate()+' '+MON[pd(d).getMonth()].slice(0,3);
const trFull=d=>WD[(pd(d).getDay()+6)%7]+', '+trShort(d);
const trWmo=c=>c==0?'☀️':c<=2?'🌤️':c==3?'☁️':c<=48?'🌫️':c<=57?'🌦️':c<=67?'🌧️':c<=77?'❄️':c<=82?'🌧️':c<=86?'🌨️':'⛈️';
const BK={tr:['🚆','Transport'],st:['🏨','Nocleg'],tk:['🎟️','Bilety i atrakcje'],ot:['📌','Inne']};
const PACK0={'Dokumenty':['Dowód / paszport','Bilety i rezerwacje','Karta płatnicza i gotówka','Ubezpieczenie'],
 'Elektronika':['Telefon i ładowarka','Powerbank','Słuchawki','Adapter do gniazdka'],
 'Higiena':['Szczoteczka i pasta','Dezodorant','Kosmetyki','Ręcznik'],
 'Leki':['Apteczka','Leki na stałe'],
 'Ubrania':['Bielizna','Skarpety','Koszulki','Spodnie','Bluza','Kurtka','Piżama','Buty'],
 'Inne':['Portfel i klucze','Butelka na wodę','Plecak na dzień']};

/* ---- dane ---- */
function tripNew(){tripEdit()}
function evEdit(id,k){const e=id?TRIP.G().list.find(x=>x.id==id):null,kk=e?e.k:(k||'sp');
 lfModal(`<h3 style="margin-top:0">${e?'Edytuj wydarzenie':'Nowe wydarzenie'}</h3>
 <div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
  <label>Rodzaj<select id="ev_k">${Object.entries(EVK).map(([x,v])=>`<option value="${x}" ${x==kk?'selected':''}>${v[0]} ${v[1]}</option>`).join('')}</select></label>
  <label>Nazwa<input type="text" id="ev_n" value="${esc(e?e.name:'')}" placeholder="np. Kolacja ze znajomymi"></label>
  <div class="f"><label>Od<input type="date" id="ev_f" value="${e?e.from:today()}"></label><label>Do (opcjonalnie)<input type="date" id="ev_t" value="${e&&e.to&&e.to!=e.from?e.to:''}"></label></div>
  <div class="f"><label>Godzina (opcjonalnie)<input type="time" id="ev_h" value="${e?e.time||'':''}"></label><label>Miejsce (opcjonalnie)<input type="text" id="ev_p" value="${esc(e?e.dest||'':'')}"></label></div>
  <label>Notatka<input type="text" id="ev_o" value="${esc(e?e.notes||'':'')}"></label>
  <label class="chk"><input type="checkbox" id="ev_y" ${e&&e.yr?'checked':''}> <span>Powtarzaj co roku (święta, urodziny)</span></label>
 </div>
 <div class="f" style="margin-top:16px"><button class="pr" onclick="evSave('${id||''}')">Zapisz</button>${e?`<button onclick="evDel('${id}')">Usuń</button>`:''}</div>`)}
function evSave(id){const n=gv('ev_n').trim(),f=gv('ev_f'),to=gv('ev_t');
 if(!n){toast('Podaj nazwę');return}if(!f){toast('Podaj datę');return}if(to&&to<f){toast('Data „do” jest przed datą „od”');return}
 const D=TRIP.D();let e=id?D.list.find(x=>x.id==id):null;if(!e){e={id:uid()};D.list.push(e)}
 Object.assign(e,{k:gv('ev_k')||'ev',name:n,from:f,to:to||'',time:gv('ev_h'),dest:gv('ev_p').trim(),notes:gv('ev_o').trim(),yr:document.getElementById('ev_y').checked?1:0});
 lfClose();save();render()}
function evDel(id){if(!confirm('Usunąć to wydarzenie?'))return;const D=TRIP.D();D.list=D.list.filter(x=>x.id!=id);lfClose();save();render()}
function tripEvCard(){const L=evList(),td=today();
 const rows=L.filter(e=>e.from).map(e=>({e,s:evNext(e,td)})),up=rows.filter(r=>r.s[1]>=td).sort((a,b)=>a.s[0]<b.s[0]?-1:1),past=rows.filter(r=>r.s[1]<td).sort((a,b)=>a.s[0]<b.s[0]?1:-1);
 const row=r=>{const e=r.e,s=r.s,a=trDiff(s[0],td),k=EVK[e.k]||EVK.ot;
  const when=trShort(s[0])+(s[1]!=s[0]?' – '+trShort(s[1]):'')+(e.time?' · '+esc(e.time):'');
  const cd=s[1]<td?'minęło':a>0?(a==1?'jutro':'za '+a+' dni'):(s[1]>s[0]&&td<=s[1]?'trwa':'dziś');
  return`<div class="trow evr" onclick="evEdit('${e.id}')"><span class="evi">${k[0]}</span><div class="tmain"><b>${esc(e.name)}</b><span class="mu">${when}${e.dest?' · '+esc(e.dest):''}${e.yr?' · co roku':''}${e.notes?' · '+esc(e.notes):''}</span></div><span class="evc ${a==0||(s[0]<td&&s[1]>=td)?'now':''}">${cd}</span></div>`};
 return`<div class="card tcard ta-ev"><div class="row"><b>Wydarzenia</b><button class="sm" onclick="evEdit()">+ Dodaj</button></div>
  ${up.length?up.map(row).join(''):`<div class="mu">Spotkania ze znajomymi, krótkie wyjazdy, święta — dodaj wydarzenie, a pojawi się też w kalendarzu.</div>`}
  ${past.length?`<details style="margin-top:8px"><summary class="mu" style="cursor:pointer">Minione (${past.length})</summary>${past.map(row).join('')}</details>`:''}</div>`}
function tripSel(id){TRIP.D().sel=id;tripDay='';save();render()}
function tripEdit(id){const t=id?TRIP.G().list.find(x=>x.id==id):null;
 lfModal(`<h3 style="margin-top:0">${t?'Edytuj wyjazd':'Nowy wyjazd'}</h3>
 <div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
  <label>Nazwa<input type="text" id="tr_n" value="${esc(t?t.name:'')}" placeholder="np. Majówka w Krakowie"></label>
  <label>Dokąd (miasto / miejsce)<input type="text" id="tr_d" value="${esc(t?t.dest:'')}" placeholder="np. Kraków"></label>
  <div class="f"><label>Od<input type="date" id="tr_f" value="${t?t.from:''}"></label><label>Do<input type="date" id="tr_t" value="${t?t.to:''}"></label></div>
 </div>
 <div class="f" style="margin-top:16px"><button class="pr" onclick="tripSave('${id||''}')">Zapisz</button>${t?`<button onclick="tripDel('${id}')">Usuń wyjazd</button>`:''}</div>`)}
function tripSave(id){const n=gv('tr_n').trim(),dest=gv('tr_d').trim(),f=gv('tr_f'),to=gv('tr_t');
 if(!n&&!dest){toast('Podaj nazwę lub miejsce');return}
 if(f&&to&&to<f){toast('Data „do” jest przed datą „od”');return}
 const D=TRIP.D();let t=id?D.list.find(x=>x.id==id):null,chg=false;
 if(!t){t={id:uid(),book:[],pack:[],plan:{},bud:[],notes:''};D.list.push(t)}
 chg=t.dest!=dest||t.lat==null;t.name=n||dest;t.dest=dest;t.from=f;t.to=to;D.sel=t.id;tripDay='';lfClose();save();render();
 if(dest&&chg)tripGeo(t.id)}
async function tripGeo(id){const t=TRIP.G().list.find(x=>x.id==id);if(!t||!t.dest)return;
 try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pl&name='+encodeURIComponent(t.dest)).then(x=>x.json()),p=r.results&&r.results[0];
  if(!p){t.lat=t.lon=null;t.geo='';save();render();toast('Nie znaleziono miejsca „'+t.dest+'” — pogoda niedostępna');return}
  t.lat=p.latitude;t.lon=p.longitude;t.geo=[p.name,p.admin1,p.country].filter(Boolean).join(', ');WX={};save();render()}
 catch(e){toast('Brak połączenia — pogodę pobiorę później')}}
function tripDel(id){if(!confirm('Usunąć cały wyjazd wraz z listą pakowania, planem i rezerwacjami?'))return;
 const D=TRIP.D();D.list=D.list.filter(x=>x.id!=id);D.sel=D.list[0]?D.list[0].id:'';lfClose();save();render()}
function tripNotes(el){const t=TRIP.cur();if(t){t.notes=el.value;clearTimeout(tripNotes.t);tripNotes.t=setTimeout(save,400)}}

/* ---- rezerwacje ---- */
function bkEdit(id){const t=TRIP.cur(),b=id?t.book.find(x=>x.id==id):null;
 lfModal(`<h3 style="margin-top:0">${b?'Edytuj':'Dodaj'} rezerwację</h3>
 <div class="f" style="flex-direction:column;align-items:stretch;gap:10px">
  <label>Rodzaj<select id="bk_k">${Object.entries(BK).map(([k,v])=>`<option value="${k}" ${b&&b.k==k?'selected':''}>${v[0]} ${v[1]}</option>`).join('')}</select></label>
  <label>Nazwa<input type="text" id="bk_n" value="${esc(b?b.n:'')}" placeholder="np. Pociąg Warszawa → Kraków"></label>
  <div class="f"><label>Data<input type="date" id="bk_d" value="${b?b.d:(t.from||'')}"></label><label>Godzina<input type="time" id="bk_t" value="${b?b.t||'':''}"></label></div>
  <label>Numer rezerwacji / adres / uwagi<input type="text" id="bk_r" value="${esc(b?b.r:'')}"></label>
 </div>
 <div class="f" style="margin-top:16px"><button class="pr" onclick="bkSave('${id||''}')">Zapisz</button>${b?`<button onclick="bkDel('${id}')">Usuń</button>`:''}</div>`)}
function bkSave(id){const t=TRIP.cur(),n=gv('bk_n').trim();if(!n){toast('Podaj nazwę');return}
 let b=id?t.book.find(x=>x.id==id):null;if(!b){b={id:uid(),ok:0};t.book.push(b)}
 Object.assign(b,{k:gv('bk_k'),n,d:gv('bk_d'),t:gv('bk_t'),r:gv('bk_r').trim()});lfClose();save();render()}
function bkDel(id){if(!confirm('Usunąć tę rezerwację?'))return;const t=TRIP.cur();t.book=t.book.filter(x=>x.id!=id);lfClose();save();render()}
function bkOk(id){const b=TRIP.cur().book.find(x=>x.id==id);b.ok=b.ok?0:1;save();render()}

/* ---- pakowanie ---- */
let PKF=false;
function pkFull(){PKF=!PKF;document.body.style.overflow=PKF?'hidden':'';render()}
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&PKF&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))pkFull()});
function pkAddG(el){const n=el.value.trim(),g=el.dataset.g;if(!n)return;TRIP.cur().pack.push({id:uid(),g,n,ok:0});save();render();const e=[...document.querySelectorAll('.pkq input')].find(x=>x.dataset.g==g);if(e)e.focus()}
function pkAdd(){const t=TRIP.cur(),n=gv('pk_n').trim();if(!n)return;t.pack.push({id:uid(),g:gv('pk_g').trim()||'Inne',n,ok:0});save();render();const e=document.getElementById('pk_n');if(e)e.focus()}
function pkTog(id){const p=TRIP.cur().pack.find(x=>x.id==id);p.ok=p.ok?0:1;save();render()}
function pkRen(id,el){const p=TRIP.cur().pack.find(x=>x.id==id),v=el.value.trim();if(!p)return;if(!v){el.value=p.n;toast('Nazwa nie może być pusta — aby usunąć pozycję, użyj ✕');return}p.n=v;el.defaultValue=v;save()}
function pkDel(id){if(!confirm('Usunąć ten element z listy?'))return;const t=TRIP.cur();t.pack=t.pack.filter(x=>x.id!=id);save();render()}
function pkSeed(){const t=TRIP.cur(),has=new Set(t.pack.map(p=>p.n.toLowerCase()));let n=0;
 const L={...PACK0};try{const s=(LF.get('hl','',{supp:[]}).supp||[]).map(x=>x.n).filter(Boolean);if(s.length)L['Leki']=[...L['Leki'],...s]}catch(e){}
 Object.entries(L).forEach(([g,a])=>a.forEach(x=>{if(!has.has(x.toLowerCase())){t.pack.push({id:uid(),g,n:x,ok:0});n++}}));
 save();render();toast(n?'Dodano '+n+' pozycji':'Wszystko już jest na liście')}
function pkReset(){if(!confirm('Odznaczyć wszystkie spakowane rzeczy?'))return;TRIP.cur().pack.forEach(p=>p.ok=0);save();render()}
function pkSug(n,g){const t=TRIP.cur();if(!t.pack.some(p=>p.n.toLowerCase()==n.toLowerCase()))t.pack.push({id:uid(),g,n,ok:0});save();render()}

/* ---- plan dni ---- */
function tdSet(d){tripDay=d;render()}
function tdAdd(){const t=TRIP.cur(),d=tripDay,n=gv('td_n').trim();if(!n)return;(t.plan[d]=t.plan[d]||[]).push({id:uid(),t:gv('td_t'),n,ok:0});save();render();const e=document.getElementById('td_n');if(e)e.focus()}
function tdTog(id){const L=TRIP.cur().plan[tripDay]||[],p=L.find(x=>x.id==id);if(p){p.ok=p.ok?0:1;save();render()}}
function tdDel(id){if(!confirm('Usunąć ten punkt planu?'))return;const t=TRIP.cur();t.plan[tripDay]=(t.plan[tripDay]||[]).filter(x=>x.id!=id);save();render()}

/* ---- budżet ---- */
function bdAdd(){const t=TRIP.cur(),n=gv('bd_n').trim(),a=num(gv('bd_a'));if(!n||!isFinite(a)){toast('Podaj nazwę i kwotę');return}t.bud.push({id:uid(),n,a:Math.round(a*100)/100});save();render()}
function bdDel(id){if(!confirm('Usunąć ten wydatek?'))return;const t=TRIP.cur();t.bud=t.bud.filter(x=>x.id!=id);save();render()}

/* ---- pogoda ---- */
function wxGet(t){if(t.lat==null)return null;const k=t.lat+','+t.lon,c=WX[k];
 if(c&&(c==='load'||c==='err'||Date.now()-c.at<36e5))return c;if(c==='load')return c;
 WX[k]='load';fetch(`https://api.open-meteo.com/v1/forecast?latitude=${t.lat}&longitude=${t.lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=16`)
  .then(r=>r.json()).then(j=>{const d=j.daily;if(!d||!d.time)throw 0;WX[k]={at:Date.now(),days:d.time.map((x,i)=>({d:x,c:d.weather_code[i],hi:Math.round(d.temperature_2m_max[i]),lo:Math.round(d.temperature_2m_min[i]),p:d.precipitation_probability_max[i],w:Math.round(d.wind_speed_10m_max[i])}))};if(tab=='trip')render()})
  .catch(()=>{WX[k]='err';if(tab=='trip')render()});return WX[k]}
function wxCard(t){let body;
 if(!t.dest)body='<div class="mu">Dodaj miejsce docelowe, a pokażę prognozę.</div>';
 else if(t.lat==null)body=`<div class="mu">Nie ustaliłem lokalizacji „${esc(t.dest)}”.</div><div class="f" style="margin-top:8px"><button onclick="tripGeo('${t.id}')">Spróbuj ponownie</button></div>`;
 else{const w=wxGet(t);
  if(w==='load'||!w)body='<div class="mu">Pobieram prognozę…</div>';
  else if(w==='err')body='<div class="mu">Nie udało się pobrać prognozy (brak połączenia?).</div><div class="f" style="margin-top:8px"><button onclick="WX={};render()">Spróbuj ponownie</button></div>';
  else{const tr=t.from&&t.to?w.days.filter(x=>x.d>=t.from&&x.d<=t.to):[],inTrip=tr.length>0,L=inTrip?tr:w.days.slice(0,7);
   const note=inTrip?(tr.length<TRIP.days(t).length?`Prognoza jest dostępna na ${w.days.length} dni — pokazuję dni, które już obejmuje.`:''):(t.from&&t.from>w.days[w.days.length-1].d?'Termin wyjazdu jest jeszcze poza zasięgiem prognozy (16 dni). Poniżej najbliższe dni w miejscu docelowym.':'Najbliższe dni w miejscu docelowym.');
   body=`<div class="wxs">${L.map(x=>`<div class="wxd"><small>${trFull(x.d)}</small><div class="wxi">${trWmo(x.c)}</div><b>${x.hi}°</b><span class="mu">${x.lo}°</span><span class="wxr" title="Szansa opadów">💧 ${x.p??0}%</span></div>`).join('')}</div>${note?`<div class="mu" style="font-size:12px;margin-top:8px">${note}</div>`:''}${sugCard(t,L,inTrip)}`}}
 return`<div class="card tcard ta-wx"><div class="row"><b>Pogoda${t.geo?` · ${esc(t.geo)}`:''}</b></div>${body}<div class="wxsrc">Źródło: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a></div></div>`}
function sugCard(t,L,inTrip){if(!inTrip||!L.length)return'';const s=[],lo=Math.min(...L.map(x=>x.lo)),hi=Math.max(...L.map(x=>x.hi)),rain=Math.max(...L.map(x=>x.p||0)),wind=Math.max(...L.map(x=>x.w||0));
 if(lo<=5)s.push(['Ciepła kurtka','Ubrania'],['Czapka i rękawiczki','Ubrania']);else if(lo<=12)s.push(['Ciepła bluza','Ubrania']);
 if(hi>=24)s.push(['Krem z filtrem','Higiena'],['Okulary przeciwsłoneczne','Inne'],['Czapka z daszkiem','Ubrania']);
 if(rain>=50)s.push(['Parasol / kurtka przeciwdeszczowa','Ubrania']);if(wind>=40)s.push(['Wiatrówka','Ubrania']);
 const has=new Set(t.pack.map(p=>p.n.toLowerCase())),m=s.filter(x=>!has.has(x[0].toLowerCase()));
 if(!m.length)return'';
 return`<div class="wxs2"><span class="mu">Do pakowania wg pogody:</span> ${m.map(x=>`<button class="rc" onclick="pkSug('${x[0]}','${x[1]}')">+ ${x[0]}</button>`).join('')}</div>`}

/* ---- widok ---- */
function tripV(){const D=TRIP.G(),t=TRIP.cur();
 const B=TRIP.big(),chips=`<div class="chips tchips">${B.map(x=>`<button class="${t&&x.id==t.id?'on':''}" onclick="tripSel('${x.id}')">${esc(x.name||x.dest)}</button>`).join('')}<button onclick="tripNew()">+ Nowy wyjazd</button></div>`,evC=tripEvCard();
 if(!t)return`${evC}<div class="card tempty" style="margin-top:14px"><div class="tbig">✈️</div><h2 style="margin:0">Zaplanuj wyjazd</h2><div class="mu" style="margin:6px 0 16px">Miejsce, termin, pogoda, rezerwacje, lista pakowania, plan dni i budżet — w jednym miejscu.</div><button class="pr" onclick="tripNew()">+ Nowy wyjazd</button></div>`;
 const td=today(),days=TRIP.days(t),n=days.length;
 let cd='',cl='';
 if(t.from){const a=trDiff(t.from,td);
  if(a>0){cd=a;cl=a==1?'dzień do wyjazdu':'dni do wyjazdu'}
  else if(t.to&&td<=t.to){cd=(-a+1);cl='dzień wyjazdu z '+n}
  else if(t.to){cd='✓';cl='wyjazd zakończony'}
  else {cd=a==0?'dziś':'';cl=a==0?'wyjazd':''}}
 const rng=t.from?(t.to&&t.to!=t.from?`${trShort(t.from)} – ${trShort(t.to)} ${pd(t.to).getFullYear()}`:`${trShort(t.from)} ${pd(t.from).getFullYear()}`)+(n>1?` · ${n-1} ${n-1==1?'noc':n-1<5?'noce':'nocy'}`:''):'Ustaw termin wyjazdu';
 const hero=`<div class="card thero"><div><div class="mu" style="text-transform:uppercase;letter-spacing:.06em;font-size:11px">${esc(t.dest||'Wyjazd')}</div><h2>${esc(t.name||t.dest)}</h2><div class="tdate">📅 ${rng}</div>
  <div class="f" style="margin-top:12px"><button onclick="tripEdit('${t.id}')">✎ Edytuj</button></div></div>${cd!==''?`<div class="tcd"><b>${cd}</b><span>${cl}</span></div>`:''}</div>`;
 /* rezerwacje */
 const bk=[...t.book].sort((a,b)=>((a.d||'9')+(a.t||''))<((b.d||'9')+(b.t||''))?-1:1);
 const bkC=`<div class="card tcard ta-bk"><div class="row"><b>Rezerwacje i logistyka</b><button class="sm" onclick="bkEdit()">+ Dodaj</button></div>
  ${bk.length?bk.map(b=>`<div class="trow ${b.ok?'ok':''}"><input type="checkbox" ${b.ok?'checked':''} onchange="bkOk('${b.id}')" title="Załatwione"><div class="tmain" onclick="bkEdit('${b.id}')"><b>${BK[b.k][0]} ${esc(b.n)}</b><span class="mu">${b.d?trFull(b.d):'bez daty'}${b.t?' · '+b.t:''}${b.r?' · '+esc(b.r):''}</span></div></div>`).join(''):'<div class="mu">Transport, noclegi, bilety — dodaj, żeby mieć wszystko pod ręką.</div>'}</div>`;
 /* pakowanie */
 const g={};t.pack.forEach(p=>(g[p.g]=g[p.g]||[]).push(p));const done=t.pack.filter(p=>p.ok).length,pct=t.pack.length?Math.round(done/t.pack.length*100):0;
 const cats=[...new Set([...Object.keys(PACK0),...Object.keys(g)])];
 const pkC=`<div class="card tcard ta-pk${PKF?' full':''}"><div class="row"><b>Pakowanie</b><span class="mu">${done} / ${t.pack.length}${t.pack.length?` · ${pct}%`:''}</span><button class="pkfs" onclick="pkFull()" title="${PKF?'Zamknij pełny ekran':'Pełny ekran'}">${PKF?'✕ Zamknij':'⛶ Pełny ekran'}</button></div>
  ${t.pack.length?`<div class="bar"><i style="width:${pct}%"></i></div>`:''}
  <div class="f pkadd"><input type="text" id="pk_n" placeholder="Co zabrać?" onkeydown="if(event.key=='Enter')pkAdd()"><select id="pk_g">${cats.map(c=>`<option>${esc(c)}</option>`).join('')}</select><button class="pr" onclick="pkAdd()">Dodaj</button></div>
  ${t.pack.length?`<div class="pkgrid">${Object.entries(g).map(([k,L])=>`<div class="pkg"><div class="pkh">${esc(k)} <span class="mu">${L.filter(p=>p.ok).length}/${L.length}</span></div>${L.map(p=>`<div class="pki ${p.ok?'ok':''}"><label class="chk"><input type="checkbox" ${p.ok?'checked':''} onchange="pkTog('${p.id}')"><input type="text" class="pkin" value="${esc(p.n)}" title="Kliknij, aby edytować" onchange="pkRen('${p.id}',this)" onkeydown="if(event.key=='Enter')this.blur();else if(event.key=='Escape'){this.value=this.defaultValue;this.blur()}"></label><button class="x2" onclick="pkDel('${p.id}')" title="Usuń">✕</button></div>`).join('')}${PKF?`<div class="pkq"><input type="text" placeholder="+ dodaj do: ${esc(k)}" data-g="${esc(k)}" onkeydown="if(event.key=='Enter')pkAddG(this)"><button class="pr" onclick="pkAddG(this.previousElementSibling)">+</button></div>`:''}</div>`).join('')}</div>`:'<div class="mu" style="margin:10px 0">Lista jest pusta.</div>'}
  <div class="f" style="margin-top:12px"><button onclick="pkSeed()">Dodaj listę startową</button>${done?'<button onclick="pkReset()">Odznacz wszystko</button>':''}</div></div>`;
 /* plan dni */
 let plC;
 if(!days.length)plC=`<div class="card tcard ta-pl"><div class="row"><b>Plan dni</b></div><div class="mu">Ustaw daty wyjazdu, aby rozpisać plan na poszczególne dni.</div></div>`;
 else{if(!days.includes(tripDay))tripDay=days.includes(td)?td:days[0];
  const L=[...(t.plan[tripDay]||[])].sort((a,b)=>(a.t||'99')<(b.t||'99')?-1:1);
  plC=`<div class="card tcard ta-pl"><div class="row"><b>Plan dni</b><span class="mu">${trFull(tripDay)}</span></div>
  <div class="tdays">${days.map((d,i)=>`<button class="${d==tripDay?'on':''}" onclick="tdSet('${d}')"><small>${WD[(pd(d).getDay()+6)%7]}</small><b>${pd(d).getDate()}</b>${(t.plan[d]||[]).length?'<i></i>':''}</button>`).join('')}</div>
  ${L.map(p=>`<div class="pki ${p.ok?'ok':''}"><label class="chk"><input type="checkbox" ${p.ok?'checked':''} onchange="tdTog('${p.id}')"><span>${p.t?`<b class="mu" style="margin-right:8px">${p.t}</b>`:''}${esc(p.n)}</span></label><button class="x2" onclick="tdDel('${p.id}')" title="Usuń">✕</button></div>`).join('')||'<div class="mu" style="margin:6px 0">Nic jeszcze nie zaplanowane na ten dzień.</div>'}
  <div class="f pkadd" style="margin-top:10px"><input type="time" id="td_t" style="max-width:110px"><input type="text" id="td_n" placeholder="Co planujesz?" onkeydown="if(event.key=='Enter')tdAdd()"><button class="pr" onclick="tdAdd()">Dodaj</button></div></div>`}
 /* budżet */
 const sum=t.bud.reduce((a,b)=>a+b.a,0);
 const bdC=`<div class="card tcard ta-bd"><div class="row"><b>Budżet wyjazdu</b><b>${money(sum)}</b></div>
  ${t.bud.map(b=>`<div class="pki"><span>${esc(b.n)}</span><span class="f" style="gap:8px"><span>${money(b.a)}</span><button class="x2" onclick="bdDel('${b.id}')" title="Usuń">✕</button></span></div>`).join('')||'<div class="mu" style="margin:6px 0">Dodaj planowane wydatki: nocleg, bilety, jedzenie…</div>'}
  <div class="f pkadd" style="margin-top:10px"><input type="text" id="bd_n" placeholder="Wydatek"><input type="text" id="bd_a" inputmode="decimal" placeholder="Kwota" style="max-width:110px" onkeydown="if(event.key=='Enter')bdAdd()"><button class="pr" onclick="bdAdd()">Dodaj</button></div></div>`;
 const ntC=`<div class="card tcard ta-nt"><div class="row"><b>Notatki</b></div><textarea rows="5" placeholder="Adresy, kontakty, pomysły, rzeczy do załatwienia…" oninput="tripNotes(this)" style="width:100%;resize:vertical;margin-top:8px">${esc(t.notes||'')}</textarea></div>`;
 return`${chips}${evC}<div style="height:14px"></div>${hero}<div class="wcols"><div class="wcol">${wxCard(t)}${bkC}${plC}${bdC}${ntC}</div><div class="wcol">${pkC}</div></div>`}
views.trip=()=>tripV();
TABS.push(['trip','Wydarzenia','✈']);

if(document.head){const st=document.createElement('style');st.textContent=`
.trb{display:block;margin-top:3px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;font-weight:600;line-height:1.5;padding:0 6px;border-radius:6px;color:#fff;background:color-mix(in srgb,var(--ac) 70%,transparent);cursor:pointer}.lgh .trb{display:inline-block;margin:0 0 0 8px;vertical-align:middle}
.tchips{margin-bottom:12px}.evr{cursor:pointer;align-items:center}.evr .tmain{flex:1}.evi{font-size:20px;width:28px;text-align:center}.evc{font-size:12px;color:var(--mu);white-space:nowrap}.evc.now{color:var(--ac);font-weight:700}.trb.ev{background:color-mix(in srgb,#8b5cf6 70%,transparent)}
.thero{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:22px 24px;margin-bottom:14px;background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 22%,var(--card)),var(--card) 70%);border-color:color-mix(in srgb,var(--ac) 35%,var(--line))}
.thero h2{margin:4px 0 6px;font-size:28px;line-height:1.15}.tdate{color:var(--mu);font-size:15px}
.tcd{text-align:center;min-width:130px;padding:14px 18px;border-radius:18px;background:color-mix(in srgb,var(--ac) 18%,transparent)}.tcd b{display:block;font-size:44px;line-height:1;font-variant-numeric:tabular-nums}.tcd span{font-size:12px;color:var(--mu)}
.tempty{text-align:center;padding:48px 20px}.tbig{font-size:44px;margin-bottom:8px}
.wcols{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start;margin-top:14px}.wcol{display:flex;flex-direction:column;gap:14px}
.tcard{margin:0}
.tcard .row{margin-bottom:10px}.tcard .bar{margin-bottom:10px}
button.sm{font-size:12px;padding:4px 12px}
.wxs{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}.wxd{flex:0 0 auto;min-width:84px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 8px;border-radius:14px;background:color-mix(in srgb,var(--ac) 8%,transparent);border:1px solid var(--line)}
.wxd small{color:var(--mu);font-size:11px;white-space:nowrap}.wxi{font-size:26px;line-height:1.3}.wxd b{font-size:18px}.wxr{font-size:11px;color:var(--mu);margin-top:2px}
.wxsrc{margin-top:10px;font-size:11px;color:var(--mu);text-align:right}.wxsrc a{color:inherit;text-decoration:underline}
.wxs2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}
.trow{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line)}.trow:first-of-type{border-top:0}.trow input{width:auto;margin-top:4px}
.tmain{display:flex;flex-direction:column;gap:2px;cursor:pointer;min-width:0}.tmain .mu{font-size:12.5px}.trow.ok .tmain{opacity:.5}.trow.ok .tmain b{text-decoration:line-through}
.pkadd{gap:8px;margin-bottom:6px}.pkadd input[type=text]{flex:1;min-width:0}.pkadd select{max-width:130px}.ta-pk .pkadd{flex-wrap:wrap}.ta-pk .pkadd input[type=text]{flex:1 1 100%}.ta-pk .pkadd select{flex:1}
.pkgrid{display:block}.pkq{display:flex;gap:6px;margin-top:6px}.pkq input{flex:1;min-width:0;padding:6px 8px;font-size:13px}.pkq button{padding:4px 12px}.pkfs{margin-left:auto;font-size:13px;padding:6px 10px}.ta-pk .row{align-items:center;gap:10px}
.ta-pk.full{position:fixed;inset:0;z-index:260;margin:0;border-radius:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:16px max(18px,env(safe-area-inset-right)) 40px max(18px,env(safe-area-inset-left));background:var(--bg);box-sizing:border-box;max-width:none}
.ta-pk.full .pkgrid{column-count:4;column-gap:18px}.ta-pk.full .pkg{break-inside:avoid;margin-top:0;margin-bottom:16px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.ta-pk.full .pkadd{max-width:560px}.ta-pk.full .pkadd input[type=text]{flex:2 1 220px}
@media(max-width:1300px){.ta-pk.full .pkgrid{column-count:3}}@media(max-width:900px){.ta-pk.full .pkgrid{column-count:2}}@media(max-width:560px){.ta-pk.full .pkgrid{column-count:1}}
.pkg{margin-top:12px}.pkh{font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--mu);margin-bottom:2px}
.pki{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-top:1px solid color-mix(in srgb,var(--line) 60%,transparent)}.pki label.chk{flex:1;min-width:0}
.pki.ok span,.pki.ok .pkin{opacity:.5;text-decoration:line-through}.pkin{flex:1;min-width:0;border:1px solid transparent;background:transparent;color:inherit;font:inherit;padding:2px 6px;border-radius:8px}.pkin:hover{border-color:var(--line)}.pkin:focus{border-color:var(--ac);background:var(--card);outline:none}.x2{border:0;background:none;color:var(--mu);padding:2px 6px;opacity:.5;cursor:pointer}.x2:hover{opacity:1;color:#e5737d}
.tdays{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px}.tdays button{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:1px;min-width:44px;padding:6px 8px;position:relative}.tdays small{font-size:10.5px;opacity:.75}.tdays button.on{background:var(--ac);color:#fff}.tdays i{position:absolute;bottom:3px;width:4px;height:4px;border-radius:50%;background:var(--gr)}
@media(max-width:1000px){.wcols{display:flex;flex-direction:column;align-items:stretch}.tcard{width:100%;box-sizing:border-box}.wcol{display:contents}.ta-wx{order:0}.ta-bk{order:1}.ta-pk{order:2}.ta-pl{order:3}.ta-bd{order:4}.ta-nt{order:5}.thero{flex-direction:column;align-items:flex-start}.tcd{align-self:stretch}}
@media(max-width:760px){.thero{padding:16px;gap:12px;flex-direction:column;align-items:stretch}.thero h2{font-size:24px}.tcd{display:flex;align-items:baseline;justify-content:center;gap:10px;min-width:0;padding:10px 14px}.tcd b{font-size:32px;display:inline}.trow{padding:11px 0}.trow input[type=checkbox]{width:22px;height:22px;margin-top:2px}.wxd{min-width:76px}.evr .tmain b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tdays button{min-width:48px;padding:8px}.tcard button.sm{padding:8px 14px;font-size:13px}.pkadd select{max-width:none}.x2{padding:8px 10px}}
`;document.head.appendChild(st)}

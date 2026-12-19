/* my-dashboard — lista zadań w widoku „Dzisiaj”: pilne / do zrobienia / bez pośpiechu, odhaczane, wliczane do postępu dnia.
   Dane: S['lf:todo'] = {items:[{id,n,p:'u'|'n'|'l',due:'RRRR-MM-DD' (termin, opcjonalny),dn:'RRRR-MM-DD' (dzień odhaczenia) | ''}]} — synchronizowane jak lf:*.
   Kolor zadania z terminem płynnie przechodzi od zielonego (14+ dni) przez żółty i pomarańczowy do czerwonego (dziś / po terminie).
   Do postępu dnia: otwarte „Pilne” i zadania z terminem na dziś lub po terminie + wszystko, co odhaczono dziś (pozostałe grupy tylko jako plus, żeby kółko nie zależało od długiej listy „kiedyś”). */
const TODO={G:()=>LF.get('todo','',{items:[]}),D:()=>LF.ref('todo','',{items:[]}),
 grp:[['u','Pilne','#e5737d'],['n','Do zrobienia','var(--ac)'],['l','Bez pośpiechu','var(--gr)']]};
function tdoAdd(){const n=gv('tdo_n').trim();if(!n){toast('Wpisz treść zadania');return}TODO.D().items.push({id:uid(),n,p:gv('tdo_p')||'n',due:gv('tdo_d')||'',dn:''});save();render();setTimeout(()=>{const e=document.getElementById('tdo_n');if(e)e.focus()},30)}
function tdoTog(id){const it=TODO.D().items.find(x=>x.id==id);if(!it)return;it.dn=it.dn?'':today();save();render()}
function tdoRen(id,el){const it=TODO.D().items.find(x=>x.id==id),v=el.value.trim();if(!it)return;if(!v){el.value=it.n;toast('Treść nie może być pusta — usuń zadanie przyciskiem ✕');return}it.n=v;el.defaultValue=v;save()}
function tdoDue(id,v){const it=TODO.D().items.find(x=>x.id==id);if(!it)return;it.due=v||'';save();render()}
function tdoPri(id){const it=TODO.D().items.find(x=>x.id==id);if(!it)return;it.p=({u:'n',n:'l',l:'u'})[it.p]||'n';save();render()}
function tdoDel(id){if(!confirm('Usunąć to zadanie?'))return;const T=TODO.D();T.items=T.items.filter(x=>x.id!=id);save();render()}
const tdoDays=x=>x.due?Math.round((pd(x.due)-pd(today()))/864e5):null;
/* zielony (14+ dni) → żółty → pomarańczowy → czerwony (dziś i po terminie) */
const tdoCol=n=>n==null?null:`hsl(${Math.round(135*Math.max(0,Math.min(14,n))/14)} 65% 58%)`;
const tdoLab=n=>n<0?'zaległe '+(-n)+' d':n==0?'dziś':n==1?'jutro':'za '+n+' d';
let tdoShowDone=false;
function todoFull(){const d=today(),it=TODO.G().items,open=it.filter(x=>!x.dn),dn=it.filter(x=>x.dn),dnT=dn.filter(x=>x.dn==d),old=dn.filter(x=>x.dn!=d);
 const row=x=>{const n=tdoDays(x),c=tdoCol(n);return`<div class="tdo ${x.dn?'ok':''}" ${c&&!x.dn?`style="--tc:${c}"`:''}><input type="checkbox" ${x.dn?'checked':''} onchange="tdoTog('${x.id}')"><input type="text" class="tdoin" value="${esc(x.n)}" title="Kliknij, aby edytować" onchange="tdoRen('${x.id}',this)" onkeydown="if(event.key=='Enter')this.blur();else if(event.key=='Escape'){this.value=this.defaultValue;this.blur()}"><span class="tdod ${x.due?'has':''}" ${c&&!x.dn?`style="color:${c}"`:''} title="${x.due?'Termin: '+dlab(x.due)+' — kliknij, aby zmienić':'Ustaw termin'}"><span>${x.due?(x.dn?dShort(x.due):tdoLab(n)):'📅'}</span><input type="date" value="${x.due||''}" onclick="try{this.showPicker()}catch(e){}" onchange="tdoDue('${x.id}',this.value)"></span><button class="tdop" title="Zmień priorytet" onclick="tdoPri('${x.id}')">⇅</button><button class="x2" title="Usuń" onclick="tdoDel('${x.id}')">✕</button></div>`};
 const srt=L=>L.map((x,i)=>[x,i]).sort((a,b)=>((a[0].due||'9')<(b[0].due||'9')?-1:(a[0].due||'9')>(b[0].due||'9')?1:a[1]-b[1])).map(z=>z[0]);
 const g=TODO.grp.map(([k,n,c])=>{const L=[...srt(open.filter(x=>x.p==k)),...dnT.filter(x=>x.p==k)];return L.length?`<div class="tdog"><div class="tl" style="color:${c}"><i style="background:${c}"></i>${n} <span class="mu">${open.filter(x=>x.p==k).length}</span></div>${L.map(row).join('')}</div>`:''}).join('');
 const oldH=old.length?`<div class="tdog"><button class="tdomore" onclick="tdoShowDone=!tdoShowDone;render()">${tdoShowDone?'▾':'▸'} Zrobione wcześniej · ${old.length}</button>${tdoShowDone?old.map(row).join(''):''}</div>`:'';
 return`<div class="card todo todocfg"><div class="row" style="margin-bottom:10px"><b>Zadania</b><span class="mu">${open.length} do zrobienia · ${dnT.length} zrobione dziś</span></div>${g||'<div class="mu" style="font-size:12.5px;margin-bottom:6px">Nic do zrobienia — dodaj pierwsze zadanie.</div>'}${oldH}
 <div class="tdoadd"><div class="f"><input type="text" id="tdo_n" placeholder="Nowe zadanie…" onkeydown="if(event.key=='Enter')tdoAdd()"><button class="pr" onclick="tdoAdd()">+</button></div>
 <div class="f"><select id="tdo_p" title="Priorytet">${TODO.grp.map(([k,n])=>`<option value="${k}" ${k=='n'?'selected':''}>${n}</option>`).join('')}</select><label class="mu tdodl">Termin <input type="date" id="tdo_d" onkeydown="if(event.key=='Enter')tdoAdd()"></label></div></div></div>`}

/* ---- szybka edycja (okno) i zwięzła karta na stronie głównej ---- */
let tdoEd=null;
function tdoEdit(id){const it=id?TODO.G().items.find(x=>x.id==id):null;tdoEd={id:id||'',p:it?it.p:'n',due:it?it.due||'':''};
 lfModal(`<h3 style="margin-top:0">${it?'Edytuj zadanie':'Nowe zadanie'}</h3>
 <div class="f" style="flex-direction:column;align-items:stretch;gap:12px">
  <label>Treść<input type="text" id="te_n" value="${esc(it?it.n:'')}" placeholder="Co trzeba zrobić?" onkeydown="if(event.key=='Enter')tdoEdSave()"></label>
  <div><div class="mu" style="font-size:12px;margin-bottom:6px">Priorytet</div><div class="seg2" id="te_p">${TODO.grp.map(([k,n])=>`<button class="${tdoEd.p==k?'on':''}" onclick="tdoEd.p='${k}';tdoEdUi()">${n}</button>`).join('')}</div></div>
  <div><div class="mu" style="font-size:12px;margin-bottom:6px">Termin</div><div class="f" style="gap:6px;flex-wrap:wrap"><input type="date" id="te_d" value="${tdoEd.due}" style="max-width:160px" onchange="tdoEd.due=this.value">${[['Dziś',0],['Jutro',1],['+7 dni',7]].map(([n,k])=>`<button type="button" onclick="tdoEdD(addD(today(),${k}))">${n}</button>`).join('')}<button type="button" onclick="tdoEdD('')">Bez terminu</button></div></div>
 </div>
 <div class="f" style="margin-top:16px"><button class="pr" onclick="tdoEdSave()">Zapisz</button>${it?`<button onclick="lfClose();tdoDel('${id}')">Usuń</button>`:''}</div>`);setTimeout(()=>{const e=document.getElementById('te_n');if(e)e.focus()},50)}
function tdoEdUi(){const b=document.querySelectorAll('#te_p button');TODO.grp.forEach(([k],i)=>b[i].classList.toggle('on',tdoEd.p==k))}
function tdoEdD(v){tdoEd.due=v;document.getElementById('te_d').value=v}
function tdoEdSave(){const n=gv('te_n').trim();if(!n){toast('Wpisz treść zadania');return}const T=TODO.D();let it=tdoEd.id?T.items.find(x=>x.id==tdoEd.id):null;
 if(!it){it={id:uid(),dn:''};T.items.push(it)}it.n=n;it.p=tdoEd.p;it.due=gv('te_d')||'';lfClose();save();render()}
function todoHome(){const d=today(),it=TODO.G().items,ord={u:0,n:1,l:2},op=it.filter(x=>!x.dn).map((x,i)=>[x,i]).sort((a,b)=>(ord[a[0].p]-ord[b[0].p])||((a[0].due||'9')<(b[0].due||'9')?-1:(a[0].due||'9')>(b[0].due||'9')?1:0)||a[1]-b[1]).map(z=>z[0]),dn=it.filter(x=>x.dn==d);
 const row=x=>{const n=tdoDays(x),c=x.dn?null:tdoCol(n);return`<div class="tdh ${x.dn?'ok':''} ${x.p=='l'&&!x.dn?'lo':''}" ${c?`style="--tc:${c}"`:''}><input type="checkbox" ${x.dn?'checked':''} onchange="tdoTog('${x.id}')"><span class="tdht" onclick="tdoEdit('${x.id}')" title="Kliknij, aby edytować">${esc(x.n)}</span>${x.due&&!x.dn?`<span class="tdhd" style="color:${c}">${tdoLab(n)}</span>`:''}</div>`};
 return`<div class="hsec todo todohome"><div class="tl">Zadania${op.length?` · ${op.length}`:''}</div>${op.concat(dn).map(row).join('')||'<div class="mu" style="font-size:12.5px;margin-bottom:4px">Brak zadań.</div>'}<button class="tdolink" onclick="tdoEdit()">+ Dodaj zadanie</button></div>`}
function hTodo(){return todoFull()}
/* postęp dnia: pilne otwarte + wszystko odhaczone dziś */
{const o=lfToday;lfToday=function(){const r=o(),d=today(),it=TODO.G().items,done=it.filter(x=>x.dn==d).length,urg=it.filter(x=>!x.dn&&(x.p=='u'||(x.due&&x.due<=d))).length,total=r.total+done+urg,dn=r.done+done;return{done:dn,total,pct:total?Math.round(dn/total*100):0}}}
{const o=homeLayout;homeLayout=function(c){return o(c).replace('<div class="dgrid">',todoHome()+'<div class="dgrid">')}}
if(document.head){const st=document.createElement('style');st.textContent=`
.todo .tdog{margin-bottom:10px}.todo .tl i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.tdo{display:flex;align-items:center;gap:8px;padding:3px 0}.tdo input[type=checkbox]{flex:none;width:auto}
.tdoin{flex:1;min-width:0;border:1px solid transparent;background:transparent;color:inherit;font:inherit;padding:2px 6px;border-radius:8px}.tdoin:hover{border-color:var(--line)}.tdoin:focus{border-color:var(--ac);background:var(--card);outline:none}
.tdo.ok .tdoin{opacity:.5;text-decoration:line-through}.tdop,.tdo .x2{border:0;background:none;color:var(--mu);padding:2px 6px;opacity:.35;cursor:pointer;font-size:13px}.tdo:hover .tdop,.tdo:hover .x2{opacity:.9}.tdo .x2:hover{color:#e5737d}
.tdo{border-left:3px solid var(--tc,transparent);padding-left:6px;margin-left:-9px;border-radius:4px;background:color-mix(in srgb,var(--tc,transparent) 9%,transparent)}
.tdod{position:relative;flex:none;font-size:11.5px;font-weight:600;padding:1px 8px;border-radius:999px;border:1px solid var(--line);color:var(--mu);cursor:pointer;white-space:nowrap}.tdod.has{border-color:currentColor}
.tdod input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.tdo:not(:hover) .tdod:not(.has){opacity:.35}
.tdomore{border:0;background:none;color:var(--mu);font-size:12px;padding:2px 0;cursor:pointer}
.tdoadd{margin-top:8px;display:flex;flex-direction:column;gap:6px}.tdoadd>.f{gap:6px}.tdoadd input[type=text]{flex:1;min-width:0}.tdoadd select{flex:none;max-width:140px}.tdodl{display:flex!important;flex-direction:row!important;align-items:center;gap:6px;font-size:12px;flex-wrap:nowrap}
.tdh{display:flex;align-items:center;gap:8px;padding:5px 8px 5px 9px;margin-left:-9px;border-left:3px solid var(--tc,transparent);border-radius:4px;background:color-mix(in srgb,var(--tc,transparent) 8%,transparent)}.tdh input{flex:none;width:auto}
.tdht{flex:1;min-width:0;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tdh.lo .tdht{opacity:.75}.tdh.ok .tdht{opacity:.5;text-decoration:line-through}
.tdhd{flex:none;font-size:11.5px;font-weight:600}.tdolink{border:0;background:none;color:var(--mu);font-size:12.5px;padding:6px 0 0;cursor:pointer}.tdolink:hover{color:var(--tx)}
`;document.head.appendChild(st)}

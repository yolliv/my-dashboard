/* my-dashboard — lista zadań w widoku „Dzisiaj”: pilne / do zrobienia / bez pośpiechu, odhaczane, wliczane do postępu dnia.
   Dane: S['lf:todo'] = {items:[{id,n,p:'u'|'n'|'l',dn:'RRRR-MM-DD' (dzień odhaczenia) | ''}]} — synchronizowane jak lf:*.
   Do postępu dnia: otwarte „Pilne” (trzeba zrobić) + wszystko, co odhaczono dziś (pozostałe grupy tylko jako plus, żeby kółko nie zależało od długiej listy „kiedyś”). */
const TODO={G:()=>LF.get('todo','',{items:[]}),D:()=>LF.ref('todo','',{items:[]}),
 grp:[['u','Pilne','#e5737d'],['n','Do zrobienia','var(--ac)'],['l','Bez pośpiechu','var(--gr)']]};
function tdoAdd(){const n=gv('tdo_n').trim();if(!n){toast('Wpisz treść zadania');return}TODO.D().items.push({id:uid(),n,p:gv('tdo_p')||'n',dn:''});save();render();setTimeout(()=>{const e=document.getElementById('tdo_n');if(e)e.focus()},30)}
function tdoTog(id){const it=TODO.D().items.find(x=>x.id==id);if(!it)return;it.dn=it.dn?'':today();save();render()}
function tdoRen(id,el){const it=TODO.D().items.find(x=>x.id==id),v=el.value.trim();if(!it)return;if(!v){el.value=it.n;toast('Treść nie może być pusta — usuń zadanie przyciskiem ✕');return}it.n=v;el.defaultValue=v;save()}
function tdoPri(id){const it=TODO.D().items.find(x=>x.id==id);if(!it)return;it.p=({u:'n',n:'l',l:'u'})[it.p]||'n';save();render()}
function tdoDel(id){if(!confirm('Usunąć to zadanie?'))return;const T=TODO.D();T.items=T.items.filter(x=>x.id!=id);save();render()}
function todoCard(){const d=today(),it=TODO.G().items,vis=it.filter(x=>!x.dn||x.dn==d),open=vis.filter(x=>!x.dn).length,dn=vis.length-open;
 const row=x=>`<div class="tdo ${x.dn?'ok':''}"><input type="checkbox" ${x.dn?'checked':''} onchange="tdoTog('${x.id}')"><input type="text" class="tdoin" value="${esc(x.n)}" title="Kliknij, aby edytować" onchange="tdoRen('${x.id}',this)" onkeydown="if(event.key=='Enter')this.blur();else if(event.key=='Escape'){this.value=this.defaultValue;this.blur()}"><button class="tdop" title="Zmień priorytet" onclick="tdoPri('${x.id}')">⇅</button><button class="x2" title="Usuń" onclick="tdoDel('${x.id}')">✕</button></div>`;
 const g=TODO.grp.map(([k,n,c])=>{const L=vis.filter(x=>x.p==k).sort((a,b)=>(!!a.dn)-(!!b.dn));return L.length?`<div class="tdog"><div class="tl" style="color:${c}"><i style="background:${c}"></i>${n} <span class="mu">${L.filter(x=>!x.dn).length}</span></div>${L.map(row).join('')}</div>`:''}).join('');
 return`<div class="hsec todo"><div class="tl">Zadania${vis.length?` · ${dn} z ${vis.length}`:''}</div>${g||'<div class="mu" style="font-size:12.5px;margin-bottom:6px">Nic do zrobienia — dodaj pierwsze zadanie.</div>'}
 <div class="f tdoadd"><input type="text" id="tdo_n" placeholder="Nowe zadanie…" onkeydown="if(event.key=='Enter')tdoAdd()"><select id="tdo_p" title="Priorytet">${TODO.grp.map(([k,n])=>`<option value="${k}" ${k=='n'?'selected':''}>${n}</option>`).join('')}</select><button class="pr" onclick="tdoAdd()">+</button></div></div>`}
/* postęp dnia: pilne otwarte + wszystko odhaczone dziś */
{const o=lfToday;lfToday=function(){const r=o(),d=today(),it=TODO.G().items,done=it.filter(x=>x.dn==d).length,urg=it.filter(x=>!x.dn&&x.p=='u').length,total=r.total+done+urg,dn=r.done+done;return{done:dn,total,pct:total?Math.round(dn/total*100):0}}}
{const o=homeLayout;homeLayout=function(c){return o(c).replace('<div class="dgrid">',todoCard()+'<div class="dgrid">')}}
if(document.head){const st=document.createElement('style');st.textContent=`
.todo .tdog{margin-bottom:10px}.todo .tl i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.tdo{display:flex;align-items:center;gap:8px;padding:3px 0}.tdo input[type=checkbox]{flex:none;width:auto}
.tdoin{flex:1;min-width:0;border:1px solid transparent;background:transparent;color:inherit;font:inherit;padding:2px 6px;border-radius:8px}.tdoin:hover{border-color:var(--line)}.tdoin:focus{border-color:var(--ac);background:var(--card);outline:none}
.tdo.ok .tdoin{opacity:.5;text-decoration:line-through}.tdop,.tdo .x2{border:0;background:none;color:var(--mu);padding:2px 6px;opacity:.35;cursor:pointer;font-size:13px}.tdo:hover .tdop,.tdo:hover .x2{opacity:.9}.tdo .x2:hover{color:#e5737d}
.tdoadd{gap:6px;margin-top:6px}.tdoadd input{flex:1;min-width:0}.tdoadd select{max-width:140px;flex:none}
`;document.head.appendChild(st)}

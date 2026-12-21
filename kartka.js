/* my-dashboard — „kartka”: jedna notatka z rysunkiem i ruchomymi blokami tekstu.
   Dane (w tym samym rekordzie notatki co pismo odręczne): S.notes[i] = {id, h:'', cv:1, ink:{s:[…pociągnięcia…], v:{x,y,w}, tb:[{id,x,y,w,h}]}}
   tb = bloki tekstu: pozycja i szerokość w jednostkach kartki, h = HTML oczyszczony przez NT.clean.
   Bloki tekstu korzystają z tych samych poleceń co zwykły edytor (NT.cmd/paint/block/indent/details/link/clear),
   bo NT.act wskazuje aktywny blok, a NT.ed() zwraca właśnie jego. Stare notatki otwierają się w dawnym edytorze. */
const CV={tb:[],burst:0,bt:0,dirty:0,
 ok:b=>b&&typeof b.id=='string'&&/^[\w-]+$/.test(b.id)&&isFinite(b.x)&&isFinite(b.y)&&isFinite(b.w)&&typeof b.h=='string',
 copy(){return CV.tb.map(b=>({id:b.id,x:b.x,y:b.y,w:b.w,s:b.s||1,h:b.h}))},
 load(k){CV.tb=k&&Array.isArray(k.tb)?k.tb.filter(CV.ok).map(b=>({id:b.id,x:+b.x,y:+b.y,w:Math.min(3000,Math.max(120,+b.w)),s:Math.min(4,Math.max(.3,+b.s||1)),h:NT.clean(b.h)})):[];CV.burst=0;CV.dirty=0},
 byEl(ed){const bx=ed&&ed.closest&&ed.closest('.tb');return bx?CV.tb.find(b=>b.id==bx.dataset.id):null},
 boxHtml(b,ed){return`<div class="tb" data-id="${b.id}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;--s:${b.s||1}"><div class="tb-bar" contenteditable="false"><span class="tb-mv" title="Przesuń blok" onpointerdown="CV.mv(event,'${b.id}',0)">⋮⋮</span><span class="tb-x" title="Zmniejsz blok" onclick="CV.sc('${b.id}',.8)">−</span><span class="tb-x" title="Powiększ blok" onclick="CV.sc('${b.id}',1.25)">+</span><span class="tb-x" title="Usuń blok" onclick="CV.rm('${b.id}')">✕</span></div><div class="nt-doc tb-ed" contenteditable="${ed}" spellcheck="true" data-ph="Pisz tutaj…">${b.h}</div><div class="tb-rz" contenteditable="false" title="Zmień szerokość" onpointerdown="CV.mv(event,'${b.id}',1)"></div></div>`},
 render(){const t=document.getElementById('cvt');if(!t)return;t.innerHTML=CV.tb.map(b=>CV.boxHtml(b,IK.tool=='text')).join('');CV.hint()},
 layout(z){const t=document.getElementById('cvt');if(!t)return;if(!t.dataset.i){t.dataset.i=1;CV.render()}
  t.style.transform=`translate(${-IK.v.x*z}px,${-IK.v.y*z}px) scale(${z})`;t.style.setProperty('--iz',Math.min(3,Math.max(1,1/z)))},
 mode(){const on=IK.tool=='text';document.querySelectorAll('#cvt .tb-ed').forEach(e=>e.setAttribute('contenteditable',on?'true':'false'));
  if(!on){const a=document.activeElement;if(a&&a.closest&&a.closest('#cvt')&&a.blur)a.blur();NT.act=null}},
 hint(){const h=document.getElementById('cvhint');if(h)h.classList.toggle('on',!IK.s.length&&!CV.tb.length)},
 /* ---- zapis i historia ---- */
 sync(force){if(!CV.dirty&&!force)return;CV.dirty=0;document.querySelectorAll('#cvt .tb').forEach(bx=>{const b=CV.tb.find(x=>x.id==bx.dataset.id),ed=bx.querySelector('.tb-ed');if(b&&ed)b.h=NT.clean(ed.innerHTML)});CV.hint()},
 /* pierwsza zmiana w serii zapisuje stan do historii (wspólnej z rysunkiem), reszta serii — nie */
 pre(){if(!CV.burst){CV.sync();CV.burst=1;IK.snap()}clearTimeout(CV.pt);CV.pt=setTimeout(()=>{CV.burst=0},1500)},
 flush(){clearTimeout(CV.bt);clearTimeout(CV.pt);if(CV.dirty)CV.sync();CV.burst=0},
 tbInput(ed){const b=CV.byEl(ed);if(!b)return;NT.act=ed;NT.norm();CV.dirty=1;clearTimeout(CV.bt);CV.bt=setTimeout(()=>{clearTimeout(CV.pt);CV.burst=0;CV.sync();IK.save()},450);
  const s=document.getElementById('ikst');if(s)s.textContent='Zapisywanie…';CV.hint()},
 ti(e){const ed=e.target.closest&&e.target.closest('.tb-ed');if(ed)CV.tbInput(ed)},
 fi(e){const ed=e.target.closest&&e.target.closest('.tb-ed');if(!ed)return;NT.act=ed;document.querySelectorAll('#cvt .tb.on').forEach(x=>x.classList.remove('on'));ed.closest('.tb').classList.add('on')},
 fo(e){const ed=e.target.closest&&e.target.closest('.tb-ed');if(!ed)return;const bx=ed.closest('.tb');if(bx)bx.classList.remove('on');
  setTimeout(()=>{if(!ed.isConnected||document.activeElement===ed)return;const a=document.activeElement,b=CV.byEl(ed);
   if(b&&NT.isEmpty(NT.clean(ed.innerHTML))&&!(a&&a.closest&&a.closest('#ikbar')))CV.drop(b.id)},250)},
 drop(id){CV.tb=CV.tb.filter(b=>b.id!=id);const bx=document.querySelector(`#cvt .tb[data-id="${id}"]`);if(bx)bx.remove();CV.hint()},
 key(e){const m=e.ctrlKey||e.metaKey;if(m&&/^[zy]$/i.test(e.key))return;if(e.key=='Escape'){e.target.blur();return}NT.key(e)},
 /* ---- bloki: dodawanie, przesuwanie, szerokość, usuwanie ---- */
 /* dotknięcie palcem istniejącego bloku w dowolnym narzędziu → tryb tekstu i kursor w tym miejscu */
 hitEdit(x,y){const bx=[...document.querySelectorAll('#cvt .tb')].find(el=>{const r=el.querySelector('.tb-ed').getBoundingClientRect();return x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6});if(!bx)return false;
  IK.set('tool','text');const ed=bx.querySelector('.tb-ed');ed.focus({preventScroll:true});
  try{let r=document.caretRangeFromPoint?document.caretRangeFromPoint(x,y):null;if(!r||!ed.contains(r.startContainer)){r=document.createRange();r.selectNodeContents(ed);r.collapse(false)}const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){}return true},
 tapAt(cx,cy){const r=IK.rc();if(!r)return;const z=r.width/IK.v.w,b={id:'b'+uid(),x:Math.round(IK.v.x+(cx-r.left)/z),y:Math.round(IK.v.y+(cy-r.top)/z),w:Math.round(Math.min(700,Math.max(200,IK.v.w*.5))),h:''};
  CV.flush();CV.tb.push(b);CV.render();const ed=document.querySelector(`#cvt .tb[data-id="${b.id}"] .tb-ed`);if(ed)ed.focus();CV.hint()},
 mv(e,id,rz){e.preventDefault();e.stopPropagation();const b=CV.tb.find(x=>x.id==id);if(!b)return;CV.flush();IK.snap();
  const r=IK.rc(),z=r.width/IK.v.w,sx=e.clientX,sy=e.clientY,ox=b.x,oy=b.y,ow=b.w,h=e.currentTarget,el=h.closest('.tb');try{h.setPointerCapture(e.pointerId)}catch(x){}
  const mm=ev=>{const dx=(ev.clientX-sx)/z,dy=(ev.clientY-sy)/z;if(rz){b.w=Math.round(Math.min(3000,Math.max(120,ow+dx/(b.s||1))));el.style.width=b.w+'px'}else{b.x=Math.round(ox+dx);b.y=Math.round(oy+dy);el.style.left=b.x+'px';el.style.top=b.y+'px'}},
   up=()=>{h.removeEventListener('pointermove',mm);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);IK.save()};
  h.addEventListener('pointermove',mm);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)},
 sc(id,f){const b=CV.tb.find(x=>x.id==id);if(!b)return;CV.flush();IK.snap();b.s=Math.min(4,Math.max(.3,Math.round((b.s||1)*f*100)/100));const el=document.querySelector(`#cvt .tb[data-id="${id}"]`);if(el)el.style.setProperty('--s',b.s);IK.save()},
 rm(id){CV.flush();IK.snap();CV.drop(id);IK.save()},
 /* puste miejsce w trybie „Tekst”: dotknięcie = nowy blok, przeciągnięcie = przesuwanie kartki (obsługa w IK) */
 ld(e){if(e.target!==e.currentTarget)return;IK.down(e)},lm(e){if(e.target!==e.currentTarget&&!IK.mp&&!IK.g)return;IK.move(e)},lu(e){IK.up(e)},
 del(){if(!confirm('Usunąć całą notatkę do tego tematu?\n\nTej operacji nie można cofnąć.'))return;clearTimeout(IK.tm);clearTimeout(CV.bt);clearTimeout(CV.pt);
  S.notes=NT.notes().filter(x=>x.id!=ct);save();IK.s=[];CV.tb=[];IK.hist=[];IK.rd=[];IK.id=null;NT.edit=false;toast('Notatka usunięta');render()},
 /* ---- pasek formatowania (te same polecenia co w zwykłym edytorze, bez kolumn) ---- */
 fmt(){const B=(l,ti,c)=>`<button type="button" title="${ti}" onmousedown="event.preventDefault()" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  const sw=(arr,kind,label,cls)=>`<span class="mu nt-lbl">${label}</span>`+arr.map(([k,c,n])=>`<button type="button" class="sw ${cls}" style="--swc:${c}" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: ${n}" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}','${k}')">${cls=='hl'?'':'A'}</button>`).join('')
   +`<button type="button" class="sw rs" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: usuń kolor z zaznaczenia" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}',null)">⊘</button>`;
  return`<div class="nt-bar ik-bar ik-fmt"><select onchange="NT.block(this.value);this.selectedIndex=0" title="Styl akapitu"><option value="" selected>Styl…</option><option value="p">Zwykły tekst</option><option value="h2">Nagłówek</option><option value="h3">Podnagłówek</option><option value="blockquote">Cytat</option></select>${sep}
   ${B('<b>B</b>','Pogrubienie (Ctrl+B)',"NT.cmd('bold')")}${B('<i>I</i>','Kursywa (Ctrl+I)',"NT.cmd('italic')")}${B('<u>U</u>','Podkreślenie (Ctrl+U)',"NT.cmd('underline')")}${B('<s>S</s>','Przekreślenie',"NT.cmd('strikeThrough')")}${sep}
   ${sw(NT_TXT,'span','Tekst','tc')}${sep}${sw(NT_HL,'mark','Zakreślacz','hl')}${sep}
   ${B('• Lista','Lista punktowana',"NT.cmd('insertUnorderedList')")}${B('1. Lista','Lista numerowana',"NT.cmd('insertOrderedList')")}${B('⇥','Wcięcie listy (Tab)',"NT.indent(false)")}${B('⇤','Cofnij wcięcie (Shift+Tab)',"NT.indent(true)")}${B('▸ Zwijany punkt','Wstaw zwijany podpunkt',"NT.details()")}${B('―','Linia pozioma',"NT.cmd('insertHorizontalRule')")}${sep}
   ${B('🔗','Wstaw link',"NT.link()")}${B('⛓✕','Usuń link',"NT.cmd('unlink')")}${B('🖼 Zdjęcie','Dodaj zdjęcie do bloku',"NT.pick()")}${sep}${B('Tx','Usuń formatowanie zaznaczenia',"NT.clear()")}</div><input type="file" id="ntf" accept="image/*" multiple hidden onchange="NT.files(this.files);this.value=''">`},
 /* ---- obwiednia całej zawartości (rysunek + bloki) ---- */
 hgt(b,live){if(live){const el=document.querySelector(`#cvt .tb[data-id="${b.id}"]`);if(el)return el.offsetHeight*(b.s||1)}
  const m=document.createElement('div');m.className='nt-doc tb-ed';m.style.cssText=`position:absolute;left:-99999px;top:0;visibility:hidden;width:${b.w}px`;m.innerHTML=b.h;document.body.appendChild(m);const h=m.offsetHeight*(b.s||1);m.remove();return h},
 bboxAll(s,tb,live){let bb=IK.bbox(s);for(const b of tb){const r=[b.x,b.y,b.x+b.w*(b.s||1),b.y+CV.hgt(b,live)];bb=bb?[Math.min(bb[0],r[0]),Math.min(bb[1],r[1]),Math.max(bb[2],r[2]),Math.max(bb[3],r[3])]:r}return bb},
 /* ---- podgląd (bez edycji) ---- */
 display(ink){const s=(ink.s||[]).filter(IK.ok),tb=(ink.tb||[]).filter(CV.ok).map(b=>({id:b.id,x:+b.x,y:+b.y,w:+b.w,s:Math.min(4,Math.max(.3,+b.s||1)),h:NT.clean(b.h)}));
  const bb=CV.bboxAll(s,tb,false)||[0,0,1000,300],pd=24,x=bb[0]-pd,y=bb[1]-pd,w=Math.max(300,bb[2]-bb[0]+2*pd),h=Math.max(150,bb[3]-bb[1]+2*pd),vb=`${x} ${y} ${w} ${h}`;
  const boxes=tb.map(b=>`<div class="tb-v nt-doc" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;--s:${b.s}">${b.h}</div>`).join('');
  return`<div class="cv-disp" data-w="${w}" style="aspect-ratio:${w}/${h}"><svg class="ik-svg" viewBox="${vb}"><g>${IK.paths(s,'h')}</g></svg><div class="cv-lay"><div class="cv-lt" style="transform:scale(var(--k,1)) translate(${-x}px,${-y}px)">${boxes}</div></div><svg class="ik-svg" viewBox="${vb}"><g>${IK.paths(s,'p')}</g></svg></div>`},
 scan(){document.querySelectorAll('.cv-disp').forEach(el=>{const w=+el.dataset.w;if(w&&el.clientWidth)el.style.setProperty('--k',el.clientWidth/w)})},
 page(n){const t=findT(ct),w=NT.subjOf(ct),tot=NT.total();
  return`<div class="row" style="margin-bottom:10px"><button onclick="NT.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>`
   +`<div class="nt-doc nt-view ik-view" onclick="NT.zoomInk(this)" title="Kliknij, aby powiększyć">${CV.display(n.ink||{})}</div><div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">Edytuj</button></div>`
   +`<div class="mu" style="margin-top:8px">Rozmiar tej notatki: ${NT.kb(JSON.stringify(n.ink||{}).length)} · wszystkie notatki: ${NT.kb(tot)}${tot>3.5e6?' — <b style="color:var(--wn)">zbliżasz się do limitu pamięci przeglądarki (ok. 5 MB na wszystkie dane)</b>':''}</div>`}};

/* ---- podpięcie: nowe notatki i notatki z kartką (n.cv) otwierają się na kartce; stare — w dawnym edytorze ---- */
{const v=NT.view;NT.view=function(){
  const n=this.find(ct),cvn=this.mode&&findT(ct)&&n&&n.cv;
  if(this.mode&&this.edit&&findT(ct)&&(cvn||!n)){
   if(IK.id!=ct||IK.cvId!==ct)IK.tool=n&&n.ink&&n.ink.s&&n.ink.s.length?'pen':'text';
   IK.cv=true;NT.act=null;return IK.view()}
  IK.cv=false;NT.act=null;if(n&&!n.cv&&IK.tool=='text')IK.tool='pen';
  if(cvn&&!this.edit)return CV.page(n);
  return v.call(this)}}
{const z=NT.zoomInk;NT.zoomInk=function(el){z.call(this,el);requestAnimationFrame(CV.scan)}}
{const r1=render;render=function(){r1();requestAnimationFrame(CV.scan)}}
addEventListener('resize',()=>CV.scan());
/* zaznaczenie w bloku tekstu = aktywny blok dla poleceń z paska formatowania */
document.addEventListener('selectionchange',()=>{const s=getSelection();if(!s.rangeCount)return;let n=s.anchorNode;n=n&&(n.nodeType==3?n.parentNode:n);const ed=n&&n.closest&&n.closest('#cvt .tb-ed');if(ed){NT.act=ed;NT.sel=s.getRangeAt(0).cloneRange()}});

if(document.head){const st=document.createElement('style');st.textContent=`
#cvt{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}
.tb{position:absolute;transform:scale(var(--s,1));transform-origin:0 0}.tb-v{transform:scale(var(--s,1));transform-origin:0 0}.tb-ed{outline:none;padding:6px 10px;min-height:1.9em;border:1px dashed transparent;border-radius:8px;background:transparent;margin:0}.tb-ed:empty:before{content:attr(data-ph);color:var(--mu);pointer-events:none}
.ik-wrap.tt .tb-ed{border-color:color-mix(in srgb,var(--mu) 45%,transparent)}.ik-wrap.tt .tb.on .tb-ed{border-color:var(--ac)}
.tb-bar{position:absolute;left:0;bottom:100%;display:none;gap:4px;margin-bottom:2px;transform:scale(calc(var(--iz,1) / var(--s,1)));transform-origin:0 100%}.ik-wrap.tt .tb-bar{display:flex}
.tb-mv,.tb-x{background:var(--card);border:1px solid var(--line);border-radius:7px;padding:1px 9px;font-size:14px;line-height:20px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.tb-x{cursor:pointer;color:var(--mu)}
.tb-rz{display:none;position:absolute;right:-10px;top:6px;bottom:6px;width:16px;cursor:ew-resize;touch-action:none;transform:scale(calc(var(--iz,1) / var(--s,1)));transform-origin:100% 50%}.ik-wrap.tt .tb-rz{display:block}
.tb-rz:after{content:'';position:absolute;left:6px;top:0;bottom:0;width:3px;background:var(--ac);opacity:.55;border-radius:2px}
.tb-ed.nt-doc{overflow:visible}.tb-ed ul,.tb-ed ol{padding-left:24px}
.cv-disp{position:relative;width:100%;overflow:hidden}.cv-disp .ik-svg{position:absolute;inset:0;width:100%;height:100%}
.cv-lay{position:absolute;inset:0;overflow:hidden}.cv-lt{position:absolute;left:0;top:0;transform-origin:0 0}.tb-v{position:absolute;padding:6px 10px;margin:0}.cv-disp .tb-v img{max-width:100%}
#ikbar{flex:none}
`;document.head.appendChild(st)}

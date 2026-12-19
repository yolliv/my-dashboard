/* my-dashboard — pismo odręczne w notatkach tematów (obok edytora tekstu: przełącznik „Tekst / Odręcznie”).
   Dane: S.notes[i].ink = {h:wysokość płótna (szerokość stała = 1000), s:[[rodzaj 'p'|'h', klucz koloru, grubość, [x,y,x,y,…]], …]}.
   Pismo jest wektorowe (nie obraz), więc kolory dopasowują się do motywu tak jak kolory tekstu i zakreślacza w notatkach,
   a pociągnięcia można cofać i wymazywać. Pióro = kolory tekstu (NT_TXT), zakreślacz = kolory zakreślania (NT_HL), rysowany pod piórem. */
const IK={tool:'pen',col:{pen:'tx',hl:'h-y'},wi:{pen:1,hl:1,erase:1},
 W:{pen:[2,4,7,12],hl:[14,22,32,46],erase:[12,24,48,90]},
 s:[],h:500,hist:[],cur:null,id:null,tm:0,full:false,finger:false,pan:null,
 load(){const n=NT.find(ct),k=n&&n.ink;this.s=k&&Array.isArray(k.s)?k.s.filter(IK.ok):[];this.h=Math.max(300,Math.min(4000,+(k&&k.h)||500));this.hist=[];this.id=ct},
 ok:z=>Array.isArray(z)&&/^[ph]$/.test(z[0])&&/^(tx|c-[rybgpo]|h-[rybgpo])$/.test(z[1])&&isFinite(z[2])&&Array.isArray(z[3]),
 d(p){const n=p.length>>1;if(n<1)return'';if(n==1)return`M${+p[0]} ${+p[1]}l0 .01`;let d=`M${+p[0]} ${+p[1]}`;
  for(let i=1;i<n-1;i++)d+=`Q${+p[2*i]} ${+p[2*i+1]} ${(p[2*i]+p[2*i+2])/2} ${(p[2*i+1]+p[2*i+3])/2}`;return d+`L${+p[2*n-2]} ${+p[2*n-1]}`},
 path:z=>`<path class="ik-${z[1]}" stroke-width="${+z[2]}" d="${IK.d(z[3])}"/>`,
 paths(s,kind){return s.filter(z=>z[0]==kind).map(IK.path).join('')},
 svg(ink,ed){const H=Math.max(300,Math.min(4000,+ink.h||500)),s=(ink.s||[]).filter(IK.ok);
  const grid=ed?`<pattern id="ikg" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" class="ik-ln"/></pattern><rect width="1000" height="${H}" fill="url(#ikg)"/>`:'';
  return`<svg class="ik-svg${ed?' ik-ed':''}" id="${ed?'iksvg':''}" viewBox="0 0 1000 ${H}" style="aspect-ratio:1000/${H}" ${ed?`onpointerdown="IK.down(event)" onpointermove="IK.move(event)" onpointerup="IK.up(event)" onpointercancel="IK.up(event)"`:''}>${grid}<g id="${ed?'ikh':''}">${IK.paths(s,'h')}</g><g id="${ed?'ikp':''}">${IK.paths(s,'p')}</g></svg>`},
 /* ---- zapis ---- */
 save(now){clearTimeout(IK.tm);const go=()=>{const L=NT.notes();let n=NT.find(IK.id);
   if(!IK.s.length){if(n&&n.ink){delete n.ink;n.u=new Date().toISOString();if(!n.h)S.notes=L.filter(x=>x!==n);save()}return}
   if(!n){n={id:IK.id,h:'',u:''};L.push(n)}n.ink={h:IK.h,s:IK.s};n.u=new Date().toISOString();save();
   const st=document.getElementById('ikst');if(st)st.textContent='Zapisano ✓ · '+NT.kb(JSON.stringify(n.ink).length)};
  now?go():IK.tm=setTimeout(go,300);const st=document.getElementById('ikst');if(st&&!now)st.textContent='Zapisywanie…'},
 snap(){IK.hist.push(IK.s.slice());if(IK.hist.length>60)IK.hist.shift()},
 undo(){if(!IK.hist.length){toast('Nie ma już zmian do cofnięcia');return}IK.s=IK.hist.pop();IK.redraw();IK.save()},
 redraw(){const h=document.getElementById('ikh'),p=document.getElementById('ikp');if(h)h.innerHTML=IK.paths(IK.s,'h');if(p)p.innerHTML=IK.paths(IK.s,'p')},
 clearAll(){if(!IK.s.length)return;if(!confirm('Wyczyścić całe pismo odręczne w tej notatce?\n\nW tej sesji możesz to jeszcze cofnąć (przycisk ↶).'))return;IK.snap();IK.s=[];IK.redraw();IK.save()},
 more(){if(IK.h>=4000){toast('To maksymalna wysokość');return}IK.h+=300;IK.resize();IK.save()},
 resize(){const v=document.getElementById('iksvg');if(v){v.setAttribute('viewBox','0 0 1000 '+IK.h);v.style.aspectRatio='1000/'+IK.h;const r=v.querySelector('rect');if(r)r.setAttribute('height',IK.h)}},
 /* ---- rysowanie ---- */
 pt(e){const r=document.getElementById('iksvg').getBoundingClientRect();return[Math.round((e.clientX-r.left)*1000/r.width),Math.round((e.clientY-r.top)*1000/r.width)]},
 down(e){if(e.pointerType=='touch'&&(!IK.finger||IK.tool=='hand')){e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch(x){}IK.pan={x:e.clientX,y:e.clientY};return}
  if(IK.tool=='hand'||(e.pointerType=='mouse'&&e.button!==0))return;e.preventDefault();const v=e.currentTarget;try{v.setPointerCapture(e.pointerId)}catch(x){}
  const t=IK.tool,w=IK.W[t][IK.wi[t]],p=IK.pt(e);IK.snap();
  if(t=='erase'){IK.er=w;IK.cur={erase:1};IK.wipe(p);return}
  const k=t=='hl'?'h':'p',z=[k,IK.col[t],w,[p[0],p[1]]];IK.s.push(z);IK.cur=z;
  document.getElementById(k=='h'?'ikh':'ikp').insertAdjacentHTML('beforeend',IK.path(z));IK.el=document.getElementById(k=='h'?'ikh':'ikp').lastElementChild},
 move(e){if(IK.pan&&e.pointerType=='touch'){e.preventDefault();const sc=IK.full?document.getElementById('ikroot'):null,dx=IK.pan.x-e.clientX,dy=IK.pan.y-e.clientY;IK.pan={x:e.clientX,y:e.clientY};if(sc)sc.scrollBy(dx,dy);else scrollBy(dx,dy);return}
 if(!IK.cur)return;e.preventDefault();const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of (L.length?L:[e])){const p=IK.pt(ev);
   if(IK.cur.erase){IK.wipe(p);continue}
   const a=IK.cur[3],lx=a[a.length-2],ly=a[a.length-1];if(Math.hypot(p[0]-lx,p[1]-ly)<1.5)continue;a.push(p[0],p[1])}
  if(!IK.cur.erase&&IK.el)IK.el.setAttribute('d',IK.d(IK.cur[3]))},
 up(e){if(IK.pan&&e.pointerType=='touch'){IK.pan=null;return}if(!IK.cur)return;const er=IK.cur.erase;IK.cur=null;IK.el=null;if(er&&!IK.changed){IK.hist.pop()}IK.changed=false;IK.save()},
 /* gumka usuwa całe pociągnięcia, których dowolny punkt jest bliżej niż promień */
 wipe(p){const R=IK.er/2;const keep=IK.s.filter(z=>{const a=z[3],r=R+z[2]/2;for(let i=0;i<a.length;i+=2)if(Math.hypot(a[i]-p[0],a[i+1]-p[1])<=r)return false;
   for(let i=2;i<a.length;i+=2){const mx=(a[i]+a[i-2])/2,my=(a[i+1]+a[i-1])/2;if(Math.hypot(mx-p[0],my-p[1])<=r)return false}return true});
  if(keep.length!=IK.s.length){IK.s=keep;IK.changed=true;IK.redraw()}},
 /* ---- interfejs ---- */
 set(k,v){IK.tool=k=='tool'?v:IK.tool;if(k=='col')IK.col[IK.tool=='hl'?'hl':'pen']=v;if(k=='w')IK.wi[IK.tool]=+v;IK.ui()},
 ui(){const b=document.getElementById('ikbar');if(b)b.outerHTML=IK.bar();const v=document.getElementById('iksvg');if(v)v.classList.toggle('ik-hand',IK.tool=='hand')},
 txt(){const n=NT.find(ct);return n&&n.h&&n.h.replace(/<[^>]*>|&nbsp;|\s/g,'')?`<div class="nt-doc nt-view ik-txt">${NT.clean(n.h).replace(/<details open="">/g,'<details>')}</div>`:''},
 bar(){const t=IK.tool,B=(l,ti,c,on)=>`<button type="button" class="${on?'on':''}" title="${ti}" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  const tools=[['pen','✎ Pióro'],['hl','🖍 Zakreślacz'],['erase','⌫ Gumka'],['hand','✋ Przewijanie']].map(([k,n])=>B(n,n,`IK.set('tool','${k}')`,t==k)).join('');
  let col='',wid='';
  if(t=='pen'||t=='hl'){const arr=t=='pen'?[['tx','var(--tx)','domyślny'],...NT_TXT]:NT_HL,cur=IK.col[t];
   col=arr.map(([k,c,n])=>`<button type="button" class="sw ${t=='hl'?'hl':''} ${cur==k?'sel':''}" style="--swc:${c}" title="${t=='hl'?'Zakreślacz':'Pióro'}: ${n}" onclick="IK.set('col','${k}')">${t=='hl'?'':'A'}</button>`).join('')}
  if(t!='hand')wid=IK.W[t].map((w,i)=>`<button type="button" class="wd ${IK.wi[t]==i?'sel':''}" title="Grubość ${i+1}" onclick="IK.set('w',${i})"><i style="height:${Math.min(16,Math.max(2,w/(t=='pen'?1:2.6)))}px"></i></button>`).join('');
  return`<div class="nt-bar ik-bar" id="ikbar">${tools}${sep}${col}${col&&wid?sep:''}${wid}${sep}${B('↶','Cofnij (Ctrl+Z)','IK.undo()')}${B('Wyczyść','Wyczyść całe pismo','IK.clearAll()')}${B('+ Miejsce','Powiększ płótno w dół','IK.more()')}${sep}${B(IK.finger?'☝ Palec pisze':'☝ Palec przewija','Rysik pisze, palce przewijają — kliknij, aby zezwolić także palcom na pisanie','IK.finger=!IK.finger;IK.ui()',IK.finger)}${B(IK.full?'⤡ Zamknij pełny ekran':'⤢ Pełny ekran','Powiększ okno do pisania na cały ekran','IK.fs()')}</div>`},
 fs(on){IK.full=on==null?!IK.full:on;const r=document.getElementById('ikroot');if(r){r.classList.toggle('ik-full',IK.full);document.body.classList.toggle('ik-lock',IK.full)}IK.ui()},
 mode(m){IK.off();NT.flush(true);NT.tool=m;NT.edit=true;if(m=='ink')IK.load();render()},
 off(){IK.full=false;document.body.classList.remove('ik-lock')},
 back(){IK.off();IK.save(true);NT.tool='text';NT.back()},
 done(){IK.off();IK.save(true);NT.tool='text';NT.setEdit(false)},
 seg(){return`<div class="seg2" style="margin-bottom:10px"><button class="${NT.tool=='ink'?'':'on'}" onclick="IK.mode('text')">✎ Tekst</button><button class="${NT.tool=='ink'?'on':''}" onclick="IK.mode('ink')">✍ Odręcznie</button></div>`},
 view(){const t=findT(ct),w=NT.subjOf(ct);if(!t||!w)return'';if(IK.id!=ct)IK.load();
  return`<div id="ikroot" class="ik-root${IK.full?' ik-full':''}"><div class="row" style="margin-bottom:10px"><button onclick="IK.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>${IK.seg()}${IK.bar()}
  ${IK.txt()}<div class="ik-wrap">${IK.svg({h:IK.h,s:IK.s},true)}</div>
  <div class="row" style="margin-top:10px"><span id="ikst" class="mu">Pisz rysikiem lub myszą (palce przewijają) — zapisuje się automatycznie</span><button class="pr" onclick="IK.done()">Gotowe</button></div></div>`}};

/* ---- podpięcie do edytora notatek ---- */
NT.tool='text';
{const v=NT.view;NT.view=function(){
  if(this.mode&&this.edit&&this.tool=='ink'&&findT(ct))return IK.view();
  let h=v.call(this);const n=this.find(ct),has=n&&n.ink&&n.ink.s&&n.ink.s.length;
  if(this.edit)return h.replace('<div class="nt-bar" id="ntbar">',IK.seg()+'<div class="nt-bar" id="ntbar">');
  if(has){h=h.replace('<div class="card mu">Brak notatek do tego tematu.</div>','');
   h=h.replace('<div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">',`<div class="nt-doc nt-view ik-view" onclick="NT.zoomInk(this)" title="Kliknij, aby powiększyć">${IK.svg(n.ink,false)}</div><div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">`)}
  return h}}
NT.zoomInk=function(el){const o=document.createElement('div');o.id='ntz';o.className='ov';o.setAttribute('onclick','this.remove()');o.innerHTML='<div class="nt-doc ik-zoom">'+el.innerHTML+'</div>';document.body.appendChild(o)};
{const t=NT.total;NT.total=function(){return t.call(this)+this.notes().reduce((a,x)=>a+(x.ink?JSON.stringify(x.ink).length:0),0)}}
{const o=NT.open;NT.open=function(id){this.tool='text';o.call(this,id)}}
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&IK.full&&document.getElementById('iksvg')){IK.fs(false);return}if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&/^z$/i.test(e.key)&&document.getElementById('iksvg')){e.preventDefault();IK.undo()}});

if(document.head){let css=`
.ik-wrap{border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}
.ik-svg{display:block;width:100%;height:auto}.ik-svg path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ik-svg.ik-ed{touch-action:none;cursor:crosshair}.ik-svg.ik-ed.ik-hand{cursor:grab}.ik-ln{stroke:var(--tx);stroke-width:1;opacity:.13}[data-theme=light] .ik-ln{opacity:.16}
.ik-txt{margin-bottom:10px;padding:12px 14px;max-height:40vh;overflow:auto}.ik-full .ik-txt{max-height:none}
.ik-root.ik-full{position:fixed;inset:0;z-index:60;background:var(--bg);overflow:auto;padding:12px max(12px,env(safe-area-inset-right)) 24px;-webkit-overflow-scrolling:touch}.ik-full .ik-bar{position:sticky;top:0;z-index:5;background:var(--bg)}body.ik-lock{overflow:hidden}
.ik-view{margin-top:12px;cursor:zoom-in;padding:8px}.ik-zoom{background:var(--card);border-radius:14px;padding:12px;width:min(96vw,1100px);max-height:92vh;overflow:auto}
.ik-bar{position:static;margin-bottom:10px}.ik-bar button.on{background:var(--ac);color:#fff}
.ik-bar .sw.sel{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--swc)}
.ik-bar .wd{width:36px;display:flex;align-items:center;justify-content:center;padding:5px 4px}.ik-bar .wd i{display:block;width:20px;background:var(--tx);border-radius:8px}.ik-bar .wd.sel{background:var(--ac)}.ik-bar .wd.sel i{background:#fff}
.ik-tx{stroke:var(--tx)}
`;
 NT_TXT.forEach(([k,c])=>css+=`.ik-${k}{stroke:${c}}[data-theme=light] .ik-${k}{stroke:color-mix(in srgb,${c} 45%,#000)}`);
 NT_HL.forEach(([k,c])=>css+=`.ik-${k}{stroke:${c}}[data-theme=light] .ik-${k}{stroke:color-mix(in srgb,${c} 30%,#fff)}`);
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

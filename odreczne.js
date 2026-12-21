/* my-dashboard — pismo odręczne w notatkach tematów (obok edytora tekstu: przełącznik „Tekst / Odręcznie”).
   Dane: S.notes[i].ink = {s:[[rodzaj 'p'|'h', klucz koloru, grubość, [x,y,x,y,…]], …], v:{x,y,w}}.
   Płótno jest nieskończone: współrzędne są „światowe” (mogą być ujemne), v = aktualny widok (lewy górny róg + szerokość widoczna w jednostkach).
   Pismo jest wektorowe, kolory dopasowują się do motywu. Pióro = kolory tekstu (NT_TXT), zakreślacz = kolory zakreślania (NT_HL).
   Starsze notatki (stałe płótno 1000 × h) działają bez zmian: widok domyślny to x=0, y=0, w=1000. */
const IK={tool:'pen',col:{pen:'tx',hl:'h-y'},wi:{pen:1,hl:1,erase:1},
 W:{pen:[2,4,7,12],hl:[14,22,32,46],erase:[12,24,48,90]},
 s:[],v:{x:0,y:0,w:1000},hist:[],cur:null,id:null,tm:0,full:false,finger:false,tp:new Map(),g:null,mp:null,sel:[],sm:1,rr:null,fp:null,raw:null,cv:false,rd:[],tap:null,
 SM:[['słabe',.7],['średnie',.45],['mocne',.22]],
 K(){return IK.SM[IK.sm][1]},
 cycSm(){IK.sm=(IK.sm+1)%3;try{localStorage.setItem('ik.sm',IK.sm)}catch(x){}IK.ui()},
 load(){const n=NT.find(ct),k=n&&n.ink;this.s=k&&Array.isArray(k.s)?k.s.filter(IK.ok):[];const v=k&&k.v;
  this.v=v&&isFinite(v.x)&&isFinite(v.y)&&v.w>=100&&v.w<=40000?{x:+v.x,y:+v.y,w:+v.w}:{x:0,y:0,w:1000};this.hist=[];this.rd=[];this.sel=[];this.id=ct;CV.load(k)},
 ok:z=>Array.isArray(z)&&/^[ph]$/.test(z[0])&&/^(tx|c-[rybgpo]|h-[rybgpo])$/.test(z[1])&&isFinite(z[2])&&Array.isArray(z[3]),
 d(p){const n=p.length>>1;if(n<1)return'';if(n==1)return`M${+p[0]} ${+p[1]}l0 .01`;let d=`M${+p[0]} ${+p[1]}`;
  for(let i=1;i<n-1;i++)d+=`Q${+p[2*i]} ${+p[2*i+1]} ${(p[2*i]+p[2*i+2])/2} ${(p[2*i+1]+p[2*i+3])/2}`;return d+`L${+p[2*n-2]} ${+p[2*n-1]}`},
 path:(z,i)=>`<path class="ik-${z[1]}" data-i="${i}" stroke-width="${+z[2]}" d="${IK.d(z[3])}"/>`,
 paths(s,kind){return s.map((z,i)=>z[0]==kind?IK.path(z,i):'').join('')},
 bbox(s){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const z of s){const r=z[2]/2,p=z[3];for(let i=0;i+1<p.length;i+=2){a=Math.min(a,p[i]-r);c=Math.max(c,p[i]+r);b=Math.min(b,p[i+1]-r);d=Math.max(d,p[i+1]+r)}}return a>c?null:[a,b,c,d]},
 svg(ink,ed){const s=(ink.s||[]).filter(IK.ok);
  if(ed)return`<svg class="ik-svg ik-bg" id="iksvg0" viewBox="0 0 1000 700" preserveAspectRatio="none"><defs><pattern id="ikg" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" class="ik-ln"/></pattern></defs><rect id="ikbg" width="1000" height="700" fill="url(#ikg)"/><g id="ikh">${IK.paths(s,'h')}</g></svg><div id="cvh" onpointerdown="CV.ld(event)" onpointermove="CV.lm(event)" onpointerup="CV.lu(event)" onpointercancel="CV.lu(event)" onwheel="IK.wheel(event)" onscroll="this.scrollTop=0;this.scrollLeft=0" onfocusin="CV.fi(event)" onfocusout="CV.fo(event)" oninput="CV.ti(event)" onbeforeinput="CV.pre()" onkeydown="CV.key(event)" onpaste="NT.paste(event)"><div id="cvt"></div></div><svg class="ik-svg ik-ed${IK.tool=='hand'?' ik-hand':''}" id="iksvg" viewBox="0 0 1000 700" preserveAspectRatio="none" onpointerdown="IK.down(event)" onpointermove="IK.move(event)" onpointerup="IK.up(event)" onpointercancel="IK.up(event)" onwheel="IK.wheel(event)"><g id="ikp">${IK.paths(s,'p')}</g><g id="ikov"></g></svg>`;
  const b=IK.bbox(s)||[0,0,1000,300],pd=24,x=b[0]-pd,y=b[1]-pd,w=Math.max(300,b[2]-b[0]+2*pd),h=Math.max(150,b[3]-b[1]+2*pd);
  return`<svg class="ik-svg" viewBox="${x} ${y} ${w} ${h}" style="aspect-ratio:${w}/${h}"><g>${IK.paths(s,'h')}</g><g>${IK.paths(s,'p')}</g></svg>`},
 /* ---- zapis ---- */
 save(now){clearTimeout(IK.tm);const go=()=>{if(IK.cv)CV.sync();const L=NT.notes();let n=NT.find(IK.id);const tbs=IK.cv?CV.tb.filter(b=>!NT.isEmpty(b.h)):[];
   if(!IK.s.length&&!tbs.length){if(n&&n.ink){delete n.ink;n.u=new Date().toISOString();if(!n.h)S.notes=L.filter(x=>x!==n);save()}return}
   if(!n){n={id:IK.id,h:'',u:''};L.push(n)}const V=IK.v;n.ink={s:IK.s,v:{x:Math.round(V.x*10)/10,y:Math.round(V.y*10)/10,w:Math.round(V.w*10)/10}};if(tbs.length)n.ink.tb=tbs.map(b=>({id:b.id,x:b.x,y:b.y,w:b.w,s:b.s||1,h:b.h}));if(IK.cv)n.cv=1;n.u=new Date().toISOString();save();
   const st=document.getElementById('ikst');if(st)st.textContent='Zapisano ✓ · '+NT.kb(JSON.stringify(n.ink).length)};
  now?go():IK.tm=setTimeout(go,300);const st=document.getElementById('ikst');if(st&&!now)st.textContent='Zapisywanie…'},
 snap(){IK.hist.push({s:IK.s.slice(),tb:CV.copy()});IK.rd=[];if(IK.hist.length>80)IK.hist.shift()},
 restore(h){IK.s=h.s;CV.tb=h.tb;IK.sel=IK.sel.filter(z=>IK.s.includes(z));IK.redraw();CV.render();IK.save();IK.ui()},
 undo(){CV.flush();if(!IK.hist.length){toast('Nie ma już zmian do cofnięcia');return}IK.rd.push({s:IK.s,tb:CV.copy()});IK.restore(IK.hist.pop())},
 redo(){if(!IK.rd.length){toast('Nie ma zmian do ponowienia');return}IK.hist.push({s:IK.s,tb:CV.copy()});IK.restore(IK.rd.pop())},
 redraw(){CV.hint();const h=document.getElementById('ikh'),p=document.getElementById('ikp');if(h)h.innerHTML=IK.paths(IK.s,'h');if(p)p.innerHTML=IK.paths(IK.s,'p');IK.drawSel()},
 clearAll(){if(!IK.s.length)return;if(!confirm('Wyczyścić całe pismo odręczne w tej notatce?\n\nW tej sesji możesz to jeszcze cofnąć (przycisk ↶).'))return;IK.snap();IK.s=[];IK.sel=[];IK.redraw();IK.save();IK.ui()},
 /* ---- widok: przesuwanie i powiększanie nieskończonego płótna ---- */
 rc(){const v=document.getElementById('iksvg');return v?v.getBoundingClientRect():null},
 apply(){const v=document.getElementById('iksvg');if(!v)return;document.body.classList.add('ik-on');document.documentElement.classList.add('ik-on');
  /* iPad/Safari/Chrome: przytrzymanie rysika lub dłoni na płótnie uruchamia zaznaczanie tekstu (menu „Kopiuj / Szukaj w Google”) —
     blokujemy je na poziomie zdarzeń dotyku, bo samo CSS user-select bywa ignorowane */
  if(!v._ikt){v._ikt=1;['touchstart','touchmove','touchend','gesturestart','gesturechange'].forEach(t=>v.addEventListener(t,e=>{if(e.cancelable)e.preventDefault()},{passive:false}))}const r=v.getBoundingClientRect();if(!r.width||!r.height)return;IK.rr=r;
  if(IK.ro&&IK.roEl!==v){IK.ro.disconnect();IK.ro=null}
  if(!IK.ro&&window.ResizeObserver){IK.ro=new ResizeObserver(()=>IK.apply());IK.ro.observe(v);IK.roEl=v}
  const V=IK.v,z=r.width/V.w,h=r.height/z,vb=`${V.x} ${V.y} ${V.w} ${h}`;v.setAttribute('viewBox',vb);const v0=document.getElementById('iksvg0');if(v0)v0.setAttribute('viewBox',vb);CV.layout(z);
  const bg=document.getElementById('ikbg');if(bg){bg.setAttribute('x',V.x);bg.setAttribute('y',V.y);bg.setAttribute('width',V.w);bg.setAttribute('height',h)}
  const sp=z>=.45?25:z>=.15?100:400,pt=document.getElementById('ikg');if(pt&&pt.getAttribute('width')!=sp){pt.setAttribute('width',sp);pt.setAttribute('height',sp);pt.firstElementChild.setAttribute('d',`M${sp} 0H0V${sp}`)}},
 zoomAt(cx,cy,f){const r=IK.rr=IK.rc();if(!r)return;const V=IK.v,z=r.width/V.w,wx=V.x+(cx-r.left)/z,wy=V.y+(cy-r.top)/z,nw=Math.min(30000,Math.max(120,V.w/f)),nz=r.width/nw;
  V.x=wx-(cx-r.left)/nz;V.y=wy-(cy-r.top)/nz;V.w=nw;IK.apply()},
 panBy(dx,dy){const r=IK.rr||IK.rc();if(!r)return;const z=r.width/IK.v.w;IK.v.x-=dx/z;IK.v.y-=dy/z;IK.apply()},
 zoomBtn(f){const r=IK.rc();if(!r)return;IK.zoomAt(r.left+r.width/2,r.top+r.height/2,f);IK.save()},
 fit(){const r=IK.rc();if(!r)return;const b=IK.cv?CV.bboxAll(IK.s,CV.tb,true):IK.bbox(IK.s);if(!b){IK.v={x:0,y:0,w:1000}}
  else{const pd=40,ar=r.width/r.height,w=Math.max(300,b[2]-b[0]+2*pd,(b[3]-b[1]+2*pd)*ar),h=w/ar;IK.v={x:(b[0]+b[2])/2-w/2,y:(b[1]+b[3])/2-h/2,w}}IK.apply();IK.save()},
 wheel(e){e.preventDefault();IK.rr=IK.rc();if(e.ctrlKey||e.metaKey)IK.zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.01));else IK.panBy(-e.deltaX,-e.deltaY);clearTimeout(IK.wt);IK.wt=setTimeout(()=>IK.save(),400)},
 gInit(){const P=[...IK.tp.values()];if(!P.length){IK.g=null;return}const cx=P.reduce((a,p)=>a+p.x,0)/P.length,cy=P.reduce((a,p)=>a+p.y,0)/P.length;
  IK.g={n:P.length,cx,cy,d:P.length>1?Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y):0}},
 gMove(){const P=[...IK.tp.values()],g=IK.g;if(!g||P.length!=g.n){IK.gInit();return}IK.rr=IK.rc();
  const cx=P.reduce((a,p)=>a+p.x,0)/P.length,cy=P.reduce((a,p)=>a+p.y,0)/P.length;IK.panBy(cx-g.cx,cy-g.cy);
  if(P.length>1&&g.d>0){const d=Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y);if(d>0)IK.zoomAt(cx,cy,d/g.d);g.d=d}g.cx=cx;g.cy=cy;if(IK.tap&&Math.hypot(cx-IK.tap.x,cy-IK.tap.y)>8)IK.tap.mv=1},
 /* dwa szybkie dotknięcia palcem = cofnij ostatnią zmianę */
 dbl(tp){const now=Date.now(),l=IK.lt;if(l&&now-l.t<380&&Math.hypot(tp.x-l.x,tp.y-l.y)<60){IK.lt=null;IK.undo()}else IK.lt={t:now,x:tp.x,y:tp.y}},
 cancelStroke(){const c=IK.cur;if(!c)return;if(c[3]){const i=IK.s.indexOf(c);if(i>=0)IK.s.splice(i,1);IK.hist.pop();IK.redraw()}
  else if(c.erase){if(!IK.changed)IK.hist.pop()}else if(c.drag){IK.hist.pop();IK.drawSel()}else if(c.lasso){const o=document.getElementById('ikov');if(o)o.innerHTML=''}
  IK.cur=null;IK.el=null;IK.changed=false},
 /* ---- rysowanie ---- */
 pt(e){const r=IK.rr||IK.rc(),V=IK.v,z=r.width/V.w;return[Math.round((V.x+(e.clientX-r.left)/z)*10)/10,Math.round((V.y+(e.clientY-r.top)/z)*10)/10]},
 md(){return .7/((IK.rr.width)/IK.v.w)},
 err(x,w){try{const s=document.getElementById('ikst');if(s)s.textContent='Błąd ('+w+'): '+(x&&x.message||x)}catch(y){}console.error(x)},
 down(e){try{IK.down0(e)}catch(x){IK.err(x,'down')}},
 move(e){try{IK.move0(e)}catch(x){IK.err(x,'move')}},
 up(e){try{IK.up0(e)}catch(x){IK.err(x,'up')}IK.flushR()},
 down0(e){try{getSelection().removeAllRanges()}catch(x){}IK.rr=IK.rc();const touch=e.pointerType=='touch',t=IK.tool,
  now=Date.now();
  if(!touch&&e.pointerType=='pen')IK.lastPen=now;
  /* odrzucanie dłoni: dotknięcia w trakcie pisania rysikiem i tuż po nim są ignorowane */
  if(touch&&(IK.lastPen&&now-IK.lastPen<400||IK.cur&&IK.ct=='pen'))return;
  if(IK.cur&&!touch)IK.finish();IK.ct=e.pointerType;
  cap=()=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch(x){}};
  if(touch){IK.tp.set(e.pointerId,{x:e.clientX,y:e.clientY});cap();e.preventDefault();
   if(!IK.finger||t=='hand'||t=='text'||IK.tp.size>1){IK.cancelStroke();IK.gInit();IK.tap=IK.tp.size==1?{x:e.clientX,y:e.clientY,mv:0}:null;return}}
  else{if(t=='hand'||t=='text'||e.button==1){e.preventDefault();cap();IK.mp={x:e.clientX,y:e.clientY};IK.tap=t=='text'?{x:e.clientX,y:e.clientY,mv:0}:null;return}
   if(e.button!==0&&e.pointerType=='mouse')return;e.preventDefault();cap()}
  const p=IK.pt(e);
  if(t=='sel'){if(IK.sel.length&&IK.inSel(p)){IK.snap();IK.cur={drag:1,sx:p[0],sy:p[1],dx:0,dy:0}}
   else{const had=IK.sel.length;IK.sel=[];IK.drawSel();IK.cur={lasso:[p]};if(had)IK.ui()}return}
  const w=IK.W[t][IK.wi[t]];IK.snap();
  if(t=='erase'){IK.er=w;IK.cur={erase:1};IK.wipe(p);return}
  const k=t=='hl'?'h':'p',z=[k,IK.col[t],w,[p[0],p[1]]];IK.s.push(z);CV.hint();IK.cur=z;IK.fp=[p[0],p[1]];IK.raw=null;
  const g=document.getElementById(k=='h'?'ikh':'ikp');g.insertAdjacentHTML('beforeend',IK.path(z,IK.s.length-1));IK.el=g.lastElementChild},
 flushR(){if(IK.pendR&&!IK.cur&&!IK.tp.size&&!IK.mp&&!IK.g){IK.pendR=0;setTimeout(()=>render(),0)}},
 finish(){const c=IK.cur;if(!c)return;IK.up0({pointerType:IK.ct||'pen',pointerId:-1})},
 move0(e){const touch=e.pointerType=='touch';if(e.pointerType=='pen')IK.lastPen=Date.now();
  if(!touch&&IK.cur&&e.buttons===0&&e.pointerType!='mouse'){IK.finish();return}
  if(touch&&IK.tp.has(e.pointerId))IK.tp.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(IK.g&&touch){e.preventDefault();IK.gMove();return}
  if(IK.mp&&!touch){e.preventDefault();IK.rr=IK.rc();IK.panBy(e.clientX-IK.mp.x,e.clientY-IK.mp.y);IK.mp={x:e.clientX,y:e.clientY};if(IK.tap&&Math.hypot(e.clientX-IK.tap.x,e.clientY-IK.tap.y)>6)IK.tap.mv=1;return}
  const c=IK.cur;if(!c)return;e.preventDefault();const L=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of (L.length?L:[e])){const p=IK.pt(ev);
   if(c.erase){IK.wipe(p);continue}
   if(c.lasso){c.lasso.push(p);continue}
   if(c.drag){c.dx=p[0]-c.sx;c.dy=p[1]-c.sy;continue}
   /* wygładzanie: punkt „ciągnie się” za rysikiem (filtr dolnoprzepustowy), a krótkie drgania są pomijane */
   const k=IK.K(),f=IK.fp;f[0]+=(p[0]-f[0])*k;f[1]+=(p[1]-f[1])*k;IK.raw=p;
   const a=c[3],lx=a[a.length-2],ly=a[a.length-1],qx=Math.round(f[0]*10)/10,qy=Math.round(f[1]*10)/10;
   if(Math.hypot(qx-lx,qy-ly)<IK.md())continue;a.push(qx,qy)}
  if(c.lasso)IK.drawLasso();else if(c.drag)IK.dragTo();else if(!c.erase&&IK.el)IK.el.setAttribute('d',IK.d(c[3]))},
 up0(e){const touch=e.pointerType=='touch';if(e.pointerType=='pen')IK.lastPen=Date.now();if(touch)IK.tp.delete(e.pointerId);
  if(IK.g&&touch){if(!IK.tp.size){const tp=IK.tap;IK.tap=null;IK.g=null;IK.save();IK.ui();if(tp&&!tp.mv){if(IK.tool=='text')CV.tapAt(tp.x,tp.y);else if(!(IK.cv&&CV.hitEdit(tp.x,tp.y)))IK.dbl(tp)}}else{IK.tap=null;IK.gInit()}return}
  if(IK.mp&&!touch){IK.mp=null;IK.save();const tp=IK.tap;IK.tap=null;if(tp&&!tp.mv&&IK.tool=='text')CV.tapAt(e.clientX,e.clientY);return}
  const c=IK.cur;if(!c)return;const el=IK.el;IK.cur=null;IK.el=null;
  if(c.erase){if(!IK.changed)IK.hist.pop();IK.changed=false;IK.save();return}
  if(c.lasso){IK.endLasso(c.lasso);return}
  if(c.drag){IK.endDrag(c);return}
  const a=c[3];if(IK.raw&&a.length>=4){const lx=a[a.length-2],ly=a[a.length-1],z=IK.rr.width/IK.v.w;if(Math.hypot(IK.raw[0]-lx,IK.raw[1]-ly)<18/z){a.push(IK.raw[0],IK.raw[1]);if(el)el.setAttribute('d',IK.d(a))}}
  IK.raw=null;IK.save();IK.flushR()},
 /* gumka usuwa całe pociągnięcia, których dowolny punkt jest bliżej niż promień */
 wipe(p){const R=IK.er/2;const keep=IK.s.filter(z=>{const a=z[3],r=R+z[2]/2;for(let i=0;i<a.length;i+=2)if(Math.hypot(a[i]-p[0],a[i+1]-p[1])<=r)return false;
   for(let i=2;i<a.length;i+=2){const mx=(a[i]+a[i-2])/2,my=(a[i+1]+a[i-1])/2;if(Math.hypot(mx-p[0],my-p[1])<=r)return false}return true});
  if(keep.length!=IK.s.length){IK.s=keep;IK.sel=IK.sel.filter(z=>keep.includes(z));IK.changed=true;IK.redraw()}},
 /* ---- zaznaczanie (lasso) i przesuwanie ---- */
 inPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c},
 near(p,R){let best=null,bd=R;for(const s of IK.s){const q=s[3],h=s[2]/2;for(let i=0;i<q.length;i+=2){let d=Math.hypot(q[i]-p[0],q[i+1]-p[1])-h;if(d<bd){bd=d;best=s}
   if(i>1){d=Math.hypot((q[i]+q[i-2])/2-p[0],(q[i+1]+q[i-1])/2-p[1])-h;if(d<bd){bd=d;best=s}}}}return best},
 inSel(p){const b=IK.bbox(IK.sel);if(!b)return false;const pd=12/(IK.rr.width/IK.v.w);return p[0]>=b[0]-pd&&p[0]<=b[2]+pd&&p[1]>=b[1]-pd&&p[1]<=b[3]+pd},
 drawLasso(){const o=document.getElementById('ikov'),c=IK.cur&&IK.cur.lasso;if(o)o.innerHTML=c?`<path class="ik-lasso" d="M${c.map(p=>p[0]+' '+p[1]).join('L')}Z"/>`:''},
 endLasso(P){const o=document.getElementById('ikov');if(o)o.innerHTML='';const z=IK.rr.width/IK.v.w;let a=1e9,b=1e9,c=-1e9,d=-1e9;
  P.forEach(p=>{a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])});
  if(Math.max(c-a,d-b)*z<10){const s=IK.near(P[0],14/z);IK.sel=s?[s]:[]}
  else IK.sel=IK.s.filter(s=>{const q=s[3];let n=0,t=0;for(let i=0;i<q.length;i+=2){t++;if(IK.inPoly(q[i],q[i+1],P))n++}return t&&n/t>=.5});
  IK.drawSel();IK.ui()},
 drawSel(){document.querySelectorAll('.ik-wrap path.ik-picked').forEach(e=>e.classList.remove('ik-picked'));const o=document.getElementById('ikov');if(!o||IK.cur&&IK.cur.lasso)return;
  if(!IK.sel.length){o.innerHTML='';return}
  const set=new Set(IK.sel);document.querySelectorAll('#ikh path,#ikp path').forEach(e=>{if(set.has(IK.s[+e.dataset.i]))e.classList.add('ik-picked')});
  const b=IK.bbox(IK.sel),pd=8;o.innerHTML=`<rect id="iksb" class="ik-selbox" x="${b[0]-pd}" y="${b[1]-pd}" width="${b[2]-b[0]+2*pd}" height="${b[3]-b[1]+2*pd}"/>`},
 dragTo(){const c=IK.cur,tr=`translate(${c.dx} ${c.dy})`;document.querySelectorAll('.ik-wrap path.ik-picked,#iksb').forEach(e=>e.setAttribute('transform',tr))},
 endDrag(c){if(Math.hypot(c.dx,c.dy)<.5){IK.hist.pop();IK.drawSel();return}
  const m=new Map();IK.s=IK.s.map(z=>{if(!IK.sel.includes(z))return z;const n=[z[0],z[1],z[2],z[3].map((v,i)=>Math.round((v+(i%2?c.dy:c.dx))*10)/10)];m.set(z,n);return n});
  IK.sel=IK.sel.map(z=>m.get(z));IK.redraw();IK.save()},
 selScale(f){if(!IK.sel.length)return;const b=IK.bbox(IK.sel);if(!b)return;IK.snap();const ox=b[0],oy=b[1],m=new Map();
  IK.s=IK.s.map(z=>{if(!IK.sel.includes(z))return z;const n=[z[0],z[1],Math.max(.5,Math.round(+z[2]*f*10)/10),z[3].map((v,i)=>Math.round(((i%2?v-oy:v-ox)*f+(i%2?oy:ox))*10)/10)];m.set(z,n);return n});
  IK.sel=IK.sel.map(z=>m.get(z));IK.redraw();IK.save()},
 /* po scaleniu z chmurą: edytor bbieżącej notatki dostaje połączony stan */
 adopt(id){if(IK.id!=id||!document.getElementById('iksvg'))return;const n=NT.find(id),k=n&&n.ink;if(!k)return;IK.s=Array.isArray(k.s)?k.s.filter(IK.ok):[];IK.sel=[];if(IK.cv){CV.load(k);CV.render()}IK.redraw()},
 selDel(){if(!IK.sel.length)return;IK.snap();IK.s=IK.s.filter(z=>!IK.sel.includes(z));IK.sel=[];IK.redraw();IK.save();IK.ui()},
 selDup(){if(!IK.sel.length)return;IK.snap();const cp=IK.sel.map(z=>[z[0],z[1],z[2],z[3].map(v=>Math.round((v+30)*10)/10)]);IK.s.push(...cp);IK.sel=cp;IK.redraw();IK.save()},
 selClear(){IK.sel=[];IK.drawSel();IK.ui()},
 /* ---- interfejs ---- */
 set(k,v){if(k=='tool'){IK.tool=v;if(v!='sel')IK.sel=[]}if(k=='col')IK.col[IK.tool=='hl'?'hl':'pen']=v;if(k=='w')IK.wi[IK.tool]=+v;IK.ui()},
 ui(){const b=document.getElementById('ikbar');if(b)b.outerHTML=IK.bar();const v=document.getElementById('iksvg');if(v)v.classList.toggle('ik-hand',IK.tool=='hand');const w=document.querySelector('.ik-wrap');if(w)w.classList.toggle('tt',IK.tool=='text');CV.mode();IK.drawSel()},
 txt(){const n=NT.find(ct);return n&&n.h&&n.h.replace(/<[^>]*>|&nbsp;|\s/g,'')?`<div class="nt-doc nt-view ik-txt">${NT.clean(n.h).replace(/<details open="">/g,'<details>')}</div>`:''},
 bar(){const t=IK.tool,B=(l,ti,c,on)=>`<button type="button" class="${on?'on':''}" title="${ti}" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  const tools=[...(IK.cv?[['text','▤ Tekst']]:[]),['pen','✎ Pióro'],['hl','🖍 Zakreślacz'],['erase','⌫ Gumka'],['sel','⬚ Zaznacz'],['hand','✋ Przesuwanie']].map(([k,n])=>B(n,n,`IK.set('tool','${k}')`,t==k)).join('');
  let col='',wid='',sa='';
  if(t=='pen'||t=='hl'){const arr=t=='pen'?[['tx','var(--tx)','domyślny'],...NT_TXT]:NT_HL,cur=IK.col[t];
   col=arr.map(([k,c,n])=>`<button type="button" class="sw ${t=='hl'?'hl':''} ${cur==k?'sel':''}" style="--swc:${c}" title="${t=='hl'?'Zakreślacz':'Pióro'}: ${n}" onclick="IK.set('col','${k}')">${t=='hl'?'':'A'}</button>`).join('')}
  if(t=='pen'||t=='hl'||t=='erase')wid=IK.W[t].map((w,i)=>`<button type="button" class="wd ${IK.wi[t]==i?'sel':''}" title="Grubość ${i+1}" onclick="IK.set('w',${i})"><i style="height:${Math.min(16,Math.max(2,w/(t=='pen'?1:2.6)))}px"></i></button>`).join('');
  if(t=='sel')sa=IK.sel.length?`<span class="mu" style="font-size:12px">zaznaczono: ${IK.sel.length}</span>${B('− Mniejsze','Zmniejsz zaznaczone o 20%','IK.selScale(.8)')}${B('+ Większe','Powiększ zaznaczone o 25%','IK.selScale(1.25)')}${B('⧉ Duplikuj','Duplikuj zaznaczone','IK.selDup()')}${B('🗑 Usuń','Usuń zaznaczone (Delete)','IK.selDel()')}${B('Odznacz','Odznacz','IK.selClear()')}`:`<span class="mu" style="font-size:12px">obrysuj to, co chcesz zaznaczyć, potem przeciągnij</span>`;
  return`<div id="ikbar"><div class="nt-bar ik-bar">${tools}${sep}${col}${col&&wid?sep:''}${wid}${sa}${sep}${B('↶','Cofnij (Ctrl+Z)','IK.undo()')}${B('Wyczyść','Wyczyść całe pismo','IK.clearAll()')}${sep}${B('−','Oddal','IK.zoomBtn(1/1.3)')}${B('+','Przybliż','IK.zoomBtn(1.3)')}${B('⌂','Dopasuj widok do napisanego','IK.fit()')}${sep}${B('〰 '+IK.SM[IK.sm][0],'Wygładzanie kreski — kliknij, aby zmienić','IK.cycSm()')}${B(IK.finger?'☝ Palec pisze':'☝ Palec przesuwa','Rysik pisze, palce przesuwają i powiększają (szczypanie) — kliknij, aby zezwolić także palcom na pisanie','IK.finger=!IK.finger;IK.ui()',IK.finger)}${B(IK.full?'⤡ Zamknij pełny ekran':'⤢ Pełny ekran','Pole do pisania na cały ekran (Esc wychodzi)','IK.fs()')}</div>${IK.cv&&t=='text'?CV.fmt():''}</div>`},
 fs(on){IK.full=on==null?!IK.full:on;const r=document.getElementById('ikroot');if(r){r.classList.toggle('ik-full',IK.full);document.body.classList.toggle('ik-lock',IK.full)}IK.ui();requestAnimationFrame(()=>IK.apply())},
 off(){IK.full=false;document.body.classList.remove('ik-lock')},
 mode(m){IK.off();NT.flush(true);NT.tool=m;NT.edit=true;if(m=='ink')IK.load();render()},
 back(){IK.off();IK.save(true);NT.tool='text';NT.back()},
 done(){IK.off();IK.save(true);NT.tool='text';NT.setEdit(false)},
 seg(){return`<div class="seg2" style="margin-bottom:10px"><button class="${NT.tool=='ink'?'':'on'}" onclick="IK.mode('text')">✎ Tekst</button><button class="${NT.tool=='ink'?'on':''}" onclick="IK.mode('ink')">✍ Odręcznie</button></div>`},
 view(){const t=findT(ct),w=NT.subjOf(ct);if(!t||!w)return'';if(IK.id!=ct||IK.cvId!==(IK.cv?ct:null)){IK.load()}IK.cvId=IK.cv?ct:null;
  requestAnimationFrame(()=>{IK.apply();setTimeout(IK.apply,80)});
  return`<div id="ikroot" class="ik-root${IK.full?' ik-full':''}"><div class="ik-hd"><div class="row" style="margin-bottom:10px"><button onclick="IK.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>${IK.cv?'':IK.seg()}</div>${IK.bar()}
  <div class="ik-hd">${IK.cv?'':IK.txt()}</div><div class="ik-wrap${IK.tool=='text'?' tt':''}">${IK.svg({s:IK.s},true)}${IK.cv?'<div class="cv-hint" id="cvhint">Wybierz „▤ Tekst” i dotknij kartki, aby wstawić blok tekstu — albo pisz od razu rysikiem.</div>':''}</div>
  <div class="row ik-hd" style="margin-top:10px"><span id="ikst" class="mu">Nieskończona kartka: rysikiem piszesz, palcami przesuwasz i powiększasz (szczypanie) — zapisuje się automatycznie</span><span class="f">${IK.cv&&NT.find(ct)?'<button onclick="CV.del()">🗑 Usuń notatkę</button>':''}<button class="pr" onclick="IK.done()">Gotowe</button></span></div></div>`}};
{const r0=render;render=function(){if(document.getElementById('iksvg')&&(IK.cur||IK.tp.size||IK.mp||IK.g)){IK.pendR=1;return}r0();if(!document.getElementById('iksvg')){document.body.classList.remove('ik-on');document.documentElement.classList.remove('ik-on')}}}
/* Podczas pisania nic na stronie nie może się zaznaczać ani otwierać menu (dłoń na ekranie, długie przytrzymanie, dwuklik). */
document.addEventListener('selectionchange',()=>{if(!document.body.classList.contains('ik-on'))return;const a=document.activeElement;if(a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.closest&&a.closest('.tb-ed')))return;const s=getSelection();if(s&&!s.isCollapsed)s.removeAllRanges()});
/* dotyk dłoni na pasku narzędzi tuż po pisaniu rysikiem nie może przełączać narzędzi ani klikać przycisków */
document.addEventListener('pointerdown',e=>{if(e.pointerType=='pen'){IK.lastPen=Date.now();return}
 if(e.pointerType=='touch'&&document.getElementById('iksvg')&&(IK.cur&&IK.ct=='pen'||IK.lastPen&&Date.now()-IK.lastPen<400)){IK.palm=Date.now();e.preventDefault()}},true);
document.addEventListener('click',e=>{if(IK.palm&&Date.now()-IK.palm<900&&document.getElementById('iksvg')){e.stopPropagation();e.preventDefault()}},true);
try{const s=localStorage.getItem('ik.sm'),q=+s;if(s!==null&&q>=0&&q<3)IK.sm=q}catch(x){}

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
['selectstart','contextmenu','dragstart'].forEach(t=>document.addEventListener(t,e=>{if(!document.body.classList.contains('ik-on'))return;const a=e.target&&e.target.closest?e.target:null;if(a&&a.closest('input,textarea,select,.tb-ed'))return;e.preventDefault()},true));
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&IK.full&&document.getElementById('iksvg')){IK.fs(false);return}if((e.key=='Delete'||e.key=='Backspace')&&IK.sel.length&&document.getElementById('iksvg')&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')&&!(document.activeElement&&document.activeElement.isContentEditable)){e.preventDefault();IK.selDel();return}if((e.ctrlKey||e.metaKey)&&!e.altKey&&document.getElementById('iksvg')){if(/^z$/i.test(e.key)&&!e.shiftKey){e.preventDefault();IK.undo()}else if(/^y$/i.test(e.key)||/^z$/i.test(e.key)&&e.shiftKey){e.preventDefault();IK.redo()}}});

if(document.head){let css=`
.ik-wrap{position:relative;height:68vh;min-height:420px;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}
.ik-svg{display:block;width:100%;height:auto}.ik-svg path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.ik-svg.ik-ed{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ik-svg.ik-ed.ik-hand{cursor:grab}
.ik-ln{stroke:var(--tx);stroke-width:1;opacity:.13}[data-theme=light] .ik-ln{opacity:.17}
.ik-svg path.ik-lasso{fill:rgba(106,127,176,.14);stroke:var(--ac);stroke-width:1.5;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}
.ik-svg rect.ik-selbox{fill:none;stroke:var(--ac);stroke-width:1.5;stroke-dasharray:6 4;vector-effect:non-scaling-stroke;pointer-events:none}
.ik-svg path.ik-picked{filter:drop-shadow(0 0 3px var(--ac))}
html.ik-on,body.ik-on,body.ik-on *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}body.ik-on input,body.ik-on textarea,body.ik-on .tb-ed,body.ik-on .tb-ed *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}body.ik-on{touch-action:manipulation;overscroll-behavior:none}
.ik-root,.ik-root *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.ik-root img{-webkit-user-drag:none}
.ik-txt{margin-bottom:10px;padding:12px 14px;max-height:40vh;overflow:auto}
.ik-view{margin-top:12px;cursor:zoom-in;padding:8px}.ik-zoom{background:var(--card);border-radius:14px;padding:12px;width:min(96vw,1100px);max-height:92vh;overflow:auto}
.ik-root.ik-full{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;overflow:hidden;padding:8px max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom))}
.ik-full .ik-hd{display:none}.ik-full .ik-wrap{flex:1;height:auto;min-height:0;border-radius:10px}.ik-full .ik-bar{margin-bottom:8px;flex:none}body.ik-lock{overflow:hidden}
.ik-wrap .ik-bg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}#cvh{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2;touch-action:none}.ik-wrap.tt #cvh{pointer-events:auto;cursor:text}.ik-wrap #iksvg{z-index:3}.ik-wrap.tt #iksvg{pointer-events:none}
.cv-hint{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);z-index:4;color:var(--mu);text-align:center;max-width:80%;pointer-events:none;display:none}.cv-hint.on{display:block}
.ik-bar{position:static;margin-bottom:10px}.ik-bar button.on{background:var(--ac);color:#fff}
.ik-bar .sw.sel{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--swc)}
.ik-bar .wd{width:36px;display:flex;align-items:center;justify-content:center;padding:5px 4px}.ik-bar .wd i{display:block;width:20px;background:var(--tx);border-radius:8px}.ik-bar .wd.sel{background:var(--ac)}.ik-bar .wd.sel i{background:#fff}
.ik-tx{stroke:var(--tx)}
`;
 NT_TXT.forEach(([k,c])=>css+=`.ik-${k}{stroke:${c}}[data-theme=light] .ik-${k}{stroke:color-mix(in srgb,${c} 45%,#000)}`);
 NT_HL.forEach(([k,c])=>css+=`.ik-${k}{stroke:${c}}[data-theme=light] .ik-${k}{stroke:color-mix(in srgb,${c} 30%,#fff)}`);
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

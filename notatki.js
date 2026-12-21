/* my-dashboard — pełne notatki do tematów (Przedmioty → temat → „📝 Notatki”).
   Edytor tekstu: formatowanie, kolory tekstu i zakreślacza, zwijane podpunkty, listy z wcięciami, zdjęcia, linki, cofanie/ponawianie.
   Zapis: S.notes = [{id: id tematu, h: HTML, u: czas zapisu}]. HTML jest czyszczony (whitelist) przy zapisie i wyświetlaniu.
   Zdjęcia są zmniejszane (max 1000 px, JPEG) i trzymane w notatce jako data: URL — stąd limit rozmiaru NT.MAX. */
const NT_TXT=[['c-r','#E69DA3','czerwony'],['c-y','#E8D795','żółty'],['c-b','#9DC6E8','niebieski'],['c-g','#A6D2B2','zielony'],['c-p','#E5A9C9','różowy'],['c-o','#E9B58C','pomarańczowy']];
const NT_HL=[['h-r','#633B40','czerwony'],['h-y','#655B37','żółty'],['h-b','#354F68','niebieski'],['h-g','#3D5948','zielony'],['h-p','#65465B','różowy'],['h-o','#694B35','pomarańczowy']];
const NT={mode:false,edit:false,sel:null,tm:0,sn:0,dirty:false,MAX:2.5e6,hist:[],hp:-1,imgs:new Map(),imgList:[],
 notes(){return S.notes=S.notes||[]},
 find(id){return this.notes().find(x=>x.id==id)},
 subjOf(id){for(const k in S.syl)for(const sec of S.syl[k])if(sec.t.some(t=>t.id==id))return{k,sec};return null},
 kb(n){return n>=1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB'},
 total(){return this.notes().reduce((a,x)=>a+(x.h||'').length,0)},
 resetHist(){this.hist=[];this.hp=-1;this.imgs=new Map();this.imgList=[]},
 open(id){const w=this.subjOf(id);if(!w)return;this.flush(true);sub=w.k;xp[w.sec.id]=true;ct=id;this.mode=true;const n=this.find(id);this.edit=!(n&&n.h);tab='topic';render();scrollTo(0,0)},
 back(){this.flush(true);this.mode=false;const w=this.subjOf(ct);if(w)sub=w.k;tab='subj';render();scrollTo(0,0)},
 setEdit(on){this.flush(true);this.edit=on;render()},
 purge(ids){if(!ids.length)return;const L=this.notes();if(L.some(n=>ids.includes(n.id))){S.notes=L.filter(n=>!ids.includes(n.id));save()}},
 /* jednorazowo: dawne krótkie pole „Notatka” przy temacie (t.note) staje się pierwszą pełną notatką — nic nie ginie */
 migrate(){if(S.noteMig)return;let n=0;for(const k in S.syl)for(const sec of S.syl[k])for(const t of sec.t){const txt=(t.note||'').trim();
  if(txt&&!this.find(t.id)){this.notes().push({id:t.id,h:'<p>'+esc(txt).replace(/\n/g,'<br>')+'</p>',u:''});n++}}
  S.noteMig=1;save();if(n)toast('Dawne krótkie notatki ('+n+') przeniesiono do nowych notatek')},

 /* ---------- bezpieczne HTML ---------- */
 clean(html){const doc=new DOMParser().parseFromString('<body>'+(html||'')+'</body>','text/html'),out=document.createElement('div');NT.walk(doc.body,out);return out.innerHTML},
 walk(src,dst){const TAG={H1:'h2',H2:'h2',H3:'h3',H4:'h3',H5:'h3',H6:'h3',P:'p',DIV:'div',B:'b',STRONG:'b',I:'i',EM:'i',U:'u',S:'s',STRIKE:'s',DEL:'s',UL:'ul',OL:'ol',LI:'li',BLOCKQUOTE:'blockquote',CODE:'code',PRE:'pre',SUB:'sub',SUP:'sup'};
  const DROP=/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SELECT|TEXTAREA|SVG|CANVAS|VIDEO|AUDIO|LINK|META|NOSCRIPT|TEMPLATE|HEAD|TITLE)$/;
  for(const n of src.childNodes){
   if(n.nodeType==3){dst.appendChild(document.createTextNode(n.nodeValue));continue}if(n.nodeType!=1)continue;const tg=n.tagName;if(DROP.test(tg))continue;
   if(tg=='IMG'){const s=(n.getAttribute('src')||'').trim();if(/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]+$/i.test(s)||/^https:\/\//i.test(s)){const i=document.createElement('img');i.setAttribute('src',s);const a=n.getAttribute('alt');if(a)i.setAttribute('alt',a.slice(0,200));dst.appendChild(i)}continue}
   if(tg=='BR'||tg=='HR'){dst.appendChild(document.createElement(tg.toLowerCase()));continue}
   if(tg=='A'){const h=(n.getAttribute('href')||'').trim();if(/^(https?:|mailto:)/i.test(h)){const a=document.createElement('a');a.setAttribute('href',h);a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer');NT.walk(n,a);dst.appendChild(a)}else NT.walk(n,dst);continue}
   if(tg=='DETAILS'){const e=document.createElement('details');if(n.hasAttribute('open'))e.setAttribute('open','');NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='SUMMARY'){const e=document.createElement('summary');NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='MARK'){const e=document.createElement('mark');let c=n.getAttribute('class')||'';c=Object.hasOwn(NT.mapH,c)?NT.mapH[c]:c;if(/^h-[rybgpo]$/.test(c))e.className=c;NT.walk(n,e);dst.appendChild(e);continue}
   if(tg=='SPAN'||tg=='FONT'){const c=n.getAttribute('class')||'';
    if(tg=='SPAN'&&(Object.hasOwn(NT.mapC,c)||/^c-[rybgpo]$/.test(c))){const e=document.createElement('span');e.className=Object.hasOwn(NT.mapC,c)?NT.mapC[c]:c;NT.walk(n,e);dst.appendChild(e);continue}
    const st=(n.getAttribute('style')||'').toLowerCase();let cur=dst;const wrap=t=>{const e=document.createElement(t);cur.appendChild(e);cur=e};
    if(/font-weight:\s*(bold|[6-9]00)/.test(st))wrap('b');if(/font-style:\s*italic/.test(st))wrap('i');if(/text-decoration[^;]*underline/.test(st))wrap('u');if(/text-decoration[^;]*line-through/.test(st))wrap('s');
    NT.walk(n,cur);continue}
   if(tg=='DIV'){const c=(n.getAttribute('class')||'').trim();
    if(c=='cols'&&!NT._col){const e=document.createElement('div');e.className='cols';NT.walk(n,e);dst.appendChild(e);continue}
    if(c=='col'&&dst.className=='cols'){NT._col=(NT._col||0)+1;const e=document.createElement('div');e.className='col';NT.walk(n,e);NT._col--;dst.appendChild(e);continue}
    if(c=='cols'||c=='col'){NT.walk(n,dst);continue}}
   const t=TAG[tg];if(t){const e=document.createElement(t);NT.walk(n,e);dst.appendChild(e)}else NT.walk(n,dst)}},
 isEmpty(h){const d=document.createElement('div');d.innerHTML=h;return !d.textContent.trim()&&!d.querySelector('img,hr,details')},

 /* ---------- zapis ---------- */
 input(){if(this.cvOn())return CV.tbInput(this.act);this.norm();this.dirty=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.flush(),700);clearTimeout(this.sn);this.sn=setTimeout(()=>this.snap(),450);const s=document.getElementById('ntst');if(s)s.textContent='Zapisywanie…'},
 /* final=true: wyjście z edytora. Pusta treść NIGDY nie kasuje zapisanej notatki bez potwierdzenia. */
 flush(final){clearTimeout(this.tm);const ed=document.getElementById('ned');if(!ed||!this.dirty)return;
  const id=ed.dataset.tid,h=this.clean(ed.innerHTML),L=this.notes(),r=L.find(x=>x.id==id),st=document.getElementById('ntst');
  if(this.isEmpty(h)){if(!r){this.dirty=false;return}
   if(r.ink&&r.ink.s&&r.ink.s.length){this.dirty=false;if(r.h){r.h='';r.u=new Date().toISOString();save()}return} /* zostaje pismo odręczne */
   if(!final){if(st)st.textContent='Notatka jest pusta — zapisana wersja zostaje, dopóki jej nie usuniesz';return}
   this.dirty=false;if(confirm('Notatka jest pusta. Usunąć zapisaną notatkę do tego tematu?\n\nTej operacji nie można cofnąć.')){S.notes=L.filter(x=>x!==r);save()}return}
  this.dirty=false;if(r){if(r.h===h)return;r.h=h;r.u=new Date().toISOString()}else L.push({id,h,u:new Date().toISOString()});
  save();if(st)st.textContent='Zapisano ✓ · '+this.kb(h.length)},
 del(){const ed=document.getElementById('ned');if(!ed)return;if(!confirm('Usunąć całą notatkę do tego tematu?\n\nTej operacji nie można cofnąć.'))return;
  const id=ed.dataset.tid;S.notes=this.notes().filter(x=>x.id!=id);save();ed.innerHTML='';this.dirty=false;this.resetHist();this.snap();const st=document.getElementById('ntst');if(st)st.textContent='Notatka usunięta';toast('Notatka usunięta')},

 /* ---------- historia zmian (cofnij / ponów) ---------- */
 hEnc(h){return h.replace(/src="(data:image\/[^"]+)"/g,(m,s)=>{let i=this.imgs.get(s);if(i===undefined){i=this.imgList.push(s)-1;this.imgs.set(s,i)}return'src="#'+i+'"'})},
 hDec(h){return h.replace(/src="#(\d+)"/g,(m,i)=>'src="'+this.imgList[+i]+'"')},
 caretOff(){const ed=this.ed(),s=getSelection();if(!ed||!s.rangeCount||!ed.contains(s.anchorNode))return null;const r=document.createRange();r.setStart(ed,0);r.setEnd(s.anchorNode,s.anchorOffset);return r.toString().length},
 setCaret(off){const ed=this.ed();if(!ed||off==null)return;const tw=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let n,left=off;
  while(n=tw.nextNode()){if(left<=n.nodeValue.length){const r=document.createRange();r.setStart(n,left);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);return}left-=n.nodeValue.length}},
 snap(){if(this.cvOn())return CV.pre();const ed=this.ed();if(!ed)return;const h=this.hEnc(ed.innerHTML);if(this.hp>=0&&this.hist[this.hp].h===h)return;
  this.hist=this.hist.slice(0,this.hp+1);this.hist.push({h,c:this.caretOff()});if(this.hist.length>80)this.hist.shift();this.hp=this.hist.length-1},
 applyHist(e){const ed=this.ed();if(!ed)return;ed.innerHTML=this.hDec(e.h);ed.focus();this.setCaret(e.c);this.dirty=true;clearTimeout(this.tm);this.tm=setTimeout(()=>this.flush(),700)},
 undo(){if(this.cvOn())return IK.undo();this.snap();if(this.hp>0){this.hp--;this.applyHist(this.hist[this.hp])}else toast('Nie ma już zmian do cofnięcia')},
 redo(){if(this.cvOn())return IK.redo();if(this.hp<this.hist.length-1){this.hp++;this.applyHist(this.hist[this.hp])}else toast('Nie ma zmian do ponowienia')},
 key(e){const m=e.ctrlKey||e.metaKey;
  if(m&&e.shiftKey&&(e.key=='ArrowUp'||e.key=='ArrowDown')){e.preventDefault();const b=this.caretBlock();if(b){this.snap();if(this.mv(b,e.key=='ArrowUp'?-1:1)){this.input();this.snap();this.focusIn(b,true);this.placeH(b)}}return}
  if(m&&!e.altKey&&/^z$/i.test(e.key)){e.preventDefault();e.shiftKey?this.redo():this.undo();return}
  if(m&&!e.altKey&&/^y$/i.test(e.key)){e.preventDefault();this.redo();return}
  const s=getSelection();let n=s.anchorNode;n=n&&(n.nodeType==3?n.parentNode:n);if(!n||!n.closest)return;
  if(e.key=='Tab'&&n.closest('#ned li,.tb-ed li')){e.preventDefault();this.indent(e.shiftKey);return}
  const sm=n.closest('summary');if(e.key=='Enter'&&!e.shiftKey&&sm){e.preventDefault();const d=sm.parentNode;d.open=true;let nx=sm.nextElementSibling;
   if(!nx){nx=document.createElement('p');nx.innerHTML='<br>';d.appendChild(nx)}const r=document.createRange();r.setStart(nx,0);r.collapse(true);s.removeAllRanges();s.addRange(r);this.input()}},
 /* klik w tekst tytułu zwijanego punktu ma ustawiać kursor, a nie zwijać; zwija tylko trójkąt po lewej */
 edClick(e){const sm=e.target.closest&&e.target.closest('summary');if(!sm)return;if(e.clientX-sm.getBoundingClientRect().left>26)e.preventDefault()},

 /* ---------- polecenia edytora ---------- */
 /* przywraca zaznaczenie TYLKO jeśli edytor je zgubił (lista stylów, okienko linku, dotyk) */
 prep(){const ed=this.ed();if(!ed)return null;const s=getSelection(),ok=document.activeElement===ed&&s.rangeCount&&ed.contains(s.anchorNode);
  if(!ok){ed.focus();if(this.sel){s.removeAllRanges();s.addRange(this.sel.cloneRange())}}return ed},
 /* polecenia zmieniające blok potrafią przenieść kursor na początek wiersza — odtwarzamy jego miejsce w tekście */
 keepCaret(fn){const s=getSelection(),ed=this.ed();if(!ed||!s.rangeCount||!s.isCollapsed){fn();return}
  const r=s.getRangeAt(0),BL='p,div,li,h2,h3,blockquote,pre';let b=r.startContainer;b=b.nodeType==3?b.parentNode:b;b=b.closest(BL);if(!b||!ed.contains(b))b=ed;
  const rr=document.createRange();rr.setStart(r.startContainer,r.startOffset);rr.setEnd(b,b.childNodes.length);const after=rr.toString().length;
  fn();const s2=getSelection();if(!s2.rangeCount)return;let n=s2.getRangeAt(0).startContainer;n=n.nodeType==3?n.parentNode:n;let nb=n.closest(BL);if(!nb||!ed.contains(nb))nb=ed;
  const tw=document.createTreeWalker(nb,NodeFilter.SHOW_TEXT),tx=[];let tot=0;while(tw.nextNode()){tx.push(tw.currentNode);tot+=tw.currentNode.nodeValue.length}
  let want=Math.max(0,tot-after);for(const t of tx){if(want<=t.nodeValue.length){const nr=document.createRange();nr.setStart(t,want);nr.collapse(true);s2.removeAllRanges();s2.addRange(nr);return}want-=t.nodeValue.length}},
 cmd(c,v){const ed=this.prep();if(!ed)return;this.snap();try{document.execCommand('styleWithCSS',false,false)}catch(e){}
  const run=()=>document.execCommand(c,false,v==null?null:v);if(/^(insertUnorderedList|insertOrderedList|formatBlock|indent|outdent)$/.test(c))this.keepCaret(run);else run();this.input();this.snap()},
 block(tag){this.cmd('formatBlock','<'+tag+'>')},
 indent(out){const ed=this.prep();if(!ed)return;const s=getSelection();let n=s.anchorNode;n=n&&(n.nodeType==3?n.parentNode:n);
  if(!n||!n.closest||!n.closest('#ned li,.tb-ed li')){toast('Wcięcie działa na listach — zamień wiersz w listę punktowaną lub numerowaną');return}this.cmd(out?'outdent':'indent')},
 /* kolory: kind 'mark' (zakreślacz, klasy h1–h5) albo 'span' (kolor tekstu, klasy c1–c5); cls=null usuwa kolor z zaznaczenia */
 paint(kind,cls){const ed=this.prep();if(!ed)return;const s=getSelection();if(!s.rangeCount||s.isCollapsed){toast('Zaznacz tekst, który chcesz '+(cls?'pokolorować':'odbarwić'));return}
  this.snap();const r=s.getRangeAt(0),SEL=kind=='mark'?'mark':'span[class]',tagN=kind=='mark'?'mark':'span';
  const un=el=>{while(el.firstChild)el.parentNode.insertBefore(el.firstChild,el);el.remove()};
  let a=r.commonAncestorContainer;a=a.nodeType==3?a.parentNode:a;const host=a.closest(SEL);let first,last,el;
  if(host&&host!==ed&&ed.contains(host)){ // zaznaczenie w całości wewnątrz istniejącego koloru: wydziel środek
   const before=host.cloneNode(false),after=host.cloneNode(false);
   const rb=document.createRange();rb.setStart(host,0);rb.setEnd(r.startContainer,r.startOffset);before.appendChild(rb.extractContents());
   const ra=document.createRange();ra.setStart(r.endContainer,r.endOffset);ra.setEnd(host,host.childNodes.length);after.appendChild(ra.extractContents());
   if(before.textContent||before.querySelector('img'))host.parentNode.insertBefore(before,host);if(after.textContent||after.querySelector('img'))host.parentNode.insertBefore(after,host.nextSibling);
   host.querySelectorAll(SEL).forEach(un);
   if(cls){host.className=cls;el=host;first=last=host}else{first=host.firstChild;last=host.lastChild;un(host)}}
  else{const frag=r.extractContents();frag.querySelectorAll(SEL).forEach(un);
   if(cls){el=document.createElement(tagN);el.className=cls;el.appendChild(frag);r.insertNode(el);first=last=el}else{first=frag.firstChild;last=frag.lastChild;r.insertNode(frag)}}
  ed.normalize();const nr=document.createRange();
  if(el&&cls)nr.selectNodeContents(el);else if(first&&last&&first.parentNode&&last.parentNode){nr.setStartBefore(first);nr.setEndAfter(last)}else nr.collapse(false);
  s.removeAllRanges();s.addRange(nr);this.sel=nr.cloneRange();this.input();this.snap()},
 clear(){const ed=this.prep();if(!ed)return;const s=getSelection();if(!s.rangeCount||s.isCollapsed){toast('Zaznacz tekst, z którego usunąć formatowanie');return}
  this.snap();this.paint('mark',null);this.paint('span',null);try{document.execCommand('removeFormat',false,null)}catch(e){}this.input();this.snap()},
 details(){const ed=this.prep();if(!ed)return;this.snap();const s=getSelection();const t=s.rangeCount&&!s.isCollapsed?s.toString().trim().replace(/\s+/g,' ').slice(0,200):'';
  document.execCommand('insertHTML',false,`<details open data-new="1"><summary>${esc(t||'Podpunkt')}</summary><p><br></p></details><p><br></p>`);
  const d=ed.querySelector('details[data-new]');if(d){d.removeAttribute('data-new');const r=document.createRange();r.selectNodeContents(d.querySelector('summary'));s.removeAllRanges();s.addRange(r)}this.input();this.snap()},
 link(){const ed=this.ed();if(!ed)return;const txt=this.sel?this.sel.toString():'';let u=prompt('Adres linku (http://, https:// lub mailto:)','https://');if(!u)return;u=u.trim();
  if(!/^(https?:|mailto:)/i.test(u)){if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;else{toast('Nieprawidłowy adres linku');return}}
  this.snap();this.prep();if(txt)document.execCommand('createLink',false,u);else document.execCommand('insertHTML',false,`<a href="${esc(u)}">${esc(u)}</a>`);this.input();this.snap()},
 pick(){const f=document.getElementById('ntf');if(f)f.click()},
 toData(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const M=1000;let w=im.naturalWidth,h=im.naturalHeight;if(w>M){h=Math.round(h*M/w);w=M}const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.72))};
  im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Nie udało się wczytać zdjęcia'))};im.src=url})},
 async files(list){for(const f of [...list])if(/^image\//.test(f.type))await this.addImg(f)},
 async addImg(f){const ed=this.ed();if(!ed)return;let d;try{d=await this.toData(f)}catch(e){toast('Nie udało się wczytać zdjęcia');return}
  if(ed.innerHTML.length+d.length>this.MAX){toast('Ta notatka jest już bardzo duża — nie dodaję kolejnego zdjęcia. Podziel treść na kilka tematów.');return}
  this.snap();const s=getSelection();let r=this.sel&&ed.contains(this.sel.startContainer)?this.sel.cloneRange():null;if(!r){r=document.createRange();r.selectNodeContents(ed);r.collapse(false)}
  r.collapse(false);const im=document.createElement('img'),br=document.createElement('br');im.setAttribute('src',d);im.setAttribute('alt','');r.insertNode(br);r.insertNode(im);r.setStartAfter(br);r.collapse(true);
  s.removeAllRanges();s.addRange(r);this.sel=r.cloneRange();this.input();this.snap()},
 paste(e){const cd=e.clipboardData;if(!cd)return;const im=[...(cd.files||[])].filter(f=>/^image\//.test(f.type));
  if(im.length){e.preventDefault();this.files(im);return}
  e.preventDefault();this.snap();const h=cd.getData('text/html');if(h)document.execCommand('insertHTML',false,this.clean(h));else document.execCommand('insertText',false,cd.getData('text/plain'));this.input();this.snap()},
 drop(e){const im=[...((e.dataTransfer&&e.dataTransfer.files)||[])].filter(f=>/^image\//.test(f.type));if(im.length){e.preventDefault();this.files(im)}},

 /* ---------- bloki w stylu Notion: uchwyt, przenoszenie, kolumny ---------- */
 mapC:{c1:'c-r',c2:'c-o',c3:'c-g',c4:'c-b',c5:'c-p'},mapH:{h1:'h-y',h2:'h-g',h3:'h-b',h4:'h-p',h5:'h-p'},
 ed(){return this.act&&this.act.isConnected?this.act:document.getElementById('ned')},
 cvOn(){return !!(this.act&&this.act.isConnected&&this.act.classList.contains('tb-ed'))},
 isBlk(n){return n&&n.nodeType==1},
 /* blok = li albo bezpośrednie dziecko edytora / kolumny / zwijanego punktu (poza tytułem) */
 blockOf(n){const ed=this.ed();if(!ed||!n)return null;let b=n.nodeType==3?n.parentNode:n;if(!b||b===ed||!ed.contains(b))return null;
  const li=b.closest('li');if(li&&ed.contains(li))return li;
  while(b&&b.parentNode&&b.parentNode!==ed&&!(b.parentNode.classList&&b.parentNode.classList.contains('col'))&&!(b.parentNode.tagName=='DETAILS'&&b.tagName!='SUMMARY'))b=b.parentNode;
  return b&&b!==ed&&b.parentNode&&b.tagName!='SUMMARY'&&ed.contains(b)?b:null},
 outerList(li){let l=li.parentNode;while(l&&l.parentNode&&l.parentNode.tagName=='LI')l=l.parentNode.parentNode;return l},
 rootLi(li){let x=li;while(x.parentNode&&x.parentNode.parentNode&&x.parentNode.parentNode.tagName=='LI')x=x.parentNode.parentNode;return x},
 caretBlock(){const s=getSelection();if(!s.rangeCount)return null;return this.blockOf(s.anchorNode)},
 focusIn(el,end){const s=getSelection(),r=document.createRange();r.selectNodeContents(el);r.collapse(!end);s.removeAllRanges();s.addRange(r);const ed=this.ed();if(ed)ed.focus({preventScroll:true});this.sel=r.cloneRange()},
 /* tekst luzem w edytorze/kolumnie zamieniamy w akapity; każda kolumna ma zawsze co najmniej jeden akapit */
 norm(){const ed=this.ed();if(!ed)return false;
  const INL=/^(B|I|U|S|A|SPAN|MARK|IMG|BR|CODE|SUB|SUP|STRONG|EM)$/,isInl=(n,run)=>n.nodeType==3?(n.nodeValue.trim()!==''||run):(n.nodeType==1&&INL.test(n.tagName));
  const conts=[ed,...ed.querySelectorAll('.col')];let need=false;
  for(const c of conts){let run=false;for(const n of c.childNodes){if(isInl(n,run)){need=true;break}run=false}if(need)break}
  if(!need)for(const c of ed.querySelectorAll('.col'))if(!c.children.length){need=true;break}
  if(!need)return false;
  const off=this.caretOff();
  for(const c of conts){let run=[];const fl=()=>{if(!run.length)return;if(run.every(n=>n.nodeType==3&&!n.nodeValue.trim())){run=[];return}const p=document.createElement('p');c.insertBefore(p,run[0]);run.forEach(n=>p.appendChild(n));run=[]};
   [...c.childNodes].forEach(n=>{if(isInl(n,run.length>0))run.push(n);else fl()});fl()}
  ed.querySelectorAll('.col').forEach(c=>{if(!c.children.length)c.innerHTML='<p><br></p>'});
  if(off!=null)this.setCaret(off);return true},
 mount(){try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}},
 tidy(c){if(!c||!c.parentNode)return;
  if(c.tagName=='UL'||c.tagName=='OL'){if(!c.children.length){const p=c.parentNode;c.remove();this.tidy(p)}return}
  if(c.classList&&c.classList.contains('col')){if(!c.children.length){const cs=c.parentNode;c.remove();this.tidy(cs)}return}
  if(c.classList&&c.classList.contains('cols')){const k=[...c.children];if(!k.length){c.remove();return}if(k.length==1){[...k[0].childNodes].forEach(n=>c.before(n));c.remove()}}},
 newCol(nb){const c=document.createElement('div');c.className='col';if(nb)c.appendChild(nb);else c.innerHTML='<p><br></p>';return c},
 wrapLi(li){const w=document.createElement(li.parentNode.tagName.toLowerCase());w.appendChild(li);return w},
 /* przerywa listę tak, by wstawić blok przed/po elemencie R (li najwyższego poziomu) */
 splitAround(L,R,before){const tag=L.tagName.toLowerCase();
  if(before){if(!R.previousElementSibling)return L.before.bind(L);const l2=document.createElement(tag);let n=R;while(n){const nx=n.nextElementSibling;l2.appendChild(n);n=nx}L.after(l2);return L.after.bind(L)}
  if(!R.nextElementSibling)return L.after.bind(L);const l2=document.createElement(tag);let n=R.nextElementSibling;while(n){const nx=n.nextElementSibling;l2.appendChild(n);n=nx}L.after(l2);return L.after.bind(L)},
 mv(b,dir){const sib=dir<0?b.previousElementSibling:b.nextElementSibling;if(!sib)return false;if(sib.tagName=='SUMMARY')return false;dir<0?b.parentNode.insertBefore(b,sib):b.parentNode.insertBefore(b,sib.nextSibling);return true},
 isolate(li){const list=li.parentNode,tag=list.tagName.toLowerCase(),after=[];let n=li.nextElementSibling;while(n){after.push(n);n=n.nextElementSibling}
  if(after.length){const l2=document.createElement(tag);after.forEach(x=>l2.appendChild(x));list.after(l2)}
  if(li.previousElementSibling){const l1=document.createElement(tag);l1.appendChild(li);list.after(l1);return l1}return list},
 conv(b,tag){const mk=t=>document.createElement(t),LST=tag=='ul'||tag=='ol';
  if(b.matches('ul,ol')){if(LST){const n=mk(tag);while(b.firstChild)n.appendChild(b.firstChild);b.replaceWith(n);return true}
   const fr=document.createDocumentFragment();[...b.children].forEach(li=>{const e=mk(tag);e.innerHTML=li.innerHTML||'<br>';fr.appendChild(e)});b.replaceWith(fr);return true}
  if(b.tagName=='LI'){if(b.parentNode.parentNode&&b.parentNode.parentNode.tagName=='LI'){toast('Najpierw cofnij wcięcie tego punktu (Shift+Tab)');return false}
   const l=this.isolate(b);if(LST){const n=mk(tag);while(l.firstChild)n.appendChild(l.firstChild);l.replaceWith(n);return true}
   const e=mk(tag);e.innerHTML=b.innerHTML||'<br>';l.replaceWith(e);return true}
  if(b.matches('p,h2,h3,blockquote,pre,div:not(.cols)')){if(LST){const l=mk(tag),li=mk('li');li.innerHTML=b.innerHTML||'<br>';l.appendChild(li);b.replaceWith(l);return true}
   const e=mk(tag);e.innerHTML=b.innerHTML||'<br>';b.replaceWith(e);return true}
  toast('Tego bloku nie można zamienić');return false},
 /* wstawia nowy blok kolumn (n kolumn) pod bieżącym blokiem najwyższego poziomu */
 cols(n){const ed=this.prep();if(!ed)return;n=Math.max(2,Math.min(4,+n||2));let b=this.caretBlock();if(b&&b.tagName=='LI')b=this.outerList(b);
  while(b&&b.parentNode!==ed)b=b.parentNode;this.snap();
  const cs=document.createElement('div');cs.className='cols';for(let i=0;i<n;i++)cs.appendChild(this.newCol());
  if(b&&b.tagName=='P'&&!b.textContent.trim()&&!b.querySelector('img'))b.replaceWith(cs);else if(b)b.after(cs);else ed.appendChild(cs);
  this.norm();this.focusIn(cs.querySelector('.col p')||cs);this.input();this.snap()},
 /* ----- uchwyt ----- */
 placeH(b){const w=document.getElementById('ntw'),h=document.getElementById('nth');if(!w||!h||!b)return;this.cur=b;
  const wr=w.getBoundingClientRect(),r=b.getBoundingClientRect();h.style.display='flex';h.style.top=Math.max(0,r.top-wr.top+(b.matches('h2')?5:2))+'px';h.style.left=Math.max(0,r.left-wr.left-46)+'px'},
 hideH(){const m=document.getElementById('ntm');if(this.drag||(m&&m.classList.contains('on')))return;const h=document.getElementById('nth');if(h)h.style.display='none'},
 hov(e){if(this.drag)return;const m=document.getElementById('ntm');if(m&&m.classList.contains('on'))return;const ed=this.ed();if(!ed)return;const t=e.target;
  if(t.closest&&(t.closest('#nth')||t.closest('#ntm')))return;
  let b=null;if(t===ed||!ed.contains(t))b=ed.contains(t)||t===ed?this.nearest(e.clientX,e.clientY):null;else b=this.blockOf(t);if(b)this.placeH(b)},
 nearest(x,y){const ed=this.ed(),k=[...ed.children];if(!k.length)return null;const f=k.find(n=>{const r=n.getBoundingClientRect();return y>=r.top&&y<=r.bottom});
  if(f)return f;return y<k[0].getBoundingClientRect().top?k[0]:k[k.length-1]},
 follow(){if(!matchMedia('(hover:none)').matches)return;const ed=this.ed(),s=getSelection();if(!ed||!s.rangeCount||!ed.contains(s.anchorNode))return;const b=this.blockOf(s.anchorNode);if(b)this.placeH(b)},
 addBelow(){const b=this.cur;if(!b||!this.ed().contains(b))return;this.snap();let n;
  if(b.tagName=='LI'){n=document.createElement('li');n.innerHTML='<br>';b.after(n)}else{n=document.createElement('p');n.innerHTML='<br>';b.after(n)}
  this.input();this.snap();this.focusIn(n);this.placeH(n)},
 /* ----- menu bloku ----- */
 menu(e){e.stopPropagation();const m=document.getElementById('ntm'),h=document.getElementById('nth'),b=this.cur;if(!m||!b)return;
  if(m.classList.contains('on')){this.closeMenu();return}
  const inCols=!!b.closest('.col')||b.classList.contains('cols'),I=(a,l)=>`<button type="button" onmousedown="event.preventDefault()" onclick="NT.act('${a}')">${l}</button>`;
  m.innerHTML=I('up','↑ Przenieś wyżej')+I('down','↓ Przenieś niżej')+I('dup','⧉ Duplikuj')+'<div class="mu mh2">Zamień w</div>'
   +I('to-p','Tekst')+I('to-h2','Nagłówek')+I('to-h3','Podnagłówek')+I('to-blockquote','Cytat')+I('to-ul','Lista punktowana')+I('to-ol','Lista numerowana')+'<div class="mu mh2">Kolumny</div>'
   +I('addcol','▥ Dodaj kolumnę obok')+(inCols?I('uncol','Rozbij kolumny'):'')+'<div class="mu mh2"></div>'+I('del','🗑 Usuń blok');
  m.style.top=(parseFloat(h.style.top)+26)+'px';m.style.left=h.style.left;m.classList.add('on')},
 closeMenu(){const m=document.getElementById('ntm');if(m)m.classList.remove('on')},
 act(a){const b=this.cur,ed=this.ed();this.closeMenu();if(!b||!ed||!ed.contains(b))return;this.snap();let keep=b;
  if(a=='up'||a=='down'){if(!this.mv(b,a=='up'?-1:1))toast(a=='up'?'To już pierwszy blok w tym miejscu':'To już ostatni blok w tym miejscu')}
  else if(a=='dup'){const c=b.cloneNode(true);b.after(c);keep=c}
  else if(a=='del'){if(!confirm('Usunąć ten blok?\n\nW tej sesji edycji możesz to jeszcze cofnąć (Ctrl+Z).'))return;const p=b.parentNode;b.remove();this.tidy(p);keep=null}
  else if(a=='addcol'){let t=b.tagName=='LI'?this.outerList(b):b;
   if(t.classList.contains('cols')){if(t.children.length>=4)toast('Maksymalnie 4 kolumny');else t.appendChild(this.newCol())}
   else if(t.parentNode.classList.contains('col')){const cs=t.parentNode.parentNode;if(cs.children.length>=4)toast('Maksymalnie 4 kolumny');else t.parentNode.after(this.newCol())}
   else{const cs=document.createElement('div');cs.className='cols';t.before(cs);cs.appendChild(this.newCol(t));cs.appendChild(this.newCol())}keep=t}
  else if(a=='uncol'){const cs=b.classList.contains('cols')?b:b.closest('.cols');if(cs){[...cs.children].forEach(c=>[...c.childNodes].forEach(n=>cs.before(n)));cs.remove()}keep=null}
  else if(a.startsWith('to-')){const tag=a.slice(3),par=b.parentNode,idx=[...par.children].indexOf(b);if(!this.conv(b,tag))return;keep=par.children[idx]||null}
  this.norm();if(!ed.children.length){ed.innerHTML='<p><br></p>'}this.input();this.snap();if(keep&&ed.contains(keep))this.placeH(keep);else{const h=document.getElementById('nth');if(h)h.style.display='none'}},
 /* ----- przeciąganie ----- */
 dstart(e){const b=this.cur;if(!b||!this.ed().contains(b)){e.preventDefault();return}this.drag=b;this.closeMenu();e.dataTransfer.effectAllowed='move';
  try{e.dataTransfer.setData('text/plain','nt-block')}catch(x){}try{e.dataTransfer.setDragImage(b,14,14)}catch(x){}setTimeout(()=>b.classList.add('nt-drag'),0)},
 dend(){if(this.drag)this.drag.classList.remove('nt-drag');this.drag=null;this.hideInd()},
 hideInd(){const i=document.getElementById('nti');if(i)i.style.display='none'},
 /* gdzie upuścić: {ref,pos} — pos: before/after (nad/pod), left/right (nowa kolumna obok bloku), cbefore/cafter (obok kolumny) */
 dropAt(x,y){const ed=this.ed();if(!ed)return null;const el=document.elementFromPoint(x,y);let b=null;
  if(el&&el!==ed&&ed.contains(el))b=this.blockOf(el);else if(el===ed||(el&&el.id=='ntw'))b=this.nearest(x,y);
  if(!b)return null;
  if(b.classList.contains('cols')){const cl=[...b.children],er=b.getBoundingClientRect();let c=cl.find(c=>{const r=c.getBoundingClientRect();return x>=r.left&&x<=r.right});
   if(!c){c=cl.reduce((a,c)=>{const r=c.getBoundingClientRect(),d=Math.min(Math.abs(x-r.left),Math.abs(x-r.right));return !a||d<a.d?{c,d}:a},null).c;const r=c.getBoundingClientRect();return{ref:c,pos:x<r.left?'cbefore':'cafter'}}
   const k=[...c.children];if(!k.length)return{ref:c,pos:'cafter'};const kb=k.find(n=>{const r=n.getBoundingClientRect();return y>=r.top&&y<=r.bottom})||(y<k[0].getBoundingClientRect().top?k[0]:k[k.length-1]);b=kb.tagName=='LI'?kb:kb}
  const r=b.getBoundingClientRect(),li=b.tagName=='LI',E=10;let pos;
  if(!li&&x<r.left+E)pos='left';else if(!li&&x>r.right-E)pos='right';else pos=y<r.top+r.height/2?'before':'after';
  return{ref:b,pos}},
 showInd(d){const w=document.getElementById('ntw'),i=document.getElementById('nti');if(!w||!i||!d){this.hideInd();return}
  const wr=w.getBoundingClientRect(),r=d.ref.getBoundingClientRect();let L,T,W,H;
  if(d.pos=='before'||d.pos=='after'){L=r.left;W=r.width;H=3;T=d.pos=='before'?r.top-2:r.bottom-1}
  else{W=3;H=r.height;T=r.top;L=(d.pos=='left'||d.pos=='cbefore')?r.left-8:r.right+5}
  Object.assign(i.style,{display:'block',left:(L-wr.left)+'px',top:(T-wr.top)+'px',width:W+'px',height:H+'px'})},
 dov(e){if(!this.drag)return;e.preventDefault();e.dataTransfer.dropEffect='move';this.showInd(this.dropAt(e.clientX,e.clientY))},
 dleave(e){const w=document.getElementById('ntw');if(w&&!w.contains(e.relatedTarget))this.hideInd()},
 dropAny(e){if(!this.drag)return;e.preventDefault();const D=this.drag,d=this.dropAt(e.clientX,e.clientY);this.dend();if(!d)return;
  this.snap();if(this.move(D,d.ref,d.pos)){this.norm();this.input();this.snap();this.placeH(D)}},
 move(D,ref,pos){const ed=this.ed();if(!ed||D===ref||D.contains(ref)||!ed.contains(D))return false;
  if(D.classList.contains('cols')&&ref.closest('.col'))return false;
  const oldP=D.parentNode,li=D.tagName=='LI';let T=ref;
  const toBlock=()=>li?this.wrapLi(D):D;
  if(pos=='cbefore'||pos=='cafter'){const cs=T.parentNode;if(!cs||cs.children.length>=4||D.classList.contains('cols'))return false;const c=this.newCol(toBlock());pos=='cbefore'?T.before(c):T.after(c)}
  else if(pos=='left'||pos=='right'){if(T.tagName=='LI')T=this.outerList(T);
   if(D.classList.contains('cols')||(T.parentNode.classList&&T.parentNode.classList.contains('col')&&T.parentNode.parentNode.children.length>=4)||(T.classList.contains('cols')&&T.children.length>=4))return this.move(D,ref,pos=='left'?'before':'after');
   if(T.classList.contains('cols')){const c=this.newCol(toBlock());pos=='left'?T.prepend(c):T.append(c)}
   else if(T.parentNode.classList&&T.parentNode.classList.contains('col')){const c=this.newCol(toBlock()),cl=T.parentNode;pos=='left'?cl.before(c):cl.after(c)}
   else{const cs=document.createElement('div');cs.className='cols';T.before(cs);const nb=this.newCol(toBlock()),ob=this.newCol(T);pos=='left'?cs.append(nb,ob):cs.append(ob,nb)}}
  else{
   if(li){if(T.tagName=='LI')pos=='before'?T.before(D):T.after(D);else{const w=this.wrapLi(D);pos=='before'?T.before(w):T.after(w)}}
   else if(T.tagName=='LI'){const R=this.rootLi(T),L=R.parentNode,ins=this.splitAround(L,R,pos=='before');ins(D)}
   else pos=='before'?T.before(D):T.after(D)}
  this.tidy(oldP);return true},

 /* ---------- widok ---------- */
 zoom(src){const o=document.createElement('div');o.id='ntz';o.className='ov';o.setAttribute('onclick','this.remove()');o.innerHTML='<img style="max-width:96vw;max-height:92vh;border-radius:10px" src="'+src.replace(/"/g,'&quot;')+'">';document.body.appendChild(o)},
 viewClick(e){if(e.target.tagName=='IMG')this.zoom(e.target.src)},
 all(on){document.querySelectorAll('.nt-view details').forEach(d=>d.open=on)},
 view(){const t=findT(ct),w=t&&this.subjOf(ct);if(!t||!w){this.mode=false;return'<div class="card">Nie znaleziono tematu.</div>'}
  const n=this.find(ct),html=n?n.h:'',tot=this.total();
  const head=`<div class="row" style="margin-bottom:10px"><button onclick="NT.back()">← ${esc(NAME[w.k])}</button><span class="mu">${esc(w.sec.n)}</span></div><h1 style="font-size:22px;margin-bottom:12px">${esc(t.n)}</h1>`;
  const info=`<div class="mu" style="margin-top:8px">Rozmiar tej notatki: ${this.kb(html.length)} · wszystkie notatki: ${this.kb(tot)}${tot>3.5e6?' — <b style="color:var(--wn)">zbliżasz się do limitu pamięci przeglądarki (ok. 5 MB na wszystkie dane)</b>':''}</div>`;
  if(!this.edit){const body=html?this.clean(html).replace(/<details open="">/g,'<details>'):'',hasD=/<details/.test(body);
   return head+(html?`${hasD?'<div class="f" style="margin-bottom:8px"><button onclick="NT.all(true)">Rozwiń wszystko</button><button onclick="NT.all(false)">Zwiń wszystko</button></div>':''}<div class="nt-doc nt-view" onclick="NT.viewClick(event)">${body}</div>`:'<div class="card mu">Brak notatek do tego tematu.</div>')
    +`<div class="f" style="margin-top:14px"><button class="pr" onclick="NT.setEdit(true)">${html?'Edytuj':'Napisz notatkę'}</button></div>`+info}
  this.resetHist();setTimeout(()=>{this.mount();this.snap()},0);
  const B=(l,ti,c,cls)=>`<button type="button" class="${cls||''}" title="${ti}" onmousedown="event.preventDefault()" onclick="${c}">${l}</button>`,sep='<span class="sep"></span>';
  const sw=(arr,kind,label,cls)=>`<span class="mu nt-lbl">${label}</span>`+arr.map(([k,c,n])=>`<button type="button" class="sw ${cls}" style="--swc:${c}" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: ${n}" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}','${k}')">${cls=='hl'?'':'A'}</button>`).join('')
   +`<button type="button" class="sw rs" title="${kind=='mark'?'Zakreślacz':'Kolor tekstu'}: usuń kolor z zaznaczenia" onmousedown="event.preventDefault()" onclick="NT.paint('${kind}',null)">⊘</button>`;
  return head+`<div class="nt-bar" id="ntbar">
   <select onchange="NT.block(this.value);this.selectedIndex=0" title="Styl akapitu"><option value="" selected>Styl…</option><option value="p">Zwykły tekst</option><option value="h2">Nagłówek</option><option value="h3">Podnagłówek</option><option value="blockquote">Cytat</option></select>${sep}
   ${B('<b>B</b>','Pogrubienie (Ctrl+B)',"NT.cmd('bold')")}${B('<i>I</i>','Kursywa (Ctrl+I)',"NT.cmd('italic')")}${B('<u>U</u>','Podkreślenie (Ctrl+U)',"NT.cmd('underline')")}${B('<s>S</s>','Przekreślenie',"NT.cmd('strikeThrough')")}${sep}
   ${sw(NT_TXT,'span','Tekst','tc')}${sep}${sw(NT_HL,'mark','Zakreślacz','hl')}${sep}
   ${B('• Lista','Lista punktowana',"NT.cmd('insertUnorderedList')")}${B('1. Lista','Lista numerowana',"NT.cmd('insertOrderedList')")}${B('⇥','Wcięcie listy — podpunkt (Tab)',"NT.indent(false)")}${B('⇤','Cofnij wcięcie listy (Shift+Tab)',"NT.indent(true)")}${B('▸ Zwijany punkt','Wstaw zwijany podpunkt (zaznaczony tekst zostanie tytułem)',"NT.details()")}${B('―','Linia pozioma',"NT.cmd('insertHorizontalRule')")}${sep}
   ${B('🔗','Wstaw link',"NT.link()")}${B('⛓✕','Usuń link',"NT.cmd('unlink')")}${B('🖼 Zdjęcie','Dodaj zdjęcie (możesz też wkleić lub przeciągnąć)',"NT.pick()")}${sep}
   <select onchange="NT.cols(this.value);this.selectedIndex=0" title="Wstaw układ kolumn"><option value="" selected>▥ Kolumny…</option><option value="2">2 kolumny</option><option value="3">3 kolumny</option><option value="4">4 kolumny</option></select>${sep}
   ${B('↶','Cofnij (Ctrl+Z)',"NT.undo()")}${B('↷','Ponów (Ctrl+Y)',"NT.redo()")}${B('Tx','Usuń formatowanie zaznaczenia',"NT.clear()")}</div>
  <div class="nt-wrap" id="ntw" onmousemove="NT.hov(event)" onmouseleave="NT.hideH()" ondragover="NT.dov(event)" ondragleave="NT.dleave(event)" ondrop="NT.dropAny(event)">
  <div id="nth" class="nt-h" contenteditable="false"><button type="button" class="pl" title="Dodaj blok poniżej" onmousedown="event.preventDefault()" onclick="NT.addBelow()">+</button><span class="dg" draggable="true" title="Przeciągnij, aby przenieść blok · kliknij, aby otworzyć menu" ondragstart="NT.dstart(event)" ondragend="NT.dend()" onclick="NT.menu(event)">⋮⋮</span></div>
  <div id="nti" class="nt-ind"></div><div id="ntm" class="nt-menu" contenteditable="false"></div>
  <div id="ned" class="nt-doc nt-ed" contenteditable="true" spellcheck="true" data-tid="${t.id}" data-ph="Zacznij pisać notatkę… Najedź na wiersz i chwyć ⋮⋮, aby go przenieść; kolumny dodasz z paska narzędzi. Zdjęcia wklej lub przeciągnij tutaj." oninput="NT.input()" onblur="NT.flush()" onkeydown="NT.key(event)" onclick="NT.edClick(event)" onpaste="NT.paste(event)" ondrop="NT.drop(event)">${this.clean(html)}</div></div>
  <input type="file" id="ntf" accept="image/*" multiple hidden onchange="NT.files(this.files);this.value=''">
  <div class="row" style="margin-top:10px"><span id="ntst" class="mu">${n?'Zapisano ✓ · '+this.kb(html.length):'Notatka zapisuje się automatycznie'}</span><span class="f">${n?'<button onclick="NT.del()">🗑 Usuń notatkę</button>':''}<button class="pr" onclick="NT.setEdit(false)">Gotowe</button></span></div>`+info}};

/* style edytora (wstrzyknięte, żeby nie zmieniać style.css) */
if(document.head){let css=`
.nt-bar{display:flex;gap:4px;flex-wrap:wrap;align-items:center;position:sticky;top:8px;z-index:6;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;margin-bottom:10px}
.nt-bar button,.nt-bar select{padding:5px 10px;min-width:34px}.nt-bar .sep{width:1px;height:22px;background:var(--line);margin:0 4px}.nt-lbl{font-size:11px;margin:0 2px}
.nt-bar .sw{width:26px;height:26px;min-width:26px;padding:0;border-radius:50%;border:2px solid var(--swc);background:transparent;color:var(--swc);font-weight:700;line-height:1;font-size:14px}
.nt-bar .sw.hl{background:var(--swc);border-color:transparent}.nt-bar .sw.rs{--swc:var(--mu);font-weight:400;font-size:13px;border-color:var(--line)}
.nt-doc{line-height:1.6;font-size:16px;overflow-wrap:anywhere}.nt-view{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}
.nt-ed{min-height:320px;outline:none;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}.nt-ed:focus{border-color:var(--ac)}
.nt-ed:empty:before{content:attr(data-ph);color:var(--mu);pointer-events:none}
.nt-doc h2{font-size:20px;margin:16px 0 8px}.nt-doc h3{font-size:17px;margin:14px 0 6px}.nt-doc p,.nt-doc div{margin:0 0 8px}
.nt-doc ul,.nt-doc ol{margin:6px 0 10px;padding-left:24px}.nt-doc blockquote{margin:10px 0;padding:4px 14px;border-left:3px solid var(--ac);color:var(--mu)}
.nt-doc mark{background:#655B37;color:inherit;border-radius:3px;padding:0 2px}
.nt-wrap{position:relative}.nt-ed{padding-left:48px;padding-right:30px}
.nt-h{position:absolute;display:none;gap:2px;align-items:center;z-index:7;width:44px;height:24px}
.nt-h .pl,.nt-h .dg{width:20px;height:22px;border-radius:6px;border:0;background:transparent;color:var(--mu);cursor:pointer;font-size:15px;line-height:22px;text-align:center;padding:0;min-width:0;user-select:none}
.nt-h .dg{cursor:grab;letter-spacing:-3px;font-size:13px}.nt-h .pl:hover,.nt-h .dg:hover{background:var(--line);color:var(--tx)}
.nt-ind{position:absolute;display:none;background:var(--ac);border-radius:2px;pointer-events:none;z-index:8}
.nt-menu{position:absolute;display:none;z-index:9;min-width:210px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;box-shadow:0 8px 28px rgba(0,0,0,.45);flex-direction:column;gap:1px}
.nt-menu.on{display:flex}.nt-menu button{text-align:left;border:0;background:transparent;padding:6px 10px;border-radius:8px}.nt-menu button:hover{background:var(--line)}
.nt-menu .mh2{font-size:11px;padding:6px 10px 2px;border-top:1px solid var(--line);margin-top:4px}.nt-menu .mh2:empty{padding:0}
.nt-drag{opacity:.3}
.nt-doc .cols{display:flex;gap:48px;margin:0 0 10px;align-items:flex-start}.nt-doc .col{flex:1 1 0;min-width:0}
.nt-ed .col{outline:1px dashed var(--line);outline-offset:6px;border-radius:4px;min-height:28px}
.nt-doc a{color:var(--ac);text-decoration:underline}.nt-doc code{font-family:ui-monospace,monospace;background:var(--line);border-radius:4px;padding:0 4px}
.nt-doc img{max-width:100%;height:auto;border-radius:10px;display:block;margin:10px 0}.nt-view img{cursor:zoom-in}.nt-doc hr{border:0;border-top:1px solid var(--line);margin:14px 0}
.nt-doc details{border:1px solid var(--line);border-radius:10px;margin:8px 0;padding:6px 12px}.nt-doc summary{cursor:pointer;font-weight:600;padding:2px 0}.nt-doc details[open]>summary{margin-bottom:6px}
@media(max-width:760px){.nt-doc .cols{flex-direction:column;gap:10px}.nt-ed{padding-left:40px;padding-right:12px}.nt-bar{flex-wrap:nowrap;overflow-x:auto}.nt-bar button,.nt-bar select,.nt-bar span{flex:none}.nt-ed{min-height:240px;padding:12px}}`;
 NT_TXT.forEach(([k,c])=>css+=`.nt-doc .${k}{color:${c}}[data-theme=light] .nt-doc .${k}{color:color-mix(in srgb,${c} 45%,#000)}`);
 NT_HL.forEach(([k,c])=>css+=`.nt-doc mark.${k}{background:${c}}[data-theme=light] .nt-doc mark.${k}{background:color-mix(in srgb,${c} 30%,#fff)}`);css+='[data-theme=light] .nt-doc mark{background:color-mix(in srgb,#655B37 30%,#fff)}';
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st)}

/* zapamiętanie zaznaczenia w edytorze, zwijanie punktów, zapis przy wyjściu */
document.addEventListener('selectionchange',()=>{const ed=document.getElementById('ned');if(!ed)return;const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode)){NT.sel=s.getRangeAt(0).cloneRange();NT.follow()}});
document.addEventListener('click',e=>{const m=document.getElementById('ntm');if(m&&m.classList.contains('on')&&!e.target.closest('#ntm')&&!e.target.closest('.dg'))NT.closeMenu()});
document.addEventListener('toggle',e=>{if(e.target.tagName=='DETAILS'&&e.target.closest&&e.target.closest('#ned'))NT.input()},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const z=document.getElementById('ntz');if(z)z.remove()}});
window.addEventListener('pagehide',()=>NT.flush());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')NT.flush()});

/* podpięcie do istniejącej aplikacji (bez zmian w ich kodzie poza script.js) */
{const b=topicRow;topicRow=function(t){const h=b(t),has=(S.notes||[]).some(x=>x.id==t.id);
 const nb=`<button onclick="NT.open('${t.id}')" title="Pełne notatki: tekst, zdjęcia, linki">📝 Notatki${has?' •':''}</button>`;
 return h.includes('<!--nt-->')?h.replace('<!--nt-->',nb):h.replace('<button onclick="delT(',nb+'<button onclick="delT(')}}
{const b=topicV;topicV=function(){if(NT.mode)return NT.view();const h=b(),t=findT(ct);
 return t&&OPR[t.q]?h+`<div class="card"><button onclick="NT.open('${t.id}')">📝 Notatki do tego tematu${(S.notes||[]).some(x=>x.id==t.id)?' •':''}</button></div>`:h}}
{const b=openTop;openTop=function(id){NT.mode=false;b(id)}}
{const b=delT;delT=function(id){b(id);if(!findT(id))NT.purge([id])}}   /* po potwierdzeniu i usunięciu tematu znika też jego notatka */
/* przy delDz notatki zachowują się w koszu (purgeTrash wywołuje NT.purge przy trwałym usunięciu) */
{const b=render;render=function(){if(!S.noteMig&&S.syl&&window.Sync&&Sync.mode!=='pending')NT.migrate();NT.flush(true);b()}}

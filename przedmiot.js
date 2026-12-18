/* my-dashboard — krótka notatka przy każdym przedmiocie (od razu widoczna, z rozwijaniem/zwijaniem).
   Dane: S['lf:snote:<przedmiot>'] = {t:tekst, x:1 gdy rozwinięta} — synchronizowane jak reszta modułów lf:*. */
let snTm=null;
function snBox(s){const n=LF.get('snote',s,{t:'',x:0}),ex=!!n.x;
 return`<div class="card snote"><div class="row"><b>Notatka · ${NAME[s]}</b><button class="sm" onclick="snToggle('${s}')">${ex?'▴ Zwiń':'▾ Rozwiń'}</button></div>
 <textarea id="sn_t" rows="${ex?14:3}" placeholder="Krótka notatka do przedmiotu…" oninput="snInput('${s}',this)" style="width:100%;resize:vertical;margin-top:8px">${esc(n.t||'')}</textarea></div>`}
function snInput(s,el){clearTimeout(snTm);snTm=setTimeout(()=>{const n=LF.ref('snote',s,{t:'',x:0});n.t=el.value;save()},400)}
function snToggle(s){const el=document.getElementById('sn_t'),n=LF.ref('snote',s,{t:'',x:0});if(el)n.t=el.value;n.x=n.x?0:1;clearTimeout(snTm);save();render()}
{const b=subjV;subjV=function(){const h=b();return h.replace('<div class="card">',snBox(sub)+'<div class="card">')}}

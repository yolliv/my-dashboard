/* my-dashboard — czytelniejsza nawigacja w „Przedmiotach”: jeden pasek zamiast czterech rzędów przycisków
   (Plan/Przedmioty/Sesje + zakładki przedmiotów z kolorową kropką + filtr jako lista). Tylko wygląd — te same akcje co wcześniej. */
const NAVF=[['all','Wszystkie'],['0','Nie zaczęte'],['1','W trakcie'],['4','Umiem']];
{const f=views.subj;views.subj=function(){const h=f();
 try{const d=document.createElement('div');d.innerHTML=h;const sn=d.querySelector('.schnav');if(!sn)return h;
  const r1=sn.nextElementSibling,r2=r1&&r1.nextElementSibling;
  if(!r1||!r2||!/sub='/.test(r1.innerHTML)||!/Filtr/.test(r2.textContent))return h;
  const tabs=SUBJ.map(x=>`<button class="${x[0]==sub?'on':''}" style="--sh:${x[2]}" onclick="sub='${x[0]}';render()"><i></i>${esc(x[1].replace(/^Język (.)/,(m,c)=>c.toUpperCase()))}</button>`).join('');
  const nav=document.createElement('div');nav.className='navbar';
  nav.innerHTML=sn.querySelector('.seg2').outerHTML+`<div class="subjtabs" role="tablist">${tabs}</div><select class="fsel" title="Filtr tematów" onchange="sf=this.value;render()">${NAVF.map(([k,n])=>`<option value="${k}" ${sf==k?'selected':''}>${n}</option>`).join('')}</select>`;
  sn.replaceWith(nav);r1.remove();r2.remove();return d.innerHTML}
 catch(e){return h}}}

/* jeden pasek zamiast dwóch rzędów (przełącznik widoku + nawigacja po tygodniach + „Dodaj”) w Planie, Ja i Psie */
function navMerge(h){try{const d=document.createElement('div');d.innerHTML=h;const k=[...d.children],a=k[0],b=k[1];
 if(!a||!b||!(a.classList.contains('planhead')||a.classList.contains('schnav'))||!b.classList.contains('planhead')||!b.querySelector('.wn,.seg2'))return h;
 const nav=document.createElement('div');nav.className='navbar';[...a.children,...b.children].forEach(x=>nav.appendChild(x));
 a.replaceWith(nav);b.remove();return d.innerHTML}catch(e){return h}}
['plan','health','dog'].forEach(t=>{const f=views[t];if(f)views[t]=()=>navMerge(f())});

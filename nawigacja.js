/* my-dashboard — czytelniejsza nawigacja w „Przedmiotach”: jeden pasek zamiast czterech rzędów przycisków
   (Plan/Przedmioty/Sesje + zakładki przedmiotów z kolorową kropką + filtr jako lista). Tylko wygląd — te same akcje co wcześniej. */
const NAVF=[['all','Wszystkie tematy'],['0','Nie zaczęte'],['1','W trakcie'],['4','Umiem']];
{const f=views.subj;views.subj=function(){const h=f();
 try{const d=document.createElement('div');d.innerHTML=h;const sn=d.querySelector('.schnav');if(!sn)return h;
  const r1=sn.nextElementSibling,r2=r1&&r1.nextElementSibling;
  if(!r1||!r2||!/sub='/.test(r1.innerHTML)||!/Filtr/.test(r2.textContent))return h;
  const tabs=SUBJ.map(x=>`<button class="${x[0]==sub?'on':''}" style="--sh:${x[2]}" onclick="sub='${x[0]}';render()"><i></i>${esc(x[1].replace(/^Język (.)/,(m,c)=>c.toUpperCase()))}</button>`).join('');
  const nav=document.createElement('div');nav.className='navbar';
  nav.innerHTML=sn.querySelector('.seg2').outerHTML+`<div class="subjtabs" role="tablist">${tabs}</div><select class="fsel" title="Filtr tematów" onchange="sf=this.value;render()">${NAVF.map(([k,n])=>`<option value="${k}" ${sf==k?'selected':''}>${n}</option>`).join('')}</select>`;
  sn.replaceWith(nav);r1.remove();r2.remove();return d.innerHTML}
 catch(e){return h}}}

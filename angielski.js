/* my-dashboard — Język angielski (matura, zakres rozszerzony): granatowo-czerwony styl „Londyn/Nowy Jork”, mapa działów i karta o formacie egzaminu.
   Tylko wyświetlanie (tematy, statusy, notatki bez zmian). Korzysta ze wspólnego zestawu SK z polski.js.
   Dane o egzaminie: informator maturalny CKE (formuła 2023, języki obce nowożytne). Zakres tematyczny i gramatyczny – patrz podstawa.js. */
SK.cfg.ang={cls:'ang-theme',kick:'MATURA · JĘZYK ANGIELSKI · ZAKRES ROZSZERZONY',title:'Język angielski',hero:'ang',
 icons:{angs0:'🌍',angs1:'📝',angs2:'🎧',angs3:'💬',angs4:'🔄'},
 groups:[['Zakres tematyczny i środki językowe','🌍',['angs0','angs1']],['Rozumienie i tworzenie wypowiedzi','💬',['angs2','angs3']],['Przetwarzanie, kultura i strategie','🔄',['angs4']]]};
(function(){const enc=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")',c='#fff';
 const svg=(vb,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
 const bubble='<path d="M30 40h140a14 14 0 0 1 14 14v62a14 14 0 0 1-14 14H92l-34 28v-28H30a14 14 0 0 1-14-14V54a14 14 0 0 1 14-14z"/><path d="M48 70h104M48 92h72"/>';
 const aa='<text x="100" y="128" font-size="104" font-family="Georgia,serif" font-weight="700" text-anchor="middle" fill="#fff" stroke="none">Aa</text>';
 const tower='<path d="M78 190V84l22-52 22 52v106M70 190h60M78 84h44M88 120h24M100 32V12M94 20h12"/><circle cx="100" cy="64" r="12"/><path d="M100 58v6l5 3"/>';
 const book='<path d="M100 48C80 34 50 32 24 38v118c26-6 56-4 76 10 20-14 50-16 76-10V38c-26-6-56-4-76 10zM100 48v118"/><path d="M40 62c14-2 30-1 44 5M40 84c14-2 30-1 44 5M116 67c14-6 30-7 44-5M116 89c14-6 30-7 44-5"/>';
 const globe='<circle cx="100" cy="100" r="76"/><ellipse cx="100" cy="100" rx="32" ry="76"/><path d="M24 100h152M36 62h128M36 138h128"/>';
 const st=document.createElement('style');st.textContent=`:root{--ang-bub:${enc(svg('0 0 200 200',bubble))};--ang-aa:${enc(svg('0 0 200 200',aa))};--ang-tower:${enc(svg('0 0 200 200',tower))};--ang-book:${enc(svg('0 0 200 200',book))};--ang-globe:${enc(svg('0 0 200 200',globe))}}`;document.head.appendChild(st)})();
{const r=render;render=function(){document.body.classList.toggle('ang-theme',sub=='ang'&&(tab=='subj'||tab=='topic'));return r.apply(this,arguments)}}
/* format egzaminu – wg informatora CKE (formuła 2023) */
const ANGX=[
 ['Część pisemna','150 min. Rozumienie ze słuchu: 15 zadań, ok. 30 min nagrania (25% wyniku). Rozumienie tekstów pisanych: 18 zadań, ok. 1600–1800 wyrazów (30%). Znajomość środków językowych: 14 zadań (23%). Wypowiedź pisemna: 1 zadanie, 200–250 wyrazów (22%).'],
 ['Wypowiedź pisemna – kryteria','zgodność z poleceniem 0–5; spójność i logika 0–2; zakres środków językowych 0–3; poprawność środków językowych 0–3 (razem 13 pkt). Wypowiedź krótsza niż 160 wyrazów jest oceniana tylko pod kątem zgodności z poleceniem.'],
 ['Część ustna (bez określania poziomu)','ok. 15 min: rozmowa wstępna (ok. 2 min); zad. 1 – rozmowa z odgrywaniem roli (maks. 4 min); zad. 2 – opis ilustracji i trzy pytania (maks. 3 min); zad. 3 – wybór ilustracji i dwa pytania (maks. 5 min). Kryteria: sprawność komunikacyjna 0–6 za każde zadanie, zakres i poprawność środków po 0–4, wymowa 0–2, płynność 0–2.'],
 ['Poziom biegłości','informator (wymagania 2023/2024): zakres środków B2+ (C1 w rozumieniu wypowiedzi). Podstawa programowa od września 2024 (wariant III.1.R): B2 (B2+ w rozumieniu wypowiedzi) – sprawdź, który zapis obowiązuje w Twoim roczniku.'],
 ['Gramatyka (R)','pozycje oznaczone w tabeli „2.1 Zakres środków gramatycznych” jako tylko rozszerzone są w tematach działu B oznaczone (R).']];
function angCard(){return`<div class="card ang-ex"><div class="row"><b>Matura z angielskiego – format (informator CKE)</b></div><dl>${ANGX.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><div class="mu" style="font-size:11.5px;margin-top:6px">Źródła: informator maturalny CKE – języki obce nowożytne (formuła 2023); podstawa programowa, język obcy nowożytny, wariant III.1.R (ZPE).</div></div>`}
{const b=subjV;subjV=function(){const h=b();return sub=='ang'?skPlain('ang',h,{title:'Działy materiału',mid:angCard}):h}}

/* my-dashboard — Chemia: styl laboratoryjny (niebiesko-zielony), mapa działów i interaktywny układ okresowy.
   Tylko wyświetlanie (tematy, statusy, notatki bez zmian). Korzysta ze wspólnego zestawu SK z polski.js.
   Dane pierwiastków (symbole, nazwy, masy atomowe w u, elektroujemność w skali Paulinga) przepisane z karty CKE „Wybrane wzory i stałe fizykochemiczne” (układ okresowy, s. 15); w nawiasach [ ] – masa najtrwalszego izotopu. Konfiguracje elektronowe – tylko do Z=38 (podstawa programowa, zakres rozszerzony, II.3). */
SK.cfg.che={cls:'che-theme',kick:'MATURA · CHEMIA · ZAKRES ROZSZERZONY',title:'Chemia',hero:'che',
 icons:{ches0:'⚖️',ches1:'⚛️',ches2:'🔗',ches3:'⏱️',ches4:'🧪',ches5:'💧',ches6:'🗂️',ches7:'🔄',ches8:'🔋',ches9:'🪨',ches10:'🏭',ches11:'⚗️',ches12:'🛢️',ches13:'🍷',ches14:'🧴',ches15:'🍋',ches16:'🧈',ches17:'💊',ches18:'🥚',ches19:'🍬',ches20:'🏠',ches21:'♻️'},
 groups:[['Atom i wiązania','⚛️',['ches0','ches1','ches2']],['Reakcje i energia','🔄',['ches3','ches7','ches8']],['Roztwory i związki nieorganiczne','🧪',['ches4','ches5','ches6','ches9','ches10']],['Chemia organiczna','⚗️',['ches11','ches12','ches13','ches14','ches15','ches16','ches17','ches18','ches19']],['Chemia wokół nas','🌍',['ches20','ches21']]]};
(function(){const enc=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")',c='#fff';
 const svg=(vb,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
 const flask='<path d="M82 22h36M88 22v52L36 160a14 14 0 0 0 12 22h104a14 14 0 0 0 12-22l-52-86V22"/><path d="M58 138h84"/><circle cx="96" cy="156" r="5"/><circle cx="116" cy="148" r="3.5"/><circle cx="106" cy="168" r="3"/>';
 const atom='<circle cx="100" cy="100" r="9"/><ellipse cx="100" cy="100" rx="82" ry="30"/><ellipse cx="100" cy="100" rx="82" ry="30" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="82" ry="30" transform="rotate(120 100 100)"/><circle cx="182" cy="100" r="5"/>';
 const benz='<path d="M100 22l62 36v72l-62 36-62-36V58z"/><circle cx="100" cy="94" r="30"/><path d="M162 58l38-22M38 58L0 36M100 166v40"/>';
 const tubes='<path d="M40 24v120a16 16 0 0 0 32 0V24M34 24h44"/><path d="M40 96h32"/><path d="M96 40v108a16 16 0 0 0 32 0V40M90 40h44"/><path d="M96 110h32"/><path d="M152 24v120a16 16 0 0 0 32 0V24M146 24h44"/><path d="M152 70h32"/>';
 const beaker='<path d="M50 30h100l-8 130a14 14 0 0 1-14 14H72a14 14 0 0 1-14-14z"/><path d="M60 80h80"/><path d="M62 110h30M62 135h22M62 55h20"/><circle cx="110" cy="115" r="5"/><circle cx="124" cy="98" r="3.5"/><circle cx="104" cy="140" r="4"/>';
 const st=document.createElement('style');st.textContent=`:root{--che-flask:${enc(svg('0 0 200 200',flask))};--che-atom:${enc(svg('0 0 200 200',atom))};--che-benz:${enc(svg('0 0 200 220',benz))};--che-tubes:${enc(svg('0 0 200 200',tubes))};--che-beaker:${enc(svg('0 0 200 200',beaker))}}`;document.head.appendChild(st)})();
{const r=render;render=function(){document.body.classList.toggle('che-theme',sub=='che'&&(tab=='subj'||tab=='topic'));return r.apply(this,arguments)}}
/* ---- dane pierwiastków ---- */
const ELD=`H|Wodór|1,008;He|Hel|4,00;Li|Lit|6,94;Be|Beryl|9,01;B|Bor|10,81;C|Węgiel|12,01;N|Azot|14,01;O|Tlen|16,00;F|Fluor|19,00;Ne|Neon|20,18;Na|Sód|23,00;Mg|Magnez|24,31;Al|Glin|26,98;Si|Krzem|28,09;P|Fosfor|30,97;S|Siarka|32,06;Cl|Chlor|35,45;Ar|Argon|39,95;K|Potas|39,10;Ca|Wapń|40,08;Sc|Skand|44,96;Ti|Tytan|47,87;V|Wanad|50,94;Cr|Chrom|52,00;Mn|Mangan|54,94;Fe|Żelazo|55,85;Co|Kobalt|58,93;Ni|Nikiel|58,69;Cu|Miedź|63,55;Zn|Cynk|65,38;Ga|Gal|69,72;Ge|German|72,63;As|Arsen|74,92;Se|Selen|78,96;Br|Brom|79,90;Kr|Krypton|83,80;Rb|Rubid|85,47;Sr|Stront|87,62;Y|Itr|88,91;Zr|Cyrkon|91,22;Nb|Niob|92,91;Mo|Molibden|95,95;Tc|Technet|[97,91];Ru|Ruten|101,07;Rh|Rod|102,91;Pd|Pallad|106,42;Ag|Srebro|107,87;Cd|Kadm|112,41;In|Ind|114,82;Sn|Cyna|118,71;Sb|Antymon|121,76;Te|Tellur|127,60;I|Jod|126,90;Xe|Ksenon|131,29;Cs|Cez|132,91;Ba|Bar|137,33;La|Lantan|138,91;Ce|Cer|140,12;Pr|Prazeodym|140,91;Nd|Neodym|144,24;Pm|Promet|[144,91];Sm|Samar|150,36;Eu|Europ|151,96;Gd|Gadolin|157,25;Tb|Terb|158,93;Dy|Dysproz|162,50;Ho|Holm|164,93;Er|Erb|167,26;Tm|Tul|168,93;Yb|Iterb|173,04;Lu|Lutet|174,97;Hf|Hafn|178,49;Ta|Tantal|180,95;W|Wolfram|183,84;Re|Ren|186,21;Os|Osm|190,23;Ir|Iryd|192,22;Pt|Platyna|195,08;Au|Złoto|196,97;Hg|Rtęć|200,59;Tl|Tal|204,38;Pb|Ołów|207,2;Bi|Bizmut|208,98;Po|Polon|[208,98];At|Astat|[209,99];Rn|Radon|[222,02];Fr|Frans|[223,02];Ra|Rad|[226,03];Ac|Aktyn|[227,03];Th|Tor|232,04;Pa|Protaktyn|231,04;U|Uran|238,03;Np|Neptun|[237,05];Pu|Pluton|[244,06];Am|Ameryk|[243,06];Cm|Kiur|[247,07];Bk|Berkel|[247,07];Cf|Kaliforn|[251,08];Es|Einstein|[252,08];Fm|Ferm|[257,10];Md|Mendelew|[258,10];No|Nobel|[259,10];Lr|Lorens|[262,11];Rf|Rutherford|[267,12];Db|Dubn|[268,13];Sg|Seaborg|[271,13];Bh|Bohr|[272,14];Hs|Has|[270,13];Mt|Meitner|[276,15];Ds|Darmsztadt|[281,17];Rg|Roentgen|[280,17];Cn|Kopernik|[285,18];Nh|Nihon|[284,18];Fl|Flerow|[289,19];Mc|Moskow|[288,19];Lv|Liwermor|[293,20];Ts|Tenes|[292,21];Og|Oganeson|[294,21]`;
const EL=ELD.split(';').map((s,i)=>{const[a,b,c]=s.split('|');return{z:i+1,s:a,n:b,m:c}});
const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const ECAT={ak:{n:'Litowce (metale alkaliczne)',z:[3,11,19,37,55,87],h:12},be:{n:'Berylowce',z:[4,12,20,38,56,88],h:32},pr:{n:'Metale przejściowe (bloku d)',z:[...rng(21,30),...rng(39,48),...rng(72,80),...rng(104,112)],h:208},la:{n:'Lantanowce',z:rng(57,71),h:285},ac:{n:'Aktynowce',z:rng(89,103),h:330},mp:{n:'Metale bloku p',z:[13,31,49,50,81,82,83,84,113,114,115,116],h:160},pm:{n:'Półmetale',z:[5,14,32,33,51,52],h:55},nm:{n:'Niemetale',z:[1,6,7,8,15,16,34],h:140},fl:{n:'Fluorowce',z:[9,17,35,53,85,117],h:88},he:{n:'Helowce (gazy szlachetne)',z:[2,10,18,36,54,86,118],h:262}};
const ECZ={};Object.entries(ECAT).forEach(([k,v])=>v.z.forEach(z=>ECZ[z]=k));
/* pozycje w siatce 18 kolumn: [kolumna, wiersz] */
function epos(z){const per=z<=2?1:z<=10?2:z<=18?3:z<=36?4:z<=54?5:z<=86?6:7;
 if(per==1)return[z==1?1:18,1];
 if(per<=3){const st=per==2?3:11,i=z-st;return[i<2?i+1:i+11,per]}
 if(per<=5){const st=per==4?19:37;return[z-st+1,per]}
 const st=per==6?55:87;if(z<st+2)return[z-st+1,per];
 const f0=per==6?57:89;if(z>=f0&&z<f0+15)return[z-f0+3,per==6?9:10];
 return[z-(per==6?72:104)+4,per]}
const eblok=z=>{const k=ECZ[z],[c]=epos(z);return k=='la'||k=='ac'?'f':(c<=2||z==2)?'s':c>=13?'p':'d'};
const egrp=z=>{const k=ECZ[z];if(k=='la'||k=='ac')return'—';const[c]=epos(z);return c};
const eper=z=>epos(z)[1]>8?epos(z)[1]-3:epos(z)[1];
const EEN={1:2.2,3:1.0,4:1.6,5:2.0,6:2.6,7:3.0,8:3.4,9:4.0,11:0.9,12:1.3,13:1.6,14:1.9,15:2.2,16:2.6,17:3.2,19:0.8,20:1.0,21:1.4,22:1.5,23:1.6,24:1.7,25:1.6,26:1.8,27:1.9,28:1.9,29:1.9,30:1.7,31:1.8,32:2.0,33:2.0,34:2.6,35:3.0,37:0.8,38:1.0,39:1.2,40:1.3,41:1.6,42:2.2,43:2.1,44:2.2,45:2.3,46:2.2,47:1.9,48:1.7,49:1.8,50:2.0,51:2.1,52:2.1,53:2.7,55:0.8,56:0.9,57:1.1,72:1.3,73:1.5,74:1.7,75:1.9,76:2.2,77:2.2,78:2.2,79:2.4,80:1.9,81:1.8,82:1.8,83:1.9,84:2.0,85:2.2,87:0.7,88:0.9};
/* konfiguracja elektronowa (reguła Madelunga + znane wyjątki) */
const ESUB=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],['5s',2],['4d',10],['5p',6],['6s',2],['4f',14],['5d',10],['6p',6],['7s',2],['5f',14],['6d',10],['7p',6]];
const EEXC={24:{'4s':1,'3d':5},29:{'4s':1,'3d':10}};
function econf(z){const o={};let left=z;ESUB.forEach(([k,c])=>{const t=Math.min(c,left);o[k]=t;left-=t});Object.assign(o,EEXC[z]||{});return o}
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).split('').map(d=>SUP[+d]).join('');
function econfStr(z){const o=econf(z);return Object.keys(o).filter(k=>o[k]>0).sort((a,b)=>(+a[0])-(+b[0])||'spdf'.indexOf(a[1])-'spdf'.indexOf(b[1])).map(k=>k+sup(o[k])).join(' ')}
function eshells(z){const o=econf(z),sh={};Object.keys(o).forEach(k=>{if(o[k])sh[k[0]]=(sh[k[0]]||0)+o[k]});return Object.keys(sh).sort().map(k=>sh[k]).join(', ')}
const CHT={z:0,mode:'kat'};
const echue=z=>CHT.mode=='kat'?ECAT[ECZ[z]].h:({s:12,p:150,d:208,f:285})[eblok(z)];
function eDet(z){if(!z)return'';const e=EL[z-1],k=ECAT[ECZ[z]],p=epos(z),bl=eblok(z),val=bl=='s'||bl=='p'?(z==2?2:(p[0]<=2?p[0]:p[0]-10)):null,en=EEN[z];
 return`<div class="che-d" style="--h:${k.h}"><button class="che-x" onclick="eSel(${z})" title="Zamknij" aria-label="Zamknij">✕</button><div class="che-ds"><small>${z}</small><b>${esc(e.s)}</b><span>${e.m}</span></div><div class="che-di"><h4>${esc(e.n)}</h4><div class="mu">${esc(k.n)}</div>
 <dl><dt>Okres</dt><dd>${eper(z)}</dd><dt>Grupa</dt><dd>${egrp(z)}</dd><dt>Blok</dt><dd>${bl}</dd>${z<=38?`<dt>Powłoki (K, L, M…)</dt><dd>${eshells(z)}</dd>`:''}${val!=null?`<dt>Elektrony walencyjne</dt><dd>${val}</dd>`:''}<dt>Elektroujemność (Pauling)</dt><dd>${en!=null?en.toFixed(1).replace('.',','):'—'}</dd></dl>
 ${z<=38?`<div class="che-cf">${econfStr(z)}</div>`:`<div class="mu" style="font-size:12px">Konfiguracje elektronowe – w zakresie podstawy programowej do Z = 38.</div>`}</div></div>`}
function eSel(z){CHT.z=CHT.z==z?0:z;z=CHT.z;const d=document.getElementById('che-det');if(d)d.innerHTML=eDet(z);document.querySelectorAll('.che-el.on').forEach(x=>x.classList.remove('on'));const c=z&&document.getElementById('el_'+z);if(c)c.classList.add('on')}
function eMode(m){CHT.mode=m;render()}
function cheTable(){
 const cells=EL.map(e=>{const[c,r]=epos(e.z);return`<button class="che-el ${e.z==CHT.z?'on':''}" id="el_${e.z}" style="grid-column:${c};grid-row:${r>8?r:r};--h:${echue(e.z)}" onclick="eSel(${e.z})" title="${esc(e.n)}"><small>${e.z}</small><b>${esc(e.s)}</b><span>${esc(e.n)}</span></button>`}).join('');
 const ph=[[6,57,71],[7,89,103]].map(([r,a,b])=>`<div class="che-ph" style="grid-column:3;grid-row:${r}">${a}–${b}</div>`).join('');
 const leg=CHT.mode=='kat'?Object.values(ECAT).map(v=>[v.n,v.h]):[['s',12],['p',150],['d',208],['f',285]];
 return`<div class="card che-pt"><div class="row"><b>Układ okresowy</b><div class="seg2">${[['kat','Kategorie'],['bl','Bloki']].map(([k,n])=>`<button class="${CHT.mode==k?'on':''}" onclick="eMode('${k}')">${n}</button>`).join('')}</div></div>
 <div class="mu" style="font-size:12px;margin:2px 0 8px">Kliknij pierwiastek, żeby zobaczyć dane (ponowny klik lub ✕ zamyka). Masa (u) i elektroujemność – wg karty CKE; [ ] – masa najtrwalszego izotopu. Podział na kategorie i bloki jest pomocniczy (karta CKE ma tylko: metale, niemetale, półmetale, gazy szlachetne – bez przypisania w danych, które sprawdziłem).</div>
 <div id="che-det">${eDet(CHT.z)}</div><div class="che-sc"><div class="che-grid">${cells}${ph}</div></div>
 <div class="che-leg">${leg.map(([n,h])=>`<span><i style="--h:${h}"></i>${esc(n)}</span>`).join('')}</div></div>`}
{const b=subjV;subjV=function(){const h=b();return sub=='che'?skPlain('che',h,{title:'Działy materiału',mid:cheTable}):h}}

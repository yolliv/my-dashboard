/* my-dashboard — Chemia: styl laboratoryjny (niebiesko-zielony), mapa działów i interaktywny układ okresowy.
   Tylko wyświetlanie (tematy, statusy, notatki bez zmian). Korzysta ze wspólnego zestawu SK z polski.js.
   Dane pierwiastków: symbole, nazwy, masy atomowe (wartości standardowe, w nawiasie – liczba masowa najtrwalszego izotopu). */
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
const ELD=`H|Wodór|1,008;He|Hel|4,0026;Li|Lit|6,94;Be|Beryl|9,0122;B|Bor|10,81;C|Węgiel|12,011;N|Azot|14,007;O|Tlen|15,999;F|Fluor|18,998;Ne|Neon|20,180;Na|Sód|22,990;Mg|Magnez|24,305;Al|Glin|26,982;Si|Krzem|28,085;P|Fosfor|30,974;S|Siarka|32,06;Cl|Chlor|35,45;Ar|Argon|39,948;K|Potas|39,098;Ca|Wapń|40,078;Sc|Skand|44,956;Ti|Tytan|47,867;V|Wanad|50,942;Cr|Chrom|51,996;Mn|Mangan|54,938;Fe|Żelazo|55,845;Co|Kobalt|58,933;Ni|Nikiel|58,693;Cu|Miedź|63,546;Zn|Cynk|65,38;Ga|Gal|69,723;Ge|German|72,630;As|Arsen|74,922;Se|Selen|78,971;Br|Brom|79,904;Kr|Krypton|83,798;Rb|Rubid|85,468;Sr|Stront|87,62;Y|Itr|88,906;Zr|Cyrkon|91,224;Nb|Niob|92,906;Mo|Molibden|95,95;Tc|Technet|(98);Ru|Ruten|101,07;Rh|Rod|102,91;Pd|Pallad|106,42;Ag|Srebro|107,87;Cd|Kadm|112,41;In|Ind|114,82;Sn|Cyna|118,71;Sb|Antymon|121,76;Te|Tellur|127,60;I|Jod|126,90;Xe|Ksenon|131,29;Cs|Cez|132,91;Ba|Bar|137,33;La|Lantan|138,91;Ce|Cer|140,12;Pr|Prazeodym|140,91;Nd|Neodym|144,24;Pm|Promet|(145);Sm|Samar|150,36;Eu|Europ|151,96;Gd|Gadolin|157,25;Tb|Terb|158,93;Dy|Dysproz|162,50;Ho|Holm|164,93;Er|Erb|167,26;Tm|Tul|168,93;Yb|Iterb|173,05;Lu|Lutet|174,97;Hf|Hafn|178,49;Ta|Tantal|180,95;W|Wolfram|183,84;Re|Ren|186,21;Os|Osm|190,23;Ir|Iryd|192,22;Pt|Platyna|195,08;Au|Złoto|196,97;Hg|Rtęć|200,59;Tl|Tal|204,38;Pb|Ołów|207,2;Bi|Bizmut|208,98;Po|Polon|(209);At|Astat|(210);Rn|Radon|(222);Fr|Frans|(223);Ra|Rad|(226);Ac|Aktyn|(227);Th|Tor|232,04;Pa|Protaktyn|231,04;U|Uran|238,03;Np|Neptun|(237);Pu|Pluton|(244);Am|Ameryk|(243);Cm|Kiur|(247);Bk|Berkel|(247);Cf|Kaliforn|(251);Es|Einstein|(252);Fm|Ferm|(257);Md|Mendelew|(258);No|Nobel|(259);Lr|Lorens|(266);Rf|Rutherford|(267);Db|Dubn|(268);Sg|Seaborg|(269);Bh|Bohr|(270);Hs|Has|(277);Mt|Meitner|(278);Ds|Darmsztadt|(281);Rg|Roentgen|(282);Cn|Kopernik|(285);Nh|Nihon|(286);Fl|Flerow|(289);Mc|Moskow|(290);Lv|Liwermor|(293);Ts|Tenes|(294);Og|Oganeson|(294)`;
const EL=ELD.split(';').map((s,i)=>{const[a,b,c]=s.split('|');return{z:i+1,s:a,n:b,m:c}});
const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const ECAT={ak:{n:'Litowce (metale alkaliczne)',z:[3,11,19,37,55,87],h:12},be:{n:'Berylowce',z:[4,12,20,38,56,88],h:32},pr:{n:'Metale przejściowe (bloku d)',z:[...rng(21,30),...rng(39,48),...rng(72,80),...rng(104,112)],h:208},la:{n:'Lantanowce',z:rng(57,71),h:285},ac:{n:'Aktynowce',z:rng(89,103),h:330},mp:{n:'Metale bloku p',z:[13,31,49,50,81,82,83,84,113,114,115,116],h:160},pm:{n:'Półmetale',z:[5,14,32,33,51,52],h:55},nm:{n:'Niemetale',z:[1,6,7,8,15,16,34],h:140},fl:{n:'Fluorowce',z:[9,17,35,53,85,117],h:88},he:{n:'Helowce (gazy szlachetne)',z:[2,10,18,36,54,86,118],h:262}};
const ECZ={};Object.entries(ECAT).forEach(([k,v])=>v.z.forEach(z=>ECZ[z]=k));
const EGAS=[1,2,7,8,9,10,17,18,36,54,86],ELIQ=[35,80];
const estan=z=>EGAS.includes(z)?'g':ELIQ.includes(z)?'c':z>=104||z==118?'?':'s';
const ESTN={g:'gaz',c:'ciecz',s:'ciało stałe','?':'nieznany (pierwiastek syntetyczny)'};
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
const EEN={1:2.20,3:.98,4:1.57,5:2.04,6:2.55,7:3.04,8:3.44,9:3.98,11:.93,12:1.31,13:1.61,14:1.90,15:2.19,16:2.58,17:3.16,19:.82,20:1.00,21:1.36,22:1.54,23:1.63,24:1.66,25:1.55,26:1.83,27:1.88,28:1.91,29:1.90,30:1.65,31:1.81,32:2.01,33:2.18,34:2.55,35:2.96,36:3.00,37:.82,38:.95,47:1.93,50:1.96,53:2.66,54:2.60,55:.79,56:.89,79:2.54,80:2.00,82:2.33};
/* konfiguracja elektronowa (reguła Madelunga + znane wyjątki) */
const ESUB=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],['5s',2],['4d',10],['5p',6],['6s',2],['4f',14],['5d',10],['6p',6],['7s',2],['5f',14],['6d',10],['7p',6]];
const EEXC={24:{'4s':1,'3d':5},29:{'4s':1,'3d':10},41:{'5s':1,'4d':4},42:{'5s':1,'4d':5},44:{'5s':1,'4d':7},45:{'5s':1,'4d':8},46:{'5s':0,'4d':10},47:{'5s':1,'4d':10},57:{'4f':0,'5d':1},58:{'4f':1,'5d':1},64:{'4f':7,'5d':1},78:{'6s':1,'5d':9},79:{'6s':1,'5d':10},89:{'5f':0,'6d':1},90:{'5f':0,'6d':2},91:{'5f':2,'6d':1},92:{'5f':3,'6d':1},93:{'5f':4,'6d':1},96:{'5f':7,'6d':1},103:{'6d':0,'7p':1}};
function econf(z){const o={};let left=z;ESUB.forEach(([k,c])=>{const t=Math.min(c,left);o[k]=t;left-=t});Object.assign(o,EEXC[z]||{});return o}
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).split('').map(d=>SUP[+d]).join('');
function econfStr(z){const o=econf(z);return Object.keys(o).filter(k=>o[k]>0).sort((a,b)=>(+a[0])-(+b[0])||'spdf'.indexOf(a[1])-'spdf'.indexOf(b[1])).map(k=>k+sup(o[k])).join(' ')}
function eshells(z){const o=econf(z),sh={};Object.keys(o).forEach(k=>{if(o[k])sh[k[0]]=(sh[k[0]]||0)+o[k]});return Object.keys(sh).sort().map(k=>sh[k]).join(', ')}
const CHT={z:6,mode:'kat'};
const echue=z=>CHT.mode=='kat'?ECAT[ECZ[z]].h:CHT.mode=='st'?({g:190,c:215,s:30,'?':0})[estan(z)]:({s:12,p:150,d:208,f:285})[eblok(z)];
function eDet(z){const e=EL[z-1],k=ECAT[ECZ[z]],p=epos(z),bl=eblok(z),val=bl=='s'||bl=='p'?(z==2?2:(p[0]<=2?p[0]:p[0]-10)):null,en=EEN[z];
 return`<div class="che-d" style="--h:${k.h}"><div class="che-ds"><small>${z}</small><b>${esc(e.s)}</b><span>${e.m}</span></div><div class="che-di"><h4>${esc(e.n)}</h4><div class="mu">${esc(k.n)}</div>
 <dl><dt>Okres</dt><dd>${eper(z)}</dd><dt>Grupa</dt><dd>${egrp(z)}</dd><dt>Blok</dt><dd>${bl}</dd><dt>Stan (25 °C)</dt><dd>${ESTN[estan(z)]}</dd><dt>Powłoki (K, L, M…)</dt><dd>${eshells(z)}</dd>${val!=null?`<dt>Elektrony walencyjne</dt><dd>${val}</dd>`:''}<dt>Elektroujemność (Pauling)</dt><dd>${en!=null?String(en).replace('.',','):'—'}</dd></dl>
 <div class="che-cf">${econfStr(z)}</div></div></div>`}
function eSel(z){CHT.z=z;const d=document.getElementById('che-det');if(d)d.innerHTML=eDet(z);document.querySelectorAll('.che-el.on').forEach(x=>x.classList.remove('on'));const c=document.getElementById('el_'+z);if(c)c.classList.add('on')}
function eMode(m){CHT.mode=m;render()}
function cheTable(){
 const cells=EL.map(e=>{const[c,r]=epos(e.z);return`<button class="che-el ${e.z==CHT.z?'on':''}" id="el_${e.z}" style="grid-column:${c};grid-row:${r>8?r:r};--h:${echue(e.z)}" onclick="eSel(${e.z})" title="${esc(e.n)}"><small>${e.z}</small><b>${esc(e.s)}</b><span>${esc(e.n)}</span></button>`}).join('');
 const ph=[[6,57,71],[7,89,103]].map(([r,a,b])=>`<div class="che-ph" style="grid-column:3;grid-row:${r}">${a}–${b}</div>`).join('');
 const leg=CHT.mode=='kat'?Object.values(ECAT).map(v=>[v.n,v.h]):CHT.mode=='st'?[['gaz',190],['ciecz',215],['ciało stałe',30],['nieznany',0]]:[['s',12],['p',150],['d',208],['f',285]];
 return`<div class="card che-pt"><div class="row"><b>Układ okresowy</b><div class="seg2">${[['kat','Kategorie'],['st','Stan skupienia'],['bl','Bloki']].map(([k,n])=>`<button class="${CHT.mode==k?'on':''}" onclick="eMode('${k}')">${n}</button>`).join('')}</div></div>
 <div class="mu" style="font-size:12px;margin:2px 0 8px">Kliknij pierwiastek, żeby zobaczyć jego dane i konfigurację elektronową.</div>
 <div class="che-sc"><div class="che-grid"><div id="che-det" class="che-detc">${eDet(CHT.z)}</div>${cells}${ph}</div></div>
 <div class="che-leg">${leg.map(([n,h])=>`<span><i style="--h:${h}"></i>${esc(n)}</span>`).join('')}</div></div>`}
{const b=subjV;subjV=function(){const h=b();return sub=='che'?skPlain('che',h,{title:'Działy materiału',mid:cheTable}):h}}

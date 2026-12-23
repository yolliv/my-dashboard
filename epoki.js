/* my-dashboard — epoki literackie (język polski) pod naukę i zapamiętywanie.
   Oś epok / tablica chronologiczna / fiszki z powtórkami rozłożonymi w czasie; po kliknięciu epoki otwiera się jej strona
   (zakres materiału z podstawy, skrót do powtórki, lektury, status, notatki). Dane tematów i notatek są te same co wcześniej
   (S.syl.pol, S.notes) — ten moduł tylko je czyta i wyświetla; fiszki zapisują postęp w S['lf:epk:cards'] (synchronizowane jak lf:*). */
const EPK=[
 {k:'ant',re:/^Antyk/,n:'Antyk i Biblia',s:'Antyk',h:200,lat:'VIII w. p.n.e. – V w. n.e.',b:'VIII w. p.n.e.',w:1.3,
  cez:['Początek: pierwsze zapisane eposy Homera (VIII w. p.n.e.); Biblia powstaje od XIII w. p.n.e. do I w. n.e.','Koniec: 476 r. — upadek Cesarstwa Zachodniorzymskiego'],
  cech:['harmonia, umiar, „złoty środek”, ideał kalokagathii (piękno + dobro)','mitologia i religia grecko-rzymska; filozofia (Sokrates, Platon, Arystoteles)','teatr: tragedia i komedia; epopeja i liryka','Biblia: monoteizm, przymierze z Bogiem, Dekalog, przykazanie miłości bliźniego'],
  dz:[['Homer','Iliada, Odyseja','epopeje: gniew Achillesa; powrót Odyseusza do Itaki'],['Sofokles','Antygona','tragedia: konflikt prawa boskiego i państwowego'],['Horacy','Pieśni (carpe diem, non omnis moriar)','horacjanizm; „zbudowałem pomnik trwalszy niż ze spiżu”'],['Jan Parandowski','Mitologia (cz. I Grecja)','opowieść o mitach greckich'],['Biblia','Rodzaju, Hioba, Koheleta, Pieśń nad Pieśniami, Psalmy, Apokalipsa','Hiob — cierpienie niewinnego; Kohelet — vanitas']],
  mot:['Prometeusz, Syzyf, Odyseusz, labirynt, Antygona','Hiob (cierpiący sprawiedliwy), Kain i Abel, potop, Apokalipsa','katharsis, tragizm, hybris, wina tragiczna'],
  zap:'Antyk = ład, rozum i harmonia (Grecy) + wiara i przymierze (Biblia).'},
 {k:'sre',re:/^Średniowiecze/,n:'Średniowiecze',s:'Średniowiecze',h:30,lat:'476 – 1492 (Polska: od 966 r., chrzest Polski)',b:'476',w:1.2,
  cez:['Początek: 476 r. — upadek Cesarstwa Zachodniorzymskiego','Koniec: 1492 r. — odkrycie Ameryki przez Kolumba (w Polsce przełom XV/XVI w.)'],
  cech:['teocentryzm — Bóg w centrum świata','ascetyzm, pogarda dla doczesności, memento mori','uniwersalizm i hierarchiczny porządek świata (stany: duchowni, rycerze, chłopi)','alegoryzm i symbolizm; anonimowość twórców; łacina jako język nauki','wzorce osobowe: święty (ascetą), rycerz (Roland), władca (Karol Wielki)'],
  dz:[['anonim','Bogurodzica','najstarsza polska pieśń religijna (hymn do Marii i Jezusa)'],['anonim','Lament świętokrzyski','Matka Boska pod krzyżem; Stabat Mater; ból matki'],['anonim','Rozmowa Mistrza Polikarpa ze Śmiercią','danse macabre — śmierć równa wszystkich'],['anonim','Pieśń o Rolandzie','epos rycerski: wierność, honor, ideał rycerza'],['Dante Alighieri','Boska Komedia','wędrówka przez Piekło, Czyściec i Raj']],
  mot:['danse macabre (taniec śmierci), memento mori, ars moriendi','Sąd Ostateczny, Matka Boska Bolesna (Stabat Mater)','ideał rycerza, ascety i władcy'],
  zap:'Średniowiecze = Bóg ponad wszystkim: wszystko ma sens w odniesieniu do zbawienia.'},
 {k:'ren',re:/^Renesans/,n:'Renesans',s:'Renesans',h:35,lat:'XV–XVI w. (Polska: XVI w. – ok. 1620, „Złoty Wiek”)',b:'1492',w:1,
  cez:['Początek: 1492 r. — odkrycie Ameryki (Europa); w Polsce: ok. 1500, pierwsze dzieła po polsku','Koniec: ok. 1620 r. (Polska) — przejście do baroku'],
  cech:['humanizm — człowiek, jego rozum i godność w centrum (antropocentryzm)','powrót do wzorców antyku (odrodzenie)','harmonia, umiar, równowaga; kult piękna','reformacja, rozwój druku, rozwój nauk (Kopernik)','filozofie: stoicyzm (spokój wobec losu), epikureizm (korzystanie z życia)'],
  dz:[['Jan Kochanowski','Pieśni (m.in. ks. I pieśń IX, ks. II pieśń V)','horacjanizm; dystans, pogoda ducha, zaufanie do Boga'],['Jan Kochanowski','Treny (IX, X, XI)','19 trenów po śmierci córki Urszulki; kryzys wiary i filozofii stoickiej'],['William Szekspir','Makbet, Hamlet','tragedie: władza, wina, wahanie, zemsta']],
  mot:['carpe diem, fortuna, człowiek jako miara wszechrzeczy','horacjanizm, stoicyzm, epikureizm','tren, pieśń, fraszka, sonet'],
  zap:'Renesans = człowiek w centrum + powrót do antyku + równowaga.'},
 {k:'bar',re:/^Barok/,n:'Barok',s:'Barok',h:350,lat:'XVII w. (Polska: ok. 1620 – 1764)',b:'1620',w:1,
  cez:['Początek: ok. 1580–1620 (Polska: ok. 1620)','Koniec: 1764 r. — koronacja Stanisława Augusta Poniatowskiego (Polska)'],
  cech:['kontrast, paradoks, antyteza; człowiek rozdarty między Bogiem a światem','konceptyzm — zaskakujące pomysły, popis kunsztu; bogactwo środków (oksymoron)','vanitas (marność), memento mori, carpe diem','nastrojowość, dynamizm, przepych; sarmatyzm w Polsce'],
  dz:[['Jan Andrzej Morsztyn','Do trupa, Niestatek','konceptyzm, miłość, kontrast'],['Daniel Naborowski','Krótkość żywota','vanitas — życie jak chwila'],['Mikołaj Sęp-Szarzyński','Rytmy','pogranicze renesansu i baroku; niepokój metafizyczny'],['Jan Chryzostom Pasek','Pamiętniki','sarmatyzm — gawęda szlachecka'],['Molier','Skąpiec','klasycyzm francuski; komedia charakterów, wada: skąpstwo']],
  mot:['vanitas, memento mori, theatrum mundi („świat jako teatr”)','carpe diem, labirynt, fortuna, sarmatyzm'],
  zap:'Barok = napięcie i kontrast: Bóg—świat, życie—śmierć, przepych—marność.'},
 {k:'osw',re:/^Oświecenie/,n:'Oświecenie',s:'Oświecenie',h:45,lat:'XVIII w. (Polska: 1764 – 1822)',b:'1764',w:1.1,
  cez:['Początek (Polska): 1764 r. — koronacja Stanisława Augusta Poniatowskiego','Koniec (Polska): 1822 r. — wydanie Ballad i romansów Mickiewicza'],
  cech:['racjonalizm i empiryzm — kult rozumu, nauki i edukacji','dydaktyzm, krytyka wad (satyra), walka z sarmatyzmem','tolerancja, prawa człowieka, idea postępu','klasycyzm (reguły, trzy jedności), sentymentalizm (uczucia), rokoko','gatunki: bajka, satyra, komedia, powieść, publicystyka'],
  dz:[['Ignacy Krasicki','Satyry (np. Pijaństwo, Świat zepsuty), Bajki','krytyka wad, dydaktyzm'],['Ignacy Krasicki','Hymn do miłości ojczyzny','patriotyzm; „Święta miłości kochanej ojczyzny”'],['Julian Ursyn Niemcewicz','Powrót posła','komedia polityczna: sejm, reformy, krytyka konserwatyzmu'],['Franciszek Karpiński','Laura i Filon','sentymentalizm — uczucie, natura'],['Molier','Skąpiec','komedia charakterów (klasycyzm)']],
  mot:['Komisja Edukacji Narodowej (1773), Konstytucja 3 maja (1791), rozbiory (1772, 1793, 1795)','Teatr Narodowy (1765), „Monitor”, obiady czwartkowe'],
  zap:'Oświecenie = rozum, nauka, edukacja i naprawa Rzeczypospolitej.'},
 {k:'rom',re:/^Romantyzm/,n:'Romantyzm',s:'Romantyzm',h:275,lat:'1822 – 1863 (Europa od ok. 1798)',b:'1822',w:1.3,
  cez:['Początek (Polska): 1822 r. — Ballady i romanse Mickiewicza','Koniec: 1863–64 r. — powstanie styczniowe'],
  cech:['uczucie i wiara ponad rozumem („czucie i wiara silniej mówi do mnie niż mędrca szkiełko i oko”)','indywidualizm, bunt, wyjątkowa jednostka (bohater bajroniczny, werteryczny)','ludowość, folklor, ballada, fantastyka, natura i irracjonalizm','historyzm; mesjanizm („Polska Chrystusem narodów”); poeta-wieszcz','losy po powstaniu listopadowym (1830–31) i Wielka Emigracja'],
  dz:[['Adam Mickiewicz','Romantyczność, Oda do młodości, Sonety krymskie','manifest epoki: uczucie wobec rozumu; młodość; orient'],['Adam Mickiewicz','Dziady cz. III (1832), Pan Tadeusz (1834)','Konrad, martyrologia; epopeja narodowa'],['Juliusz Słowacki','Kordian, Balladyna, Testament mój','bohater romantyczny; mord; poeta-wygnaniec'],['Zygmunt Krasiński','Nie-Boska komedia','rewolucja, konflikt klas, hrabia Henryk'],['Cyprian Kamil Norwid','Fortepian Szopena, Bema pamięci żałobny rapsod','romantyzm „inny”: refleksja, symbol, rola sztuki']],
  mot:['mesjanizm, Prometeusz, bunt i walka o wolność','romantyczna miłość, natura, ludowość, Wielka Emigracja'],
  zap:'Romantyzm = serce, bunt, naród i duchy; bohater walczy z losem i światem.'},
 {k:'poz',re:/^Pozytywizm/,n:'Pozytywizm',s:'Pozytywizm',h:140,lat:'1864 – 1890',b:'1864',w:1,
  cez:['Początek: 1864 r. — upadek powstania styczniowego','Koniec: ok. 1890 r. — wydanie Lalki Prusa; początek Młodej Polski'],
  cech:['praca organiczna (rozwój gospodarki) i praca u podstaw (oświata ludu)','scjentyzm, empiryzm, ewolucjonizm (Darwin), utylitaryzm','realizm i naturalizm; powieść obyczajowa i historyczna; nowela','emancypacja kobiet, asymilacja Żydów, tolerancja','hasło: „rozum i praca zamiast romantycznych zrywów”'],
  dz:[['Bolesław Prus','Lalka (1890)','Wokulski — romantyk w świecie pozytywistów; panorama społeczna'],['Eliza Orzeszkowa','Nad Niemnem, Gloria victis','praca, tradycja, powstanie styczniowe'],['Henryk Sienkiewicz','Potop (Trylogia), Latarnik','powieść historyczna „ku pokrzepieniu serc”'],['Maria Konopnicka','Mendel Gdański','nowela: antysemityzm, tolerancja'],['Fiodor Dostojewski','Zbrodnia i kara','powieść psychologiczna: wina i kara, Raskolnikow']],
  mot:['praca, pieniądz, awans społeczny','kontrast romantyzm — pozytywizm w Lalce'],
  zap:'Pozytywizm = praca, nauka i realizm zamiast marzeń o powstaniach.'},
 {k:'mlp',re:/^Młoda Polska/,n:'Młoda Polska',s:'Młoda Polska',h:285,lat:'1890 – 1918',b:'1890',w:1.1,
  cez:['Początek: ok. 1890 r.','Koniec: 1918 r. — odzyskanie niepodległości'],
  cech:['dekadentyzm — poczucie schyłku, pesymizm, nuda','neoromantyzm; symbolizm, impresjonizm, ekspresjonizm, secesja','artysta wybraniec, bohema; bunt wobec filistrów','nastrojowość i symbol; mit chłopa (chłopomania)','tematy: chłopi, ludowość, kryzys wartości'],
  dz:[['Stanisław Wyspiański','Wesele (1901)','symbolika: chocholi taniec, wizje; spór inteligencji z chłopami'],['Władysław Reymont','Chłopi (Nobel 1924)','cykl roku: Jesień, Zima, Wiosna, Lato'],['Kazimierz Przerwa-Tetmajer','Koniec wieku XIX, Melodia mgieł nocnych','dekadentyzm, impresjonizm, nirwana'],['Leopold Staff','Kowal, Deszcz jesienny','umiar, afirmacja życia'],['Bolesław Leśmian','Dusiołek, Topielec','metafizyka, fantazja, neologizmy']],
  mot:['dekadencja, schyłek, Nirwana','chocholi taniec, wesele, chłop jako pan ziemi','artysta i społeczeństwo'],
  zap:'Młoda Polska = nastrój, symbol i schyłek wieku; artysta ponad tłumem.'},
 {k:'dwu',re:/^Dwudziestolecie/,n:'Dwudziestolecie międzywojenne',s:'Dwudziestolecie',h:170,lat:'1918 – 1939',b:'1918',w:1,
  cez:['Początek: 1918 r. — odzyskanie niepodległości (11 listopada)','Koniec: 1939 r. — wybuch II wojny światowej (1 września)'],
  cech:['wielość nurtów i grup: Skamander, Awangarda Krakowska, futuryzm, ekspresjonizm','groteska, ironia, kryzys wartości, katastrofizm','powieść psychologiczna, rozrachunek z rzeczywistością niepodległej Polski','poezja: kolokwializm, codzienność, miasto'],
  dz:[['Stefan Żeromski','Przedwiośnie (1924)','Cezary Baryka: komunizm, niepodległość, „szklane domy”'],['Witold Gombrowicz','Ferdydurke (1937)','forma i niedojrzałość, „pupa”, „gęba”'],['Julian Tuwim','Skamander: wiersze','poezja codzienności, język potoczny'],['Maria Pawlikowska-Jasnorzewska','miniatury poetyckie','erotyk, ironia'],['Józef Czechowicz','Poezja','katastrofizm; awangarda']],
  mot:['kryzys wartości, groteska, katastrofizm','miasto, masa, maszyna (Awangarda Krakowska)'],
  zap:'Dwudziestolecie = wolna Polska, wiele „izmów” i przeczucie katastrofy.'},
 {k:'woj',re:/^Wojna/,n:'Wojna i okupacja',s:'Wojna i okupacja',h:0,lat:'1939 – 1945',b:'1939',w:.8,
  cez:['Początek: 1 IX 1939 — napaść Niemiec na Polskę','Koniec: 1945 r. — kapitulacja Niemiec (8/9 V 1945)'],
  cech:['literatura obozowa, okupacyjna i o Zagładzie','kryzys moralności i wartości; człowiek w sytuacji granicznej','pokolenie Kolumbów (Baczyński, Gajcy, Stroiński)','dokumentalizm; behawioryzm i ironia u Borowskiego'],
  dz:[['Tadeusz Borowski','Proszę państwa do gazu','opowiadanie z Auschwitz: obóz jako system, moralna degradacja'],['Gustaw Herling-Grudziński','Inny świat','sowiecki łagier — pamiętnik'],['Hanna Krall','Zdążyć przed Panem Bogiem','rozmowa z Markiem Edelmanem; powstanie w getcie'],['Krzysztof Kamil Baczyński','Pokolenie','poezja pokolenia Kolumbów'],['Albert Camus / George Orwell','Dżuma / Rok 1984','literatura światowa: zło, totalitaryzm']],
  mot:['obóz, getto, powstanie warszawskie, Zagłada','człowiek wobec zła, sytuacja graniczna','pokolenie Kolumbów'],
  zap:'Wojna = literatura świadectwa: obóz, Zagłada, moralny rachunek.'},
 {k:'p45',re:/^Literatura (po 1945|współczesna)/,n:'Literatura po 1945 roku',s:'Po 1945',h:310,lat:'od 1945 do dziś',b:'1945',w:1.1,
  cez:['Cezury: 1945 (koniec wojny); 1949–55 socrealizm; 1956 odwilż; 1968 Nowa Fala; 1989 przełom'],
  cech:['literatura PRL (cenzura, socrealizm, odwilż), emigracyjna (Kultura, Paryż), podziemna','groteska i absurd (Mrożek), ironia; poezja: Miłosz, Herbert, Szymborska, Różewicz','reportaż i esej (Kapuściński); proza po 1989: Tokarczuk, Stasiuk','nobliści: Miłosz (1980), Szymborska (1996), Tokarczuk (2018)'],
  dz:[['Sławomir Mrożek','Tango','groteska, absurd; bunt i nowa tyrania'],['Marek Nowakowski','Górą „Edek”','proza obyczajowa PRL'],['Andrzej Stasiuk','Miejsce','opowiadanie; prowincja'],['Olga Tokarczuk','Profesor Andrews w Warszawie','proza współczesna'],['Ryszard Kapuściński','Podróże z Herodotem','reportaż; fragmenty'],['Miłosz, Herbert, Szymborska, Różewicz','wiersze','poezja po 1945']],
  mot:['cenzura i władza, absurd, groteska','pamięć, odpowiedzialność, ironia, rola poety'],
  zap:'Po 1945 = literatura w cieniu cenzury i pamięci wojny; po 1989 — wolność i różnorodność.'}
];
const EPKC=()=>LF.ref('epk','cards',{});
const EPKS={mode:'os',q:[],i:0,sh:0,only:'',n:0,ok:0,ret:false};
const EPKCOL=e=>`hsl(${e.h} 48% 52%)`;
const epTop=e=>{try{return(S.syl.pol||[]).flatMap(x=>x.t).find(t=>e.re.test(t.n))||null}catch(_){return null}};
const epBy=k=>EPK.find(e=>e.k==k);
const epHas=t=>t&&(S.notes||[]).some(x=>x.id==t.id&&(x.h||x.ink));
/* ---- karty (fiszki) ---- */
function epCards(only){const out=[];EPK.filter(e=>!only||e.k==only).forEach(e=>{
 out.push({id:e.k+':lat',e:e.k,q:`Epoka: <b>${e.n}</b><br>Podaj ramy czasowe i cezury.`,a:`<b>${e.lat}</b><br>${e.cez.map(x=>'• '+esc(x)).join('<br>')}`});
 out.push({id:e.k+':rev',e:e.k,q:`Jaka epoka obejmuje lata:<br><b>${esc(e.lat)}</b>?`,a:`<b>${e.n}</b>`});
 out.push({id:e.k+':cech',e:e.k,q:`Wymień najważniejsze cechy epoki: <b>${e.n}</b>`,a:e.cech.map(x=>'• '+esc(x)).join('<br>')});
 e.dz.forEach((d,i)=>out.push({id:e.k+':dz'+i,e:e.k,q:`Do której epoki należy: <b>${esc(d[1])}</b>${d[0]?'<br><span class="mu">'+esc(d[0])+'</span>':''}?`,a:`<b>${e.n}</b><br>${esc(d[2])}`}));
 if(e.mot.length)out.push({id:e.k+':mot',e:e.k,q:`Motywy, hasła i pojęcia epoki: <b>${e.n}</b>`,a:e.mot.map(x=>'• '+esc(x)).join('<br>')})});return out}
const EPINT=[0,1,3,7,21,60];
function epStart(only){const C=EPKC(),td=today(),all=epCards(only),due=all.filter(c=>!C[c.id]||C[c.id].due<=td);
 for(let i=due.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[due[i],due[j]]=[due[j],due[i]]}
 EPKS.mode='cw';EPKS.only=only||'';EPKS.q=due.slice(0,20);EPKS.i=0;EPKS.sh=0;EPKS.n=due.length;EPKS.ok=0;render()}
function epRate(good){const c=EPKS.q[EPKS.i];if(!c)return;const C=EPKC(),r=C[c.id]||{box:0,due:''};
 if(good){r.box=Math.min(5,(r.box||0)+1);r.due=addD(today(),EPINT[r.box]);EPKS.ok++}else{r.box=0;r.due=today();if(EPKS.q.length<40)EPKS.q.push(c)}
 C[c.id]=r;EPKS.i++;EPKS.sh=0;save();render()}
function epCardsHtml(){const c=EPKS.q[EPKS.i],C=EPKC(),td=today(),all=epCards(EPKS.only);
 const known=all.filter(x=>C[x.id]&&C[x.id].box>=3).length,left=all.filter(x=>!C[x.id]||C[x.id].due<=td).length;
 const stat=`<div class="mu" style="margin-top:10px">Karty: ${all.length} · opanowane ${known} · do powtórki dziś ${left}</div>`;
 if(!c){const done=EPKS.n>0&&EPKS.i>0;return`<div class="ep-card"><div class="ep-q">${done?`Koniec serii 🎉<br><span class="mu">Umiem: ${EPKS.ok} z ${EPKS.i} odpowiedzi</span>`:'Na dziś nie ma kart do powtórki 🎉'}</div><div class="f" style="justify-content:center"><button class="pr" onclick="epStart('${EPKS.only}')">Nowa seria</button><button onclick="EPKS.mode='os';render()">Wróć do osi</button></div></div>${stat}`}
 const e=epBy(c.e);
 return`<div class="ep-card" style="--c:${EPKC_(e)}"><div class="mu">Karta ${EPKS.i+1} z ${EPKS.q.length}${EPKS.only?' · '+esc(e.n):''}</div><div class="ep-q">${c.q}</div>
 ${EPKS.sh?`<div class="ep-a">${c.a}</div><div class="f" style="justify-content:center"><button class="pr" onclick="epRate(1)">✓ Umiem</button><button onclick="epRate(0)">↻ Jeszcze raz</button></div>`:`<div class="f" style="justify-content:center"><button class="pr" onclick="EPKS.sh=1;render()">Pokaż odpowiedź</button></div>`}</div>${stat}`}
const EPKC_=e=>e?EPKCOL(e):'var(--ac)';
/* ---- widok: oś, tablica, fiszki (karta na stronie przedmiotu „Język polski”) ---- */
function epCard(){const seg=EPK.map(e=>{const t=epTop(e),st=t?t.st:0,pc=Math.round((MW[st]||0)*100);
  return`<button class="ep-seg" style="--c:${EPKCOL(e)};flex:${e.w}" onclick="epOpen('${e.k}')" title="${esc(e.n)} · ${esc(e.lat)} · ${MS[st]}"><span class="ep-b">${esc(e.b)}</span><b>${esc(e.s)}</b><span class="ep-y">${esc(e.lat.replace(/\(.*\)/,'').trim())}</span><span class="ep-p"><i style="width:${pc}%"></i></span>${epHas(t)?'<span class="ep-nt">📝</span>':''}</button>`}).join('');
 const tab=`<div class="ep-tbl"><div class="ep-tr ep-th"><span>Epoka</span><span>Lata</span><span>Cechy (skrót)</span><span>Kluczowe dzieła</span></div>${EPK.map(e=>`<div class="ep-tr" style="--c:${EPKCOL(e)}" onclick="epOpen('${e.k}')"><span><i class="ep-dot"></i><b>${esc(e.n)}</b></span><span>${esc(e.lat)}</span><span>${e.cech.slice(0,2).map(esc).join('; ')}</span><span>${e.dz.slice(0,3).map(d=>esc(d[1].split(',')[0])).join(' · ')}</span></div>`).join('')}</div>`;
 const m=EPKS.mode;
 return`<div class="card ep-wrap"><div class="row"><b>Epoki literackie</b><div class="seg2">${[['os','Oś'],['tab','Tablica'],['cw','Ćwicz']].map(([k,n])=>`<button class="${m==k?'on':''}" onclick="${k=='cw'?`epStart('')`:`EPKS.mode='${k}';render()`}">${n}</button>`).join('')}</div></div>
 ${m=='os'?`<div class="mu" style="margin:6px 0 10px">Kliknij epokę, żeby otworzyć jej zakres materiału, lektury i notatki. Pasek pod nazwą pokazuje Twój status tematu.</div><div class="ep-scroll"><div class="ep-bar">${seg}</div></div>`:m=='tab'?`<div class="ep-scroll">${tab}</div>`:epCardsHtml()}</div>`}
/* układ strony „Język polski”: u góry (obok siebie) postęp i notatka, pod nimi epoki na całą szerokość, niżej reszta działów i lektury */
{const b=subjV;subjV=function(){const h=b();if(sub!='pol')return h;
 try{const d=document.createElement('div');d.innerHTML=h;const pg=d.querySelector('.polgrid');if(!pg)throw 0;
  const left=pg.firstElementChild,lek=pg.children[1],kids=[...left.children],i=kids.findIndex(k=>k.classList.contains('snote'));if(i<0||!kids[i+1]||!lek)throw 0;
  const pr=kids[i+1],sn=kids[i],before=kids.slice(0,i),rest=kids.slice(i+2);
  return before.map(x=>x.outerHTML).join('')+`<div class="pol-top">${pr.outerHTML}${sn.outerHTML}</div>`+epCard()+`<div class="polgrid"><div>${rest.map(x=>x.outerHTML).join('')}</div>${lek.outerHTML}</div>`}
 catch(e){return h.replace('<div class="card snote">',epCard()+'<div class="card snote">')}}}
function epOpen(k){const e=epBy(k),t=e&&epTop(e);if(!t){toast('Nie znaleziono tematu tej epoki');return}ct=t.id;EPKS.k=k;tab='epoka';render();scrollTo(0,0)}
function epBack(){EPKS.mode=EPKS.mode=='cw'?'os':EPKS.mode;sub='pol';tab='subj';render();scrollTo(0,0)}
function epNotes(id){EPKS.ret=true;NT.open(id)}
function epoka(){const t=findT(ct),e=EPK.find(x=>x.re.test(t?t.n:''));if(!t||!e)return'<div class="card">Brak epoki</div>';
 const bks=LEKS.filter(b=>b.e==EPK.indexOf(e)).map(b=>bookOf(b.id));
 const nxt=EPK[EPK.indexOf(e)+1],prv=EPK[EPK.indexOf(e)-1];
 return`<div class="ep-page" style="--c:${EPKCOL(e)}"><div class="row" style="margin-bottom:10px"><button onclick="epBack()">← Język polski</button><span class="mu">Epoki literackie</span></div>
 <div class="ep-hero"><h1>${esc(e.n)}</h1><div class="ep-lat">${esc(e.lat)}</div></div>
 <div class="ep-nav">${prv?`<button onclick="epOpen('${prv.k}')">← ${esc(prv.s)}</button>`:'<span></span>'}${nxt?`<button onclick="epOpen('${nxt.k}')">${esc(nxt.s)} →</button>`:'<span></span>'}</div>
 <div class="card"><div class="f"><label>Status tematu<select onchange="setT('${t.id}','st',+this.value)">${MS.map((m,i)=>`<option value="${i}" ${i==t.st?'selected':''}>${m}</option>`).join('')}</select></label><label>Ostatnia nauka<input type="date" value="${t.d||''}" onchange="setT('${t.id}','d',this.value)"></label>
  <button class="pr" onclick="epNotes('${t.id}')">📝 Notatki${epHas(t)?' •':''}</button><button onclick="epStart('${e.k}')">⟲ Ćwicz tę epokę</button></div></div>
 <div class="card"><b>Ramy czasowe</b><ul class="ep-ul">${e.cez.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="card"><b>Zakres materiału</b><ul class="ep-ul">${(t.z||[]).map(z=>`<li>${esc(z)}</li>`).join('')}</ul><div class="mu" style="font-size:12px">Źródło: podstawa programowa dla liceum, język polski (zakres podstawowy), wym. szczegółowe ${esc(t.q||'')}</div></div>
 <div class="card"><b>Skrót do powtórki</b><div class="ep-zap">${esc(e.zap)}</div><div class="mu" style="margin:8px 0 2px">Najważniejsze cechy</div><ul class="ep-ul">${e.cech.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="mu" style="margin:8px 0 2px">Motywy, hasła i pojęcia</div><ul class="ep-ul">${e.mot.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <div class="card"><b>Twórcy i dzieła</b><div class="ep-dz">${e.dz.map(d=>`<div><b>${esc(d[0]||'—')}</b><span>${esc(d[1])}</span><em>${esc(d[2])}</em></div>`).join('')}</div></div>
 ${bks.length?`<div class="card"><b>Lektury z tej epoki</b>${bks.map(b=>`<div class="f" style="border-top:1px solid var(--line);padding:6px 0"><span style="flex:1">${esc(bookLabel(b))}${b.f?' <span class="mu">(fragmenty)</span>':''}${b.r?' <span class="mu">(rozszerzenie)</span>':''}</span><button onclick="lekCycle('${b.id}')">${LST[b.st||0]}</button></div>`).join('')}</div>`:''}</div>`}
views.epoka=()=>schNav().replace(`class="" onclick="go('subj')"`,`class="on" onclick="go('subj')"`)+epoka();
/* po notatkach z epoki wracamy na stronę epoki, nie na listę przedmiotu */
{const ob=NT.back;NT.back=function(){if(EPKS.ret){EPKS.ret=false;this.flush(true);this.mode=false;tab='epoka';render();scrollTo(0,0)}else ob.call(this)}}

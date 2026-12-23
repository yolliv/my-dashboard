/* my-dashboard — Biologia: punkty podstawy programowej (zakres rozszerzony) do odhaczania + krótkie opracowania pod maturę.
   Treść punktów: skrócone sformułowania wymagań szczegółowych z podstawy programowej (Dz.U. 2024 poz. 1019, zał. 1, biologia, zakres rozszerzony;
   tekst źródłowy: zpe.gov.pl/podstawa-programowa/szkola-ponadpodstawowa/biologia). Format egzaminu i czasowniki operacyjne: informator CKE.
   Odhaczone punkty: S['lf:bio:pts'] = {kod:1} (synchronizowane jak lf:*). Opracowania (BOPR) dokładają pliki bioopr*.js.
   Dotyczy wyłącznie przedmiotu „bio”; tematy, statusy i notatki zostają bez zmian. */
const BPT=`I.1.1|rozumie znaczenie biologiczne makroelementów, w tym pierwiastków biogennych
I.1.2|zna znaczenie biologiczne mikroelementów: żelaza, jodu i fluoru
I.1.3|wyjaśnia rolę wody w organizmach na podstawie jej właściwości fizycznych i chemicznych
I.2.1|rozróżnia węglowodany i ich wiązania, określa ich znaczenie; planuje doświadczenie wykrywające skrobię
I.2.2|opisuje budowę białek i ich struktury, denaturację i wpływ czynników na białka
I.2.3|opisuje budowę lipidów (wiązania estrowe), ich rodzaje, właściwości i znaczenie
I.2.4|porównuje skład i strukturę DNA i RNA (wiązania) oraz znaczenie kwasów nukleinowych
II.1|rozpoznaje elementy komórki eukariotycznej na preparacie, mikrofotografii, rysunku lub schemacie
II.2|wykazuje związek budowy błony komórkowej z jej funkcjami
II.3|rozróżnia transport: dyfuzję prostą i wspomaganą, transport aktywny, endo- i egzocytozę
II.4|wyjaśnia rolę błony i tonoplastu w osmozie; planuje doświadczenie z osmozą i plazmolizą
II.5|przedstawia budowę jądra komórkowego i jego rolę
II.6|opisuje budowę, powstawanie, funkcję i lokalizację rybosomów
II.7|przedstawia błony wewnątrzkomórkowe jako zintegrowany system i kompartmentację
II.8|opisuje budowę mitochondriów i plastydów, zwłaszcza chloroplastów; obserwuje plastydy
II.9|przedstawia argumenty za endosymbiotycznym pochodzeniem mitochondriów i chloroplastów
II.10|wykazuje związek budowy ściany komórkowej z funkcją i wskazuje organizmy, które ją mają
II.11|przedstawia znaczenie wakuoli w komórce roślinnej
II.12|przedstawia znaczenie cytoszkieletu (ruch, transport, podziały, stabilizacja); obserwuje ruchy cytoplazmy
II.13|wykazuje różnice w budowie komórki prokariotycznej i eukariotycznej
II.14|wykazuje różnice w budowie komórki roślinnej, grzybowej i zwierzęcej
III.1.1|wyjaśnia na przykładach pojęcia szlaku i cyklu metabolicznego
III.1.2|porównuje procesy anaboliczne i kataboliczne oraz wykazuje ich powiązanie
III.2.1|wykazuje związek budowy ATP z jego rolą biologiczną
III.2.2|przedstawia znaczenie NAD+, FAD i NADP+ w procesach utleniania i redukcji
III.3.1|przedstawia charakterystyczne cechy budowy enzymu
III.3.2|wyjaśnia swoistość substratową enzymu i istotę katalizy enzymatycznej
III.3.3|przedstawia sposoby regulacji aktywności enzymów: aktywację i inhibicję
III.3.4|wyjaśnia ujemne sprzężenie zwrotne jako sposób regulacji szlaków metabolicznych
III.3.5|wyjaśnia wpływ temperatury, pH i stężenia substratu na katalizę; planuje doświadczenie z katalazą lub proteinazą
III.4.1|wykazuje związek budowy chloroplastu z przebiegiem fotosyntezy
III.4.2|przedstawia rolę barwników i fotosystemów w fotosyntezie
III.4.3|analizuje fazę zależną i niezależną od światła: substraty, produkty, rola siły asymilacyjnej
III.4.4|wyjaśnia powstawanie ATP w chloroplaście w procesie chemiosmozy
III.4.5|opisuje na schemacie fotofosforylację niecykliczną
III.5.1|wykazuje związek budowy mitochondrium z przebiegiem oddychania komórkowego
III.5.2|analizuje glikolizę, reakcję pomostową i cykl Krebsa oraz wskazuje substraty i produkty
III.5.3|przedstawia, na czym polega fosforylacja substratowa
III.5.4|wyjaśnia powstawanie ATP w mitochondriach: chemiosmoza (fosforylacja oksydacyjna)
III.5.5|porównuje przemiany pirogronianu w fermentacji alkoholowej, mlekowej i w oddychaniu tlenowym
III.5.6|wyjaśnia, dlaczego utlenianie substratu w warunkach tlenowych daje więcej energii niż beztlenowe
III.5.7|analizuje glukoneogenezę i glikogenolizę oraz ich związek z pozyskiwaniem energii
IV.1|przedstawia organizację materiału genetycznego w komórce
IV.2|wyjaśnia mechanizm replikacji DNA (helikaza, prymaza, polimeraza DNA, ligaza)
IV.3|opisuje cykl komórkowy ze zmianami ilości DNA i uzasadnia konieczność replikacji przed podziałem
IV.4|opisuje przebieg kariokinezy podczas mitozy i mejozy
IV.5|rozpoznaje etapy mitozy i mejozy na preparatach, schematach, rysunkach i mikrofotografiach
IV.6|przedstawia znaczenie mitozy i mejozy w zachowaniu ciągłości życia
IV.7|wyjaśnia znaczenie crossing-over i niezależnej segregacji chromosomów jako źródeł zmienności rekombinacyjnej
IV.8|przedstawia apoptozę jako proces warunkujący rozwój i funkcjonowanie organizmów wielokomórkowych
V.1|wnioskuje o pokrewieństwie ewolucyjnym organizmów na podstawie analizy kladogramów
V.2|rozróżnia na drzewie filogenetycznym grupy monofiletyczne, parafiletyczne i polifiletyczne
V.3|porządkuje hierarchicznie podstawowe rangi taksonomiczne
VI.1|opisuje budowę komórki prokariotycznej, w tym różnice ścian bakterii Gram-dodatnich i Gram-ujemnych
VI.2|wskazuje różnice między archeowcami a bakteriami, znaczenie archeowców, różnorodność form bakterii
VI.3|przedstawia sposoby odżywiania, oddychania (tlenowego i beztlenowego) i rozmnażania bakterii
VI.4|wykazuje znaczenie procesów płciowych bakterii dla ich zmienności genetycznej
VI.5|przedstawia znaczenie bakterii w przyrodzie i dla człowieka, także chorobotwórczych
VII.1|przedstawia różnorodność morfologiczną grzybów
VII.2|opisuje odżywianie, oddychanie i rozmnażanie grzybów; planuje doświadczenie z fermentacją drożdży
VII.3|przedstawia porosty jako organizmy symbiotyczne
VII.4|podaje drogi zakażenia i profilaktykę grzybic skóry, narządów płciowych i płuc
VII.5|przedstawia znaczenie grzybów, w tym porostów, w przyrodzie i dla człowieka
VIII.1|przedstawia formy morfologiczne protistów
VIII.2|opisuje odżywianie, poruszanie się, rozmnażanie, wydalanie i osmoregulację protistów; zakłada hodowlę
VIII.3|wiąże budowę protistów (aparat ruchu, błona, chloroplasty, wodniczki tętniące) ze środowiskiem i trybem życia
VIII.4|analizuje na schematach cykle rozwojowe protistów i rozróżnia fazy jądrowe
VIII.5|podaje drogi zakażenia i profilaktykę chorób wywoływanych przez protisty
VIII.6|przedstawia znaczenie protistów (też fotosyntetyzujących i symbiotycznych) w przyrodzie i dla człowieka
IX.1.1|rozróżnia zielenice i krasnorosty
IX.1.2|przedstawia znaczenie krasnorostów i zielenic w przyrodzie i dla człowieka
IX.2.1|określa różnice między warunkami życia w wodzie i na lądzie
IX.2.2|na przykładach rodzimych gatunków wymienia cechy mchów, widłakowych, skrzypowych, paprociowych i nasiennych oraz identyfikuje grupę
IX.2.3|rozpoznaje tkanki roślinne i wiąże ich budowę z funkcją
IX.2.4|przedstawia znaczenie połączeń międzykomórkowych w tkankach roślinnych
IX.2.5|wiąże budowę morfologiczną i anatomiczną organów wegetatywnych z funkcjami
IX.2.6|przedstawia cechy budowy roślin, które umożliwiły zasiedlenie lądu
IX.2.7|uzasadnia, że modyfikacje organów wegetatywnych są adaptacjami do warunków i funkcji
IX.2.8|przedstawia znaczenie roślin dla człowieka
IX.3.1|wyjaśnia mechanizmy pobierania i transportu wody oraz soli mineralnych
IX.3.2|planuje i wykonuje obserwację identyfikującą tkankę przewodzącą wodę
IX.3.3|wiąże zmiany potencjału osmotycznego i wody z otwieraniem i zamykaniem szparek
IX.3.4|wskazuje wpływ czynników zewnętrznych na bilans wodny; planuje doświadczenie z transpiracją
IX.3.5|opisuje wpływ suszy fizjologicznej na bilans wodny rośliny
IX.3.6|podaje formy azotu i siarki dostępne dla roślin
IX.3.7|przedstawia znaczenie wybranych makro- i mikroelementów dla roślin
IX.4.1|określa drogi, którymi substraty fotosyntezy docierają do liści
IX.4.2|określa drogi transportu produktów fotosyntezy
IX.4.3|przedstawia adaptacje anatomiczne roślin do wymiany gazowej
IX.4.4|analizuje wpływ czynników na fotosyntezę; planuje doświadczenie z temperaturą i natężeniem światła
IX.4.5|przedstawia udział bakterii glebowych, symbiotycznych i grzybów w pozyskiwaniu pokarmu przez rośliny
IX.5.1|opisuje na schematach przemianę pokoleń mchów, paproci, widłakowych, skrzypowych i nasiennych
IX.5.2|przedstawia sposoby bezpłciowego rozmnażania roślin
IX.5.3|przedstawia budowę kwiatów roślin nasiennych
IX.5.4|wiąże budowę kwiatu okrytonasiennych ze sposobem zapylania
IX.5.5|opisuje zapłodnienie oraz powstawanie nasion i owoców u roślin nasiennych
IX.5.6|wiąże budowę owocu ze sposobem rozprzestrzeniania się okrytonasiennych
IX.6.1|przedstawia budowę nasienia bielmowego
IX.6.2|przedstawia wpływ czynników na kiełkowanie; planuje doświadczenie (woda, temperatura, światło)
IX.6.3|planuje doświadczenie wykazujące rolę liścieni we wzroście siewki
IX.6.4|określa rolę auksyn i etylenu we wzroście i rozwoju roślin
IX.7.1|przedstawia nastie i tropizmy; planuje doświadczenie z geotropizmem korzenia i pędu
IX.7.2|przedstawia rolę auksyn w ruchach wzrostowych roślin
X.1|rozróżnia zwierzęta dwu- i trójwarstwowe, owodniowce i bezowodniowce, łożyskowe i bezłożyskowe, skrzelodyszne i płucodyszne, zmiennocieplne i stałocieplne; wskazuje pokrewieństwa na drzewie
X.2|wiąże tryb życia zwierząt z symetrią ciała (promienista, dwuboczna)
X.3|wymienia cechy odróżniające: parzydełkowce, płazińce, nicienie, pierścienice, mięczaki, stawonogi, szkarłupnie
X.4|wymienia cechy pozwalające rozpoznać ryby, płazy, gady, ssaki i ptaki
XI.1.1|rozpoznaje tkanki człowieka i wiąże ich budowę z funkcją
XI.1.2|opisuje znaczenie połączeń międzykomórkowych w tkankach zwierzęcych
XI.1.3|wykazuje, jak budowa narządów odpowiada ich funkcjom
XI.1.4|przedstawia powiązania funkcjonalne między narządami jednego układu
XI.1.5|przedstawia powiązania funkcjonalne między układami narządów
XI.1.6|opisuje mechanizmy homeostazy: termoregulacja, osmoregulacja, skład płynów, ciśnienie krwi
XI.1.7|wiąże wielkość ciała, aktywność i temperaturę z zapotrzebowaniem energetycznym
XI.2.1.a|opisuje adaptacje układów pokarmowych zwierząt do rodzaju pokarmu i sposobu jego pobierania
XI.2.1.b|odróżnia trawienie wewnątrzkomórkowe od zewnątrzkomórkowego
XI.2.1.c|przedstawia rolę składników pokarmowych (białka, NNKT, błonnik, witaminy) w odżywianiu człowieka
XI.2.1.d|wiąże budowę odcinków przewodu pokarmowego człowieka z funkcją
XI.2.1.e|opisuje rolę wydzielin gruczołów w obróbce pokarmu
XI.2.1.f|przedstawia trawienie składników pokarmowych; planuje doświadczenie z trawieniem skrobi
XI.2.1.g|przedstawia wpływ mikrobiomu na funkcjonowanie organizmu człowieka
XI.2.1.h|opisuje wchłanianie produktów trawienia w przewodzie pokarmowym
XI.2.1.i|przedstawia rolę wątroby w przemianach wchłoniętych substancji
XI.2.1.j|przedstawia rolę ośrodka głodu i sytości w przyjmowaniu pokarmu
XI.2.1.k|przedstawia zasady racjonalnego żywienia człowieka
XI.2.1.l|przedstawia zaburzenia odżywiania i ich skutki zdrowotne
XI.2.1.m|podaje przyczyny otyłości i sposoby jej profilaktyki
XI.2.1.n|przedstawia znaczenie badań diagnostycznych w profilaktyce chorób przewodu pokarmowego (też nowotworów)
XI.2.2.a|odróżnia odporność wrodzoną od nabytej oraz komórkową od humoralnej
XI.2.2.b|opisuje czynne i bierne sposoby nabywania odporności swoistej
XI.2.2.c|przedstawia narządy i komórki układu odpornościowego człowieka
XI.2.2.d|przedstawia rolę mediatorów odpowiedzi immunologicznej
XI.2.2.e|wyjaśnia zgodność tkankową i jej znaczenie w transplantologii
XI.2.2.f|wyjaśnia konflikt serologiczny i rolę przeciwciał anty-Rh
XI.2.2.g|analizuje nadmierną i osłabioną odpowiedź immunologiczną oraz sytuacje wymagające immunosupresji
XI.2.3.a|przedstawia warunki ułatwiające dyfuzję gazów przez powierzchnie wymiany
XI.2.3.b|wiąże położenie i budowę powierzchni wymiany gazowej ze środowiskiem życia
XI.2.3.c|podaje przykłady narządów wymiany gazowej i grupy zwierząt, u których występują
XI.2.3.d|porównuje budowę płuc kręgowców różnych gromad
XI.2.3.e|wyjaśnia wymianę gazową w skrzelach, w tym mechanizm przeciwprądowy
XI.2.3.f|wyjaśnia wentylację płuc u płazów, gadów, ptaków i ssaków
XI.2.3.g|wiąże budowę elementów układu oddechowego człowieka z funkcją
XI.2.3.h|opisuje wymianę gazową w tkankach i płucach (powinowactwo hemoglobiny do tlenu)
XI.2.3.i|analizuje wpływ czadu, pyłów, dymu tytoniowego i smogu na układ oddechowy
XI.2.3.j|przedstawia znaczenie badań diagnostycznych w profilaktyce chorób oddechowych
XI.2.3.k|przedstawia rolę krwi w transporcie gazów oddechowych
XI.2.3.l|określa znaczenie krzepnięcia krwi dla homeostazy
XI.2.3.m|opisuje rodzaje układów krążenia zwierząt i ich związek z budową
XI.2.3.n|wiąże budowę naczyń krwionośnych z funkcją
XI.2.3.o|porównuje budowę serc kręgowców, określając tendencje ewolucyjne
XI.2.3.p|przedstawia budowę serca człowieka oraz krążenie płucne i ustrojowe
XI.2.3.q|przedstawia automatyzm pracy serca
XI.2.3.r|wiąże styl życia z chorobami krążenia i znaczenie ich diagnostyki
XI.2.3.s|przedstawia funkcje układu limfatycznego i rolę limfy
XI.2.4.a|wykazuje konieczność regulacji osmotycznej u zwierząt z różnych środowisk
XI.2.4.b|opisuje istotę wydalania i wymienia substancje wydalane
XI.2.4.c|wiąże środowisko życia z rodzajem wydalanego azotowego produktu przemiany materii
XI.2.4.d|przedstawia układy wydalnicze zwierząt
XI.2.4.e|wiąże budowę narządów moczowych człowieka z funkcją
XI.2.4.f|przedstawia tworzenie moczu i rolę regulacji hormonalnej
XI.2.4.g|analizuje znaczenie badania ogólnego moczu w profilaktyce
XI.2.4.h|przedstawia dializę jako metodę leczenia niewydolności nerek
XI.2.5.a|wyjaśnia działanie hormonów steroidowych i niesteroidowych na komórki docelowe
XI.2.5.b|podaje lokalizację gruczołów dokrewnych człowieka i ich hormony
XI.2.5.c|wyjaśnia koordynację układu hormonalnego i nerwowego (podwzgórze i przysadka)
XI.2.5.d|wyjaśnia ujemne sprzężenie zwrotne na osi podwzgórze–przysadka–gruczoł
XI.2.5.e|przedstawia antagonistyczne działanie hormonów na przykładzie glukozy i wapnia
XI.2.5.f|wyjaśnia rolę hormonów w reakcji na stres
XI.2.5.g|przedstawia rolę hormonów w regulacji wzrostu i tempa metabolizmu
XI.2.5.h|przedstawia rolę hormonów tkankowych: gastryny, erytropoetyny i histaminy
XI.2.5.i|określa skutki niedoczynności i nadczynności tarczycy
XI.2.6.a|wyjaśnia powstawanie i przewodzenie impulsu nerwowego w związku z budową neuronu
XI.2.6.b|przedstawia działanie synapsy chemicznej i przykłady neuroprzekaźników
XI.2.6.c|przedstawia drogę impulsu w łuku odruchowym
XI.2.6.d|porównuje rodzaje odruchów i rolę odruchów warunkowych w uczeniu się
XI.2.6.e|przedstawia budowę i funkcje mózgu, rdzenia kręgowego i nerwów
XI.2.6.f|przedstawia rolę autonomicznego układu nerwowego w homeostazie i lokalizację jego ośrodków
XI.2.6.g|wyróżnia rodzaje receptorów u zwierząt według odbieranego bodźca
XI.2.6.h|wiąże lokalizację receptorów człowieka z ich funkcją
XI.2.6.i|przedstawia budowę i działanie oka i ucha oraz higienę wzroku i słuchu
XI.2.6.j|przedstawia budowę i rolę zmysłu smaku i węchu
XI.2.6.k|wykazuje biologiczne znaczenie snu
XI.2.6.l|wyjaśnia wpływ substancji psychoaktywnych (też dopalaczy) na organizm
XI.2.6.m|przedstawia wybrane choroby układu nerwowego i znaczenie wczesnej diagnostyki
XI.2.7.a|przedstawia związek środowiska życia ze sposobem poruszania się
XI.2.7.b|rozróżnia rodzaje ruchu zwierząt: rzęskowy i mięśniowy
XI.2.7.c|analizuje współdziałanie mięśni z typami szkieletu: hydraulicznym, zewnętrznym, wewnętrznym
XI.2.7.d|analizuje budowę szkieletu wewnętrznego jako adaptację do środowiska i trybu życia
XI.2.7.e|opisuje współdziałanie mięśni, ścięgien, stawów i kości w ruchu człowieka
XI.2.7.f|przedstawia budowę mięśnia szkieletowego, od filamentów po brzusiec
XI.2.7.g|wyjaśnia na schemacie molekularny mechanizm skurczu mięśnia
XI.2.7.h|przedstawia sposoby pozyskiwania ATP do skurczu mięśnia
XI.2.7.i|przedstawia antagonizm i współdziałanie mięśni w ruchach
XI.2.7.j|rozpoznaje rodzaje połączeń kości i określa ich funkcje
XI.2.7.k|rozpoznaje kości szkieletu osiowego, obręczy i kończyn człowieka
XI.2.7.l|wyjaśnia wpływ odżywiania i aktywności fizycznej na kości i mięśnie
XI.2.7.m|przedstawia wpływ substancji dopingujących na organizm
XI.2.8.a|przedstawia rodzaje pokrycia ciała zwierząt i ich funkcje
XI.2.8.b|wiąże budowę skóry kręgowców z jej funkcją
XI.2.8.c|przedstawia regulację temperatury ciała u zwierząt endo- i ektotermicznych
XI.2.8.d|przedstawia rolę skóry w syntezie prowitaminy D i skutki nadmiernej ekspozycji na UV
XI.2.9.a|porównuje rozmnażanie bezpłciowe i płciowe pod kątem zmienności genetycznej
XI.2.9.b|przedstawia sposoby rozmnażania bezpłciowego na przykładach grup zwierząt
XI.2.9.c|przedstawia istotę rozmnażania płciowego
XI.2.9.d|rozróżnia zapłodnienie zewnętrzne i wewnętrzne i podaje przykłady grup
XI.2.9.e|wiąże budowę jaja ze środowiskiem życia
XI.2.9.f|analizuje cykle rozwojowe pasożytów, rozróżnia żywicieli pośrednich i ostatecznych
XI.2.9.g|rozróżnia rozwój prosty i złożony i podaje przykłady
XI.2.9.h|porównuje przeobrażenie zupełne i niezupełne owadów (rola poczwarki)
XI.2.9.i|przedstawia rolę błon płodowych w rozwoju zarodkowym owodniowców
XI.2.9.j|przedstawia budowę i funkcje męskich i żeńskich narządów rozrodczych
XI.2.9.k|analizuje na schemacie gametogenezę człowieka i porównuje gamety męskie i żeńskie
XI.2.9.l|analizuje na schemacie cykl menstruacyjny i udział hormonów przysadkowych i jajnikowych
XI.2.9.m|przedstawia rolę syntetycznych progesteronu i estrogenów w regulacji cyklu
XI.2.9.n|przedstawia przebieg ciąży, funkcję łożyska i znaczenie badań prenatalnych
XI.2.9.o|przedstawia etapy ontogenezy człowieka i skutki wydłużania się okresu starości
XII.1|przedstawia budowę wirusów jako bezkomórkowych form zakaźnych
XII.2|przedstawia różnorodność morfologiczną i genetyczną wirusów
XII.3|wiąże budowę wirusów ze sposobem zakażania komórek
XII.4|porównuje cykle zakaźne wirusów: lityczny i lizogeniczny
XII.5|wyjaśnia mechanizm odwrotnej transkrypcji i jej znaczenie dla retrowirusów
XII.6|przedstawia drogi szerzenia się i profilaktykę chorób wirusowych człowieka
XII.7|przedstawia znaczenie wirusów w przyrodzie i dla człowieka
XIII.1|porównuje strukturę genu prokariontów i eukariontów
XIII.2|opisuje transkrypcję z udziałem polimerazy RNA
XIII.3|opisuje obróbkę potranskrypcyjną u eukariontów
XIII.4|przedstawia cechy kodu genetycznego
XIII.5|opisuje translację i znaczenie modyfikacji potranslacyjnej białek
XIII.6|porównuje ekspresję informacji genetycznej u prokariontów i eukariontów
XIII.7|przedstawia istotę regulacji ekspresji genów u eukariontów
XIV.1.1|zapisuje i analizuje krzyżówki (też testowe), oblicza prawdopodobieństwa i stosunki w potomstwie, także dla alleli wielokrotnych
XIV.1.2|opisuje dziedziczenie jedno-, dwu- i wielogenowe; dominację pełną, niepełną, kodominację i współdziałanie genów
XIV.1.3|przedstawia założenia chromosomowej teorii dziedziczności Morgana
XIV.1.4|analizuje cechy sprzężone, oblicza odległości między genami i ustala ich kolejność
XIV.1.5|wyjaśnia istotę dziedziczenia pozajądrowego
XIV.1.6|przedstawia determinację płci i sposób jej dziedziczenia
XIV.1.7|przedstawia dziedziczenie cech sprzężonych z płcią
XIV.1.8|analizuje rodowody i ustala sposób dziedziczenia cechy
XIV.2.1|opisuje zmienność jako zróżnicowanie fenotypowe osobników w populacji
XIV.2.2|przedstawia typy zmienności genetycznej: rekombinacyjną i mutacyjną
XIV.2.3|odróżnia zmienność ciągłą od nieciągłej i wyjaśnia jej podłoże genetyczne
XIV.2.4|przedstawia źródła zmienności rekombinacyjnej
XIV.2.5|przedstawia rodzaje mutacji genowych i ich skutki
XIV.2.6|przedstawia aberracje chromosomowe (strukturalne i liczbowe) i ich skutki
XIV.2.7|ustala z rodowodu lub kariotypu podłoże chorób człowieka, w tym zespołów Klinefeltera, Turnera i Downa
XIV.2.8|wykazuje związek czynników mutagennych ze zwiększonym ryzykiem chorób
XIV.2.9|wyjaśnia, że transformacja nowotworowa wynika z mutacji genów regulujących cykl komórkowy lub naprawę DNA
XV.1|rozróżnia biotechnologię tradycyjną i molekularną
XV.2|przedstawia zastosowania biotechnologii tradycyjnej (farmacja, spożywcza, rolnictwo, biodegradacja, ścieki)
XV.3|opisuje narzędzia biotechnologii molekularnej (polimerazy, ligazy, enzymy restrykcyjne)
XV.4|przedstawia techniki: hybrydyzacja, analiza restrykcyjna, elektroforeza, PCR, sekwencjonowanie Sangera
XV.5|przedstawia zastosowania tych technik w medycynie sądowej, kryminalistyce i diagnostyce
XV.6|wyjaśnia, czym są organizmy transgeniczne i GMO oraz jak się je otrzymuje
XV.7|przedstawia korzyści i zagrożenia GMO i przykłady produktów
XV.8|opisuje klonowanie (transfer jąder, rozdział komórek zarodka) i zastosowania
XV.9|przedstawia pozyskiwanie komórek macierzystych i ich zastosowania w medycynie
XV.10|wskazuje sytuacje, w których zasadne jest poradnictwo genetyczne
XV.11|przedstawia ogólną zasadę działania terapii genowej
XV.12|przedstawia szanse i zagrożenia biotechnologii molekularnej
XV.13|dyskutuje o społecznych i etycznych problemach inżynierii genetycznej i formułuje opinie
XVI.1|przedstawia podstawowe źródła wiedzy o mechanizmach i przebiegu ewolucji
XVI.2|określa pokrewieństwo gatunków na podstawie drzewa filogenetycznego
XVI.3|przedstawia rodzaje zmienności i znaczenie zmienności genetycznej w ewolucji
XVI.4|wyjaśnia dobór naturalny i jego rodzaje: stabilizujący, kierunkowy, różnicujący
XVI.5|wykazuje, że dobór naturalny prowadzi do powstawania cech adaptacyjnych
XVI.6|określa warunki, w których zachodzi dryf genetyczny
XVI.7|przedstawia przyczyny zmian częstości alleli w populacji
XVI.8|przedstawia założenia prawa Hardy'ego-Weinberga
XVI.9|stosuje równanie Hardy'ego-Weinberga do obliczania częstości alleli, genotypów i fenotypów
XVI.10|przedstawia gatunek jako izolowaną pulę genową
XVI.11|przedstawia powstawanie gatunków w specjacji allopatrycznej i sympatrycznej
XVI.12|opisuje warunki radiacji adaptacyjnej i ewolucji zbieżnej
XVI.13|rozpoznaje konwergencję i dywergencję na podstawie opisu, schematu lub rysunku
XVI.14|porządkuje chronologicznie formy kopalne człowiekowatych i wskazuje ich cechy
XVI.15|określa pokrewieństwo człowieka z innymi zwierzętami na podstawie drzewa rodowego
XVI.16|przedstawia podobieństwa człowieka do naczelnych i cechy odróżniające go od małp człekokształtnych
XVII.1.1|rozróżnia czynniki biotyczne i abiotyczne
XVII.1.2|przedstawia elementy niszy ekologicznej i odróżnia niszę od siedliska
XVII.1.3|wyjaśnia, czym jest tolerancja ekologiczna
XVII.1.4|wykazuje znaczenie organizmów o wąskiej tolerancji w bioindykacji
XVII.1.5|określa środowisko życia organizmu na podstawie jego tolerancji wobec czynnika
XVII.1.6|przedstawia adaptacje form ekologicznych roślin do życia w różnych siedliskach
XVII.2.1|przedstawia teorię metapopulacji i rolę migracji w przepływie genów
XVII.2.2|charakteryzuje populację (liczebność, zagęszczenie, struktura przestrzenna, wiekowa, płciowa); obserwuje te cechy
XVII.3.1|wyjaśnia znaczenie zależności nieantagonistycznych (mutualizm, komensalizm) i podaje przykłady
XVII.3.2|przedstawia skutki konkurencji wewnątrz- i międzygatunkowej
XVII.3.3|wyjaśnia zmiany liczebności populacji w układzie drapieżnik–ofiara
XVII.3.4|przedstawia adaptacje drapieżników, pasożytów i roślinożerców do zdobywania pokarmu
XVII.3.5|przedstawia obronne adaptacje ofiar, żywicieli i zjadanych roślin
XVII.3.6|określa zależności pokarmowe na podstawie fragmentów sieci i przedstawia łańcuchy pokarmowe
XVII.3.7|wyjaśnia przepływ energii i obieg materii w ekosystemie
XVII.3.8|opisuje obieg węgla i azotu i rolę grup organizmów w tych obiegach
XVII.3.9|przedstawia sukcesję jako proces przemiany ekosystemu w czasie
XVIII.1|przedstawia typy różnorodności biologicznej: genetyczną, gatunkową i ekosystemową
XVIII.2|wymienia czynniki geograficzne kształtujące różnorodność, miejsca bogate w gatunki i endemity; wiąże biomy z klimatem
XVIII.3|wykazuje wpływ działalności człowieka na różnorodność biologiczną
XVIII.4|wyjaśnia znaczenie restytucji i reintrodukcji gatunków i podaje przykłady
XVIII.5|uzasadnia potrzebę różnych form ochrony przyrody, w tym sieci Natura 2000
XVIII.6|uzasadnia konieczność współpracy międzynarodowej (CITES, Konwencja o Różnorodności Biologicznej, Agenda 21)
XVIII.7|przedstawia istotę zrównoważonego rozwoju`;
const BP={};BPT.split('\n').forEach(l=>{const i=l.indexOf('|');BP[l.slice(0,i)]=l.slice(i+1)});
const BOPR={};
/* kody punktów tematu z jego pola q, np. "XI.2.3:1-10" → XI.2.3.a … XI.2.3.j */
function bpCodes(q){if(!q)return[];return q.split('+').flatMap(p=>{const[g,l]=p.split(':');if(!l)return[];return l.split(',').flatMap(x=>{const[a,b]=x.split('-').map(Number),e=b||a,o=[];for(let i=a;i<=e;i++)o.push(/^XI\.2\.\d$/.test(g)?g+'.'+String.fromCharCode(96+i):g+'.'+i);return o})}).filter(c=>BP[c])}
const BPK=()=>LF.ref('bio','pts',{});
const bpDone=t=>{const K=BPK(),c=bpCodes(t.q);return[c.filter(x=>K[x]).length,c.length]};
function bpTog(c){const K=BPK();if(K[c])delete K[c];else K[c]=1;save();const y=window.scrollY;render();window.scrollTo(0,y)}
function bpAll(id,on){const t=findT(id),K=BPK();bpCodes(t.q).forEach(c=>{if(on)K[c]=1;else delete K[c]});save();const y=window.scrollY;render();window.scrollTo(0,y)}
const bpBar=(a,n)=>`<span class="bio-cb" style="display:inline-block;width:70px;vertical-align:middle"><i style="width:${n?Math.round(a/n*100):0}%"></i></span>`;
const BIOT={ret:0};
{const ob=NT.back;NT.back=function(){if(BIOT.ret){BIOT.ret=0;this.flush(true);this.mode=false;tab='topic';render();scrollTo(0,0)}else ob.call(this)}}
function bioTopicPage(t,extra){const K=BPK(),cs=bpCodes(t.q),[a,n]=bpDone(t),O=BOPR[t.id],x=(S.syl.bio||[]).find(s=>s.t.includes(t)),has=(S.notes||[]).some(y=>y.id==t.id);
 const ul=(arr,cls)=>`<ul class="${cls||''}" style="margin:0;padding-left:18px">${arr.map(s=>`<li style="margin:3px 0">${esc(s)}</li>`).join('')}</ul>`;
 const sec=(h,b,o)=>`<details class="card" ${o?'open':''}><summary style="cursor:pointer;font-weight:600">${h}</summary><div style="margin-top:10px">${b}</div></details>`;
 return`<div class="f" style="margin-bottom:12px"><button onclick="tab='subj';render()">← Przedmiot</button><b>${esc(t.n)}</b><span class="mu">status: ${MS[t.st]}</span></div>
 ${x?`<div class="mu" style="margin:-4px 0 10px;font-size:12px">${esc(x.n)}</div>`:''}
 <div class="card"><div class="row"><b>Punkty podstawy programowej</b><span class="mu">${bpBar(a,n)} ${a}/${n}</span></div>
  <div class="mu" style="font-size:12px;margin:2px 0 8px">Odhaczaj, gdy potrafisz to wykonać (sformułowania skrócone; pełny tekst: zakres rozszerzony, zpe.gov.pl).</div>
  ${cs.map(c=>`<label class="bp-r"><input type="checkbox" ${K[c]?'checked':''} onchange="bpTog('${c}')"><span><b>${c}</b> ${esc(BP[c])}</span></label>`).join('')}
  <div class="f" style="margin-top:8px"><button class="ghost" onclick="bpAll('${t.id}',1)">Zaznacz wszystkie</button><button class="ghost" onclick="bpAll('${t.id}',0)">Wyczyść</button></div></div>
 ${O?sec('Opracowanie – najważniejsze',ul(O.k),1)+(O.m?sec('Na maturze (typowe zadania)',ul(O.m)):'')+(O.b?sec('Częste błędy',ul(O.b)):''):'<div class="card mu">Opracowanie dla tego tematu jest w przygotowaniu — na razie korzystaj z listy punktów.</div>'}
 <div class="card"><button onclick="BIOT.ret=1;NT.open('${t.id}')">📝 Notatki do tego tematu${has?' •':''}</button> <button class="ghost" onclick="goTopicList('${t.id}')">Lista tematów</button></div>
 ${extra||''}
 <div class="mu" style="font-size:12px">Punkty podstawy programowej są ze ZPE (sprawdzone: 300 punktów, kody i liczba w każdym z 18 działów). Opracowanie to mój skrót pod matury rozszerzoną – ani CKE, ani ZPE nie publikują takiego tekstu, więc nie jest to źródło urzędowe; przy wątpliwościach sprawdź w podręczniku i kluczach odpowiedzi z arkuszy CKE.</div>`}
{const b=topicV;topicV=function(){const t=findT(ct);if(sub!='bio'||!t||NT.mode)return b();
 let extra='';if(OPR[t.q]){const h=b(),i=h.indexOf('</div>');extra=h.slice(i+6)}
 return bioTopicPage(t,extra)}}
/* wiersz tematu na liście: przycisk „Opracowanie” i licznik punktów */
{const b=topicRow;topicRow=function(t){const h=b(t);if(sub!='bio'||!bpCodes(t.q).length)return h;const[a,n]=bpDone(t),
 btn=`<button class="pr" onclick="openTop('${t.id}')">Opracowanie</button><span class="mu" title="punkty podstawy programowej">▢ ${a}/${n}</span>`;
 const hh=h.replace(/<button class="pr" onclick="openTop\('[^']+'\)">Opracowanie i test<\/button>/,'');
 return hh.replace('<button onclick="NT.open(',btn+'<button onclick="NT.open(')}}
/* licznik w nagłówku strony biologii i ściągawka CKE na planszy */
{const b=bioHero;bioHero=function(){const h=b(),K=BPK(),n=Object.keys(BP).length,a=Object.keys(K).filter(k=>BP[k]).length;return h.replace('<div class="bio-chips">',`<div class="bio-chips"><span><b>${a}</b>/${n} punktów podstawy</span>`)}}
const BCKE=[['Podaj, wymień','same nazwy, bez opisu i uzasadnienia'],['Określ, przedstaw','zwięźle: istota procesu lub przyczyna, bez szczegółów'],['Opisz','krótko budowa lub przebieg, bez wyjaśniania przyczyn'],['Wyjaśnij','związek przyczynowo-skutkowy lub czasowy: od przyczyny do skutku'],['Uzasadnij','argumenty (fakty biologiczne) za lub przeciw tezie, z odniesieniem do materiału źródłowego'],['Wykaż','bardzo krótko wskaż zależność między faktami, bez tłumaczenia przyczyn'],['Rozstrzygnij i uzasadnij','wybierz jedną z odpowiedzi i uzasadnij wybór'],['Oblicz','metoda, wykonanie i wynik z jednostką'],['Narysuj, skonstruuj','schemat, rysunek, wykres lub tabela czytelne bez dodatkowego opisu'],['Zaprojektuj','plan doświadczenia: problem/hipoteza, próba badawcza i kontrolna, jedna zmienna, wniosek'],['Sformułuj hipotezę, wniosek','wynika z opisu doświadczenia i dotyczy tego doświadczenia']];
{const b=bioBoard;bioBoard=function(){return b()+`<details class="card bio-cke"><summary style="cursor:pointer;font-weight:600">Matura z biologii (CKE): format i czasowniki operacyjne</summary><div style="margin-top:10px"><ul style="margin:0 0 10px;padding-left:18px"><li>180 minut, 60 punktów, 44–56 zadań: zamknięte 10–16 (12–20 pkt, ok. 30%), otwarte 34–40 (40–48 pkt, ok. 70%).</li><li>Podstawa: rozporządzenie z 28 czerwca 2024 r. (Dz.U. 2024 poz. 1019); informator obowiązuje od roku szkolnego 2024/2025.</li><li>Sprawdzana jest m.in. prosta analiza statystyczna: średnia arytmetyczna i ważona, dominanta, mediana, odchylenie standardowe.</li><li>Zadania są w wiązkach wokół materiału źródłowego (tekst, wykres, tabela, rysunek); pomoce: linijka, prosty kalkulator i karta „Wybrane wzory i stałe fizykochemiczne” (biologia, chemia, fizyka).</li><li>Odpowiedź nieprecyzyjna lub z błędną dodatkową informacją może nie dostać punktu; pisz konkretnie i odnoś się do opisanego doświadczenia.</li></ul><table>${BCKE.map(r=>`<tr><td style="width:34%"><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><div class="mu" style="font-size:12px;margin-top:6px">Źródło: informator CKE o egzaminie maturalnym z biologii (Formuła 2023).</div></div></details>`}}

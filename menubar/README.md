# my-dashboard na pasku menu macOS

Widget pokazuje na górnym pasku Maca:

| Sytuacja | Co widzisz na pasku |
|---|---|
| trwa sesja (licznik włączony) | `▶ Biologia 23 min` |
| sesja wstrzymana | `⏸ Biologia 23 min` (czas stoi) |
| blok zaczyna się za chwilę (domyślnie ≤ 45 min) | `⏱ Matematyka za 20 min` |
| blok już się zaczął, a licznika nie włączono | `⏱ Matematyka · teraz (od 7 min)` |
| korepetycje wkrótce | `🎓 Fizyka za 30 min` |
| następny blok jest dalej | `📚 14:00 Biologia` |
| wszystko zrobione / brak planu | `✓ plan na dziś zrobiony` / `📚 brak planu na dziś` |

Po kliknięciu rozwija się menu: temat trwającej sesji i godzina startu, bilans dnia („zrobione 55 min · zostało 1 h 20 min"), cały plan na dziś ze statusami (✓ zrobione, ▶ trwa, ○ do zrobienia, 🎓 korepetycje) oraz link „Otwórz my-dashboard".

**Wymaganie:** synchronizacja z Supabase musi być skonfigurowana i zalogowana na tym samym koncie co w aplikacji (widget czyta dane z chmury). Licznik włączony na telefonie albo w przeglądarce też pojawi się na pasku (po najwyżej 30 s).

## Start, pauza i koniec sesji z paska

Kliknięcie w napis na pasku otwiera menu (tak działa każda wtyczka SwiftBar), a **pierwsze pozycje w menu** sterują sesją:

- gdy nic nie trwa: `▶ Rozpocznij: <najbliższy blok>` oraz `Rozpocznij sesję…` z listą kolejnych bloków i przedmiotów „bez bloku”;
- gdy sesja trwa: `⏸ Wstrzymaj sesję` i `■ Zakończ i zapisz (X min)`;
- gdy jest wstrzymana: `▶ Wznów sesję` i `■ Zakończ i zapisz`.

Zmiany zapisują się w chmurze tak jak w aplikacji, więc widać je od razu na stronie i na telefonie (strona odświeża się sama przez synchronizację). Czas pauz nie jest wliczany do zapisanej sesji. Zapisana sesja wygląda tak samo jak ta z licznika w aplikacji i jest przypisana do bloku, jeśli ją z niego rozpocząłeś. Przy zakończeniu z paska nie ma pytania o nakładanie się z inną sesją.

## Instalacja (ok. 5 minut)

### 1. Zainstaluj SwiftBar (darmowy)
```
brew install --cask swiftbar
```
albo pobierz ze strony github.com/swiftbar/SwiftBar (Releases). Przy pierwszym uruchomieniu wskaż folder na wtyczki (np. `~/SwiftBar`). Zadziała też xbar.

### 2. Upewnij się, że masz Pythona 3
W Terminalu: `python3 --version`. Jeśli macOS zaproponuje instalację „Command Line Tools", zaakceptuj (`xcode-select --install`).

### 3. Skopiuj wtyczkę i nadaj uprawnienia
```
cp studyos.30s.py ~/SwiftBar/
chmod +x ~/SwiftBar/studyos.30s.py
```
(Liczba w nazwie pliku, `30s`, to częstotliwość odświeżania; nie zmieniaj rozszerzenia.)

### 4. Plik konfiguracji i hasło
Utwórz plik `~/.studyos-menubar.json`:
```json
{
  "url": "https://TWOJ-PROJEKT.supabase.co",
  "key": "TWÓJ_PUBLICZNY_KLUCZ",
  "email": "twoj@email.pl",
  "site": "https://TWOJ-LOGIN.github.io/NAZWA-REPO/",
  "soon_minutes": 45
}
```
`url` i `key` to te same dwie wartości, które wpisałeś w `config.js` aplikacji (publiczny adres projektu i klucz `anon`/`publishable` — **nie** klucz `service_role`). `site` to adres Twojej strony (link w menu). `soon_minutes` — ile minut przed blokiem ma się pojawić `⏱`.

Hasło do konta my-dashboard zapisz w Pęku kluczy (nie w pliku):
```
security add-generic-password -a "twoj@email.pl" -s studyos-menubar -w
```
Terminal poprosi o hasło. Przy pierwszym odczycie macOS może zapytać o dostęp — wybierz „Zawsze zezwalaj".

### 5. Odśwież SwiftBar
Menu SwiftBar → *Refresh All*. Na pasku pojawi się widget.

## Jak to działa i bezpieczeństwo
- Wtyczka loguje się Twoim e-mailem i hasłem (jak aplikacja) i czyta tylko Twoje wiersze — chronią je reguły RLS z `schema.sql`.
- Token logowania jest zapisywany w `~/Library/Caches/studyos-menubar/token.json` (uprawnienia 600) i odświeżany automatycznie; hasło jest pobierane z Pęku kluczy tylko wtedy, gdy trzeba zalogować się od nowa.
- Plan i serie są pobierane najwyżej raz na minutę; trwający licznik i dzisiejsze sesje przy każdym odświeżeniu (to kilka małych zapytań co 30 s).
- Bez internetu widget pokaże następny blok z pamięci podręcznej z ikoną ⚠ (stan licznika może być wtedy nieaktualny).

## Gdy coś nie działa
| Komunikat | Co zrobić |
|---|---|
| `⚙︎ my-dashboard` — Brak pliku konfiguracji | utwórz `~/.studyos-menubar.json` (krok 4) |
| `⚠︎` Logowanie nie powiodło się | złe hasło w Pęku kluczy lub e-mail; ustaw hasło ponownie (dopisz `-U` do polecenia `security`) |
| `⚠︎` Brak hasła w Pęku kluczy | wykonaj polecenie `security add-generic-password …` z kroku 4 |
| `⚠︎` Brak tabel w Supabase | uruchom `supabase/schema.sql` w SQL Editor |
| nic się nie pojawia | sprawdź `python3 --version` oraz czy plik ma `chmod +x` |
| pasek pokazuje stare dane | *Odśwież teraz* w menu widgetu |

# Odstępstwa od oryginału z Claude Design

Strona jest przenoszona **1:1** z projektu `STOLMAR Site.dc.html`. Ten plik to
pełna lista miejsc, w których celowo zrobiono inaczej - wraz z powodem.

Wszystko, czego tu nie ma, powinno być zgodne z oryginałem. Jeśli coś wygląda
inaczej, a nie jest wymienione poniżej, to błąd do zgłoszenia.

---

## Zamówione przez właściciela

| Co | Jak było w oryginale | Jak jest teraz | Data |
|---|---|---|---|
| Nagłówek sekcji z prezentacją | „Prezentacja możliwości STOLMAR" / „Stolmar capabilities deck" | „Krótka prezentacja STOLMAR" / „STOLMAR short overview" | 2026-08-10 |
| Przyciski w hero na telefonie | obok siebie w jednym rzędzie | „Pracownia" pod „Zobacz realizacje" | 2026-08-10 |
| Numer rozdziału w Showcase | widoczny od początku | pojawia się razem ze zdjęciem, po tekście intro | 2026-08-10 |
| Statystyka „miast w ostatnim sezonie" | EN: 10 Capitals, PL: 9 Miast (rozbieżność) | 10 w obu wersjach, „Cities" / „Miast" | 2026-08-10 |
| Adres w stopce | Hodowlana 7, Rumia | bez zmian - potwierdzony jako adres fizyczny (biuro i produkcja). Adres rejestrowy do dokumentów to Chmielewskiego 10/1, 81-721 Sopot, ale **nie podajemy go na stronie**: w wynikach lokalnych Google liczy się lokalizacja, którą można odwiedzić | 2026-08-10 |
| Układ strony Kontakt | lewa kolumna przyklejona do góry, formularz od 96px, Brief 3 wiersze | lewa kolumna wyśrodkowana pionowo i przesunięta w prawo (padding-left 96px), formularz zaczyna się niżej (132px), Brief dwukrotnie wyższy (6 wierszy) - lewa kolumna wyglądała pusto | 2026-08-11 |
| Pole załączników w formularzu kontaktowym | pole „Załączniki" z możliwością dodania plików | **usunięte.** Formspree na darmowym planie odrzuca przesyłki z plikami błędem „File Uploads Not Permitted" - klient dostawał niejasny błąd, a zgłoszenie się nie wysyłało. Materiały klient wysyła bezpośrednio na info@stolmar.co. Wraca razem z przejściem na Resend albo płatny plan Formspree | 2026-08-11 |
| Ikona karty przeglądarki | tło czarne (#0A0A0A), znak biały | tło białe z zaokrąglonymi rogami, znak czarny - konwencja w stylu ikon aplikacji | 2026-08-11 |
| Prezentacja do pobrania | formularz z adresem e-mail (który i tak nic nie wysyłał) | **tymczasowo** sam przycisk pobierania, bez podawania adresu. Docelowo wróci formularz wysyłający prezentację automatycznie w załączniku (usługa Resend). Układ sekcji bez zmian, więc powrót to podmiana prawej kolumny | 2026-08-10 |
| Język prezentacji | jeden plik po angielsku na obu wersjach językowych | **osobny plik dla każdego języka**: `/files/STOLMAR-prezentacja.pdf` (PL) na `/mozliwosci/`, `/files/STOLMAR-capabilities.pdf` (EN) na `/en/studio/`. Wybór przez `DECK_FILES` w `src/config.ts`. Nazwy plików celowo w języku odbiorcy - to pod nimi plik zapisze się na dysku klienta. Stary adres `/files/STOLMAR-overview.pdf` przekierowany w `vercel.json` na wersję angielską (301), żeby wcześniej rozesłane linki nie prowadziły do błędu 404 | 2026-08-18 |
| Opis sekcji z prezentacją (`deck.body`) | „…Zostaw e-mail, a wyślemy link do pobrania." / „…Leave your email, we'll send the download link." | usunięte drugie zdanie w PL i EN - przeczyło napisowi „bez podawania adresu e-mail" pod przyciskiem. Przy powrocie formularza (Resend) można je przywrócić | 2026-12-11 |
| Sekcja z technologiami na stronie Możliwości („W jednej pracowni", 8 pozycji: projektowanie, rozwój techniczny, drewno/metal/tworzywa, druk lateksowy HP, druk 3D, lakiernia, rękodzieło, montaże) | **nie była wyświetlana** - dane były przygotowane w projekcie, ale sekcję wycięto z układu | sekcja przywrócona i zostaje; układ przebudowany na prośbę właściciela z siatki ośmiu kafelków na **indeks warsztatowy** - numerowaną listę z cienkimi liniami, bliższą wytycznym marki („terse fielded pairs", treść „jak rysunek warsztatowy"); **2026-12-29:** na prośbę właściciela układ zastąpiony listą rozwijaną z BYQ Supply w stylu STOLMAR (duży nagłówek, szerokie wiersze, zdjęcie z pracowni i opis po najechaniu, bez żółtego paska na tytule), z krótkim leadem i stopką z przyciskiem kontaktu | 2026-08-10, 2026-12-29 |
| Motyw jasny całego serwisu (prototyp) | serwis wyłącznie ciemny | **obok** ciemnej wersji działa jasna: papierowe tło, nagłówki zwykłą pisownią, zdjęcia w kolorze i bez zasłony, karty z zaokrąglonymi rogami, przyciski-pigułki. Włącza ją wejście na `/prototyp-2/` albo adres z `?theme=light`, wyłącza `/prototyp/` albo `?theme=dark`. Bez tego strona wygląda jak dotąd. Reguły w `src/styles/theme-light.css`, przełącznik w `Base.astro` | 2026-12-30 |
| Możliwości, nowy układ (prototyp) | trzy dziedziny naprzemiennie, tekst obok zdjęcia | **obok** żywej strony: `/prototyp-mozliwosci/`, `/en/prototype-studio/` z trzema kartami dziedzin w rzędzie (`CapFields.astro`). Bez efektów przewijania: przypięta scena była próbowana i odrzucona, bo utrudniała czytanie. Teksty, zdjęcia i karuzela bez zmian, prototyp poza indeksem | 2026-12-30 |
| Infografika procesu (prototyp) | brak | nowa strona `/prototyp-proces/`, `/en/prototype-process/`: pięć etapów z piktogramami (badanie potrzeb, projektowanie, rozwój techniczny, produkcja, logistyka), `Process.astro`. Opisy etapów robocze, do oceny właściciela. Poza indeksem | 2026-12-30 |
| Spięcie prototypu w całość | prototypy jako osobne strony | w motywie jasnym menu prowadzi na `/prototyp-2/` i `/prototyp-mozliwosci/` (skrypt w `Base.astro`), infografika procesu jest też na prototypie Możliwości; sekcja „W jednej pracowni” ma zdjęcia stockowe z Unsplash i nagłówek „Pod jednym dachem”; na prototypie głównej kadr „measured glimpse” ląduje w 1/3 od lewej, finał zajmuje cały ekran, przyciski okładki są żółte | 2026-12-30 |
| Strona „Jak działamy” (prototyp) | brak | `/prototyp-proces/`, `/en/prototype-process/`: pięć etapów jako jazda przypięta do ekranu, z góry na dół (BYQ horizontal-pin-scroll-01, `ProcessStory.astro`, `processride.ts`), pod nią skrót z piktogramami; na telefonie etapy jeden pod drugim; pozycja w menu dodawana skryptem tylko w motywie jasnym; teksty i punkty etapów robocze, zdjęcia stockowe | 2026-12-30 |

---

## Wymuszone przez wymagania SEO

Bez tych zmian strona nie mogłaby być indeksowana - a to był główny powód migracji.

| Co | Jak było | Jak jest | Dlaczego |
|---|---|---|---|
| Adresy stron | jeden adres, przełączanie widoków w JS | osobne adresy: `/`, `/realizacje/`, `/mozliwosci/`, `/kontakt/` + `/en/…` | wyszukiwarka nie zaindeksuje treści, do której nie ma adresu |
| Wersje językowe | jeden adres, podmiana tekstów w JS | dwie realne wersje z `hreflang` | polska treść była dla Google niewidoczna |
| Nawigacja | przyciski JS | zwykłe linki | robot musi móc przejść między stronami |
| Opisy obrazów | 17 z 23 miało pusty `alt` | opisy w PL i EN | niewidoczne w Google Images i dla czytników ekranu |
| Miniatura udostępniania (Open Graph) | brak - serwisy brały samo `logo-full.png` (1334×550) | osobny kadr `og-image.png` 1200×630, generowany przez `scripts/build-og-image.mjs` | proporcje logo (2,43:1) nie mieszczą się w oczekiwanych 1,91:1 - Facebook i LinkedIn przycinały je po bokach albo doklejały własne tło. **Właściciel świadomie wybrał logotyp zamiast zdjęcia realizacji** (decyzja 2026-08-16), mimo że zdjęcie zwykle klika się lepiej |
| Godziny pracy w danych strukturalnych | brak | `openingHoursSpecification`, pon.–pt. 09:00–17:00 | Google pokazuje je w wynikach lokalnych; godziny i brak sobót potwierdzone przez właściciela 2026-08-16 |
| Współrzędne firmy | brak | `geo` w `LocalBusiness`: 54.574036, 18.379523 | punkt na mapie w wynikach lokalnych. Pobrane z bazy OpenStreetMap (trafienie dokładne z numerem budynku), nie szacowane - błąd wysyłałby klientów pod zły adres |
| Strona FAQ (`/faq/`, `/en/faq/`) | brak | nowa podstrona, 21 pytań w 7 sekcjach + dane strukturalne `FAQPage` | **zamówiona przez właściciela** pod GEO - krótkie pary pytanie–odpowiedź są łatwe do zacytowania przez ChatGPT i Perplexity. Treść dostarczona przez właściciela (realne pytania klientów), nie wymyślona. **UWAGA: blok `FAQPage` NIE da rozwijanych odpowiedzi w Google.** Google ograniczył tę funkcję we wrześniu 2023 do stron rządowych i zdrowotnych, a w maju 2026 **wycofał ją całkowicie** (dokumentację usunięto w czerwcu 2026). Potwierdzone testem Rich Results 2026-08-17: strona FAQ zwraca „nie wykryto żadnych elementów", podczas gdy strona główna zwraca 3 prawidłowe. Znacznik zostaje, bo jest poprawny wg schema.org i czytają go inne systemy (asystenci AI, Bing) - ale nie należy oczekiwać po nim efektu wizualnego w Google. Link **w stopce, nie w menu głównym** - nagłówek jest 1:1 z oryginałem i dołożenie tam pozycji zmieniłoby układ |

---

## Naprawione błędy oryginału

| Co | Na czym polegał błąd |
|---|---|
| Formularz kontaktowy | **nie wysyłał zgłoszeń nigdzie** - pokazywał „Odezwiemy się" i kasował dane. Każde zapytanie ofertowe przepadało |
| Formularz z prezentacją | to samo - udawał wysyłkę |
| Trzy nagłówki w Showcase | dwa różne teksty EN dzieliły jedno tłumaczenie PL, więc polska wersja pokazywała identyczne tytuły w różnych sekcjach. Rozdzielone (`work.eyebrow`/`work.indexEyebrow`, `work.h1`/`work.framesH1`, `work.ctaH1`/`work.materialsH1`) - **nowe teksty PL do akceptacji** |
| Tytuł projektu nr 3 | w polskiej wersji nieprzetłumaczone „Retail Furniture" → „Meble sklepowe" |
| Znaki `&` w wersji angielskiej | wyświetlało się `&amp;` (podwójne kodowanie przy imporcie) |
| Galeria wyrzucała na górę strony | zamknięcie karuzeli w Realizacjach przenosiło użytkownika na początek strony. Przyczyna: `body.stlm-lb-on` ustawia `position: fixed` (blokada przewijania tła), co zeruje pozycję. Oryginał ma tę samą regułę i **nigdzie nie zapamiętuje pozycji** - sprawdzone w `_source/orig`. Efekt był dotkliwy: po obejrzeniu jednej realizacji trzeba było od nowa przewijać do miejsca, w którym się skończyło. Naprawione w `LightboxIsland.jsx` - pozycja jest zapamiętywana przed blokadą (`top: -Ypx`, więc kadr nie drga też podczas 0,32 s rozjaśniania nakładki) i przywracana po zamknięciu. Zweryfikowane dla wszystkich trzech sposobów zamknięcia: przycisk ✕, klawisz Escape, kliknięcie w tło |

---

## Ulepszenia techniczne (niewidoczne w wyglądzie)

- **Fonty**: TTF → WOFF2 i tylko używane grubości. 868 KB → 239 KB.
- **Zdjęcia**: warianty 900 px do siatek i 2000 px do galerii. Oryginały miały
  nawet 6000 px. Siatka Showcase: 39,5 MB → 8 MB.
- **JavaScript**: oryginał ładował ~3,3 MB (Babel + React z CDN przy każdym
  wejściu). Teraz ~7 KB na stronę główną, React tylko tam, gdzie jest potrzebny.
- **Galeria**: dołożona obsługa klawiatury (strzałki, Escape, uwięzienie focusu)
  - w oryginale działała wyłącznie myszką.
- **Wydajność przewijania**: nagłówek, menu mobilne i baner cookie (rozmyte tło,
  `position: fixed`) dostały podpowiedź `will-change` + `translateZ(0)`, żeby
  przeglądarka renderowała je na osobnej warstwie zamiast przeliczać rozmycie
  na każdej klatce przewijania - częsta przyczyna szarpania przy `backdrop-filter`
  na elementach przyklejonych do ekranu. Wygląd bez zmian.
- **Shadery WebGL** (`silk-drape`, `dot-matrix`) wcześniej renderowały
  bez przerwy, także gdy karta była w tle (inna zakładka aktywna) -
  marnowały baterię i procesor bez potrzeby. Teraz pauzują się, gdy karta
  nie jest widoczna, i wracają natychmiast po powrocie. Zmiana tylko
  w `public/js/*.js` (wysyłane kopie); `_source/code/` zostaje nietknięte
  jako materiał źródłowy.
- **Formularze**: komunikat „wysłano" pojawia się wyłącznie po potwierdzeniu
  z serwera; błąd zostawia wpisane dane.
- **Prezentacja**: pobiera się od razu w przeglądarce, niezależnie od poczty.

---

## Adresy - świadome rozróżnienie

| Gdzie | Adres | Dlaczego |
|---|---|---|
| Stopka, sekcja kontaktowa, dane strukturalne | Hodowlana 7, **Rumia** | adres fizyczny - biuro i produkcja. W wynikach lokalnych Google liczy się lokalizacja, którą można odwiedzić |
| Polityka prywatności | Chmielewskiego 10/1, **Sopot** | adres rejestrowy - dokument prawny musi wskazywać administratora danych zgodnie z rejestrem. Rumia podana obok jako miejsce działalności |

## Do rozstrzygnięcia

- ~~**Prezentacja PDF jest tylko po angielsku**~~ - rozstrzygnięte 2026-08-18:
  każdy język ma teraz własny plik (patrz tabela zmian zamówionych wyżej).
- **Opisy w Showcase są ukryte** (ustawienie „Minimal – photos lead" z oryginału).
  To najcenniejsza treść dla Google - do decyzji, czy pokazać.
- **Nagłówki rozdziałów Showcase są po angielsku także w wersji polskiej**
  (tak jest w danych oryginału).
- **Polityka prywatności wymaga sprawdzenia przez prawnika.** Treść opisuje
  wiernie to, co serwis robi, ale nie jest opinią prawną.
- **Kategoria marketingowa w banerze cookie jest nieużywana.** Oryginał ładował
  Meta Pixel, ta wersja nie. W polityce opisane zgodnie z prawdą jako nieaktywne.
  Do decyzji: dodać Pixel czy usunąć kategorię z banera.

- 2026-12-30 (wieczór), prototyp: Możliwości mają niższy nagłówek (`StudioIntro` z opcją `compact`, tylko strony prototypu), który przechodzi od razu w „Fields of expertise” (pierwotny układ `Services`, bez sekcji procesu), a zmieniana fraza stoi krócej i szybciej znika (`data-tw-fast`). W „Under one roof” wiersze bez strzałek. „Jak działamy” jedzie pionowo. Na jasnej stronie głównej pasek menu jest stały i bez tła.
- 2026-12-31: na życzenie właściciela ukryty licznik „01 / 03” w portfolio prototypu strony głównej; w „Under one roof” (`InHouse.astro`, także żywa strona Możliwości po scaleniu) ukryte numery technologii i usunięta linijka „1 Workshop…”, przycisk zostaje po prawej; „Jak działamy” ma żwawsze przesuwanie niż wzorzec BYQ (scrub 0,3, krótsze postoje, szybsze przyciąganie, krótsza trasa 440vh).
- 2026-12-31: „Under one roof” (`InHouse.astro`, wspólne z żywą stroną Możliwości): usunięty opis „Eight disciplines, one floor…”, a żółta linia przy przewijaniu składa się w daszek nad nagłówkiem i zjeżdża pod niego jako podkreślenie (bez przypinania strony). Portfolio prototypu strony głównej bez wiersza „View the index”.
- 2026-12-31: prototyp Możliwości: „Fields of expertise” na motywie BYQ sticky-media-swap-01 (`FieldsSwap.astro`, `fieldswap.ts`; żywa strona dalej ma `Services.astro`). Daszek w „Under one roof” wycofany na życzenie właściciela, wróciła krótka żółta kreska. CTA na końcu Showcase: „Tell us about your idea” / „Start the project” (PL: „Opowiedz nam o swoim pomyśle” / „Rozpocznij projekt”).
- 2026-12-31: „Jak działamy”: przerysowane ikony pięciu etapów (`process-data.ts`), a skrót „Five stages on one line” to teraz pionowa oś na motywie BYQ scroll-timeline-01 (`ProcessTimeline.astro`, `processtimeline.ts`), bez numerów. Prototyp Możliwości: piktogramy trzech obszarów.

## 2026-12-31 – wdrożenie prototypu jako właściwej strony (decyzja właściciela)

- Strona główna (`/`, `/en/`) to teraz `Story` w jasnym motywie; dawne sekcje (Hero, Philosophy, Stats, Archive, Spotlight) nie są już używane na stronie głównej.
- Jasny motyw (`st-light` na `<html>`) obowiązuje w całym serwisie; ciemny zostaje tylko na zachowanym prototypie `/prototyp/` i `/en/prototype/` (poza indeksem).
- „Co robimy” (`/mozliwosci/`, `/en/studio/`) ma wersję z prototypu: niższy nagłówek, „Obszary specjalizacji” na sticky-media-swap, „Pod jednym dachem” bez numerów.
- „Jak działamy” (`/prototyp-proces/`, `/en/prototype-process/`) nie jest opublikowane: brak w menu i w mapie strony, noindex. Właściciel przygotowuje nowe teksty; oś czasu otwiera tę stronę zamiast dawnego nagłówka.
- Adresy `/prototyp-2/`, `/en/prototype-2/`, `/prototyp-mozliwosci/`, `/en/prototype-studio/` przekierowują na właściwe strony.
- Finał strony głównej: „Get your WOW” / „Odbierz swoje WOW”, sekcja niższa o wysokość stopki; na okładce linia z animacją zamiast przycisku ze strzałką; w menu „What we do” / „Co robimy”.

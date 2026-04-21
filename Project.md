1. Cel i Założenia
Stworzenie nowoczesnego, intuicyjnego interfejsu użytkownika (frontendu) dla aplikacji "FakeOFF" w technologii React. Aplikacja służy jako hub dla różnorodnych narzędzi AI operujących na mediach (wideo, obraz, dźwięk). Kluczowe założenia:

Stylistyka: "Apple-like" (minimalizm, szkło akrylowe/glassmorphism, zaokrąglone rogi, subtelne cienie, płynne animacje).
Interakcja: Drag & Drop (przeciągnij i upuść) do zarządzania biblioteką i wprowadzania plików do narzędzi.
Prostota: Interfejs musi być maksymalnie czytelny i łatwy w obsłudze.
2. Architektura i Technologie
Framework: React (inicjalizacja przez Vite dla szybkości).
Język: TypeScript (dla bezpieczeństwa typów i lepszego DX).
Styling: Tailwind CSS (idealny do szybkiego wdrożenia stylistyki Apple dzięki gotowym klasom dla backdrop-blur, cieni, itp.) + Framer Motion (do płynnych animacji).
Zarządzanie Stanem: Zustand (do zarządzania wybranym narzędziem i zawartością biblioteki).
Drag & Drop: @dnd-kit/core (nowoczesna, lekka biblioteka DND dla React).
Ikony: lucide-react (czyste, proste ikony pasujące do stylistyki).
3. Struktura Interfejsu (Layout)
Aplikacja będzie podzielona na dwie główne sekcje:

Lewy Panel (Nawigacja i Biblioteka)
Narzędzia (Przybornik): Akordeon lub proste menu z kategoriami:
Wideo
Obraz
Dźwięk (Kliknięcie w narzędzie zmienia zawartość Głównego Obszaru).
Biblioteka:
Podział na zakładki lub sekcje: "Nasze media" i "Wygenerowane media".
Filtry podkategorii: Wideo, Obrazy, Dźwięk.
Elementy w bibliotece będą kafelkami gotowymi do przeciągania (Draggable).
Główny Obszar (Przestrzeń Robocza Narzędzia)
Dynamicznie zmienia się w zależności od wybranego narzędzia.
Elementy wspólne (w zależności od potrzeb narzędzia):
Obszar "Drop-zone" (upuść plik tutaj) przyjmujący pliki z dysku lub z Biblioteki.
Pole tekstowe (Textbox/Textarea) dla narzędzi wymagających promptu [P].
Przycisk akcji ("Generuj", "Zastosuj").
Okno podglądu wyniku (Odtwarzacz wideo, przeglądarka zdjęć, odtwarzacz audio) z opcją zapisania do "Wygenerowane media".
4. Zestawienie Narzędzi i Ich Wymagania Interfejsowe
🎥 Kategoria Wideo:

[P] Tekst do wideo: Textbox (opis) -> Przycisk -> Podgląd
[P] Edycja stylistyki wideo: Drop-zone (wideo) + Textbox (styl) -> Przycisk -> Podgląd
[P] Edycja wideo przez rysunek: Drop-zone (wideo) + Interfejs rysowania (canvas) + Textbox (opis) -> Przycisk -> Podgląd
Podmiana ruchu postaci: Drop-zone (wideo źródłowe) + Drop-zone (wideo docelowe) -> Przycisk -> Podgląd
Podmiana twarzy: Drop-zone (wideo) + Drop-zone (zdjęcie twarzy) -> Przycisk -> Podgląd
Podmiana postaci: Drop-zone (wideo) + Drop-zone (zdjęcie postaci) -> Przycisk -> Podgląd
Podmiana audio + Lip sync: Drop-zone (wideo) + Drop-zone (audio) -> Przycisk -> Podgląd
🖼️ Kategoria Obraz:

[P] Tekst do obrazka: Textbox (opis) -> Przycisk -> Podgląd
[P] Generacja obrazka z rysunku: Interfejs rysowania + Textbox (opis) -> Przycisk -> Podgląd
[P] Edycja obrazka z rysunku: Drop-zone (obraz) + Interfejs rysowania + Textbox (opis) -> Przycisk -> Podgląd
Rozszerz obraz: Drop-zone (obraz) + Kontrolki rozszerzenia -> Przycisk -> Podgląd
🎵 Kategoria Dźwięk:

[P] Tekst do dźwięku (efekt specjalny): Textbox (opis) -> Przycisk -> Odtwarzacz
[P] Tekst do dźwięku (mowa): Textbox (tekst) -> Przycisk -> Odtwarzacz
[P] Generacja efektu dźwiękowego: Textbox (opis) -> Przycisk -> Odtwarzacz
[P] Generacja dubbingu z modelu: Drop-zone/Wybór modelu + Textbox (tekst) -> Przycisk -> Odtwarzacz
[P] Podmiana barwy głosu: Drop-zone (audio) + Textbox (opis głosu) -> Przycisk -> Odtwarzacz
5. Etapy Implementacji
Inicjalizacja i Konfiguracja: Stworzenie struktury plików, instalacja Vite, React, Tailwind CSS. (ZROBIONE)
Szkielet UI (Layout): Budowa siatki z lewym panelem (stałym) i prawym obszarem roboczym. Stylowanie bazowe w klimacie Apple (szarości, biele, delikatne rozmycia).
Zarządzanie Stanem i Biblioteka: Wdrożenie mockowanych danych dla biblioteki. Budowa zakładek "Nasze/Wygenerowane" oraz kategorii.
Implementacja Drag & Drop: Skonfigurowanie @dnd-kit/core, umożliwienie przeciągania elementów z biblioteki do pustych kontenerów na środku.
Widoki Narzędzi (Workspace): Budowa reużywalnych komponentów dla: DropZone, PromptInput, ActionContainer, PreviewWindow. Połączenie ich w konkretne narzędzia według specyfikacji z pkt. 4.
Polerowanie UX/UI: Dodanie animacji (Framer Motion), feedbacku wizualnego przy upuszczaniu plików.
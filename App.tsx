import React, { useState } from 'react';
import { AppLayout } from './AppLayout';
import { useAppStore, MediaItem } from './useAppStore';
import { Workspace } from './Workspace';
import { Wand2 } from 'lucide-react';
import { DndContext, DragEndEvent, DragStartEvent, DragOverlay, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { LibraryItemCard } from './AppLayout';

const App: React.FC = () => {
  const { selectedCategory, selectedTool, addGeneratedMedia, libraryViewMode, setPreviewItem } = useAppStore();
  const [droppedItems, setDroppedItems] = useState<Record<string, MediaItem>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeDragItem, setActiveDragItem] = useState<MediaItem | null>(null);

  // Konfiguracja sensorów - Drag & Drop aktywuje się dopiero po przesunięciu o 8 pikseli.
  // To pozwala zwykłym kliknięciom (onClick) działać poprawnie.
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragItem(event.active.data.current?.item as MediaItem);
    setPreviewItem(null); // Zamyka podgląd, pokazując przestrzeń roboczą podczas przeciągania
  };

  // Funkcja wywoływana, gdy użytkownik puści przeciągany element
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragItem(null);
    if (over && active.data.current?.item) {
      setDroppedItems((prev) => ({
        ...prev,
        [over.id]: active.data.current.item as MediaItem,
      }));
    }
  };

  const handleDragCancel = () => {
    setActiveDragItem(null);
  };

  // Funkcja usuwająca element z DropZone
  const handleRemoveDroppedItem = (id: string) => {
    setDroppedItems((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  // Symulacja generowania
  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      let ext = '.mp4';
      if (selectedCategory === 'image') ext = '.png';
      if (selectedCategory === 'audio') ext = '.wav';

      addGeneratedMedia({
        id: Date.now().toString(),
        name: `Wynik_${selectedTool}${ext}`,
        type: selectedCategory,
        source: 'generated',
        url: '#'
      });
      setIsGenerating(false);
    }, 1500);
  };

  const renderWorkspace = () => {
    switch (selectedTool) {
      // WIDEO
      case 'v-t2v':
        return (
          <Workspace>
            <Workspace.Header title="Tekst do wideo" description="Wygeneruj zupełnie nowe wideo wyłącznie na podstawie opisu." />
            <Workspace.Content>
              <Workspace.PromptInput placeholder="np. Szybki samochód jadący przez cyberpunkowe miasto nocą..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Generuj wideo" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-style':
        return (
          <Workspace>
            <Workspace.Header title="Edycja stylistyki wideo" description="Podmień wizualną otoczkę wideo bazując na prompcie." />
            <Workspace.Content>
              <Workspace.DropZone id="v-style-src" label="Upuść wideo źródłowe" droppedItem={droppedItems['v-style-src']} onRemove={() => handleRemoveDroppedItem('v-style-src')} />
              <Workspace.PromptInput placeholder="np. Styl anime, ostre cienie, neony..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Przetwórz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-draw':
        return (
          <Workspace>
            <Workspace.Header title="Edycja przez rysunek" description="Dodaj elementy do wideo za pomocą szkicu i opisu." />
            <Workspace.Content>
              <Workspace.Canvas id="v-draw-src" label="Upuść wideo tutaj i naszkicuj modyfikację" acceptsDrop={true} droppedItem={droppedItems['v-draw-src']} onRemove={() => handleRemoveDroppedItem('v-draw-src')} />
              <Workspace.PromptInput placeholder="Opisz co ma pojawić się w miejscu rysunku..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Przetwórz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-motion':
        return (
          <Workspace>
            <Workspace.Header title="Podmiana ruchu postaci" description="Przenieś ruch z jednego wideo na postać z drugiego." />
            <Workspace.Content>
              <Workspace.Columns>
                <Workspace.DropZone id="v-mot-src" label="Wideo źródłowe (ruch)" droppedItem={droppedItems['v-mot-src']} onRemove={() => handleRemoveDroppedItem('v-mot-src')} />
                <Workspace.DropZone id="v-mot-tgt" label="Wideo docelowe (postać)" droppedItem={droppedItems['v-mot-tgt']} onRemove={() => handleRemoveDroppedItem('v-mot-tgt')} />
              </Workspace.Columns>
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Zastosuj ruch" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-face':
        return (
          <Workspace>
            <Workspace.Header title="Podmiana twarzy (Deepfake)" description="Zmień twarz postaci na wideo używając zdjęcia." />
            <Workspace.Content>
              <Workspace.Columns>
                <Workspace.DropZone id="v-face-vid" label="Wideo docelowe" droppedItem={droppedItems['v-face-vid']} onRemove={() => handleRemoveDroppedItem('v-face-vid')} />
                <Workspace.DropZone id="v-face-img" label="Zdjęcie nowej twarzy" droppedItem={droppedItems['v-face-img']} onRemove={() => handleRemoveDroppedItem('v-face-img')} />
              </Workspace.Columns>
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Zamień twarz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-char':
        return (
          <Workspace>
            <Workspace.Header title="Podmiana postaci" description="Zastąp całą sylwetkę osoby na wideo." />
            <Workspace.Content>
              <Workspace.Columns>
                <Workspace.DropZone id="v-char-vid" label="Wideo docelowe" droppedItem={droppedItems['v-char-vid']} onRemove={() => handleRemoveDroppedItem('v-char-vid')} />
                <Workspace.DropZone id="v-char-img" label="Zdjęcie nowej postaci" droppedItem={droppedItems['v-char-img']} onRemove={() => handleRemoveDroppedItem('v-char-img')} />
              </Workspace.Columns>
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Zamień postać" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'v-lipsync':
        return (
          <Workspace>
            <Workspace.Header title="Podmiana audio + Lip sync" description="Nałóż nowe audio na wideo, dopasowując ruch warg." />
            <Workspace.Content>
              <Workspace.Columns>
                <Workspace.DropZone id="v-lip-vid" label="Wideo z osobą mówiącą" droppedItem={droppedItems['v-lip-vid']} onRemove={() => handleRemoveDroppedItem('v-lip-vid')} />
                <Workspace.DropZone id="v-lip-aud" label="Nowa ścieżka dźwiękowa" droppedItem={droppedItems['v-lip-aud']} onRemove={() => handleRemoveDroppedItem('v-lip-aud')} />
              </Workspace.Columns>
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Synchronizuj wargi" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );

      // OBRAZ
      case 'i-t2i':
        return (
          <Workspace>
            <Workspace.Header title="Tekst do obrazka" description="Wygeneruj wysokiej jakości obraz z opisu." />
            <Workspace.Content>
              <Workspace.PromptInput placeholder="Szczegółowy opis pożądanego obrazka..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Generuj obraz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'i-draw':
        return (
          <Workspace>
            <Workspace.Header title="Generacja z rysunku" description="Stwórz obraz na podstawie luźnego szkicu i opisu." />
            <Workspace.Content>
              <Workspace.Canvas id="i-draw-src" label="Upuść szkic/obraz lub rysuj" acceptsDrop={true} droppedItem={droppedItems['i-draw-src']} onRemove={() => handleRemoveDroppedItem('i-draw-src')} />
              <Workspace.PromptInput placeholder="Co przedstawia twój szkic? (np. 'Zamek na wzgórzu o zachodzie słońca')" />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Zamień w obraz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'i-edit-draw':
        return (
          <Workspace>
            <Workspace.Header title="Edycja obrazka z rysunku" description="Zmodyfikuj obraz domalowując elementy." />
            <Workspace.Content>
              <Workspace.Canvas id="i-edit-img" label="Upuść obraz źródłowy tutaj i domaluj modyfikacje" acceptsDrop={true} droppedItem={droppedItems['i-edit-img']} onRemove={() => handleRemoveDroppedItem('i-edit-img')} />
              <Workspace.PromptInput placeholder="Co chcesz zmienić / dodać?" />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Edytuj obraz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'i-expand':
        return (
          <Workspace>
            <Workspace.Header title="Rozszerz obraz" description="Dorysuj brakujące tło dookoła istniejącego obrazka." />
            <Workspace.Content>
              <Workspace.DropZone id="i-exp-img" label="Upuść obraz do rozszerzenia" droppedItem={droppedItems['i-exp-img']} onRemove={() => handleRemoveDroppedItem('i-exp-img')} />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Rozszerz" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );

      // AUDIO
      case 'a-t2a-speech':
        return (
          <Workspace>
            <Workspace.Header title="Tekst na mowę (TTS)" description="Przekształć wpisany tekst w naturalnie brzmiący głos." />
            <Workspace.Content>
              <Workspace.DropZone id="a-tts-model" label="Upuść model głosu (WAV)" droppedItem={droppedItems['a-tts-model']} onRemove={() => handleRemoveDroppedItem('a-tts-model')} />
              <Workspace.PromptInput placeholder="Wpisz treść, którą lektor ma przeczytać..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Czytaj tekst" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'a-voice':
        return (
          <Workspace>
            <Workspace.Header title="Klonowanie głosu" description="Zmień głos na nagraniu wejściowym używając modelu głosu." />
            <Workspace.Content>
              <Workspace.Columns>
                <Workspace.DropZone id="a-voice-src" label="Upuść nagranie wejściowe (WAV)" droppedItem={droppedItems['a-voice-src']} onRemove={() => handleRemoveDroppedItem('a-voice-src')} />
                <Workspace.DropZone id="a-voice-model" label="Upuść model głosu (WAV)" droppedItem={droppedItems['a-voice-model']} onRemove={() => handleRemoveDroppedItem('a-voice-model')} />
              </Workspace.Columns>
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Klonuj głos" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      case 'a-gen-sfx':
        return (
          <Workspace>
            <Workspace.Header title="Generacja SFX" description="Wygeneruj unikalny efekt dźwiękowy z opisu." />
            <Workspace.Content>
              <Workspace.PromptInput placeholder="np. 'Eksplozja w kosmosie, strzał z lasera'..." />
            </Workspace.Content>
            <Workspace.Footer><Workspace.Button label="Generuj SFX" icon={<Wand2 size={18} />} onClick={handleGenerate} isLoading={isGenerating} /></Workspace.Footer>
          </Workspace>
        );
      default:
        return <div className="text-slate-500 text-center m-auto">Wybierz narzędzie z menu po lewej.</div>;
    }
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
      <AppLayout>
        {renderWorkspace()}
      </AppLayout>
      <DragOverlay>
        {activeDragItem ? <LibraryItemCard item={activeDragItem} isDraggingOverlay viewMode={libraryViewMode} /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default App;
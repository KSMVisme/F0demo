import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MediaType = 'video' | 'image' | 'audio';
export type MediaSource = 'ours' | 'generated' | 'uploaded';

export interface MediaItem {
  id: string;
  type: MediaType;
  url: string;
  name: string;
  source: MediaSource;
}

export type ToolCategory = 'video' | 'image' | 'audio';
export type SubTool = string;

interface AppState {
  selectedCategory: ToolCategory;
  setSelectedCategory: (category: ToolCategory) => void;
  selectedTool: SubTool;
  setSelectedTool: (tool: SubTool) => void;
  libraryViewMode: 'grid' | 'list';
  setLibraryViewMode: (mode: 'grid' | 'list') => void;
  previewItem: MediaItem | null;
  setPreviewItem: (item: MediaItem | null) => void;
  
  library: MediaItem[];
  generated: MediaItem[];
  uploaded: MediaItem[];
  addMediaToLibrary: (item: MediaItem) => void;
  addGeneratedMedia: (item: MediaItem) => void;
  addUploadedMedia: (item: MediaItem) => void;
  removeMediaFromLibrary: (id: string) => void;
  
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedCategory: 'video',
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      selectedTool: 'v-t2v',
      setSelectedTool: (tool) => set({ selectedTool: tool }),
      libraryViewMode: 'grid',
      setLibraryViewMode: (mode) => set({ libraryViewMode: mode }),
      previewItem: null,
      setPreviewItem: (item) => set({ previewItem: item }),
      
      library: [
        { id: '1', type: 'image', url: 'https://picsum.photos/seed/img1/200/200', name: 'Portret_CEO.png', source: 'ours' },
        { id: '2', type: 'video', url: 'https://picsum.photos/seed/vid1/200/200', name: 'Spacer_ulica.mp4', source: 'ours' },
        { id: '3', type: 'audio', url: 'https://picsum.photos/seed/aud1/200/200', name: 'Lektor_reklama.wav', source: 'ours' },
        { id: '4', type: 'image', url: 'https://picsum.photos/seed/img2/200/200', name: 'Produkt_but.jpg', source: 'ours' },
        { id: '5', type: 'video', url: 'https://picsum.photos/seed/vid2/200/200', name: 'Wywiad_kamera.mp4', source: 'ours' },
        { id: '6', type: 'audio', url: 'https://picsum.photos/seed/aud2/200/200', name: 'Tlo_kawiarnia.mp3', source: 'ours' },
        { id: '10', type: 'image', url: 'https://picsum.photos/seed/img3/200/200', name: 'Szkic_postaci.png', source: 'ours' },
        { id: '11', type: 'video', url: 'https://picsum.photos/seed/vid3/200/200', name: 'Dron_miasto.mp4', source: 'ours' },
        { id: '13', type: 'image', url: 'https://picsum.photos/seed/img4/200/200', name: 'Krajobraz_gory.jpg', source: 'ours' },
        { id: '14', type: 'image', url: 'https://picsum.photos/seed/img5/200/200', name: 'Tekstura_rdza.png', source: 'ours' },
        { id: '15', type: 'video', url: 'https://picsum.photos/seed/vid4/200/200', name: 'Taniec_studio.mp4', source: 'ours' },
        { id: '16', type: 'audio', url: 'https://picsum.photos/seed/aud3/200/200', name: 'Gitarowy_riff.mp3', source: 'ours' },
        { id: '19', type: 'audio', url: 'https://picsum.photos/seed/aud4/200/200', name: 'Szum_wiatru.wav', source: 'ours' },
        { id: '20', type: 'image', url: 'https://picsum.photos/seed/img6/200/200', name: 'Wnetrze_pokoju.jpg', source: 'ours' },
        { id: '21', type: 'video', url: 'https://picsum.photos/seed/vid5/200/200', name: 'Samochod_droga.mp4', source: 'ours' },
        { id: '23', type: 'image', url: 'https://picsum.photos/seed/img7/200/200', name: 'Twarz_mezczyzna.png', source: 'ours' },
        { id: '24', type: 'video', url: 'https://picsum.photos/seed/vid6/200/200', name: 'Pies_biegnie.mp4', source: 'ours' },
        { id: '25', type: 'audio', url: 'https://picsum.photos/seed/aud5/200/200', name: 'Narrator.mp3', source: 'ours' },
      ],
      generated: [
        { id: '7', type: 'image', url: 'https://picsum.photos/seed/gimg1/200/200', name: 'Tlo_cyberpunk.png', source: 'generated' },
        { id: '8', type: 'video', url: 'https://picsum.photos/seed/gvid1/200/200', name: 'Animacja_logo.mp4', source: 'generated' },
        { id: '9', type: 'audio', url: 'https://picsum.photos/seed/gaud1/200/200', name: 'Glos_AI_kobieta.wav', source: 'generated' },
        { id: '12', type: 'audio', url: 'https://picsum.photos/seed/gaud2/200/200', name: 'Efekt_wybuch.wav', source: 'generated' },
        { id: '17', type: 'image', url: 'https://picsum.photos/seed/gimg2/200/200', name: 'Awatar_styl.png', source: 'generated' },
        { id: '18', type: 'video', url: 'https://picsum.photos/seed/gvid2/200/200', name: 'Prezentacja_UX.mp4', source: 'generated' },
        { id: '22', type: 'audio', url: 'https://picsum.photos/seed/gaud3/200/200', name: 'Basy.wav', source: 'generated' },
      ],
      uploaded: [],
      addMediaToLibrary: (item) => 
        set((state) => ({ library: [item, ...state.library] })),
      addGeneratedMedia: (item) => 
        set((state) => ({ generated: [item, ...state.generated] })),
      addUploadedMedia: (item) => 
        set((state) => ({ uploaded: [item, ...state.uploaded] })),
      removeMediaFromLibrary: (id) => 
        set((state) => ({ 
          library: state.library.filter(media => media.id !== id),
          generated: state.generated.filter(media => media.id !== id),
          uploaded: state.uploaded.filter(media => media.id !== id)
        })),
    }),
    {
      name: 'fakeoff-storage',
      partialize: (state) => ({ uploaded: state.uploaded, generated: state.generated }),
    }
  )
);
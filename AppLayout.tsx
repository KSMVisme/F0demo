import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, Image as ImageIcon, Music, Library, ChevronRight, LayoutGrid, List, X, Mic, Camera } from 'lucide-react';
import { useAppStore, MediaItem, MediaType } from './useAppStore';
import { useDraggable } from '@dnd-kit/core';

interface AppLayoutProps {
  children: React.ReactNode;
}

const TOOLS_MAP = {
  video: [
    { id: 'v-t2v', label: 'Tekst do wideo' },
    { id: 'v-style', label: 'Edycja stylistyki' },
    { id: 'v-draw', label: 'Edycja przez rysunek' },
    { id: 'v-motion', label: 'Podmiana ruchu' },
    { id: 'v-face', label: 'Podmiana twarzy' },
    { id: 'v-char', label: 'Podmiana postaci' },
    { id: 'v-lipsync', label: 'Audio + Lip sync' },
  ],
  image: [
    { id: 'i-t2i', label: 'Tekst do obrazka' },
    { id: 'i-draw', label: 'Generacja z rysunku' },
    { id: 'i-edit-draw', label: 'Edycja z rysunku' },
    { id: 'i-expand', label: 'Rozszerz obraz' },
  ],
  audio: [
    { id: 'a-t2a-speech', label: 'Tekst na mowę (TTS)' },
    { id: 'a-voice', label: 'Klonowanie głosu' },
    { id: 'a-gen-sfx', label: 'Generacja SFX' },
  ]
};

const TOOL_ACCEPTED_MEDIA: Record<string, MediaType[]> = {
  'v-style': ['video'],
  'v-draw': ['video'],
  'v-motion': ['video'],
  'v-face': ['video', 'image'],
  'v-char': ['video', 'image'],
  'v-lipsync': ['video', 'audio'],
  'i-draw': ['image'],
  'i-edit-draw': ['image'],
  'i-expand': ['image'],
  'a-t2a-speech': ['audio'],
  'a-voice': ['audio'],
};

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { selectedCategory, setSelectedCategory, selectedTool, setSelectedTool, library, generated, uploaded, libraryViewMode, setLibraryViewMode, previewItem, setPreviewItem, addUploadedMedia, removeMediaFromLibrary } = useAppStore();
  const [activeTab, setActiveTab] = useState<'library' | 'uploaded' | 'generated'>('library');
  const [filterType, setFilterType] = useState<'all' | MediaType>('all');
  const [libraryWidth, setLibraryWidth] = useState(320); // Domyślnie 320px szerokości
  const [isResizing, setIsResizing] = useState(false);

  const currentLibrary = activeTab === 'library' ? library : activeTab === 'uploaded' ? uploaded : generated;
  const acceptedTypes = TOOL_ACCEPTED_MEDIA[selectedTool] || [];

  // --- LOGIKA NAGRYWANIA MEDIÓW ---
  const [recordingMode, setRecordingMode] = useState<'video' | 'audio' | 'photo' | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const streamRef = useRef<MediaStream | null>(null);
  const videoStreamRef = useRef<HTMLVideoElement>(null);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const recordedChunks = useRef<BlobPart[]>([]);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  };

  const openRecordingModal = async (mode: 'video' | 'audio' | 'photo') => {
    setRecordingMode(mode);
    setIsRecording(false);
    setRecordTime(0);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: mode !== 'audio' ? { width: 640, height: 480 } : false,
        audio: mode !== 'photo'
      });
      streamRef.current = stream;
      if (videoStreamRef.current && mode !== 'audio') {
        videoStreamRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      alert("Brak dostępu do kamery lub mikrofonu. Sprawdź uprawnienia przeglądarki.");
      setRecordingMode(null);
    }
  };

  const closeRecordingModal = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setRecordingMode(null);
    setIsRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordTime((prev) => {
          const limit = recordingMode === 'video' ? 8 : 10;
          if (prev >= limit - 1) {
            if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
              mediaRecorder.current.stop();
            }
            return limit;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, recordingMode]);

  const takePhoto = () => {
    if (!videoStreamRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoStreamRef.current.videoWidth;
    canvas.height = videoStreamRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(videoStreamRef.current, 0, 0);
    const base64 = canvas.toDataURL('image/jpeg', 0.8);
    addUploadedMedia({ id: Date.now().toString(), type: 'image', url: base64, name: `Zdjecie_${Date.now()}.jpg`, source: 'uploaded' });
    closeRecordingModal();
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    recordedChunks.current = [];
    const recorder = new MediaRecorder(streamRef.current);
    recorder.ondataavailable = e => {
      if (e.data.size > 0) recordedChunks.current.push(e.data);
    };
    recorder.onstop = async () => {
      const blob = new Blob(recordedChunks.current, { type: recordingMode === 'video' ? 'video/webm' : 'audio/webm' });
      const base64 = await blobToBase64(blob);
      addUploadedMedia({ id: Date.now().toString(), type: recordingMode === 'video' ? 'video' : 'audio', url: base64, name: `Nagranie_${recordingMode}_${Date.now()}.webm`, source: 'uploaded' });
      closeRecordingModal();
    };
    mediaRecorder.current = recorder;
    recorder.start();
    setIsRecording(true);
    setRecordTime(0);
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
      mediaRecorder.current.stop();
    }
  };

  // Logika zmiany rozmiaru panelu bocznego
  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;
    const handleMouseMove = (e: MouseEvent) => {
      // Wyliczamy szerokość z prawej strony okna
      const newWidth = window.innerWidth - e.clientX;
      // Ograniczamy rozmiar, by uniknąć zbyt cienkiego lub zbyt szerokiego panelu (od 250px do 600px)
      setLibraryWidth(Math.max(250, Math.min(newWidth, 600)));
    };
    const handleMouseUp = () => setIsResizing(false);
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Logika sortowania i oznaczania kompatybilnych elementów na podstawie narzędzia
  const processedLibrary = currentLibrary
    .filter(item => filterType === 'all' || item.type === filterType)
    .map(item => ({
      ...item,
      isCompatible: acceptedTypes.includes(item.type)
    }))
    .sort((a, b) => {
      // Wymuszamy kompatybilne elementy na górę
      if (a.isCompatible && !b.isCompatible) return -1;
      if (!a.isCompatible && b.isCompatible) return 1;
      return 0;
    });

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-800 overflow-hidden font-sans">
      
      {/* Lewy Panel - Narzędzia */}
      <aside className="w-72 h-full flex flex-col bg-white/70 backdrop-blur-2xl border-r border-slate-200/60 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
        <div className="p-6 pb-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            FakeOFF
          </h1>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-6">
          <ToolCategorySection 
            title="Wideo" icon={<Video size={18} />} 
            tools={TOOLS_MAP.video} currentCategory="video" 
            selectedCategory={selectedCategory} selectedTool={selectedTool} 
            onSelect={(cat, tool) => { setSelectedCategory(cat as any); setSelectedTool(tool); }} 
          />
          <ToolCategorySection 
            title="Obraz" icon={<ImageIcon size={18} />} 
            tools={TOOLS_MAP.image} currentCategory="image" 
            selectedCategory={selectedCategory} selectedTool={selectedTool} 
            onSelect={(cat, tool) => { setSelectedCategory(cat as any); setSelectedTool(tool); }} 
          />
          <ToolCategorySection 
            title="Dźwięk" icon={<Music size={18} />} 
            tools={TOOLS_MAP.audio} currentCategory="audio" 
            selectedCategory={selectedCategory} selectedTool={selectedTool} 
            onSelect={(cat, tool) => { setSelectedCategory(cat as any); setSelectedTool(tool); }} 
          />
        </div>
      </aside>

      {/* Przestrzeń Robocza */}
      <main className="flex-1 relative h-full flex items-center justify-center p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-100 to-slate-200 z-0">
        <div className="w-full max-w-5xl h-full bg-white/60 backdrop-blur-2xl rounded-3xl border border-white shadow-xl shadow-slate-200/50 p-8 flex flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div 
              key={selectedTool}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col h-full w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Prawy Panel - Biblioteka */}
      <aside 
        style={{ width: libraryWidth }}
        className={`relative shrink-0 h-full flex flex-col bg-white/70 backdrop-blur-2xl border-l border-slate-200/60 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] z-20 transition-[width] ${isResizing ? 'duration-0' : 'duration-300 ease-out'}`}
      >
        {/* Niewidzialny uchwyt na lewej krawędzi, służący do przeciągania */}
        <div 
          onMouseDown={startResizing}
          className="absolute left-0 top-0 bottom-0 w-1.5 -translate-x-1/2 cursor-col-resize hover:bg-[#0A84FF]/50 transition-colors z-50"
        />

        <div className="flex flex-col px-4 pt-6 pb-2 border-b border-slate-200/60 gap-3">
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('library')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${activeTab === 'library' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Biblioteka
            </button>
            <button 
              onClick={() => setActiveTab('uploaded')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${activeTab === 'uploaded' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Wgrane
            </button>
            <button 
              onClick={() => setActiveTab('generated')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${activeTab === 'generated' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Wygenerowane
            </button>
          </div>
          
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-1 bg-slate-100/80 p-1 rounded-lg gap-1">
              {[
                { id: 'all', label: 'Wszystkie' },
                { id: 'video', label: 'Wideo' },
                { id: 'image', label: 'Obrazy' },
                { id: 'audio', label: 'Audio' }
              ].map(f => (
                <button 
                  key={f.id}
                  onClick={() => setFilterType(f.id as any)}
                  className={`flex-1 py-1 text-[10px] font-medium rounded-md transition-all ${filterType === f.id ? 'bg-[#0A84FF] text-white shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            
            <div className="flex bg-slate-100/80 p-1 rounded-lg gap-1 shrink-0">
              <button onClick={() => setLibraryViewMode('grid')} className={`p-1 rounded-md transition-all ${libraryViewMode === 'grid' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}>
                <LayoutGrid size={14} />
              </button>
              <button onClick={() => setLibraryViewMode('list')} className={`p-1 rounded-md transition-all ${libraryViewMode === 'list' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-700'}`}>
                <List size={14} />
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          <div className={libraryViewMode === 'grid' ? "grid grid-cols-2 gap-3" : "flex flex-col gap-2"}>
            {processedLibrary.length > 0 ? processedLibrary.map((item) => (
                <DraggableLibraryItem 
                  key={item.id} 
                  item={item} 
                  isCompatible={item.isCompatible} 
                  viewMode={libraryViewMode} 
                  onClick={() => setPreviewItem(item)} 
                  isActive={previewItem?.id === item.id} 
                  onRemove={item.source !== 'ours' ? (e) => {
                    e.stopPropagation();
                    removeMediaFromLibrary(item.id);
                    if (previewItem?.id === item.id) setPreviewItem(null);
                  } : undefined}
                />
            )) : (
              <div className="col-span-2 text-center text-xs text-slate-400 mt-8">Brak elementów spełniających kryteria.</div>
            )}
          </div>
        </div>
        
        {activeTab === 'uploaded' && (
          <div className="p-4 border-t border-slate-200/60 flex flex-col gap-2 shrink-0 bg-slate-50/80 mt-auto">
            <button onClick={() => openRecordingModal('audio')} className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white hover:bg-slate-50 rounded-xl text-sm font-medium transition-colors text-slate-700 shadow-sm border border-slate-200">
              <Mic size={16} className="text-[#0A84FF]" /> Nagraj głos
            </button>
            <button onClick={() => openRecordingModal('video')} className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white hover:bg-slate-50 rounded-xl text-sm font-medium transition-colors text-slate-700 shadow-sm border border-slate-200">
              <Video size={16} className="text-[#0A84FF]" /> Nagraj wideo
            </button>
            <button onClick={() => openRecordingModal('photo')} className="flex items-center justify-center gap-2 px-3 py-2.5 bg-white hover:bg-slate-50 rounded-xl text-sm font-medium transition-colors text-slate-700 shadow-sm border border-slate-200">
              <Camera size={16} className="text-[#0A84FF]" /> Zrób zdjęcie
            </button>
          </div>
        )}
      </aside>

      {/* Modal Podglądu */}
      <AnimatePresence>
        {previewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8 bg-slate-900/80 backdrop-blur-md"
            onClick={() => setPreviewItem(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full h-full max-w-6xl bg-black border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setPreviewItem(null)} className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors backdrop-blur-md border border-white/20">
                <X size={24} />
              </button>
              <div className="flex-1 w-full h-full flex items-center justify-center relative">
                {previewItem.type === 'image' && (
                  <img src={previewItem.url !== '#' ? previewItem.url : 'https://picsum.photos/1920/1080'} alt={previewItem.name} className="w-full h-full object-cover" />
                )}
                {previewItem.type === 'video' && (
                  <video src={previewItem.url !== '#' ? previewItem.url : undefined} controls autoPlay loop className="w-full h-full object-contain bg-black" />
                )}
                {previewItem.type === 'audio' && (
                  <div className="flex flex-col items-center gap-6 z-10">
                    <div className="w-64 h-64 bg-[#2C2C2E] rounded-full flex items-center justify-center border-4 border-white/5 shadow-2xl">
                      <Music size={80} className="text-[#0A84FF]" />
                    </div>
                    <audio src={previewItem.url !== '#' ? previewItem.url : undefined} controls className="w-96 mt-4" />
                    <h3 className="text-2xl font-semibold text-white drop-shadow-md mt-4">{previewItem.name}</h3>
                  </div>
                )}
                {previewItem.type !== 'audio' && (
                  <div className="absolute bottom-0 left-0 right-0 p-8 pt-24 bg-gradient-to-t from-black/90 to-transparent pointer-events-none flex flex-col justify-end">
                    <h3 className="text-3xl font-semibold text-white drop-shadow-lg">{previewItem.name}</h3>
                    <p className="text-white/70 mt-1 uppercase tracking-widest text-sm font-medium">{previewItem.type}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Nagrywania */}
      <AnimatePresence>
        {recordingMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="relative max-w-xl w-full bg-white border border-slate-200 rounded-3xl shadow-2xl flex flex-col p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-slate-800">
                  {recordingMode === 'audio' ? 'Nagraj głos' : recordingMode === 'video' ? 'Nagraj wideo' : 'Zrób zdjęcie'}
                </h3>
                <button onClick={closeRecordingModal} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition">
                  <X size={20} />
                </button>
              </div>
              
              <div className="relative w-full aspect-video bg-slate-900 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-200 shadow-inner">
                {recordingMode !== 'audio' ? (
                  <video ref={videoStreamRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                ) : (
                  <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500/20 scale-110' : 'bg-slate-100'}`}>
                    <Mic size={48} className={isRecording ? 'text-red-500 animate-pulse' : 'text-slate-400'} />
                  </div>
                )}
                
                {isRecording && (
                  <div className="absolute top-4 right-4 bg-red-500 px-4 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-2 animate-pulse shadow-lg">
                    <div className="w-2 h-2 bg-white rounded-full" />
                    00:{recordTime < 10 ? `0${recordTime}` : recordTime} / 00:{recordingMode === 'video' ? '08' : '10'}
                  </div>
                )}
              </div>

              <div className="flex justify-center mt-8 mb-2">
                {recordingMode === 'photo' ? (
                  <button onClick={takePhoto} className="w-16 h-16 rounded-full border-[3px] border-slate-300 flex items-center justify-center hover:border-slate-400 transition-colors group">
                    <div className="w-12 h-12 bg-slate-400 rounded-full group-hover:scale-95 transition-transform" />
                  </button>
                ) : (
                  <button onClick={isRecording ? stopRecording : startRecording} className="w-16 h-16 rounded-full border-[3px] border-slate-300 flex items-center justify-center hover:border-slate-400 transition-colors group">
                    {isRecording ? (
                      <div className="w-6 h-6 bg-red-500 rounded-md group-hover:scale-95 transition-transform" />
                    ) : (
                      <div className="w-12 h-12 bg-red-500 rounded-full group-hover:scale-95 transition-transform" />
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const LibraryItemCard = ({ item, isCompatible, isDraggingOverlay, viewMode = 'grid', isActive, onRemove }: { item: MediaItem, isCompatible?: boolean, isDraggingOverlay?: boolean, viewMode?: 'grid' | 'list', isActive?: boolean, onRemove?: (e: React.MouseEvent) => void }) => {
  // Karta ma zieloną ramkę/tło jeśli jest kompatybilna i nie jest aktualnie "duchem" trzymanym w ręku
  const isGreen = isCompatible && !isDraggingOverlay;
  const isList = viewMode === 'list';
  const activeStyle = isActive ? 'ring-2 ring-[#0A84FF] border-transparent bg-white' : 'border-slate-200 bg-white/60 hover:bg-white hover:border-slate-300';

  return (
    <div className={`relative overflow-hidden group flex transition-colors rounded-xl border ${isList ? 'h-14 flex-row items-center px-4 gap-3 w-full' : 'aspect-square flex-col items-center justify-center'}
      ${isDraggingOverlay ? (isList ? 'bg-white border-[#0A84FF] shadow-2xl shadow-[#0A84FF]/20 scale-105 rotate-2 opacity-95 w-64 text-slate-800' : 'w-32 h-32 bg-white border-[#0A84FF] shadow-2xl shadow-[#0A84FF]/20 scale-105 rotate-3 opacity-95 text-slate-800') 
      : isGreen ? 'bg-emerald-50 border-emerald-300 shadow-sm shadow-emerald-500/10 text-emerald-600 hover:bg-emerald-100 hover:border-emerald-400' 
      : `shadow-sm text-slate-500 hover:text-slate-800 ${activeStyle}`}`}
    >
      {item.url && item.url !== '#' && (
        <img src={item.url} alt="" className={`absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity ${isGreen ? 'opacity-10 group-hover:opacity-20' : 'opacity-15 group-hover:opacity-30'}`} />
      )}
      {item.type === 'image' && <ImageIcon size={isList ? 20 : 24} className={`relative z-10 ${isList ? 'shrink-0 pointer-events-none' : 'mb-2 pointer-events-none'}`} />}
      {item.type === 'video' && <Video size={isList ? 20 : 24} className={`relative z-10 ${isList ? 'shrink-0 pointer-events-none' : 'mb-2 pointer-events-none'}`} />}
      {item.type === 'audio' && <Music size={isList ? 20 : 24} className={`relative z-10 ${isList ? 'shrink-0 pointer-events-none' : 'mb-2 pointer-events-none'}`} />}
      <span className={`relative z-10 font-medium truncate pointer-events-none ${isList ? 'text-xs text-left flex-1' : 'text-[10px] w-full px-3 text-center'}`}>
        {item.name}
      </span>
      {onRemove && !isDraggingOverlay && (
        <button 
          onClick={onRemove} 
          className={`absolute ${isList ? 'right-4' : 'top-2 right-2'} p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all z-40 shadow-md backdrop-blur-md`}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

const DraggableLibraryItem = ({ item, isCompatible, viewMode, onClick, isActive, onRemove }: { item: MediaItem, isCompatible?: boolean, viewMode: 'grid' | 'list', onClick?: () => void, isActive?: boolean, onRemove?: (e: React.MouseEvent) => void }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `draggable-${item.id}`,
    data: { item }, // Przekazujemy dane elementu, aby odczytać je w onDragEnd
  });

  return (
    <div
      ref={setNodeRef}
      onClick={onClick}
      {...listeners}
      {...attributes}
      className={`${isDragging ? 'opacity-30' : ''} cursor-grab active:cursor-grabbing`}
    >
      <LibraryItemCard item={item} isCompatible={isCompatible} viewMode={viewMode} isActive={isActive} onRemove={onRemove} />
    </div>
  );
};

const ToolCategorySection = ({ title, icon, tools, currentCategory, selectedCategory, selectedTool, onSelect }: any) => {
  return (
    <div className="flex flex-col gap-1 mb-2">
      <div className="flex items-center gap-3 px-2 py-2 text-sm font-semibold uppercase tracking-wider text-slate-800">
        {icon} <span>{title}</span>
      </div>
      <div className="flex flex-col gap-1 ml-4 border-l border-slate-200 pl-2 overflow-hidden">
        {tools.map((t: any) => (
          <button
            key={t.id}
            onClick={() => onSelect(currentCategory, t.id)}
            className={`flex items-center justify-between px-3 py-2 rounded-xl transition-colors text-sm text-left ${selectedTool === t.id ? 'bg-[#0A84FF] text-white shadow-md shadow-[#0A84FF]/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'}`}
          >
            {t.label}
            {selectedTool === t.id && <ChevronRight size={14} />}
          </button>
        ))}
      </div>
    </div>
  );
}
import React, { useRef, useState, useEffect } from 'react';
import { UploadCloud, Sparkles, CheckCircle2, PenTool, Loader2, X } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';

export const Workspace = ({ children }: { children: React.ReactNode }) => {
  return <div className="flex flex-col h-full w-full">{children}</div>;
};

Workspace.Header = ({ title, description }: { title: string; description?: string }) => (
  <div className="mb-6 shrink-0">
    <h2 className="text-2xl font-semibold text-slate-800 tracking-tight">{title}</h2>
    {description && <p className="text-sm text-slate-500 mt-1.5">{description}</p>}
  </div>
);

Workspace.Content = ({ children }: { children: React.ReactNode }) => (
  <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2 pb-4">
    {children}
  </div>
);

Workspace.Columns = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-2 gap-4">{children}</div>
);

Workspace.DropZone = ({ id, label = 'Upuść plik tutaj', droppedItem, onRemove }: { id: string; label?: string; droppedItem?: any; onRemove?: () => void }) => {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <div 
      ref={setNodeRef}
      id={id}
      className={`relative overflow-hidden flex flex-col items-center justify-center w-full min-h-[160px] h-full rounded-2xl border-2 border-dashed transition-all duration-200 ${isOver ? 'border-[#0A84FF] bg-[#0A84FF]/10 scale-[1.02]' : droppedItem ? 'border-emerald-400/50 bg-emerald-50' : 'border-slate-300 bg-white/60 hover:bg-white hover:border-slate-400 shadow-sm cursor-pointer group'}`}
    >
      {droppedItem ? (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-2 group/item">
          {droppedItem.type === 'image' && <img src={droppedItem.url !== '#' ? droppedItem.url : 'https://picsum.photos/400/300'} className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-30" alt="" />}
          {droppedItem.type === 'video' && <video src={droppedItem.url !== '#' ? droppedItem.url : undefined} className="absolute inset-0 w-full h-full object-cover rounded-xl opacity-30" />}
          <div className="relative z-10 flex flex-col items-center text-emerald-600 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl shadow-sm border border-emerald-100">
            <CheckCircle2 size={28} className="mb-1" />
            <p className="text-sm font-semibold truncate max-w-[160px]">{droppedItem.name}</p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); onRemove?.(); }} className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-lg opacity-0 group-hover/item:opacity-100 transition-all z-20 shadow-md backdrop-blur-md">
             <X size={14} />
          </button>
        </div>
      ) : (
        <>
          <UploadCloud 
            className={`transition-colors mb-2 ${isOver ? 'text-[#0A84FF]' : 'text-slate-400 group-hover:text-[#0A84FF]'}`} 
            size={32} 
          />
          <p className={`text-sm font-medium text-center px-4 transition-colors ${isOver ? 'text-[#0A84FF]' : 'text-slate-600 group-hover:text-slate-800'}`}>
            {label}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Lub przeciągnij z Biblioteki
          </p>
        </>
      )}
    </div>
  );
};

Workspace.Canvas = ({ id = 'default-canvas', label = 'Obszar rysowania', droppedItem, acceptsDrop = false, onRemove }: { id?: string; label?: string; droppedItem?: any; acceptsDrop?: boolean; onRemove?: () => void }) => {
  const { isOver, setNodeRef } = useDroppable({ id, disabled: !acceptsDrop });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [color, setColor] = useState('#0A84FF');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resizeObserver = new ResizeObserver(() => {
      const ctx = canvas.getContext('2d');
      const imgData = ctx?.getImageData(0, 0, canvas.width || 1, canvas.height || 1);
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      if (imgData && ctx && canvas.width > 0) ctx.putImageData(imgData, 0, 0);
    });
    resizeObserver.observe(canvas);
    return () => resizeObserver.disconnect();
  }, []);

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.stopPropagation();
    setIsDrawing(true);
    setHasDrawn(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.beginPath();
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const showPlaceholder = !droppedItem && !hasDrawn;

  return (
    <div 
      ref={setNodeRef}
      id={id}
      className={`flex flex-col items-center justify-center w-full min-h-[200px] h-full rounded-2xl border ${isOver ? 'border-[#0A84FF] bg-[#0A84FF]/10' : 'border-slate-300 bg-white/60 shadow-sm'} relative overflow-hidden group transition-all ${acceptsDrop && !droppedItem ? 'cursor-pointer' : ''}`}
    >
      {/* Tło z upuszczonego pliku */}
      {droppedItem && (
        <>
          {droppedItem.type === 'image' && <img src={droppedItem.url !== '#' ? droppedItem.url : 'https://picsum.photos/400/300'} alt="dropped" className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none" />}
          {droppedItem.type === 'video' && <video src={droppedItem.url !== '#' ? droppedItem.url : undefined} autoPlay muted loop className="absolute inset-0 w-full h-full object-cover opacity-50 pointer-events-none" />}
          
          <button onClick={(e) => { e.stopPropagation(); onRemove?.(); }} className="absolute top-4 right-4 p-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all z-40 shadow-md backdrop-blur-md">
             <X size={14} />
          </button>
        </>
      )}

      {/* Tekst Placeholder */}
      {showPlaceholder && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
          <PenTool className={`${isOver ? 'text-[#0A84FF]' : 'text-slate-300'} mb-2 transition-colors`} size={32} />
          <p className={`text-sm font-medium text-center px-4 ${isOver ? 'text-[#0A84FF]' : 'text-slate-500'} transition-colors`}>{label}</p>
        </div>
      )}

      {/* Prawdziwy, zawsze aktywny Canvas do rysowania */}
      <canvas
        ref={canvasRef}
        onPointerDown={startDrawing}
        onPointerMove={draw}
        onPointerUp={stopDrawing}
        onPointerOut={stopDrawing}
        className="absolute inset-0 w-full h-full z-20 cursor-crosshair touch-none"
      />

      {/* Opcje wyboru kolorów */}
      <div className="absolute bottom-3 left-0 w-full flex justify-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity z-30 pointer-events-auto">
        {['#FFFFFF', '#0A84FF', '#34C759', '#FF3B30'].map((c) => (
          <div 
            key={c}
            onPointerDown={(e) => { e.stopPropagation(); setColor(c); }} 
            className={`w-6 h-6 rounded-full cursor-pointer border-2 shadow-sm transition-transform hover:scale-110 ${color === c ? 'border-white scale-110' : 'border-white/20'}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>
    </div>
  );
};

Workspace.PromptInput = ({ placeholder = 'Wpisz prompt...' }: { placeholder?: string }) => (
  <div className="flex flex-col gap-2">
    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
      Prompt / Instrukcja
    </label>
    <div className="relative group">
      <textarea
        className="w-full h-24 bg-white/80 border border-slate-200 rounded-2xl p-4 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/50 focus:border-[#0A84FF] resize-none transition-all shadow-sm"
        placeholder={placeholder}
      />
      <Sparkles className="absolute bottom-4 right-4 text-[#0A84FF]/60 group-focus-within:text-[#0A84FF] transition-colors pointer-events-none" size={20} />
    </div>
  </div>
);

Workspace.Footer = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-auto pt-4 border-t border-slate-200 flex justify-end shrink-0">
    {children}
  </div>
);

Workspace.Button = ({ label, onClick, icon, isLoading }: { label: string; onClick?: () => void; icon?: React.ReactNode; isLoading?: boolean }) => (
  <button
    onClick={onClick}
    disabled={isLoading}
    className={`flex items-center gap-2 bg-[#0A84FF] hover:bg-[#007AFF] disabled:bg-[#0A84FF]/50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-[#0A84FF]/20 ${isLoading ? 'animate-pulse' : ''}`}
  >
    {isLoading ? <Loader2 size={18} className="animate-spin" /> : icon}
    {isLoading ? 'Generowanie...' : label}
  </button>
);
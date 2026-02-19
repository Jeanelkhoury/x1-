
import React, { useRef, useState } from 'react';

interface ImageLibraryProps {
  images: string[];
  onAdd: (base64: string) => void;
  onDelete: (index: number) => void;
}

export const ImageLibrary: React.FC<ImageLibraryProps> = ({ images, onAdd, onDelete }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onAdd(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageError = (index: number) => {
    setFailedImages(prev => {
      const next = new Set(prev);
      next.add(index);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-slate-400">Brand Image Assets</label>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">High-res Scraped Assets</span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/20 transition-all border border-primary/20"
          >
            <span className="material-symbols-outlined text-sm">upload_file</span>
            Upload Manual
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-800 p-8 text-center bg-slate-900/20">
          <span className="material-symbols-outlined text-4xl text-slate-700 mb-2">image_search</span>
          <p className="text-sm text-slate-500 max-w-[240px]">Use 'Extract DNA' to find public assets or upload your professional branding photos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img, idx) => {
            const isFailed = failedImages.has(idx);
            
            return (
              <div key={idx} className="group relative aspect-square overflow-hidden rounded-xl bg-slate-800 border border-slate-700 shadow-lg ring-1 ring-white/5 transition-all hover:ring-primary/50">
                {!isFailed ? (
                  <img 
                    src={img} 
                    alt={`Asset ${idx}`} 
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    crossOrigin="anonymous"
                    onError={() => handleImageError(idx)}
                  />
                ) : (
                  <div className="flex flex-col h-full w-full items-center justify-center bg-slate-900 p-2 text-center">
                    <span className="material-symbols-outlined text-slate-600 mb-1 text-lg">broken_image</span>
                    <span className="text-[8px] text-slate-500 leading-tight">Access Restricted by Host</span>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100 flex items-end justify-center pb-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        window.open(img, '_blank');
                      }}
                      className="rounded-full bg-slate-700 p-2 text-white hover:bg-slate-600 transition-all shadow-xl hover:scale-110"
                      title="Open Original"
                    >
                      <span className="material-symbols-outlined text-sm">open_in_new</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(idx)}
                      className="rounded-full bg-red-500 p-2 text-white hover:bg-red-600 transition-all shadow-xl hover:scale-110"
                      title="Remove Asset"
                    >
                      <span className="material-symbols-outlined text-sm">delete_forever</span>
                    </button>
                  </div>
                </div>
                
                <div className="absolute top-2 left-2 pointer-events-none">
                  <span className={`bg-black/50 backdrop-blur-md text-[9px] px-1.5 py-0.5 rounded font-mono border border-white/10 ${isFailed ? 'text-red-400' : 'text-slate-300'}`}>
                    {isFailed ? 'BLOCKED' : (img.startsWith('data:') ? 'LOCAL' : 'WEB')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      {failedImages.size > 0 && (
        <div className="rounded-lg bg-amber-900/10 border border-amber-900/20 p-3 flex items-start gap-3">
          <span className="material-symbols-outlined text-amber-500 text-lg">warning</span>
          <p className="text-[11px] text-amber-200/70 leading-relaxed">
            Some assets from the target website have strict "Hotlinking Protection" and cannot be displayed here directly. 
            You can try to <strong className="text-amber-400">upload them manually</strong> by saving them to your device first.
          </p>
        </div>
      )}
    </div>
  );
};

import Image from 'next/image';
import { Plus, Upload, Link as LinkIcon, Trash2, Loader2 } from 'lucide-react';
import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { getAccessToken } from '@/lib/google-auth';
import { uploadBase64ImageToDrive } from '@/lib/drive';

interface VisionItem {
  id: string;
  url: string;
  title: string;
  isUploading?: boolean;
}

export default function StudioBrain() {
  const [images, setImages] = useState<VisionItem[]>([
    { id: '1', url: 'https://picsum.photos/seed/research1/600/600', title: 'Concrete Textures' },
    { id: '2', url: 'https://picsum.photos/seed/research2/600/600', title: 'Light & Shadow' },
    { id: '3', url: 'https://picsum.photos/seed/research3/600/600', title: 'Steel Joints' },
  ]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    // Handle image file drops
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
      e.dataTransfer.clearData();
    } 
    // Handle dropped URLs
    else {
      const url = e.dataTransfer.getData('URL') || e.dataTransfer.getData('text/plain');
      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        addImage(url, 'Pasted Link');
      }
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };
  
  const uploadToDrive = async (file: File, id: string) => {
    try {
      const token = await getAccessToken();
      if (!token) {
        alert("Please connect Google Workspace in the header first to upload to actual Drive.");
        setImages(prev => prev.map(img => img.id === id ? { ...img, isUploading: false } : img));
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64data = reader.result as string;
          const result = await uploadBase64ImageToDrive(token, base64data, file.name);
          
          setImages(prev => prev.map(img => img.id === id ? { 
            ...img, 
            url: `https://drive.google.com/thumbnail?id=${result.id}&sz=w800`,
            isUploading: false 
          } : img));
        } catch (e) {
          console.error(e);
          alert('Upload failed');
          setImages(prev => prev.map(img => img.id === id ? { ...img, isUploading: false } : img));
        }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
      setImages(prev => prev.map(img => img.id === id ? { ...img, isUploading: false } : img));
    }
  };

  const handleFiles = (files: File[]) => {
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const id = Math.random().toString(36).substring(7);
        const url = URL.createObjectURL(file);
        
        setImages(prev => [{
          id,
          url,
          title: file.name.split('.')[0] || 'Local Upload',
          isUploading: true
        }, ...prev]);
        
        // Asynchronously upload to Google Drive
        uploadToDrive(file, id);
      }
    });
  };

  const addImage = (url: string, title: string) => {
    setImages(prev => [{
      id: Math.random().toString(36).substring(7),
      url,
      title
    }, ...prev]);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput) {
      addImage(urlInput, 'Web Reference');
      setUrlInput('');
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
  };

  return (
    <div className="p-grid-margin pt-stack-xl flex flex-col justify-start items-center w-full min-h-full grid-bg">
      <div className="w-full max-w-[1200px] grid grid-cols-1 md:grid-cols-8 gap-0 border-2 border-primary bg-primary relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        
        {/* Header Area */}
        <div className="md:col-span-8 bg-surface p-stack-lg border-b-2 border-primary relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end group">
          <div className="absolute top-0 right-0 p-8 opacity-[0.02] font-display text-9xl leading-none font-bold -z-10 group-hover:opacity-10 transition-opacity">01</div>
          <div>
            <h2 className="font-sans text-[11px] font-bold tracking-widest text-secondary mb-4 uppercase">Studio Brain</h2>
            <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tighter uppercase mb-2">Strategy & Vision</h1>
          </div>
          <div className="mt-6 md:mt-0 font-display text-[13px] font-bold text-on-surface-variant uppercase tracking-widest">
            Last Updated: 2024.10.24 // Rev. 3
          </div>
        </div>

        {/* Text Block */}
        <div className="md:col-span-6 bg-surface p-stack-lg border-b-2 md:border-b-0 md:border-r-2 border-primary relative z-10 flex flex-col justify-center">
          <div className="max-w-prose">
            <p className="font-sans text-lg md:text-xl leading-relaxed mb-6 text-primary font-medium">
              The architectural approach to spatial design requires an uncompromising adherence to structural honesty. We are shifting focus towards raw materials—concrete, steel, and unpolished glass.
            </p>
            <p className="font-sans text-base leading-relaxed text-on-surface-variant">
              Our primary objective is to strip away the superfluous. <span className="text-secondary font-bold">#Brutalism</span> <span className="text-secondary font-bold">#SpatialDesign</span>
            </p>
          </div>
        </div>

        {/* Meta Sidebar */}
        <div className="md:col-span-2 bg-surface p-stack-md border-primary relative z-10 flex flex-col gap-6">
          <div>
            <div className="font-sans text-[10px] font-bold tracking-widest uppercase text-on-surface-variant border-b-2 border-primary pb-2 mb-3">Status</div>
            <div className="font-display text-sm font-bold text-primary uppercase">Active Phase</div>
          </div>
          <div>
            <div className="font-sans text-[10px] font-bold tracking-widest uppercase text-on-surface-variant border-b-2 border-primary pb-2 mb-3">Contributors</div>
            <ul className="font-display text-sm font-bold space-y-2 text-primary list-none p-0 m-0 uppercase tracking-wide">
              <li>01. E. Tyrell</li>
              <li>02. J. Deckard</li>
            </ul>
          </div>
        </div>

        {/* Notes (Pink) */}
        <div className="md:col-span-8 bg-accent-pink p-stack-lg border-t-2 border-primary relative z-10">
          <div className="flex flex-col md:flex-row gap-stack-lg border-l-4 border-primary pl-4 md:pl-8">
            <div className="w-full md:w-1/4 pr-0 md:pr-stack-md flex flex-col justify-between">
              <h3 className="font-display text-3xl font-bold mb-6 md:mb-0 uppercase tracking-tight">Field Notes</h3>
              <button className="border-2 border-primary bg-surface px-4 py-4 font-sans text-[11px] font-bold tracking-widest uppercase hover:bg-primary hover:text-surface transition-colors w-full text-left flex justify-between items-center rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1">
                Add Note <Plus size={18} />
              </button>
            </div>
            <div className="w-full md:w-3/4 grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map(i => (
                <div key={i} className="bg-surface p-6 border-2 border-primary shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 transition-all cursor-pointer">
                  <div className="font-display text-[11px] font-bold tracking-widest text-on-surface-variant mb-4 uppercase">Note 00{i}</div>
                  <p className="font-sans text-sm text-primary mb-6 leading-relaxed font-medium">
                    {i === 1 ? 'Analyze the structural integrity of exposed I-beams in the context of residential living spaces.' : 'Investigate lighting solutions that emphasize the texture of raw concrete without softening the edges.'}
                  </p>
                  <div className="text-secondary font-display text-[11px] font-bold uppercase tracking-widest">#{i === 1 ? 'Structure' : 'Lighting'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vision Board Workspace */}
        <div 
          className={`md:col-span-8 bg-surface p-stack-lg border-t-2 border-primary relative z-10 transition-colors duration-300 ${isDragOver ? 'bg-secondary/10' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isDragOver && (
            <div className="absolute inset-0 z-50 border-4 border-dashed border-secondary bg-surface/50 backdrop-blur-sm flex items-center justify-center">
              <div className="font-display text-4xl font-bold uppercase text-secondary tracking-tighter">Drop to Canvas</div>
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b-2 border-primary pb-4">
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight">Vision Board</h3>
            
            <div className="flex flex-col sm:flex-row gap-4 mt-4 md:mt-0 w-full md:w-auto">
              <form onSubmit={handleUrlSubmit} className="flex flex-1 sm:flex-none relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-primary">
                  <LinkIcon size={16} />
                </div>
                <input 
                  type="url" 
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste URL..." 
                  className="pl-10 pr-4 py-2 border-2 border-primary bg-surface w-full sm:w-64 font-sans text-xs focus:outline-none focus:ring-2 focus:ring-secondary/50 placeholder:text-on-surface-variant/50"
                  required
                />
                <button type="submit" className="px-4 py-2 bg-primary text-surface font-sans text-[10px] font-bold uppercase tracking-widest border-2 border-primary border-l-0 hover:bg-secondary hover:border-secondary transition-colors">
                  Add
                </button>
              </form>
              
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-4 py-2 border-2 border-primary bg-surface font-sans text-[10px] font-bold uppercase tracking-widest hover:bg-primary hover:text-surface transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-1 active:translate-y-1"
              >
                <Upload size={16} /> Upload Device
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileInput} 
                className="hidden" 
                accept="image/*" 
                multiple 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-stack-md relative min-h-[200px]">
            {images.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center p-12 border-2 border-dashed border-primary">
                <Upload size={48} className="text-on-surface-variant/50 mb-4" />
                <p className="font-sans text-sm font-bold text-on-surface-variant uppercase tracking-widest text-center">
                  Drag & Drop Images Here<br/>or Paste a URL
                </p>
              </div>
            ) : (
              images.map(img => (
                <div key={img.id} className={`border-2 border-primary relative group overflow-hidden bg-primary shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:translate-x-1 hover:translate-y-1 transition-all ${img.isUploading ? 'opacity-70' : ''}`}>
                  <div className="relative aspect-square w-full">
                    {img.isUploading && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-primary/20 backdrop-blur-sm">
                        <Loader2 className="animate-spin text-surface w-10 h-10" />
                      </div>
                    )}
                    <Image 
                      src={img.url}
                      alt={img.title}
                      fill
                      className="object-cover grayscale group-hover:grayscale-0 transition-all duration-700 opacity-90 group-hover:opacity-100 scale-100 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                      unoptimized={img.url.startsWith('blob:') || img.url.startsWith('data:') || img.url.includes('drive.google.com')}
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-full flex justify-between items-center p-4 translate-y-[101%] group-hover:translate-y-0 transition-transform duration-300">
                    <span className="text-surface font-display text-[11px] font-bold tracking-widest uppercase">
                      Ref: {img.title}
                    </span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeImage(img.id); }}
                      className="text-surface hover:text-secondary bg-primary border-2 border-transparent hover:border-secondary p-2 transition-colors rounded-full"
                      aria-label="Delete image"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
      
      <div className="h-stack-xl w-full" />
    </div>
  )
}

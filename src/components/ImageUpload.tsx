import { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  onImageLoad: (imageData: ImageData, canvas: HTMLCanvasElement, file: File) => void;
  accept?: string;
  className?: string;
}

export function ImageUpload({ onImageLoad, accept = 'image/*', className }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          setPreview(canvas.toDataURL('image/png'));
          setFileName(file.name);
          onImageLoad(imageData, canvas, file);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, [onImageLoad]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const clearImage = useCallback(() => {
    setPreview(null);
    setFileName('');
  }, []);

  return (
    <div className={cn("relative", className)}>
      {preview ? (
        <div className="relative github-card p-4">
          <button
            onClick={clearImage}
            className="absolute top-2 right-2 p-1 rounded-md bg-secondary hover:bg-destructive hover:text-destructive-foreground transition-colors"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-3 mb-3">
            <ImageIcon className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium truncate">{fileName}</span>
          </div>
          <img
            src={preview}
            alt="Preview"
            className="max-h-64 w-full object-contain rounded-md bg-muted/30"
          />
        </div>
      ) : (
        <label
          className={cn(
            "upload-zone flex flex-col items-center justify-center min-h-[200px]",
            isDragging && "active"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileSelect}
            className="hidden"
          />
          <Upload className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground mb-1">
            Drop an image here or click to upload
          </p>
          <p className="text-xs text-muted-foreground">
            PNG, JPG, or BMP supported
          </p>
        </label>
      )}
    </div>
  );
}

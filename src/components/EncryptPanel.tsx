import { useState, useCallback } from 'react';
import { Lock, Download, AlertCircle } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { MethodSelector } from './MethodSelector';
import { encodeMessage, calculateCapacity, type SteganographyMethod } from '@/lib/steganography';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export function EncryptPanel() {
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [isPNG, setIsPNG] = useState(true);
  const [message, setMessage] = useState('');
  const [method, setMethod] = useState<SteganographyMethod>('lsb');
  const [encodedImageUrl, setEncodedImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageLoad = useCallback((data: ImageData, cvs: HTMLCanvasElement, file: File) => {
    setImageData(data);
    setCanvas(cvs);
    setIsPNG(file.type === 'image/png');
    setEncodedImageUrl(null);
    setError(null);
  }, []);

  const handleEncode = useCallback(() => {
    if (!imageData || !canvas || !message.trim()) {
      setError('Please upload an image and enter a message');
      return;
    }

    const capacity = calculateCapacity(imageData.width, imageData.height, method);
    if (message.length > capacity - 10) { // Reserve space for delimiter
      setError(`Message too long. Maximum ${capacity - 10} characters for this method.`);
      return;
    }

    setIsProcessing(true);
    setError(null);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      try {
        const encodedData = encodeMessage(imageData, message, method);
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.putImageData(encodedData, 0, 0);
          const url = canvas.toDataURL('image/png');
          setEncodedImageUrl(url);
        }
      } catch (err) {
        setError('Failed to encode message. Please try again.');
        console.error(err);
      } finally {
        setIsProcessing(false);
      }
    }, 100);
  }, [imageData, canvas, message, method]);

  const handleDownload = useCallback(() => {
    if (!encodedImageUrl) return;

    const link = document.createElement('a');
    link.download = 'encoded-image.png';
    link.href = encodedImageUrl;
    link.click();
  }, [encodedImageUrl]);

  const capacity = imageData ? calculateCapacity(imageData.width, imageData.height, method) - 10 : 0;
  const messageLength = message.length;
  const isOverCapacity = messageLength > capacity && capacity > 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-foreground mb-3">1. Upload Image</h3>
        <ImageUpload onImageLoad={handleImageLoad} />
      </div>

      {imageData && (
        <>
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">2. Select Method</h3>
            <MethodSelector selected={method} onSelect={setMethod} isPNG={isPNG} />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-foreground">3. Enter Secret Message</h3>
              <span className={`text-xs ${isOverCapacity ? 'text-destructive' : 'text-muted-foreground'}`}>
                {messageLength} / {capacity} characters
              </span>
            </div>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter the message you want to hide..."
              className="github-input min-h-[120px] resize-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button
              onClick={handleEncode}
              disabled={!message.trim() || isProcessing || isOverCapacity}
              className="flex-1"
            >
              <Lock className="h-4 w-4 mr-2" />
              {isProcessing ? 'Encoding...' : 'Encode Message'}
            </Button>
            
            {encodedImageUrl && (
              <Button onClick={handleDownload} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            )}
          </div>

          {encodedImageUrl && (
            <div className="github-card p-4">
              <p className="text-sm font-medium text-success mb-3">
                ✓ Message encoded successfully!
              </p>
              <img
                src={encodedImageUrl}
                alt="Encoded"
                className="max-h-48 w-full object-contain rounded-md bg-muted/30"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

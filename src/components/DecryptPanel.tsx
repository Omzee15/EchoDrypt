import { useState, useCallback } from 'react';
import { Unlock, Copy, CheckCircle, XCircle } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { decodeAllMethods, isValidResult, METHODS, type SteganographyMethod } from '@/lib/steganography';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DecryptionResult {
  method: SteganographyMethod;
  name: string;
  result: string;
  isValid: boolean;
}

export function DecryptPanel() {
  const [imageData, setImageData] = useState<ImageData | null>(null);
  const [results, setResults] = useState<DecryptionResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasDecrypted, setHasDecrypted] = useState(false);
  const [copiedMethod, setCopiedMethod] = useState<SteganographyMethod | null>(null);

  const handleImageLoad = useCallback((data: ImageData) => {
    setImageData(data);
    setResults([]);
    setHasDecrypted(false);
  }, []);

  const handleDecrypt = useCallback(() => {
    if (!imageData) return;

    setIsProcessing(true);

    setTimeout(() => {
      const decoded = decodeAllMethods(imageData);
      
      const formattedResults: DecryptionResult[] = METHODS.map((method) => ({
        method: method.id,
        name: method.name,
        result: decoded[method.id],
        isValid: isValidResult(decoded[method.id]),
      }));

      setResults(formattedResults);
      setHasDecrypted(true);
      setIsProcessing(false);
    }, 100);
  }, [imageData]);

  const handleCopy = useCallback(async (text: string, method: SteganographyMethod) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMethod(method);
      setTimeout(() => setCopiedMethod(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, []);

  const validResults = results.filter((r) => r.isValid);
  const invalidResults = results.filter((r) => !r.isValid);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-foreground mb-3">1. Upload Encoded Image</h3>
        <ImageUpload onImageLoad={handleImageLoad} />
      </div>

      {imageData && !hasDecrypted && (
        <Button
          onClick={handleDecrypt}
          disabled={isProcessing}
          className="w-full"
        >
          <Unlock className="h-4 w-4 mr-2" />
          {isProcessing ? 'Decrypting...' : 'Run All Decryption Methods'}
        </Button>
      )}

      {hasDecrypted && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-foreground">Decryption Results</h3>
            <span className="text-xs text-muted-foreground">
              {validResults.length} potential match{validResults.length !== 1 ? 'es' : ''}
            </span>
          </div>

          {validResults.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-success font-medium flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Likely messages found:
              </p>
              {validResults.map((r) => (
                <div key={r.method} className="result-card">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-foreground">{r.name}</span>
                    <button
                      onClick={() => handleCopy(r.result, r.method)}
                      className="text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      {copiedMethod === r.method ? (
                        <>
                          <CheckCircle className="h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="bg-card border border-border rounded p-3">
                    <p className="text-sm text-foreground whitespace-pre-wrap break-words font-mono">
                      {r.result.slice(0, 500)}
                      {r.result.length > 500 && '...'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {invalidResults.length > 0 && (
            <div className="space-y-3">
              <button
                className="text-xs text-muted-foreground flex items-center gap-1 hover:text-foreground transition-colors"
                onClick={() => {
                  const el = document.getElementById('invalid-results');
                  if (el) el.classList.toggle('hidden');
                }}
              >
                <XCircle className="h-3 w-3" />
                {invalidResults.length} method{invalidResults.length !== 1 ? 's' : ''} returned no valid message
                <span className="text-xs">(click to toggle)</span>
              </button>
              <div id="invalid-results" className="hidden space-y-2">
                {invalidResults.map((r) => (
                  <div key={r.method} className={cn("result-card opacity-60")}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-muted-foreground">{r.name}</span>
                    </div>
                    <div className="bg-muted/50 rounded p-2">
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {r.result ? `${r.result.slice(0, 50)}...` : '(empty)'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Button
            onClick={() => {
              setResults([]);
              setHasDecrypted(false);
            }}
            variant="outline"
            className="w-full"
          >
            Try Another Image
          </Button>
        </div>
      )}
    </div>
  );
}

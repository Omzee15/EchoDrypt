import { useState } from 'react';
import { Lock, Unlock, Github, Info } from 'lucide-react';
import { EncryptPanel } from '@/components/EncryptPanel';
import { DecryptPanel } from '@/components/DecryptPanel';
import { cn } from '@/lib/utils';

type TabType = 'encrypt' | 'decrypt';

const Index = () => {
  const [activeTab, setActiveTab] = useState<TabType>('encrypt');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-md bg-primary/10">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Steganography Tool</h1>
                <p className="text-xs text-muted-foreground">Hide & reveal secret messages in images</p>
              </div>
            </div>
            <a
              href="https://github.com/Omzee15/EchoDrypt"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-md hover:bg-secondary transition-colors"
              aria-label="GitHub"
            >
              <Github className="h-5 w-5 text-muted-foreground" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Info Banner */}
        <div className="github-card p-4 mb-6">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-foreground mb-1">
                <strong>What is steganography?</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                Steganography is the practice of hiding secret information within ordinary, non-secret data (like images). 
                Unlike encryption which makes data unreadable, steganography conceals the existence of the secret message entirely.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-border mb-6">
          <button
            onClick={() => setActiveTab('encrypt')}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === 'encrypt'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Lock className="h-4 w-4" />
            Encrypt
          </button>
          <button
            onClick={() => setActiveTab('decrypt')}
            className={cn(
              "flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
              activeTab === 'decrypt'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Unlock className="h-4 w-4" />
            Decrypt
          </button>
        </div>

        {/* Tab Content */}
        <div className="github-card p-6">
          {activeTab === 'encrypt' ? <EncryptPanel /> : <DecryptPanel />}
        </div>

        {/* Methods Overview */}
        <div className="mt-8">
          <h2 className="text-sm font-medium text-foreground mb-4">Supported Methods</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="github-card p-4">
              <h3 className="text-sm font-medium text-foreground mb-1">LSB (Least Significant Bit)</h3>
              <p className="text-xs text-muted-foreground">
                The most common technique. Hides data by replacing the least significant bit of each pixel's red channel value.
              </p>
            </div>
            <div className="github-card p-4">
              <h3 className="text-sm font-medium text-foreground mb-1">LSB RGB</h3>
              <p className="text-xs text-muted-foreground">
                Uses all three color channels (Red, Green, Blue) to store more data per pixel, increasing capacity by 3x.
              </p>
            </div>
            <div className="github-card p-4">
              <h3 className="text-sm font-medium text-foreground mb-1">Alpha Channel</h3>
              <p className="text-xs text-muted-foreground">
                Hides data in the transparency channel of PNG images. Requires images that support alpha transparency.
              </p>
            </div>
            <div className="github-card p-4">
              <h3 className="text-sm font-medium text-foreground mb-1">Bit Pattern</h3>
              <p className="text-xs text-muted-foreground">
                Distributes data across pixels using an alternating pattern through RGB channels for better concealment.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <p className="text-xs text-muted-foreground text-center">
            All processing happens locally in your browser. No images or messages are uploaded to any server.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;

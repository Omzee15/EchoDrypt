import { METHODS, type SteganographyMethod } from '@/lib/steganography';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface MethodSelectorProps {
  selected: SteganographyMethod;
  onSelect: (method: SteganographyMethod) => void;
  isPNG?: boolean;
}

export function MethodSelector({ selected, onSelect, isPNG = true }: MethodSelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {METHODS.map((method) => {
        const isDisabled = method.requiresAlpha && !isPNG;
        const isSelected = selected === method.id;
        
        return (
          <button
            key={method.id}
            onClick={() => !isDisabled && onSelect(method.id)}
            disabled={isDisabled}
            className={cn(
              "method-card text-left relative",
              isSelected && "selected",
              isDisabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {isSelected && (
              <div className="absolute top-3 right-3">
                <Check className="h-4 w-4 text-primary" />
              </div>
            )}
            <h4 className="font-medium text-sm text-foreground mb-1">
              {method.name}
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {method.description}
            </p>
            {isDisabled && (
              <p className="text-xs text-warning mt-2">
                Requires PNG format
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}

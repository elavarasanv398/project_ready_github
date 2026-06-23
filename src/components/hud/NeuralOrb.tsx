import React from 'react';
import { cn } from '@/lib/utils';

interface NeuralOrbProps {
  isListening?: boolean;
  isProcessing?: boolean;
  className?: string;
}

export function NeuralOrb({ isListening, isProcessing, className }: NeuralOrbProps) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {/* Background Rings */}
      <div className="absolute w-[300px] h-[300px] border border-primary/10 rounded-full animate-spin-slow" />
      <div className="absolute w-[260px] h-[260px] border border-primary/20 rounded-full animate-spin-reverse border-dashed" />
      
      {/* Hexagonal Structure (Simplified as circles for performance/cleanliness) */}
      <div className="absolute w-[200px] h-[200px] border-2 border-primary/30 rounded-full flex items-center justify-center">
        <div className="w-[180px] h-[180px] border border-primary/10 rounded-full border-t-primary/60 animate-spin-slow" />
      </div>

      {/* Main Core Orb */}
      <div 
        className={cn(
          "w-32 h-32 rounded-full flex items-center justify-center relative transition-all duration-500",
          isListening ? "scale-110" : "scale-100",
          isProcessing ? "animate-pulse-glow" : ""
        )}
      >
        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl orb-glow" />
        <div className="w-full h-full bg-primary/10 border-2 border-primary rounded-full flex items-center justify-center relative z-10 overflow-hidden">
          {/* Internal visualizer effect */}
          <div className="flex items-end gap-1 px-4 h-12">
            {[...Array(5)].map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "w-1 bg-primary rounded-full transition-all duration-150",
                  isListening ? "animate-bounce" : "h-1 opacity-40"
                )}
                style={{ 
                  animationDelay: `${i * 0.1}s`,
                  height: isListening ? `${20 + Math.random() * 60}%` : '4px' 
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Outer Status Text */}
      <div className="absolute -bottom-16 flex flex-col items-center">
        <span className="font-ui text-xs tracking-[0.3em] text-primary/60 uppercase">System Status</span>
        <span className={cn(
          "font-headline text-lg tracking-widest mt-1 text-shadow-cyan",
          isListening ? "text-primary" : "text-primary/40"
        )}>
          {isListening ? "LISTENING..." : isProcessing ? "PROCESSING..." : "IDLE"}
        </span>
      </div>
    </div>
  );
}

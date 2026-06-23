import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Message } from '@/ai/flows/contextual-conversation-memory-flow';
import { cn } from '@/lib/utils';

interface ChatOverlayProps {
  messages: Message[];
}

export function ChatOverlay({ messages }: ChatOverlayProps) {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="fixed bottom-32 left-8 w-[400px] h-[300px] z-30 pointer-events-auto">
      <div className="h-full flex flex-col bg-background/40 backdrop-blur-md border border-primary/20 rounded-lg overflow-hidden relative">
        {/* HUD Border Accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary" />
        
        <div className="bg-primary/10 px-4 py-2 border-b border-primary/20 flex justify-between items-center">
          <span className="font-ui text-xs font-semibold text-primary uppercase tracking-widest">Neural Link Logs</span>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
          </div>
        </div>

        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="flex flex-col gap-4">
            {messages.length === 0 && (
              <div className="text-primary/20 font-ui text-sm italic py-8 text-center uppercase tracking-widest">
                Waiting for interaction...
              </div>
            )}
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex flex-col max-w-[85%]",
                  msg.role === 'user' ? "ml-auto items-end" : "items-start"
                )}
              >
                <span className="text-[10px] font-ui text-primary/40 uppercase tracking-tighter mb-1">
                  {msg.role === 'user' ? 'Operator' : 'SOFIYA'}
                </span>
                <div className={cn(
                  "px-3 py-2 rounded-lg text-sm font-ui border relative",
                  msg.role === 'user' 
                    ? "bg-primary/10 border-primary text-primary" 
                    : "bg-background border-primary/40 text-primary/80"
                )}>
                  {msg.content}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

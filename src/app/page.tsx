"use client";

import React, { useState, useEffect, useRef } from 'react';
import { NeuralOrb } from '@/components/hud/NeuralOrb';
import { StatusStrip } from '@/components/hud/StatusStrip';
import { ChatOverlay } from '@/components/chat/ChatOverlay';
import { QuickNav } from '@/components/navigation/QuickNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mic, Send, Languages } from 'lucide-react';
import { intelligentConversationalAssistant } from '@/ai/flows/intelligent-conversational-assistant';
import { Message } from '@/ai/flows/contextual-conversation-memory-flow';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState<'en' | 'ta'>('en');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { toast } = useToast();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleInteraction = async (text: string) => {
    if (!text.trim()) return;
    
    setIsProcessing(true);
    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    try {
      const result = await intelligentConversationalAssistant({
        queryText: text,
        languageCode: language
      });

      const aiMessage: Message = { role: 'model', content: result.responseText };
      setMessages(prev => [...prev, aiMessage]);

      // Handle Audio Response
      if (result.audioDataUri) {
        if (audioRef.current) {
          audioRef.current.src = result.audioDataUri;
          audioRef.current.play();
        }
      }

    } catch (error) {
      console.error(error);
      toast({
        title: "Link Error",
        description: "Failed to process neural signal. Retry command.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ta' : 'en');
    toast({
      description: `Language synced to ${language === 'en' ? 'Tamil' : 'English'}`,
    });
  };

  return (
    <main className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-4">
      <StatusStrip />
      <QuickNav />
      <ChatOverlay messages={messages} />

      <audio ref={audioRef} className="hidden" />

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col items-center">
        <NeuralOrb isListening={isListening} isProcessing={isProcessing} />
      </div>

      {/* Hexagonal Background Grid Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-5">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
          {[...Array(200)].map((_, i) => (
            <div key={i} className="aspect-square border border-primary/20 rotate-45 scale-75" />
          ))}
        </div>
      </div>

      {/* Input Console */}
      <div className="fixed bottom-8 w-full max-w-2xl px-4 z-40">
        <div className="relative flex items-center gap-2 bg-background/60 backdrop-blur-xl p-2 border border-primary/30 rounded-2xl shadow-[0_0_30px_rgba(0,212,255,0.1)]">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleLanguage}
            className="text-primary hover:bg-primary/20"
          >
            <Languages className="w-5 h-5" />
            <span className="sr-only">Toggle Language</span>
          </Button>
          
          <Input 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleInteraction(inputText)}
            placeholder={`ENTER COMMAND [${language.toUpperCase()}]...`}
            className="flex-1 bg-transparent border-none text-primary placeholder:text-primary/30 font-ui focus-visible:ring-0 text-lg uppercase tracking-wider"
          />

          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setIsListening(!isListening)}
            className={cn(
              "transition-all duration-300",
              isListening ? "bg-red-500/20 text-red-500 animate-pulse" : "text-primary hover:bg-primary/20"
            )}
          >
            <Mic className="w-6 h-6" />
          </Button>

          <Button 
            size="icon"
            onClick={() => handleInteraction(inputText)}
            disabled={!inputText.trim() || isProcessing}
            className="bg-primary hover:bg-primary/80 text-background"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        
        {/* Floating Orb hint */}
        <div className="flex justify-center mt-4">
          <div className="flex gap-4 items-center px-4 py-1 border border-primary/20 rounded-full bg-background/20 backdrop-blur-sm">
            <span className="text-[10px] font-ui text-primary/40 tracking-[0.2em] uppercase">Multi-Model Routing Active: Gemini-Flash-2.5</span>
            <div className="h-3 w-[1px] bg-primary/20" />
            <span className="text-[10px] font-ui text-primary/40 tracking-[0.2em] uppercase">Context Depth: 128k</span>
          </div>
        </div>
      </div>
    </main>
  );
}

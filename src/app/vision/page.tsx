"use client";

import React, { useState, useRef } from 'react';
import { StatusStrip } from '@/components/hud/StatusStrip';
import { QuickNav } from '@/components/navigation/QuickNav';
import { Button } from '@/components/ui/button';
import { Camera, Scan, RefreshCw, Eye, MessageSquareCode } from 'lucide-react';
import { visualEnvironmentAnalysis } from '@/ai/flows/visual-environment-analysis-flow';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

export default function VisionPage() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (err) {
      toast({ variant: "destructive", title: "Optical Link Failed", description: "Camera access denied." });
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsCapturing(true);
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0);
    
    const dataUri = canvas.toDataURL('image/jpeg');
    setPhoto(dataUri);

    try {
      const result = await visualEnvironmentAnalysis({ photoDataUri: dataUri });
      setLastAnalysis(result.interpretation);
      toast({ title: "Analysis Complete", description: "Scene interpreted by SOFIYA vision engine." });
    } catch (error) {
      toast({ variant: "destructive", title: "Vision Processing Error", description: "Could not decode neural visual data." });
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-background overflow-hidden flex flex-col">
      <StatusStrip />
      <QuickNav />

      {/* Main Vision Interface */}
      <div className="flex-1 flex flex-col md:flex-row p-4 gap-4 mt-16 pb-24 h-full">
        {/* Viewfinder */}
        <div className="flex-1 relative bg-black/40 rounded-3xl border border-primary/20 overflow-hidden">
          {!stream ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
              <div className="w-24 h-24 rounded-full border border-primary/40 flex items-center justify-center animate-pulse">
                <Camera className="w-10 h-10 text-primary/40" />
              </div>
              <Button onClick={startCamera} className="bg-primary text-background font-headline px-8">
                INITIATE OPTICAL LINK
              </Button>
            </div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover grayscale brightness-125 contrast-125"
              />
              {/* Scanline HUD Effect */}
              <div className="absolute inset-0 pointer-events-none border-2 border-primary/20 m-4 rounded-xl overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-primary/40 animate-[scan_3s_linear_infinite]" />
                <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 pointer-events-none opacity-20">
                  {[...Array(16)].map((_, i) => (
                    <div key={i} className="border border-primary/30" />
                  ))}
                </div>
              </div>

              {/* Viewfinder controls */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6">
                 <Button 
                   size="lg" 
                   onClick={captureAndAnalyze} 
                   disabled={isCapturing}
                   className="w-20 h-20 rounded-full bg-primary hover:bg-primary/80 text-background shadow-[0_0_20px_rgba(0,212,255,0.6)]"
                 >
                   {isCapturing ? <RefreshCw className="w-8 h-8 animate-spin" /> : <Scan className="w-8 h-8" />}
                 </Button>
              </div>
            </>
          )}
        </div>

        {/* Intelligence Sidebar */}
        <div className="w-full md:w-[400px] flex flex-col gap-4">
          <div className="bg-background/40 border border-primary/20 rounded-2xl p-6 h-full backdrop-blur-md overflow-auto">
            <div className="flex items-center gap-2 mb-4 border-b border-primary/20 pb-2">
              <Eye className="w-5 h-5 text-primary" />
              <h3 className="font-headline text-lg text-primary tracking-widest">Vision Output</h3>
            </div>
            
            {lastAnalysis ? (
              <div className="space-y-6">
                 {photo && (
                   <div className="relative aspect-video rounded-lg overflow-hidden border border-primary/30">
                     <Image src={photo} alt="Last capture" fill className="object-cover" />
                   </div>
                 )}
                 <div className="space-y-2">
                   <span className="font-ui text-[10px] text-primary/40 uppercase tracking-widest">Neural Interpretation</span>
                   <p className="text-primary font-ui leading-relaxed text-sm bg-primary/5 p-4 rounded-lg border border-primary/10">
                     {lastAnalysis}
                   </p>
                 </div>
                 <Button className="w-full bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 uppercase font-ui tracking-widest">
                   <MessageSquareCode className="w-4 h-4 mr-2" /> Link to Chat
                 </Button>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-primary/20 font-ui italic uppercase text-xs text-center">
                 Awaiting environment scan...
              </div>
            )}
          </div>
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />

      <style jsx global>{`
        @keyframes scan {
          from { transform: translateY(-100%); }
          to { transform: translateY(1000%); }
        }
      `}</style>
    </main>
  );
}

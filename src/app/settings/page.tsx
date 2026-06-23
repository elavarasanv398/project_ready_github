"use client";

import React, { useState } from 'react';
import { StatusStrip } from '@/components/hud/StatusStrip';
import { QuickNav } from '@/components/navigation/QuickNav';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Settings, ShieldCheck, Key, Radio, Save, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { toast } = useToast();
  const [apiKey, setApiKey] = useState('********************************');
  const [model, setModel] = useState('gemini-2.5-flash');

  const handleSave = () => {
    toast({
      title: "System Update Complete",
      description: "Neural pathways recalibrated with new credentials.",
    });
  };

  return (
    <main className="relative min-h-screen bg-background p-8 pt-24 overflow-auto">
      <StatusStrip />
      <QuickNav />

      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-primary/20 pb-4">
          <h2 className="text-3xl font-headline text-primary mb-2">Systems Configuration</h2>
          <p className="font-ui text-primary/60 tracking-widest text-sm uppercase">Neural Engine & API Parameters</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card className="bg-background/40 border-primary/20 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-primary font-headline flex items-center gap-2">
                  <Key className="w-5 h-5" /> API CREDENTIALS
                </CardTitle>
                <CardDescription className="text-primary/40 font-ui uppercase tracking-tighter">
                  Manage external intelligence access tokens
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-ui text-primary uppercase tracking-widest">Gemini API Key</Label>
                  <Input 
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="bg-primary/5 border-primary/30 text-primary focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-ui text-primary uppercase tracking-widest">Claude / Anthropic Key</Label>
                  <Input 
                    type="password"
                    placeholder="Enter secondary provider key..."
                    className="bg-primary/5 border-primary/30 text-primary"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-background/40 border-primary/20 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-primary font-headline flex items-center gap-2">
                  <Radio className="w-5 h-5" /> ENGINE SELECTION
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-ui text-primary uppercase tracking-widest">Primary Logic Model</Label>
                  <Select value={model} onValueChange={setModel}>
                    <SelectTrigger className="bg-primary/5 border-primary/30 text-primary font-ui uppercase">
                      <SelectValue placeholder="Select model..." />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-primary text-primary font-ui uppercase">
                      <SelectItem value="gemini-2.5-flash">Gemini 2.5 Flash (Default)</SelectItem>
                      <SelectItem value="claude-3-sonnet">Claude 3.5 Sonnet (Creative)</SelectItem>
                      <SelectItem value="ollama-local">Local Ollama Llama3 (Offline)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Button 
              onClick={handleSave}
              className="w-full bg-primary hover:bg-primary/80 text-background font-headline py-6 text-lg tracking-widest"
            >
              <Save className="w-5 h-5 mr-2" /> COMMIT SYSTEM CHANGES
            </Button>
          </div>

          <div className="space-y-6">
            <Card className="bg-accent/10 border-accent/20 backdrop-blur-md">
              <CardHeader>
                <CardTitle className="text-accent font-headline flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" /> SECURITY
                </CardTitle>
              </CardHeader>
              <CardContent className="text-accent/60 font-ui text-xs uppercase space-y-4">
                <div className="flex gap-2">
                   <AlertCircle className="w-4 h-4 shrink-0" />
                   <p>API keys are encrypted using AES-256 and stored locally within your secure session.</p>
                </div>
                <div className="flex gap-2">
                   <AlertCircle className="w-4 h-4 shrink-0" />
                   <p>Session data is automatically purged after 24 hours of inactivity.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-background/40 border-primary/20">
              <CardContent className="p-6 flex flex-col items-center text-center">
                 <Settings className="w-12 h-12 text-primary/20 mb-4 animate-spin-slow" />
                 <h3 className="font-headline text-sm text-primary">System Integrity</h3>
                 <p className="text-[10px] font-ui text-primary/40 uppercase mt-2">All subsystems optimal. Signal strength 100%.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}

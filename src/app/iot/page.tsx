"use client";

import React, { useState } from 'react';
import { StatusStrip } from '@/components/hud/StatusStrip';
import { QuickNav } from '@/components/navigation/QuickNav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Cpu, Lightbulb, Thermometer, ShieldAlert, Music, Power } from 'lucide-react';
import { voiceControlledIoT } from '@/ai/flows/voice-controlled-iot-flow';
import { useToast } from '@/hooks/use-toast';

export default function IoTPage() {
  const { toast } = useToast();
  const [nodes, setNodes] = useState([
    { id: 'living_room_light', name: 'LIVING ROOM LIGHTS', type: 'light', status: true, value: 80 },
    { id: 'front_door_lock', name: 'SECURE LINK: DOOR', type: 'security', status: true, value: 0 },
    { id: 'thermostat', name: 'THERMAL SYNC', type: 'temp', status: true, value: 22 },
    { id: 'speaker', name: 'NEURAL AUDIO BOX', type: 'media', status: false, value: 45 },
  ]);

  const handleDeviceAction = async (deviceId: string, command: string) => {
    try {
      const result = await voiceControlledIoT({ commandText: `${command} ${deviceId}` });
      if (result.status === 'success') {
        setNodes(prev => prev.map(n => n.id === deviceId ? { ...n, status: !n.status } : n));
        toast({ title: "Nexus Link Successful", description: result.message });
      } else {
        toast({ variant: "destructive", title: "Nexus Error", description: result.message });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Communication Failure", description: "Node unreachable." });
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'light': return <Lightbulb className="w-5 h-5 text-primary" />;
      case 'security': return <ShieldAlert className="w-5 h-5 text-accent" />;
      case 'temp': return <Thermometer className="w-5 h-5 text-green-500" />;
      case 'media': return <Music className="w-5 h-5 text-primary" />;
      default: return <Cpu className="w-5 h-5" />;
    }
  };

  return (
    <main className="relative min-h-screen bg-background p-8 pt-24 overflow-auto">
      <StatusStrip />
      <QuickNav />

      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-end border-b border-primary/20 pb-4">
          <div>
            <h2 className="text-3xl font-headline text-primary mb-2">Nexus IoT Controller</h2>
            <p className="font-ui text-primary/60 tracking-widest text-sm uppercase">Active Hardware Mesh Status</p>
          </div>
          <div className="bg-primary/10 px-4 py-2 rounded-md border border-primary/30 flex items-center gap-3">
             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
             <span className="text-xs font-ui text-primary tracking-widest">BRIDGE STABLE: 4 NODES ONLINE</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {nodes.map((node) => (
            <Card key={node.id} className="bg-background/40 border-primary/20 backdrop-blur-md relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                 <Power className="w-4 h-4 text-primary" />
              </div>
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-3 bg-primary/10 rounded-lg border border-primary/30">
                  {getIcon(node.type)}
                </div>
                <div>
                  <CardTitle className="text-sm font-headline tracking-wider text-primary">{node.name}</CardTitle>
                  <span className="text-[10px] font-ui text-primary/40">{node.id}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-ui text-primary/60 uppercase tracking-widest">Master Switch</span>
                  <Switch 
                    checked={node.status} 
                    onCheckedChange={() => handleDeviceAction(node.id, node.status ? 'turn_off' : 'turn_on')}
                  />
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-ui text-primary/40 uppercase tracking-tighter">
                    <span>Intensity / Value</span>
                    <span>{node.value}{node.type === 'temp' ? '°C' : '%'}</span>
                  </div>
                  <Slider defaultValue={[node.value]} max={100} step={1} className="[&_[role=slider]]:bg-primary" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Console Log */}
        <div className="bg-black/60 border border-primary/20 rounded-lg p-6 font-code text-xs text-primary/60">
           <div className="flex items-center gap-2 mb-4 border-b border-primary/10 pb-2">
             <Cpu className="w-4 h-4" />
             <span className="font-headline tracking-widest">UPLINK STREAM</span>
           </div>
           <div className="space-y-1">
             <p>[OK] Node living_room_light sync complete (0.002ms)</p>
             <p>[OK] Neural Bridge established via MQTT over ESP32</p>
             <p>[WARN] Thermostat node reporting high latency: 45ms</p>
             <p className="animate-pulse">_ Waiting for command input...</p>
           </div>
        </div>
      </div>
    </main>
  );
}

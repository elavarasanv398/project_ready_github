import React from 'react';
import { Camera, Cpu, Settings, MessageSquare, Zap } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export function QuickNav() {
  const pathname = usePathname();

  const navItems = [
    { icon: MessageSquare, label: 'Main HUD', href: '/' },
    { icon: Camera, label: 'Vision Analysis', href: '/vision' },
    { icon: Cpu, label: 'Nexus IoT', href: '/iot' },
    { icon: Settings, label: 'Systems Config', href: '/settings' },
  ];

  return (
    <div className="fixed left-8 top-1/2 -translate-y-1/2 flex flex-col gap-6 z-40">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Tooltip key={item.href}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className={cn(
                  "w-12 h-12 rounded-full border flex items-center justify-center transition-all duration-300 relative group",
                  isActive 
                    ? "bg-primary border-primary shadow-[0_0_15px_rgba(0,212,255,0.8)]" 
                    : "bg-background/40 border-primary/40 hover:border-primary text-primary"
                )}
              >
                <item.icon className={cn("w-6 h-6", isActive ? "text-background" : "text-primary")} />
                {isActive && (
                   <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-primary rounded-full blur-[2px]" />
                )}
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-background border-primary text-primary font-ui uppercase tracking-widest text-xs">
              {item.label}
            </TooltipContent>
          </Tooltip>
        );
      })}

      <div className="w-[1px] h-24 bg-gradient-to-b from-transparent via-primary/50 to-transparent self-center my-4" />
      
      <div className="w-12 h-12 rounded-full border border-accent/40 flex items-center justify-center text-accent group cursor-pointer hover:bg-accent hover:text-background transition-all">
        <Zap className="w-5 h-5 fill-current" />
      </div>
    </div>
  );
}

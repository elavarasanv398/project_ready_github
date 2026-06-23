import React from 'react';

export function StatusStrip() {
  const [time, setTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed top-0 inset-x-0 h-16 flex justify-between items-center px-8 z-40 pointer-events-none">
      {/* Left side: System Info */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="h-1 w-24 bg-primary/20 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-primary animate-pulse" />
          </div>
          <span className="font-ui text-[10px] text-primary/60 uppercase tracking-tighter">Core Temp: 42°C</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-1 w-24 bg-primary/20 rounded-full overflow-hidden">
            <div className="h-full w-1/2 bg-accent animate-pulse" />
          </div>
          <span className="font-ui text-[10px] text-primary/60 uppercase tracking-tighter">Memory: 6.2GB/12GB</span>
        </div>
      </div>

      {/* Center: App Identity */}
      <div className="flex flex-col items-center">
        <h1 className="text-xl font-headline tracking-[0.4em] text-primary glitch-text">SOFIYA AI</h1>
        <div className="h-[1px] w-48 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <span className="text-[8px] font-ui text-primary/40 tracking-[0.6em] mt-1">S.O.F.I.Y.A INTERFACE v2.0.4</span>
      </div>

      {/* Right side: Time and Status */}
      <div className="flex flex-col items-end gap-1">
        <span className="font-headline text-lg text-primary/80">
          {time.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-ui text-[10px] text-primary/60 uppercase tracking-tighter">Uplink: ESTABLISHED</span>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
        </div>
      </div>
    </div>
  );
}

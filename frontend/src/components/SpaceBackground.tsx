import React from 'react';

export const SpaceBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#030712] pointer-events-none">
      {/* Deep space radial nebulae */}
      <div className="absolute -top-40 -left-40 w-[560px] h-[560px] rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="absolute top-1/3 -right-32 w-[520px] h-[520px] rounded-full bg-indigo-600/12 blur-[140px]" />
      <div className="absolute -bottom-40 left-1/3 w-[480px] h-[480px] rounded-full bg-fuchsia-600/10 blur-[130px]" />

      {/* Subtle tactical grid */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(56,189,248,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.4) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Twinkling star dots */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 15% 20%, #e2e8f0, transparent), radial-gradient(1.5px 1.5px at 45% 12%, #38bdf8, transparent), radial-gradient(1px 1px at 78% 28%, #ffffff, transparent), radial-gradient(2px 2px at 88% 65%, #a855f7, transparent), radial-gradient(1.5px 1.5px at 22% 76%, #ffffff, transparent), radial-gradient(1px 1px at 60% 82%, #38bdf8, transparent), radial-gradient(1.5px 1.5px at 34% 48%, #f8fafc, transparent), radial-gradient(1px 1px at 92% 14%, #ffffff, transparent)',
          backgroundSize: '360px 360px',
        }}
      />
    </div>
  );
};

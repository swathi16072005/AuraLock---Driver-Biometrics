import React, { useState } from 'react';
import { Terminal, ShieldAlert, Filter, Play, Pause, Copy, Check } from 'lucide-react';
import { CanRawFrame } from '../types/auralock';

interface RawCanStreamProps {
  frames: CanRawFrame[];
}

export const RawCanStream: React.FC<RawCanStreamProps> = ({ frames }) => {
  const [filterId, setFilterId] = useState<string>('ALL');
  const [isCopied, setIsCopied] = useState(false);

  const filteredFrames = filterId === 'ALL' ? frames : frames.filter((f) => f.canId === filterId);

  const handleCopyRecent = () => {
    const text = frames
      .map((f) => `[${f.timestamp}] ${f.canId} (${f.channel}) DLC:${f.dlc} DATA:${f.dataHex} :: ${f.decoded}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
            Live CAN Bus Stream (can0 SocketCAN)
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            500 kbps
          </span>
        </div>

        {/* Filter buttons & copy */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800 text-[11px] font-mono">
            {['ALL', '0x0C4', '0x1A0', '0x280', '0x018'].map((id) => (
              <button
                key={id}
                onClick={() => setFilterId(id)}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  filterId === id
                    ? 'bg-[#12C6B3]/20 text-[#12C6B3] font-bold border border-[#12C6B3]/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          <button
            onClick={handleCopyRecent}
            title="Copy frame buffer to clipboard"
            className="p-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Terminal Raw CAN Feed */}
      <div className="mt-3 bg-[#060911] border border-slate-800/80 rounded-xl p-3 font-mono text-xs overflow-y-auto max-h-[220px] scrollbar-thin">
        <div className="space-y-1.5">
          {filteredFrames.length === 0 ? (
            <div className="text-slate-600 text-center py-6">Awaiting CAN bus frame ingestion...</div>
          ) : (
            filteredFrames.map((f) => (
              <div
                key={f.id}
                className={`flex flex-col md:flex-row md:items-center justify-between gap-1 p-1.5 rounded transition-colors ${
                  f.isAnomaly
                    ? 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
                    : 'hover:bg-slate-900/60 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-slate-500 text-[11px]">{f.timestamp}</span>
                  <span
                    className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                      f.canId === '0x018'
                        ? 'bg-rose-950 text-rose-400 border border-rose-800'
                        : f.canId === '0x0C4'
                        ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                        : f.canId === '0x1A0'
                        ? 'bg-blue-950 text-blue-400 border border-blue-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}
                  >
                    {f.canId}
                  </span>
                  <span className="text-slate-400 text-[11px]">[{f.channel}]</span>
                  <span className="text-slate-500 text-[10px]">DLC:{f.dlc}</span>
                  <span className="text-cyan-300/90 tracking-wider font-semibold text-[11px]">
                    {f.dataHex}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 md:text-right font-medium">
                  {f.decoded}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-2 pt-2 border-t border-slate-800/60">
        <span>ISO 11898-2 CAN 2.0B / CAN-FD Ready</span>
        <span>Throughput: ~1,420 frames/sec</span>
      </div>
    </div>
  );
};

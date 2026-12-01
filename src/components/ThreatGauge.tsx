import React from 'react';
import { ShieldCheck, ShieldAlert, Cpu, Sparkles, CheckCircle2, AlertOctagon } from 'lucide-react';
import { TelemetryPoint } from '../types/auralock';

interface ThreatGaugeProps {
  currentPoint: TelemetryPoint;
  inferenceLatency: number;
}

export const ThreatGauge: React.FC<ThreatGaugeProps> = ({ currentPoint, inferenceLatency }) => {
  const anomaly = currentPoint.anomalyScore;
  const confidence = currentPoint.confidenceMatch;
  const isThreat = anomaly >= 0.65;
  const isElevated = anomaly >= 0.35 && !isThreat;

  // Circular gauge parameters
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  // We use 75% arc (270 deg)
  const maxArcLength = circumference * 0.75;
  const strokeOffset = maxArcLength - (anomaly * maxArcLength);

  return (
    <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          {isThreat ? (
            <ShieldAlert className="w-5 h-5 text-rose-400 animate-pulse" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-[#12C6B3]" />
          )}
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
              Biometric Threat & Match Index
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              Edge Autoencoder Anomaly Pipeline
            </span>
          </div>
        </div>

        <div
          className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-wide uppercase border ${
            isThreat
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 glow-red animate-pulse'
              : isElevated
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/60'
              : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 glow-cyan'
          }`}
        >
          {isThreat ? 'ANOMALY DETECTED' : isElevated ? 'ELEVATED VARIANCE' : 'AUTHORIZED MATCH'}
        </div>
      </div>

      {/* Main Dual Gauge Display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 items-center">
        {/* Gauge 1: Anomaly Score Radial */}
        <div className="flex flex-col items-center justify-center bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-36 h-36 -rotate-135 transform" viewBox="0 0 140 140">
              {/* Background Arc */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="10"
                fill="none"
                strokeDasharray={`${maxArcLength} ${circumference}`}
                strokeLinecap="round"
              />
              {/* Threshold tick indicator (at 0.65) */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                stroke="#f43f5e"
                strokeWidth="14"
                strokeDasharray={`3 ${circumference}`}
                strokeDashoffset={maxArcLength - 0.65 * maxArcLength}
                fill="none"
              />
              {/* Anomaly Score Arc */}
              <circle
                cx="70"
                cy="70"
                r={radius}
                className={`transition-all duration-300 ${
                  isThreat
                    ? 'stroke-rose-500 drop-shadow-[0_0_12px_rgba(244,63,94,0.8)]'
                    : isElevated
                    ? 'stroke-amber-400'
                    : 'stroke-[#12C6B3]'
                }`}
                strokeWidth="10"
                fill="none"
                strokeDasharray={`${maxArcLength} ${circumference}`}
                strokeDashoffset={strokeOffset}
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute flex flex-col items-center justify-center text-center">
              <span
                className={`font-gauge text-3xl font-extrabold tracking-tight ${
                  isThreat ? 'text-rose-400' : isElevated ? 'text-amber-400' : 'text-white'
                }`}
              >
                {anomaly.toFixed(2)}
              </span>
              <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400 -mt-1">
                Anomaly Score
              </span>
              <span className="text-[9px] font-mono text-slate-500">
                Limit: 0.65
              </span>
            </div>
          </div>

          <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mt-1 px-2">
            <span>0.00 (Calm)</span>
            <span className="text-rose-400 font-bold">1.00 (Hijack)</span>
          </div>
        </div>

        {/* Gauge 2: Biometric Confidence Match Card */}
        <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/60 flex flex-col justify-between h-full">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Driver Signature Match</span>
              <span className="font-mono text-slate-300 font-semibold">{confidence.toFixed(1)}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden relative mb-2">
              <div
                className={`h-full transition-all duration-300 ${
                  confidence >= 80
                    ? 'bg-[#12C6B3]'
                    : confidence >= 50
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${confidence}%` }}
              />
            </div>

            <div className="text-xs text-slate-300 font-medium">
              {confidence >= 80 && (
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Enrolled Primary Signature Valid</span>
                </div>
              )}
              {confidence >= 50 && confidence < 80 && (
                <div className="flex items-center gap-1.5 text-amber-300">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>Behavioral Divergence Detected</span>
                </div>
              )}
              {confidence < 50 && (
                <div className="flex items-center gap-1.5 text-rose-400 font-bold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Impostor / Hostile Takeover Profile</span>
                </div>
              )}
            </div>
          </div>

          {/* Edge ML In-Memory Decision Metrics */}
          <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 text-[11px] font-mono text-slate-400">
            <div className="flex items-center justify-between">
              <span>Edge Inference Latency:</span>
              <span className="text-cyan-400 font-semibold">{inferenceLatency} ms (&lt; 45ms SLA)</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Temporal Smoothing:</span>
              <span className="text-slate-200">5-Frame Moving Consensus</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Quantization Spec:</span>
              <span className="text-slate-200">INT8 Fully Edge Deployed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Explanatory footer banner */}
      <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/80 text-[11px] text-slate-400 flex items-center gap-2">
        <Cpu className="w-4 h-4 text-[#12C6B3] shrink-0" />
        <span>
          AuraLock continuously scores CAN steering curves & throttle transients against the enrolled driver manifold on local edge TPU with zero external network dependency.
        </span>
      </div>
    </div>
  );
};

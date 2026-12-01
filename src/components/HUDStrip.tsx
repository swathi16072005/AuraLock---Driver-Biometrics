import React from 'react';
import {
  AlertTriangle,
  Zap,
  Gauge,
  WifiOff,
  Flame,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react';
import { useAuraLock } from '../context/AuraLockContext';

interface HUDStripProps {
  onOpenOverrideModal: () => void;
}

export const HUDStrip: React.FC<HUDStripProps> = ({ onOpenOverrideModal }) => {
  const {
    currentTelemetry,
    engineStatus,
    mitigationState,
    hardwareTelemetry,
  } = useAuraLock();

  const isLimpMode = engineStatus === 'SAFE_LIMP_MODE';
  const isLocked = engineStatus === 'ENGINE_LOCKED';
  const isAnomalous = currentTelemetry.threatLevel === 'CRITICAL';
  const hazardsOn = mitigationState.hazardLightsActive;

  // Gauge calculations for speed radial
  const speed = currentTelemetry.vehicleSpeed;
  const maxSpeed = 180;
  const speedPercent = Math.min(100, (speed / maxSpeed) * 100);
  const strokeDashoffset = 283 - (283 * (speedPercent * 0.75)) / 100;

  // RPM calculation (0 - 7000)
  const rpm = currentTelemetry.rpm;
  const rpmPercent = Math.min(100, (rpm / 7000) * 100);

  return (
    <div className="w-full">
      {/* Emergency Threat Banner if Mitigation Sequence is Active */}
      {mitigationState.isTriggered && mitigationState.alertBannerMessage && (
        <div
          className={`w-full py-2.5 px-4 mb-3 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg transition-all ${
            isLimpMode || isAnomalous
              ? 'bg-rose-950/80 border-rose-500/80 text-rose-100 glow-red'
              : 'bg-amber-950/80 border-amber-500/80 text-amber-100 glow-amber'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-rose-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-wide uppercase font-gauge">
                  {isLimpMode ? 'CRITICAL INCIDENT RESPONSE' : 'BEHAVIORAL ANOMALY ALERT'}
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-black/40 border border-white/10 text-white font-semibold">
                  Detected in {mitigationState.detectionLatencyMs || '28.4'} ms (Threshold &lt; 45ms)
                </span>
              </div>
              <p className="text-xs text-rose-200/90 mt-0.5 font-medium">
                {mitigationState.alertBannerMessage}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-rose-300 hidden md:inline">
              CAN Broadcast: <strong className="text-white">0x018 [IMMOBILIZE]</strong>
            </span>
            <button
              onClick={onOpenOverrideModal}
              className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-lg border border-rose-300 shadow-md transition-colors cursor-pointer whitespace-nowrap"
            >
              2FA Authenticate / Restore
            </button>
          </div>
        </div>
      )}

      {/* Main Automotive Cluster HUD Bar */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl relative overflow-hidden">
        {/* Subtle background glow */}
        <div
          className={`absolute -top-24 -left-24 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${
            isLimpMode
              ? 'bg-rose-600/15'
              : currentTelemetry.threatLevel === 'ELEVATED'
              ? 'bg-amber-500/10'
              : 'bg-[#12C6B3]/10'
          }`}
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          {/* Gauge 1: Speedometer with Circular Visualizer */}
          <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90 transform" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-slate-800"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="283"
                  strokeDashoffset="70"
                  strokeLinecap="round"
                />
                {/* Active Speed Arc */}
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className={`transition-all duration-300 ${
                    isLimpMode
                      ? 'stroke-rose-500'
                      : speed > 100
                      ? 'stroke-amber-400'
                      : 'stroke-[#12C6B3]'
                  }`}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="283"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>

              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-gauge text-2xl font-bold tracking-tight text-white">
                  {speed}
                </span>
                <span className="text-[9px] uppercase tracking-wider font-mono text-slate-400 -mt-1">
                  KM/H
                </span>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-medium flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5 text-cyan-400" /> Speed
                </span>
                {isLimpMode && (
                  <span className="text-[10px] font-mono font-bold text-rose-400 px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/30">
                    LIMP MAX 20
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Lat G: <span className="text-slate-300">{currentTelemetry.lateralG.toFixed(2)} g</span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Brake Press: <span className="text-slate-300">{currentTelemetry.brakePressure} bar</span>
              </div>
            </div>
          </div>

          {/* Gauge 2: RPM & Transmission Gear Cluster */}
          <div className="flex items-center gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
            {/* Gear Selector */}
            <div className="flex flex-col items-center justify-center bg-black/40 border border-slate-800 rounded-lg w-16 h-18 p-1">
              <span className="text-[9px] uppercase text-slate-500 font-mono">GEAR</span>
              <span className="font-gauge text-3xl font-extrabold text-cyan-400">
                {currentTelemetry.gear}
              </span>
              <div className="flex items-center gap-1 text-[8px] font-mono text-slate-600">
                <span className={currentTelemetry.gear.startsWith('P') ? 'text-cyan-400 font-bold' : ''}>P</span>
                <span className={currentTelemetry.gear.startsWith('R') ? 'text-rose-400 font-bold' : ''}>R</span>
                <span className={currentTelemetry.gear.startsWith('N') ? 'text-amber-400 font-bold' : ''}>N</span>
                <span className={currentTelemetry.gear.startsWith('D') ? 'text-emerald-400 font-bold' : ''}>D</span>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400 font-medium flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> Powertrain RPM
                </span>
                <span className="font-mono text-xs font-bold text-slate-200">
                  {rpm}
                </span>
              </div>
              {/* RPM Bar */}
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden relative">
                <div
                  className={`h-full transition-all duration-300 ${
                    rpm > 5500
                      ? 'bg-rose-500'
                      : rpm > 3800
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${rpmPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-1">
                <span>0</span>
                <span>3500</span>
                <span className="text-rose-400">7000 REDLINE</span>
              </div>
            </div>
          </div>

          {/* Status 3: Engine State & CAN Governor */}
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> ECU Powertrain State
              </span>
              {/* Hazard lights flashing symbol */}
              {hazardsOn && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500 text-amber-300 animate-pulse text-[10px] font-mono font-bold">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  HAZARDS ACTIVE
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-1">
              <div
                className={`w-3 h-3 rounded-full ${
                  isLocked
                    ? 'bg-rose-500 glow-red animate-ping'
                    : isLimpMode
                    ? 'bg-amber-400 glow-amber animate-pulse'
                    : 'bg-emerald-400 glow-cyan'
                }`}
              />
              <span className="font-gauge text-base font-bold text-white tracking-wide">
                {engineStatus === 'RUNNING' && 'ENGINE RUNNING'}
                {engineStatus === 'SAFE_LIMP_MODE' && 'SAFE LIMP-MODE ACTIVE'}
                {engineStatus === 'ENGINE_LOCKED' && 'ENGINE LOCKED / CUTOFF'}
              </span>
            </div>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono">
              <span className="text-slate-500">CAN Lockout Flag:</span>
              <span
                className={`font-semibold ${
                  mitigationState.canLockoutBroadcast ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {mitigationState.canLockoutBroadcast ? 'ENGAGED (0x018)' : 'CLEAR (STANDBY)'}
              </span>
            </div>
          </div>

          {/* Status 4: Biometric Authentication Confidence & Edge Autonomy */}
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium flex items-center gap-1">
                <WifiOff className="w-3.5 h-3.5 text-[#12C6B3]" /> Network State
              </span>
              <span className="text-[10px] font-mono text-[#12C6B3] bg-[#12C6B3]/10 px-1.5 py-0.5 rounded">
                Edge Autonomous
              </span>
            </div>

            <div className="flex items-center justify-between mt-1">
              <div>
                <span className="text-[10px] text-slate-500 font-mono uppercase block">
                  Match Confidence
                </span>
                <span
                  className={`font-gauge text-xl font-bold ${
                    currentTelemetry.confidenceMatch >= 80
                      ? 'text-[#12C6B3]'
                      : currentTelemetry.confidenceMatch >= 50
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {currentTelemetry.confidenceMatch.toFixed(1)}%
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-500 font-mono uppercase block">
                  Anomaly Index
                </span>
                <span
                  className={`font-mono text-base font-bold ${
                    currentTelemetry.anomalyScore < 0.3
                      ? 'text-emerald-400'
                      : currentTelemetry.anomalyScore < 0.65
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {currentTelemetry.anomalyScore.toFixed(3)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
              <span>ECU Loop Time:</span>
              <span className="text-cyan-400 font-semibold">{hardwareTelemetry.inferenceLatencyMs} ms</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

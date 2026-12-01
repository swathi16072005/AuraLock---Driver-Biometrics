import React from 'react';
import { useAuraLock } from '../context/AuraLockContext';
import { CanBusVisualizer } from '../components/CanBusVisualizer';
import { ThreatGauge } from '../components/ThreatGauge';
import { RawCanStream } from '../components/RawCanStream';
import { SCENARIOS } from '../data/mockData';
import {
  ShieldAlert,
  ShieldCheck,
  Zap,
  Sliders,
  Cpu,
  EyeOff,
  Radio,
  Lock,
} from 'lucide-react';

interface CockpitMonitorViewProps {
  onNavigateToSandbox: () => void;
}

export const CockpitMonitorView: React.FC<CockpitMonitorViewProps> = ({ onNavigateToSandbox }) => {
  const {
    telemetryHistory,
    currentTelemetry,
    activeScenario,
    triggerScenario,
    rawCanFrames,
    hardwareTelemetry,
    engineStatus,
  } = useAuraLock();

  return (
    <div className="space-y-4">
      {/* Quick Scenario Injector Strip for Immediate Jury Demo */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-3 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-bold text-white uppercase tracking-wider font-gauge">
            Jury Scenario Injection:
          </span>
          <span className="text-xs text-slate-400 hidden sm:inline">
            Toggle driver behavioral state to observe real-time edge response
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {SCENARIOS.map((s) => {
            const isActive = activeScenario === s.id;
            return (
              <button
                key={s.id}
                onClick={() => triggerScenario(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                  isActive
                    ? s.id === 'RELAY_ATTACK_HIJACK'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500 font-bold glow-red'
                      : 'bg-[#12C6B3]/20 text-[#12C6B3] border-[#12C6B3] font-bold glow-cyan'
                    : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
                }`}
              >
                {s.id === 'RELAY_ATTACK_HIJACK' ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                )}
                <span>{s.title.split(':')[0]}</span>
                <span
                  className={`text-[9px] px-1 py-0.2 rounded font-sans uppercase font-bold ${
                    s.tag === 'CRITICAL THREAT'
                      ? 'bg-rose-500 text-white'
                      : s.tag === 'AUTHORIZED'
                      ? 'bg-emerald-500/30 text-emerald-300'
                      : 'bg-amber-500/30 text-amber-300'
                  }`}
                >
                  {s.tag}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Waveform Oscilloscope & Biometric Threat Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 8 Cols - Synchronized CAN Bus Waveform Visualizer */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <CanBusVisualizer
            telemetry={telemetryHistory}
            currentPoint={currentTelemetry}
          />

          {/* Architecture Edge Privacy Assurance Banner */}
          <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[#12C6B3]/10 border border-[#12C6B3]/30 text-[#12C6B3]">
                <EyeOff className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-gauge">
                  Zero In-Cabin Cameras · 100% Privacy-Preserving
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  AuraLock relies exclusively on CAN bus physics (steering micro-oscillations, brake hydraulic curves, throttle ramps). No biometric facial data or video streams are ever recorded or transmitted.
                </p>
              </div>
            </div>

            <button
              onClick={onNavigateToSandbox}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-300 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Open Attack Sandbox</span>
            </button>
          </div>
        </div>

        {/* Right: 4 Cols - Biometric Threat Gauge & Raw Frame Stream */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <ThreatGauge
            currentPoint={currentTelemetry}
            inferenceLatency={hardwareTelemetry.inferenceLatencyMs}
          />

          <RawCanStream frames={rawCanFrames} />
        </div>
      </div>
    </div>
  );
};

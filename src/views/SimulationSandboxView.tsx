import React, { useState } from 'react';
import { useAuraLock } from '../context/AuraLockContext';
import { SCENARIOS } from '../data/mockData';
import { ScenarioType } from '../types/auralock';
import {
  FlaskConical,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Sliders,
  AlertTriangle,
  Clock,
  Radio,
  SlidersHorizontal,
  KeyRound,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface SimulationSandboxViewProps {
  onOpenOverrideModal: () => void;
}

export const SimulationSandboxView: React.FC<SimulationSandboxViewProps> = ({
  onOpenOverrideModal,
}) => {
  const {
    activeScenario,
    triggerScenario,
    mitigationState,
    engineStatus,
    manualControls,
    setManualControls,
    currentTelemetry,
  } = useAuraLock();

  const [activeStepTab, setActiveStepTab] = useState<number>(mitigationState.step || 1);

  const isLimpMode = engineStatus === 'SAFE_LIMP_MODE';

  const mitigationSteps = [
    {
      stepNumber: 1,
      title: 'Threshold Trip (<45ms SLA)',
      desc: 'Edge autoencoder latency clock registers spatial variance exceeding 0.65 threshold.',
      latency: `${mitigationState.detectionLatencyMs || 28.4} ms`,
      canPayload: '0x018 [ANOMALY_TRIP_FLAG]',
      status: mitigationState.step >= 1 ? 'COMPLETED' : 'STANDBY',
    },
    {
      stepNumber: 2,
      title: 'Visual HUD Warning Alert',
      desc: 'Automotive instrument cluster flashes high-contrast alert: "Unrecognized Driver Behavior - Authenticate".',
      latency: '+380 ms',
      canPayload: '0x320 [HMI_ALERT_BROADCAST]',
      status: mitigationState.step >= 2 ? 'COMPLETED' : 'STANDBY',
    },
    {
      stepNumber: 3,
      title: 'Decelerate to Safe Limp-Mode',
      desc: 'ECU limits throttle opening and imposes strict 20 km/h electronic speed governor to prevent high-speed collisions.',
      latency: '+950 ms',
      canPayload: '0x028 [SPEED_GOVERNOR_20KMH]',
      status: mitigationState.step >= 3 ? 'COMPLETED' : 'STANDBY',
    },
    {
      stepNumber: 4,
      title: 'Hazard Lights & Engine Cut-Off',
      desc: 'Autonomous emergency hazards engage; CAN engine immobilizer bus flag asserts throttle lockout.',
      latency: '+1800 ms',
      canPayload: '0x018 [IMMOBILIZE_THROTTLE_LOCK]',
      status: mitigationState.step >= 4 ? 'COMPLETED' : 'STANDBY',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
              Threat Simulation & Incident Response Sandbox
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live jury proving ground: Inject simulated cyber-physical relay attacks, drowsy drift, or hijack maneuvers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLimpMode && (
            <button
              onClick={onOpenOverrideModal}
              className="px-3.5 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-md shadow-rose-900/50"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Release Limp Mode (PIN 7788)</span>
            </button>
          )}
        </div>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {SCENARIOS.map((scenario) => {
          const isActive = activeScenario === scenario.id;
          const isThreat = scenario.id === 'RELAY_ATTACK_HIJACK';
          return (
            <div
              key={scenario.id}
              onClick={() => triggerScenario(scenario.id)}
              className={`bg-[#0b101c] border rounded-2xl p-4 flex flex-col justify-between transition-all cursor-pointer relative overflow-hidden ${
                isActive
                  ? isThreat
                    ? 'border-rose-500 glow-red bg-rose-950/20'
                    : 'border-[#12C6B3] glow-cyan bg-cyan-950/20'
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/40'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase border ${
                      scenario.tag === 'CRITICAL THREAT'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : scenario.tag === 'AUTHORIZED'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {scenario.tag}
                  </span>

                  {isActive && (
                    <span className="flex items-center gap-1 text-[11px] font-mono text-cyan-400 font-bold">
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                      ACTIVE
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white tracking-wide font-gauge mb-1.5">
                  {scenario.title}
                </h3>
                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {scenario.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <span className="text-[10px] uppercase font-mono text-slate-500 block mb-0.5">
                  Expected Outcome
                </span>
                <p className="text-[11px] font-mono text-cyan-300/90 leading-tight">
                  {scenario.expectedOutcome}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lower Section: Automated Mitigation Flow vs Manual Injection Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: 7 Cols - Automated Mitigation Sequence Pipeline */}
        <div className="lg:col-span-7 bg-[#0b101c] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
                Automated Incident Mitigation Pipeline
              </h3>
              <p className="text-xs text-slate-400">
                Deterministic fail-safe progression triggered when Anomaly Score exceeds 0.65 threshold
              </p>
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              ECU SLA: <strong className="text-cyan-400">&lt; 45 ms</strong>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="py-4 space-y-3">
            {mitigationSteps.map((step) => {
              const isCompleted = step.status === 'COMPLETED';
              const isCurrent = mitigationState.step === step.stepNumber;

              return (
                <div
                  key={step.stepNumber}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCurrent
                      ? 'bg-rose-500/15 border-rose-500/60 glow-red'
                      : isCompleted
                      ? 'bg-slate-900/80 border-slate-700'
                      : 'bg-slate-900/30 border-slate-800/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs font-mono ${
                          isCompleted
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {step.stepNumber}
                      </div>
                      <span className="text-xs font-bold text-white font-gauge tracking-wide">
                        {step.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span className="text-slate-400">{step.latency}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          isCompleted
                            ? 'bg-rose-500/30 text-rose-300 font-bold'
                            : 'bg-slate-800 text-slate-500'
                        }`}
                      >
                        {step.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 pl-8 leading-relaxed">
                    {step.desc}
                  </p>

                  <div className="mt-2 pl-8 flex items-center gap-2 text-[11px] font-mono text-cyan-300">
                    <span className="text-slate-500">CAN Broadcast:</span>
                    <span className="bg-black/40 px-2 py-0.5 rounded border border-slate-800">
                      {step.canPayload}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>Current Anomaly Score: <strong className="font-mono text-white">{currentTelemetry.anomalyScore.toFixed(3)}</strong></span>
            <span>Powertrain: <strong className="font-mono text-cyan-400">{engineStatus}</strong></span>
          </div>
        </div>

        {/* Right: 5 Cols - Live Interactive Telemetry Injector Sliders */}
        <div className="lg:col-span-5 bg-[#0b101c] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
                  Interactive Telemetry Injector
                </h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-mono text-slate-300">
                <input
                  type="checkbox"
                  checked={manualControls.enabled}
                  onChange={(e) => setManualControls({ enabled: e.target.checked })}
                  className="rounded border-slate-700 bg-slate-900 text-[#12C6B3] focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                />
                <span>Enable Manual Slider Input</span>
              </label>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Manually drag sliders below to inject erratic steering or brake panic. The local ML inference engine dynamically scores inputs in real time.
            </p>

            <div className="space-y-4 font-mono text-xs">
              {/* Slider 1: Steering */}
              <div>
                <div className="flex items-center justify-between mb-1.5 text-slate-300">
                  <span className="text-cyan-400 font-bold">Steering Angle:</span>
                  <span className="font-bold text-white">{manualControls.steering}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  disabled={!manualControls.enabled}
                  value={manualControls.steering}
                  onChange={(e) => setManualControls({ steering: Number(e.target.value), enabled: true })}
                  className="w-full accent-[#12C6B3] bg-slate-800 h-2 rounded-lg cursor-pointer disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>-180° (Full Left Lock)</span>
                  <span>0°</span>
                  <span>+180° (Full Right Lock)</span>
                </div>
              </div>

              {/* Slider 2: Throttle */}
              <div>
                <div className="flex items-center justify-between mb-1.5 text-slate-300">
                  <span className="text-blue-400 font-bold">Throttle Position:</span>
                  <span className="font-bold text-white">{manualControls.throttle}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  disabled={!manualControls.enabled}
                  value={manualControls.throttle}
                  onChange={(e) => setManualControls({ throttle: Number(e.target.value), enabled: true })}
                  className="w-full accent-[#0052FF] bg-slate-800 h-2 rounded-lg cursor-pointer disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>0% Idle</span>
                  <span>50% Cruise</span>
                  <span>100% Wide Open</span>
                </div>
              </div>

              {/* Slider 3: Brake Pressure */}
              <div>
                <div className="flex items-center justify-between mb-1.5 text-slate-300">
                  <span className="text-amber-400 font-bold">Brake Hydraulic Pressure:</span>
                  <span className="font-bold text-white">{manualControls.brake} bar</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  disabled={!manualControls.enabled}
                  value={manualControls.brake}
                  onChange={(e) => setManualControls({ brake: Number(e.target.value), enabled: true })}
                  className="w-full accent-[#FFB020] bg-slate-800 h-2 rounded-lg cursor-pointer disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                  <span>0 bar</span>
                  <span>40 bar Normal</span>
                  <span>120 bar Panic ABS</span>
                </div>
              </div>
            </div>

            {/* Quick Perturbation Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-5">
              <button
                type="button"
                onClick={() => setManualControls({ steering: 155, enabled: true })}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-rose-300 font-mono transition-colors cursor-pointer"
              >
                +155° Violent Swerve
              </button>
              <button
                type="button"
                onClick={() => setManualControls({ throttle: 100, enabled: true })}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-amber-300 font-mono transition-colors cursor-pointer"
              >
                100% Throttle Spike
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono">
            Directly tests the Edge Anomaly threshold with synthetic jury inputs.
          </div>
        </div>
      </div>
    </div>
  );
};

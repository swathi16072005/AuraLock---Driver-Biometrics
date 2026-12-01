import React from 'react';
import { useAuraLock } from '../context/AuraLockContext';
import { RadarChart } from '../components/RadarChart';
import {
  UserCheck,
  Shield,
  Layers,
  Sparkles,
  RefreshCw,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
} from 'lucide-react';

export const ProfileManagerView: React.FC = () => {
  const {
    profiles,
    activeProfile,
    selectProfile,
    recalibrateBaseline,
    currentTelemetry,
  } = useAuraLock();

  const isAnomalous = currentTelemetry.threatLevel === 'CRITICAL';

  // Metrics list for tabular comparison
  const metricKeys = [
    { key: 'aggressionIndex' as const, label: 'Aggression Index', unit: 'pts', ideal: 'Lower is calmer' },
    { key: 'corneringSmoothness' as const, label: 'Cornering Smoothness', unit: 'pts', ideal: 'Higher is smoother' },
    { key: 'brakingRampRate' as const, label: 'Braking Ramp Rate', unit: 'bar/s', ideal: 'Predictable deceleration' },
    { key: 'throttleLatency' as const, label: 'Throttle Latency', unit: 'ms', ideal: 'Driver reflex speed' },
    { key: 'microSteeringJerk' as const, label: 'Micro-Steering Jerk', unit: 'deg/s²', ideal: 'Wheel stability' },
    { key: 'pedalTransitionVel' as const, label: 'Pedal Transition Velocity', unit: 'pts', ideal: 'Foot transition signature' },
  ];

  const samplePercent = Math.round((activeProfile.samplesCollected / activeProfile.targetSamples) * 100);

  return (
    <div className="space-y-4">
      {/* Driver Profile Switcher Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {profiles.map((profile) => {
          const isSelected = profile.id === activeProfile.id;
          return (
            <div
              key={profile.id}
              onClick={() => selectProfile(profile.id)}
              className={`bg-[#0b101c] border rounded-2xl p-4 transition-all cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'border-[#12C6B3] glow-cyan shadow-xl bg-slate-900/90'
                  : 'border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/50'
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-[#12C6B3]/10 rounded-full blur-xl pointer-events-none" />
              )}

              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm border font-gauge ${
                      isSelected
                        ? 'bg-[#12C6B3]/20 border-[#12C6B3] text-[#12C6B3]'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}
                  >
                    {profile.avatarInitials}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">
                      {profile.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      {profile.role}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold border ${
                    profile.status === 'ACTIVE'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'
                      : profile.status === 'RESTRICTED'
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                      : 'bg-blue-500/15 text-blue-400 border-blue-500/40'
                  }`}
                >
                  {profile.status}
                </span>
              </div>

              <p className="text-xs text-slate-400 mb-3 line-clamp-2">
                {profile.notes}
              </p>

              <div className="flex items-center justify-between text-xs font-mono pt-3 border-t border-slate-800/80 text-slate-400">
                <span>Baseline Match:</span>
                <span className="text-cyan-400 font-bold">{profile.baselineConfidence}%</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Analysis: Radar Chart + Metric Breakdown + Continuous Learning */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Radar Chart (6 Cols) */}
        <div className="lg:col-span-6 bg-[#0b101c] border border-slate-800/90 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div>
              <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
                Baseline Fingerprint Radar Chart
              </h3>
              <p className="text-xs text-slate-400">
                Learned driver behavioral manifold vs live session execution
              </p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800 px-2 py-0.5 rounded">
              6-Dimensional CAN Space
            </span>
          </div>

          <div className="py-4 flex justify-center">
            <RadarChart
              baseline={activeProfile.baselineMetrics}
              current={activeProfile.currentMetrics}
              isAnomalous={isAnomalous}
            />
          </div>

          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              Model Footprint: <strong className="text-slate-200">{activeProfile.quantizedModelSize}</strong>
            </span>
            <button
              onClick={recalibrateBaseline}
              className="flex items-center gap-1.5 px-3 py-1 bg-[#12C6B3]/20 hover:bg-[#12C6B3]/30 text-[#12C6B3] rounded-lg border border-[#12C6B3]/40 text-xs font-mono font-medium transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Recalibrate Baseline</span>
            </button>
          </div>
        </div>

        {/* Metric Comparison Table & Continuous Learning Status (6 Cols) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Continuous Learning Progress Card */}
          <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#12C6B3]" />
                <h4 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
                  Continuous Edge Learning Progress
                </h4>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                Convergence 99.4%
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Local lightweight unsupervised autoencoder continuously refines weight gradients during authorized drives to account for driver footwear changes, tire wear, and seasonal road grip.
            </p>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Driving Trajectory Samples:</span>
                <span className="text-white font-bold">
                  {activeProfile.samplesCollected.toLocaleString()} / {activeProfile.targetSamples.toLocaleString()} ({samplePercent}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-[#12C6B3] rounded-full transition-all duration-500"
                  style={{ width: `${samplePercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[11px] font-mono">
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">TRAINED EPISODES</span>
                <span className="text-slate-200 font-bold text-sm">48 Commutes</span>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-500 block text-[10px]">QUANTIZATION</span>
                <span className="text-cyan-400 font-bold text-sm">TFLite INT8</span>
              </div>
              <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-slate-500 block text-[10px]">PRIVACY ASSURANCE</span>
                <span className="text-emerald-400 font-bold text-sm">Zero Off-Board</span>
              </div>
            </div>
          </div>

          {/* Metric Dimensionality Breakdown */}
          <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex-1 flex flex-col justify-between">
            <h4 className="text-xs font-bold text-white tracking-wide uppercase font-gauge mb-3">
              Biometric Dimension Telemetry Deltas
            </h4>

            <div className="space-y-2 text-xs font-mono">
              {metricKeys.map((m) => {
                const bVal = activeProfile.baselineMetrics[m.key];
                const cVal = isAnomalous
                  ? m.key === 'aggressionIndex' || m.key === 'microSteeringJerk'
                    ? 96
                    : 15
                  : activeProfile.currentMetrics[m.key];

                const delta = cVal - bVal;
                const isDivergent = Math.abs(delta) > 25;

                return (
                  <div
                    key={m.key}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50 border border-slate-800/60"
                  >
                    <div>
                      <span className="text-slate-300 font-medium block">{m.label}</span>
                      <span className="text-[10px] text-slate-500">{m.ideal}</span>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <span className="text-[10px] text-slate-500 block">BASELINE</span>
                        <span className="text-cyan-400 font-bold">{bVal}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">CURRENT</span>
                        <span
                          className={`font-bold ${
                            isDivergent ? 'text-rose-400' : 'text-slate-200'
                          }`}
                        >
                          {cVal}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

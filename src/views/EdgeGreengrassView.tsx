import React from 'react';
import { useAuraLock } from '../context/AuraLockContext';
import {
  Cpu,
  HardDrive,
  Thermometer,
  Zap,
  CloudDownload,
  CheckCircle2,
  Activity,
  Layers,
  Radio,
  WifiOff,
  Server,
  RefreshCw,
} from 'lucide-react';

export const EdgeGreengrassView: React.FC = () => {
  const { hardwareTelemetry, greengrassState, deployGreengrassOta } = useAuraLock();

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
              Raspberry Pi ECU Simulator & AWS IoT Greengrass Hub
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Bare-metal automotive telemetry, SocketCAN interface health, and secure OTA model lifecycle.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>can0 Interface: UP / 500kbps</span>
          </div>
        </div>
      </div>

      {/* Hardware Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU & Inference */}
        <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Cpu className="w-4 h-4 text-cyan-400" /> Broadcom BCM2712 CPU
            </span>
            <span className="font-mono text-cyan-400 font-bold">{hardwareTelemetry.cpuLoadPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${hardwareTelemetry.cpuLoadPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/80">
            <span>Infer Latency:</span>
            <span className="text-emerald-400 font-bold">{hardwareTelemetry.inferenceLatencyMs} ms</span>
          </div>
        </div>

        {/* RAM Usage */}
        <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <HardDrive className="w-4 h-4 text-blue-400" /> LPDDR4X Memory
            </span>
            <span className="font-mono text-blue-400 font-bold">
              {hardwareTelemetry.ramUsageMb} MB / {hardwareTelemetry.ramTotalMb} MB
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className="h-full bg-[#0052FF] transition-all duration-300"
              style={{ width: `${(hardwareTelemetry.ramUsageMb / hardwareTelemetry.ramTotalMb) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/80">
            <span>Model Footprint:</span>
            <span className="text-slate-300">418 KB INT8</span>
          </div>
        </div>

        {/* Thermal Junction */}
        <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Thermometer className="w-4 h-4 text-amber-400" /> Junction Temp
            </span>
            <span className="font-mono text-amber-400 font-bold">{hardwareTelemetry.tempCelsius}°C</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${(hardwareTelemetry.tempCelsius / 85) * 100}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/80">
            <span>Thermal Throttle:</span>
            <span className="text-emerald-400 font-bold">NOMINAL (Cool)</span>
          </div>
        </div>

        {/* CAN Bus Throughput */}
        <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Activity className="w-4 h-4 text-[#12C6B3]" /> CAN Frame Count
            </span>
            <span className="font-mono text-[#12C6B3] font-bold">
              {hardwareTelemetry.canRxFrames.toLocaleString()}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mb-3">
            <div
              className="h-full bg-[#12C6B3] transition-all duration-300"
              style={{ width: `${hardwareTelemetry.canBusLoadPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/80">
            <span>Dropped Frames:</span>
            <span className="text-emerald-400 font-bold">{hardwareTelemetry.canDroppedFrames} (0.00%)</span>
          </div>
        </div>
      </div>

      {/* AWS IoT Greengrass OTA Deployment Center */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
                AWS IoT Greengrass Deployment Hub
              </h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                Core v2.12
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Over-The-Air (OTA) continuous ML weight deployment with cryptographic signature verification and local autonomous fallback.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={deployGreengrassOta}
              disabled={greengrassState.otaInProgress}
              className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 cursor-pointer ${
                greengrassState.otaInProgress
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-[#12C6B3] hover:bg-[#0fb3a1] text-slate-950 glow-cyan'
              }`}
            >
              <CloudDownload className={`w-4 h-4 ${greengrassState.otaInProgress ? 'animate-spin' : ''}`} />
              <span>
                {greengrassState.otaInProgress
                  ? 'Deploying OTA v2.4.2...'
                  : 'Deploy Model v2.4.2 via AWS Greengrass'}
              </span>
            </button>
          </div>
        </div>

        {/* OTA Progress Banner if running */}
        {greengrassState.otaInProgress && (
          <div className="my-4 p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/40 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-300 font-bold flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                {greengrassState.otaStep}
              </span>
              <span className="text-white font-bold">{greengrassState.otaProgressPercent}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-[#12C6B3] transition-all duration-300"
                style={{ width: `${greengrassState.otaProgressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Meta summary status */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4 font-mono text-xs">
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] uppercase block">CURRENT MODEL VERSION</span>
            <span className="text-white font-bold text-sm">{greengrassState.modelVersion}</span>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] uppercase block">CLOUD SYNCHRONIZATION</span>
            <span className="text-cyan-400 font-bold text-sm">Offline Edge Autonomous</span>
          </div>
          <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
            <span className="text-slate-500 text-[10px] uppercase block">DEPLOYMENT IDENTIFIER</span>
            <span className="text-slate-300 font-bold text-sm">{greengrassState.deploymentId}</span>
          </div>
        </div>

        {/* Edge Components Health Table */}
        <div>
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-gauge mb-2.5">
            Local Greengrass Software Components (Nucleus & Services)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">COMPONENT NAME</th>
                  <th className="py-2.5 px-3">VERSION</th>
                  <th className="py-2.5 px-3">PROCESS STATUS</th>
                  <th className="py-2.5 px-3">LIFECYCLE</th>
                  <th className="py-2.5 px-3">LAST HEALTH CHECK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {greengrassState.components.map((comp) => (
                  <tr key={comp.name} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 font-semibold text-white flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      {comp.name}
                    </td>
                    <td className="py-2.5 px-3 text-cyan-400">{comp.version}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {comp.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{comp.lifecycle}</td>
                    <td className="py-2.5 px-3 text-slate-400">{comp.lastHealthCheck}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

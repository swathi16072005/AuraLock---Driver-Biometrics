import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  Cpu,
  UserCheck,
  FlaskConical,
  FileSpreadsheet,
  Volume2,
  VolumeX,
  Pause,
  Play,
  RotateCcw,
  KeyRound,
  WifiOff,
} from 'lucide-react';
import { useAuraLock } from '../context/AuraLockContext';

export type NavTab = 'cockpit' | 'profiles' | 'sandbox' | 'diagnostics' | 'audit';

interface HeaderNavProps {
  currentTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenOverrideModal: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentTab,
  onTabChange,
  onOpenOverrideModal,
}) => {
  const {
    engineStatus,
    isMuted,
    isPaused,
    toggleMute,
    togglePause,
    triggerScenario,
    hardwareTelemetry,
    greengrassState,
    currentTelemetry,
  } = useAuraLock();

  const isAnomalous = currentTelemetry.threatLevel === 'CRITICAL';
  const isLimp = engineStatus === 'SAFE_LIMP_MODE';

  const tabs: { id: NavTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'cockpit',
      label: 'Cockpit Monitor',
      icon: <Activity className="w-4 h-4" />,
    },
    {
      id: 'profiles',
      label: 'Driver Biometrics',
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'sandbox',
      label: 'Threat Sandbox',
      icon: <FlaskConical className="w-4 h-4" />,
      badge: isAnomalous ? 'TRIPPED' : undefined,
    },
    {
      id: 'diagnostics',
      label: 'Edge & Greengrass',
      icon: <Cpu className="w-4 h-4" />,
      badge: greengrassState.otaInProgress ? 'OTA' : undefined,
    },
    {
      id: 'audit',
      label: 'Audit Trail',
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#070a12]/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5">
      <div className="max-w-[1720px] mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Brand & System Status */}
        <div className="flex items-center justify-between xl:justify-start gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                isLimp
                  ? 'bg-rose-500/20 border border-rose-500 text-rose-400 glow-red animate-pulse'
                  : 'bg-[#12C6B3]/15 border border-[#12C6B3]/40 text-[#12C6B3] glow-cyan'
              }`}
            >
              {isLimp ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-wider text-base text-white font-gauge">
                  AURA<span className="text-[#12C6B3]">LOCK</span>
                </span>
                <span className="text-[10px] uppercase tracking-widest px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono border border-slate-700/60">
                  v2.4.1 ECU
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>CAN-Bus Continuous Biometrics</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {hardwareTelemetry.inferenceLatencyMs}ms Edge Inference
                </span>
              </div>
            </div>
          </div>

          {/* Quick Hardware Badges */}
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 font-mono text-[11px]">
              <WifiOff className="w-3 h-3 text-[#12C6B3]" />
              <span>Offline Edge Autonomous</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 font-mono text-[11px]">
              <span className="text-slate-500">can0:</span>
              <span className="text-cyan-400">500 kbps</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto pb-1 xl:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#12C6B3]/20 text-[#12C6B3] border border-[#12C6B3]/40 shadow-sm shadow-[#12C6B3]/10 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[9px] font-bold px-1 rounded uppercase ${
                      tab.badge === 'TRIPPED'
                        ? 'bg-rose-500 text-white animate-pulse'
                        : 'bg-cyan-500/30 text-cyan-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Global Controls & Emergency Unlock */}
        <div className="flex items-center gap-2 justify-end">
          {/* Reset Commute shortcut */}
          <button
            onClick={() => triggerScenario('NORMAL_COMMUTE')}
            title="Reset to Normal Commute"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 rounded-md border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Reset Drive</span>
          </button>

          {/* Pause simulation */}
          <button
            onClick={togglePause}
            title={isPaused ? 'Resume live simulation ticker' : 'Pause time-series buffer'}
            className={`p-1.5 rounded-md border text-xs transition-colors cursor-pointer ${
              isPaused
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'bg-slate-900/80 text-slate-400 hover:text-white border-slate-800'
            }`}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>

          {/* Mute audio */}
          <button
            onClick={toggleMute}
            title={isMuted ? 'Unmute cockpit chime' : 'Mute cockpit audio chime'}
            className="p-1.5 rounded-md bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* 2FA Override Passkey Button (Especially visible if in Limp Mode) */}
          <button
            onClick={onOpenOverrideModal}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-all cursor-pointer ${
              isLimp
                ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-900/50 animate-bounce'
                : 'bg-slate-800/90 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>{isLimp ? '2FA Bypass Lock' : '2FA PIN'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

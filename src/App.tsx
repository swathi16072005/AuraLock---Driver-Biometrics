/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuraLockProvider, useAuraLock } from './context/AuraLockContext';
import { HeaderNav, NavTab } from './components/HeaderNav';
import { HUDStrip } from './components/HUDStrip';
import { ManualOverrideModal } from './components/ManualOverrideModal';
import { CockpitMonitorView } from './views/CockpitMonitorView';
import { ProfileManagerView } from './views/ProfileManagerView';
import { SimulationSandboxView } from './views/SimulationSandboxView';
import { EdgeGreengrassView } from './views/EdgeGreengrassView';
import { AuditLogsView } from './views/AuditLogsView';
import { ShieldCheck, Cpu, EyeOff, Radio } from 'lucide-react';

function AuraLockDashboard() {
  const [currentTab, setCurrentTab] = useState<NavTab>('cockpit');
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans selection:bg-[#12C6B3]/30 selection:text-[#12C6B3]">
      {/* Top Header Bar */}
      <HeaderNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenOverrideModal={() => setIsOverrideModalOpen(true)}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto p-4 space-y-4">
        {/* Real-time Automotive Instrument Cluster HUD Strip */}
        <HUDStrip onOpenOverrideModal={() => setIsOverrideModalOpen(true)} />

        {/* Tabbed View Rendering */}
        {currentTab === 'cockpit' && (
          <CockpitMonitorView onNavigateToSandbox={() => setCurrentTab('sandbox')} />
        )}
        {currentTab === 'profiles' && <ProfileManagerView />}
        {currentTab === 'sandbox' && (
          <SimulationSandboxView onOpenOverrideModal={() => setIsOverrideModalOpen(true)} />
        )}
        {currentTab === 'diagnostics' && <EdgeGreengrassView />}
        {currentTab === 'audit' && <AuditLogsView />}
      </main>

      {/* Manual 2FA PIN / Passkey Override Modal */}
      <ManualOverrideModal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
      />

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-800/80 bg-[#070a12] py-4 px-6 text-xs text-slate-500 font-mono">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-300 font-gauge tracking-wider">
              AURA<span className="text-[#12C6B3]">LOCK</span>
            </span>
            <span>· Edge Behavioral Biometrics & CAN Bus Threat Detection</span>
            <span className="text-slate-600 hidden md:inline">|</span>
            <span className="text-slate-400 hidden md:inline">Tata InnoVent Automotive Cyber Defense</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-slate-400">
              <EyeOff className="w-3.5 h-3.5 text-cyan-400" />
              100% Privacy Preserving (Zero Cameras)
            </span>
            <span className="text-slate-600">·</span>
            <span className="flex items-center gap-1 text-emerald-400">
              <Cpu className="w-3.5 h-3.5" />
              Edge Autonomous TFLite INT8
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuraLockProvider>
      <AuraLockDashboard />
    </AuraLockProvider>
  );
}

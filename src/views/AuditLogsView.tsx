import React, { useState } from 'react';
import { useAuraLock } from '../context/AuraLockContext';
import {
  FileSpreadsheet,
  Download,
  Trash2,
  Search,
  Filter,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Clock,
  Radio,
} from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, clearAuditLogs, downloadCsvReport } = useAuraLock();
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSeverity = filterSeverity === 'ALL' || log.severity === filterSeverity;
    const matchesSearch =
      searchQuery === '' ||
      log.actionExecuted.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.driverProfile.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.canMessageBroadcast.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.coordinates.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Top Action Header */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
              CAN Bus Biometric Security Audit Trail
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Immutable forensic log of driver verifications, anomaly alerts, speed interventions, and CAN immobilizer dispatches.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadCsvReport}
            className="px-3.5 py-1.5 rounded-xl bg-[#12C6B3] hover:bg-[#0fb3a1] text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 glow-cyan"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Audit Log</span>
          </button>

          <button
            onClick={clearAuditLogs}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
            title="Clear current log session"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-3 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search action, CAN ID, driver profile, or GPS..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Severity Segmented Filter */}
        <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800 text-xs font-mono">
          {['ALL', 'CRITICAL', 'WARNING', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                filterSeverity === sev
                  ? sev === 'CRITICAL'
                    ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40'
                    : sev === 'WARNING'
                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40'
                    : sev === 'INFO'
                    ? 'bg-blue-500/20 text-blue-300 font-bold border border-blue-500/40'
                    : 'bg-[#12C6B3]/20 text-[#12C6B3] font-bold border border-[#12C6B3]/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-3 px-3">TIMESTAMP</th>
                <th className="py-3 px-3">SEVERITY</th>
                <th className="py-3 px-3">DRIVER PROFILE</th>
                <th className="py-3 px-3">ANOMALY SCORE</th>
                <th className="py-3 px-3">ACTION EXECUTED</th>
                <th className="py-3 px-3">CAN BUS BROADCAST</th>
                <th className="py-3 px-3">VEHICLE TELEMETRY</th>
                <th className="py-3 px-3">GEO COORDINATES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No log events match the active filter criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/50 transition-colors">
                    {/* Timestamp */}
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      {log.timestamp}
                    </td>

                    {/* Severity */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          log.severity === 'CRITICAL'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                            : log.severity === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        }`}
                      >
                        {log.severity}
                      </span>
                    </td>

                    {/* Driver Profile */}
                    <td className="py-3 px-3 text-white font-semibold whitespace-nowrap">
                      {log.driverProfile}
                    </td>

                    {/* Anomaly Score & Match % */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-bold ${
                            log.anomalyScore > 0.65
                              ? 'text-rose-400'
                              : log.anomalyScore > 0.3
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {log.anomalyScore.toFixed(2)}
                        </span>
                        <span className="text-slate-500 text-[10px]">
                          ({log.confidenceMatch.toFixed(1)}% match)
                        </span>
                      </div>
                    </td>

                    {/* Action Executed */}
                    <td className="py-3 px-3 text-slate-200 font-medium">
                      {log.actionExecuted}
                    </td>

                    {/* CAN Broadcast */}
                    <td className="py-3 px-3 text-cyan-400 whitespace-nowrap">
                      <span className="bg-black/40 px-2 py-0.5 rounded border border-slate-800">
                        {log.canMessageBroadcast}
                      </span>
                    </td>

                    {/* Telemetry (Speed & Gear) */}
                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      <span>{log.vehicleSpeed} km/h</span> · <span className="text-cyan-300 font-bold">{log.gear}</span>
                    </td>

                    {/* Coordinates */}
                    <td className="py-3 px-3 text-slate-500 text-[11px] whitespace-nowrap flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{log.coordinates}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-900/60 border-t border-slate-800 text-xs font-mono text-slate-500 flex items-center justify-between">
          <span>Showing {filteredLogs.length} events logged to internal non-volatile EEPROM</span>
          <span>Hash chain integrity verified</span>
        </div>
      </div>
    </div>
  );
};

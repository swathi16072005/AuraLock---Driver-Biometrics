import React, { useState } from 'react';
import { KeyRound, ShieldAlert, CheckCircle2, Fingerprint, X } from 'lucide-react';
import { useAuraLock } from '../context/AuraLockContext';

interface ManualOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ManualOverrideModal: React.FC<ManualOverrideModalProps> = ({ isOpen, onClose }) => {
  const { executeManualOverride, engineStatus } = useAuraLock();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = executeManualOverride(pin);
    if (ok) {
      setSuccess(true);
      setError(false);
      setTimeout(() => {
        setSuccess(false);
        setPin('');
        onClose();
      }, 1000);
    } else {
      setError(true);
      setSuccess(false);
    }
  };

  const handleSimulatePasskey = () => {
    executeManualOverride('7788');
    setSuccess(true);
    setTimeout(() => {
      setSuccess(false);
      setPin('');
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-[#0b101c] border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative glow-blue animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white font-gauge">
              ECU 2FA Biometric Override
            </h3>
            <p className="text-xs text-slate-400">
              Out-of-band challenge to release Limp-Mode lockout
            </p>
          </div>
        </div>

        {engineStatus === 'SAFE_LIMP_MODE' && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              Vehicle currently locked in <strong>SAFE LIMP-MODE (20 km/h)</strong> due to behavioral anomaly trip.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5">
              Enter Driver Security PIN:
            </label>
            <input
              type="password"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setError(false);
              }}
              placeholder="Demo PIN: 7788 or 1234"
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-center font-mono text-xl tracking-widest text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
              autoFocus
            />
          </div>

          {error && (
            <p className="text-xs text-rose-400 font-mono text-center">
              Invalid security PIN. Try demo code &apos;7788&apos; or &apos;1234&apos;.
            </p>
          )}

          {success && (
            <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Authentication Verified! Restoring full powertrain envelope...</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#12C6B3] hover:bg-[#0fb3a1] text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Verify PIN
            </button>

            <button
              type="button"
              onClick={handleSimulatePasskey}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span>FIDO2 Passkey</span>
            </button>
          </div>
        </form>

        <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-500 font-mono text-center">
          Jury Demo Hint: Use PIN <span className="text-cyan-400 font-bold">7788</span> or tap FIDO2 Passkey.
        </div>
      </div>
    </div>
  );
};

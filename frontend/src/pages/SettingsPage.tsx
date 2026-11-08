import React, { useState } from 'react';
import {
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  RotateCcw,
  Info,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Volume2,
  Clock,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';

interface SettingsPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const [userName, setUserName] = useState('Dr. Sarah Chen');
  const [userRole, setUserRole] = useState('Lead CISO & ICS Security Architect');
  const [clearance, setClearance] = useState('Level 4 (Top Secret - LifeSciences GxP)');
  const [audioAlerts, setAudioAlerts] = useState(true);
  const [autoRefreshSec, setAutoRefreshSec] = useState('15');
  const [accentTheme, setAccentTheme] = useState('neon-green');
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetDatabase = async () => {
    if (!window.confirm('Are you sure you want to reset the PHARMASEC database to pristine demonstration seed records? All custom incidents will be restored to defaults.')) {
      return;
    }
    try {
      setResetting(true);
      const res = await api.resetDatabase();
      setResetMessage(res.message);
      setTimeout(() => setResetMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Error resetting database');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-slate-300" />
          <span>PHARMASEC Platform Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          SOC Operator credentials, simulation defaults, alert audio toggles, and database management.
        </p>
      </div>

      {resetMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-[#00FF9D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{resetMessage}</span>
        </div>
      )}

      {/* Operator Profile */}
      <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4 text-cyan-400" />
          <span>SOC Analyst Profile</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="text-slate-400 font-semibold block mb-1">Operator Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Security Role</label>
            <input
              type="text"
              value={userRole}
              onChange={(e) => setUserRole(e.target.value)}
              className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Security Clearance</label>
            <input
              type="text"
              value={clearance}
              onChange={(e) => setClearance(e.target.value)}
              className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Preferences & Telemetry */}
      <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#00FF9D]" />
          <span>SOC Notification & Polling Preferences</span>
        </h2>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
            <div className="flex items-center gap-3">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="font-semibold text-white block">Audible SOC Alarm Sound Effects</span>
                <span className="text-[11px] text-slate-400">
                  Simulate high-frequency DEFCON alarm tones during critical ransomware & manipulation alerts
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={audioAlerts}
              onChange={(e) => setAudioAlerts(e.target.checked)}
              className="rounded border-[#1B2945] bg-[#090E1A] text-cyan-500 focus:ring-0"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-amber-400" />
              <div>
                <span className="font-semibold text-white block">Telemetry Auto-Refresh Interval</span>
                <span className="text-[11px] text-slate-400">
                  Frequency of polling background SCADA and distribution sensors
                </span>
              </div>
            </div>
            <select
              value={autoRefreshSec}
              onChange={(e) => setAutoRefreshSec(e.target.value)}
              className="bg-[#111C35] border border-[#1B2945] text-slate-200 rounded px-2.5 py-1 text-xs focus:outline-none focus:border-cyan-400 font-mono"
            >
              <option value="5">Every 5 Seconds</option>
              <option value="15">Every 15 Seconds</option>
              <option value="30">Every 30 Seconds</option>
              <option value="60">Every 60 Seconds</option>
            </select>
          </div>
        </div>
      </div>

      {/* Database Management & Factory Reset */}
      <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-3">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <RotateCcw className="w-4 h-4 text-rose-400" />
          <span>Database Maintenance & Demonstration Reset</span>
        </h2>

        <p className="text-xs text-slate-400 leading-relaxed">
          Reset SQLite database back to initial seed data (22 threat events, 12 security incidents, 7 GxP systems).
          Useful after running attack simulations to verify baseline restoration.
        </p>

        <button
          onClick={handleResetDatabase}
          disabled={resetting}
          className="px-4 py-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
          <span>{resetting ? 'Resetting Database...' : 'Restore Demonstration Baseline Data'}</span>
        </button>
      </div>

      {/* About & Educational Disclaimer */}
      <div className="rounded-xl bg-[#090E1A] border border-[#1B2945] p-5 space-y-3 text-xs">
        <div className="flex items-center gap-2 text-cyan-400 font-bold">
          <Info className="w-4 h-4" />
          <span>About PHARMASEC & Educational Disclaimer</span>
        </div>

        <p className="text-slate-400 leading-relaxed">
          <strong className="text-white">PHARMASEC</strong> is an enterprise pharmaceutical cybersecurity monitoring and educational simulation platform engineered to showcase cyber defenses for manufacturing execution systems (MES), laboratory information management systems (LIMS), electronic batch records (EBR), and distribution networks under FDA 21 CFR Part 11 and EU GxP regulatory frameworks.
        </p>

        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed">
          <strong>LEGAL & SAFETY STATEMENT: </strong>
          All attack simulations, threat statistics, geographic coordinates, and incident scenarios are synthetic demonstration artifacts executing strictly in an isolated local sandbox. No actual malware, ransomware, credential theft, or unauthorized network scanning is conducted or facilitated.
        </div>
      </div>
    </div>
  );
};

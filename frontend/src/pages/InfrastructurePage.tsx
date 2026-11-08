import React, { useState, useEffect } from 'react';
import {
  Server,
  Activity,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Cpu,
  HardDrive,
  Network,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  Lock,
  Unlock,
  Radio,
  FileCheck2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { PharmaceuticalSystem } from '../types';
import { api } from '../services/api';

interface InfrastructurePageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const InfrastructurePage: React.FC<InfrastructurePageProps> = ({ onNavigate }) => {
  const [systems, setSystems] = useState<PharmaceuticalSystem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSystemCode, setSelectedSystemCode] = useState<string | null>(null);
  const [systemDetail, setSystemDetail] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchSystems = async () => {
    try {
      setLoading(true);
      const data = await api.getSystems();
      setSystems(data);
      if (!selectedSystemCode && data.length > 0) {
        setSelectedSystemCode(data[0].code);
      }
    } catch (err) {
      console.error('Failed to fetch infrastructure systems', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (code: string) => {
    try {
      setDetailLoading(true);
      const detail = await api.getSystemDetail(code);
      setSystemDetail(detail);
    } catch (err) {
      console.error(`Failed to fetch details for ${code}`, err);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchSystems();
  }, []);

  useEffect(() => {
    if (selectedSystemCode) {
      fetchDetail(selectedSystemCode);
    }
  }, [selectedSystemCode]);

  const handleAction = async (code: string, action: 'scan' | 'isolate' | 'normalize') => {
    try {
      const res = await api.performSystemAction(code, action);
      setActionSuccess(res.message);
      fetchSystems();
      fetchDetail(code);
      setTimeout(() => setActionSuccess(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Server className="w-6 h-6 text-cyan-400" />
            <span>Pharmaceutical Infrastructure Monitor</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time telemetry and supervisory control for 7 virtual GxP manufacturing systems, bioreactors, and distribution chains.
          </p>
        </div>

        {actionSuccess && (
          <div className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-[#00FF9D] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{actionSuccess}</span>
          </div>
        )}
      </div>

      {/* Virtual Demonstration Assets Watermark */}
      <div className="p-3 rounded-lg bg-[#090E1A] border border-[#1B2945] flex items-center justify-between text-xs">
        <span className="text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00FF9D] animate-ping" />
          <span>VIRTUAL DEMONSTRATION ASSETS: Safe, non-invasive digital twin telemetry.</span>
        </span>
        <span className="font-mono text-cyan-400 text-[11px]">
          PROTOCOL ENCLAVES: OPC UA • MODBUS TCP • HL7 FHIR • MQTT-SN
        </span>
      </div>

      {/* Systems Grid & Inspector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Systems Cards Grid (7 Columns) */}
        <div className="lg:col-span-7 space-y-3">
          {systems.map((sys) => {
            const isSelected = selectedSystemCode === sys.code;
            const isDegraded = sys.operational_status !== 'NORMAL';
            const statusColor = isDegraded ? 'text-amber-400' : 'text-[#00FF9D]';
            const riskColor =
              sys.risk_score > 50 ? 'text-rose-400' : sys.risk_score > 25 ? 'text-amber-400' : 'text-[#00FF9D]';

            return (
              <div
                key={sys.code}
                onClick={() => setSelectedSystemCode(sys.code)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#111C35] border-cyan-400/60 shadow-lg shadow-cyan-950/40'
                    : 'bg-[#0D1527] border-[#1B2945] hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#090E1A] border border-[#16223B] flex items-center justify-center text-cyan-400">
                      <Server className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{sys.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#090E1A] text-slate-400 border border-[#1B2945]">
                          {sys.protocol.split('/')[0]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{sys.full_title}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-xs font-mono font-bold ${riskColor}`}>
                      Risk Score: {sys.risk_score}/100
                    </span>
                    <div className="text-[11px] text-slate-400 flex items-center justify-end gap-1.5 mt-1">
                      <span className={`w-2 h-2 rounded-full ${isDegraded ? 'bg-amber-400 animate-pulse' : 'bg-[#00FF9D]'}`} />
                      <span className={statusColor}>{sys.operational_status}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#16223B] flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-mono">{sys.node_count} Virtual Nodes</span>
                  <span>Active Alerts: <span className={sys.active_alerts > 0 ? 'text-rose-400 font-bold' : 'text-slate-300'}>{sys.active_alerts}</span></span>
                  <span className="text-slate-500 font-mono">Last Sync: {sys.last_monitored.split(' ')[1] || sys.last_monitored}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected System Inspector & Telemetry (5 Columns) */}
        <div className="lg:col-span-5">
          {detailLoading || !systemDetail ? (
            <div className="h-full min-h-[500px] rounded-xl bg-[#0D1527] border border-[#1B2945] flex items-center justify-center text-slate-400">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-400 mr-2" />
              <span>Loading telemetry...</span>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-[#1B2945]">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">
                    SYSTEM ENCLAVE TELEMETRY
                  </span>
                  <h2 className="text-lg font-bold text-white mt-1">
                    {systemDetail.system.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {systemDetail.system.full_title}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">
                    {systemDetail.system.security_status}
                  </span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleAction(systemDetail.system.code, 'scan')}
                  className="py-2 px-2.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>GxP Scan</span>
                </button>

                <button
                  onClick={() => handleAction(systemDetail.system.code, 'isolate')}
                  className="py-2 px-2.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/40 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Isolate Cell</span>
                </button>

                <button
                  onClick={() => handleAction(systemDetail.system.code, 'normalize')}
                  className="py-2 px-2.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/40 text-[#00FF9D] border border-emerald-500/30 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Normalize</span>
                </button>
              </div>

              {/* Real-time Telemetry Metrics */}
              <div>
                <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#00FF9D]" />
                  <span>Live Process Telemetry</span>
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(systemDetail.system.telemetry).map(([key, val]) => (
                    <div key={key} className="p-2.5 rounded-lg bg-[#090E1A] border border-[#16223B]">
                      <span className="text-[10px] text-slate-400 block font-mono capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono font-semibold text-slate-200 mt-0.5 inline-block truncate max-w-full">
                        {typeof val === 'boolean' ? (val ? 'TRUE' : 'FALSE') : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cryptographic Ledger & Description */}
              <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] space-y-1.5 text-xs">
                <span className="text-[10px] uppercase font-mono text-slate-400 block flex items-center gap-1">
                  <FileCheck2 className="w-3 h-3 text-[#00FF9D]" />
                  21 CFR Part 11 Integrity Hash
                </span>
                <div className="font-mono text-[11px] text-cyan-300 break-all">
                  {systemDetail.system.telemetry.integrity_hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}
                </div>
              </div>

              {/* Associated Threat Events */}
              <div>
                <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Associated Security Alerts</span>
                </h3>

                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 text-xs">
                  {systemDetail.associated_threats.length === 0 ? (
                    <div className="text-slate-500 text-[11px] italic">No active threat alerts for this system.</div>
                  ) : (
                    systemDetail.associated_threats.map((t: any) => (
                      <div
                        key={t.id}
                        className="p-2 rounded bg-[#090E1A] border border-[#16223B] flex items-center justify-between"
                      >
                        <span className="text-slate-200 font-medium truncate max-w-[200px]">{t.threat_name}</span>
                        <span className="text-[10px] font-bold text-rose-400 uppercase">{t.severity}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

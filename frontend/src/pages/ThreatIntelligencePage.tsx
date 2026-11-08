import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  ArrowUpDown,
  ExternalLink,
  Shield,
  Clock,
  Radio,
  FileWarning,
  Check,
  RefreshCw,
  X
} from 'lucide-react';
import { ThreatEvent, ThreatCategory, SeverityLevel, ThreatStatus } from '../types';
import { api } from '../services/api';

interface ThreatIntelligencePageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const ThreatIntelligencePage: React.FC<ThreatIntelligencePageProps> = ({ onNavigate }) => {
  const [threats, setThreats] = useState<ThreatEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [activeModalThreat, setActiveModalThreat] = useState<ThreatEvent | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchThreats = async () => {
    try {
      setLoading(true);
      const data = await api.getThreats({
        category: selectedCategory,
        severity: selectedSeverity,
        status: selectedStatus,
        search: searchTerm,
      });
      setThreats(data);
    } catch (err) {
      console.error('Failed to fetch threats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreats();
  }, [selectedCategory, selectedSeverity, selectedStatus]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchThreats();
    }, 300);
    return () => clearInterval(timer);
  }, [searchTerm]);

  const handleMitigate = async (id: number) => {
    try {
      await api.mitigateThreat(id);
      setActionMessage(`Threat #${id} marked as MITIGATED.`);
      fetchThreats();
      if (activeModalThreat && activeModalThreat.id === id) {
        setActiveModalThreat({ ...activeModalThreat, status: 'MITIGATED' });
      }
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error mitigating threat');
    }
  };

  const handlePromoteToIncident = async (id: number) => {
    try {
      const res = await api.promoteThreatToIncident(id);
      setActionMessage(`Promoted Threat #${id} to ${res.incident_id}!`);
      setTimeout(() => setActionMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error promoting to incident');
    }
  };

  const categories = [
    'ALL',
    'Phishing',
    'Ransomware',
    'Distributed Denial of Service (DDoS)',
    'Malware',
    'Data Breach',
    'Unauthorized Access',
    'Data Manipulation',
  ];

  return (
    <div className="space-y-6">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-[#00FF9D]" />
            <span>Threat Intelligence Center</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Pharmaceutical cyber threat catalog, indicators of compromise (IOCs), and MITRE ATT&CK framework mapping.
          </p>
        </div>

        {actionMessage && (
          <div className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-[#00FF9D] text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <Check className="w-4 h-4" />
            <span>{actionMessage}</span>
          </div>
        )}
      </div>

      {/* Search and Filters Toolbar */}
      <div className="p-4 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by threat name, system, IOC, impact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-400"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c}
              </option>
            ))}
          </select>

          {/* Severity */}
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="MITIGATED">Mitigated</option>
            <option value="IN_REVIEW">In Review</option>
          </select>

          <button
            onClick={fetchThreats}
            className="p-2 rounded-lg bg-[#090E1A] border border-[#1B2945] text-slate-400 hover:text-white"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00FF9D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Threats Table / Cards */}
      <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1B2945] bg-[#0A101D] text-[11px] font-mono uppercase text-slate-400">
                <th className="py-3.5 px-4">Threat Name & Category</th>
                <th className="py-3.5 px-3">Severity</th>
                <th className="py-3.5 px-3">Affected System</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 hidden md:table-cell">Detection Time</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16223B] text-xs">
              {threats.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-mono">
                    No threat intelligence records matched current filters.
                  </td>
                </tr>
              ) : (
                threats.map((threat) => {
                  const isCrit = threat.severity === 'CRITICAL';
                  const isHigh = threat.severity === 'HIGH';
                  const sevBadge = isCrit
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                    : isHigh
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-blue-500/20 text-blue-300 border-blue-500/40';

                  const statusBadge =
                    threat.status === 'ACTIVE'
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      : threat.status === 'MITIGATED'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';

                  return (
                    <tr
                      key={threat.id}
                      className="hover:bg-[#111C35] transition-colors cursor-pointer"
                      onClick={() => setActiveModalThreat(threat)}
                    >
                      {/* Name & Category */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-100 flex items-center gap-2">
                          <span className="truncate max-w-[320px]">{threat.threat_name}</span>
                        </div>
                        <div className="text-[11px] text-cyan-400 font-mono mt-0.5">
                          {threat.category}
                        </div>
                      </td>

                      {/* Severity */}
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${sevBadge}`}>
                          {threat.severity}
                        </span>
                      </td>

                      {/* Affected System */}
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-300">
                          {threat.affected_system}
                        </span>
                        {threat.ioc && (
                          <div className="text-[10px] font-mono text-slate-500 truncate max-w-[180px]">
                            {threat.ioc}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${statusBadge}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {threat.status}
                        </span>
                      </td>

                      {/* Time */}
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px] hidden md:table-cell">
                        {threat.detection_time}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveModalThreat(threat)}
                            className="px-2.5 py-1 rounded bg-[#16223B] hover:bg-[#203154] text-slate-300 text-xs transition-colors"
                          >
                            Details
                          </button>
                          {threat.status !== 'MITIGATED' && (
                            <button
                              onClick={() => handleMitigate(threat.id)}
                              className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/40 text-[#00FF9D] border border-emerald-500/30 text-xs font-semibold transition-colors"
                            >
                              Mitigate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* In-Depth Threat Modal / Drawer */}
      {activeModalThreat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl bg-[#0D1527] border border-[#1B2945] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#1B2945] bg-[#090E1A] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-mono text-slate-400">THREAT INTEL RECORD #{activeModalThreat.id}</div>
                  <h3 className="text-base font-bold text-white mt-0.5">{activeModalThreat.threat_name}</h3>
                </div>
              </div>
              <button
                onClick={() => setActiveModalThreat(null)}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#16223B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Severity</span>
                  <span className="font-bold text-rose-400 mt-1 inline-block">{activeModalThreat.severity}</span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Category</span>
                  <span className="font-semibold text-cyan-400 mt-1 inline-block truncate">{activeModalThreat.category}</span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Target Asset</span>
                  <span className="font-semibold text-slate-200 mt-1 inline-block truncate">{activeModalThreat.affected_system}</span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Status</span>
                  <span className="font-semibold text-[#00FF9D] mt-1 inline-block">{activeModalThreat.status}</span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                  Potential Pharmaceutical Manufacturing Impact
                </h4>
                <p className="mt-1.5 p-3 rounded-lg bg-[#090E1A] border border-[#16223B] text-slate-300 leading-relaxed">
                  {activeModalThreat.potential_impact}
                </p>
              </div>

              {activeModalThreat.ioc && (
                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                    Observed Indicator of Compromise (IOC)
                  </h4>
                  <div className="mt-1.5 p-3 rounded-lg bg-[#090E1A] border border-[#16223B] font-mono text-amber-300 break-all">
                    {activeModalThreat.ioc}
                  </div>
                </div>
              )}

              {activeModalThreat.mitre_tactic && (
                <div>
                  <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                    MITRE ATT&CK Mapping
                  </h4>
                  <div className="mt-1.5 p-3 rounded-lg bg-[#090E1A] border border-[#16223B] font-mono text-[#00FF9D]">
                    {activeModalThreat.mitre_tactic}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-slate-300 uppercase tracking-wider text-[11px]">
                  Recommended GxP Mitigation & Response
                </h4>
                <p className="mt-1.5 p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 leading-relaxed">
                  {activeModalThreat.recommended_mitigation}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 border-t border-[#1B2945] bg-[#090E1A] flex items-center justify-between">
              <button
                onClick={() => handlePromoteToIncident(activeModalThreat.id)}
                className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-colors"
              >
                Promote to Active Incident
              </button>

              <div className="flex items-center gap-2">
                {activeModalThreat.status !== 'MITIGATED' && (
                  <button
                    onClick={() => handleMitigate(activeModalThreat.id)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 text-xs font-bold transition-colors"
                  >
                    Mark as Mitigated
                  </button>
                )}
                <button
                  onClick={() => setActiveModalThreat(null)}
                  className="px-4 py-2 rounded-lg bg-[#16223B] hover:bg-[#203154] text-slate-300 text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

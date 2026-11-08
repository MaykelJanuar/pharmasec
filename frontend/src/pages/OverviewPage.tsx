import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Server,
  Activity,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Clock,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  AlertOctagon
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { OverviewDashboardData, ThreatEvent } from '../types';
import { api } from '../services/api';

interface OverviewPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Phishing: '#3B82F6',
  Ransomware: '#EF4444',
  'Distributed Denial of Service (DDoS)': '#F59E0B',
  Malware: '#EC4899',
  'Data Breach': '#8B5CF6',
  'Unauthorized Access': '#06B6D4',
  'Data Manipulation': '#10B981',
};

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const [data, setData] = useState<OverviewDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState('24h');

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getOverview();
      setData(res);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 space-y-4">
        <RefreshCw className="w-8 h-8 animate-spin text-[#00FF9D]" />
        <span className="font-mono text-sm">Synchronizing PHARMASEC Threat Feed...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-300 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertOctagon className="w-6 h-6 text-rose-400" />
          <span>Error loading overview: {error}</span>
        </div>
        <button
          onClick={fetchOverview}
          className="px-4 py-2 bg-rose-600/30 hover:bg-rose-600/50 rounded-lg text-sm transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const scoreColor =
    data.security_score >= 80 ? 'text-[#00FF9D]' : data.security_score >= 60 ? 'text-amber-400' : 'text-rose-400';
  const scoreBorder =
    data.security_score >= 80 ? 'border-[#00FF9D]/40' : data.security_score >= 60 ? 'border-amber-400/40' : 'border-rose-400/40';

  return (
    <div className="space-y-6">
      {/* Page Title & Time Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Security Operations Center</span>
            <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              LIVE TELEMETRY
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time defense monitoring of pharmaceutical manufacturing plants, electronic batch records, and cold-chain distribution.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="flex items-center bg-[#0D1527] border border-[#1B2945] rounded-lg p-1 text-xs">
            {['24h', '7d', '30d'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded font-medium transition-all ${
                  timeRange === range
                    ? 'bg-[#1E2D4A] text-[#00FF9D] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range === '24h' ? 'Last 24 Hours' : range === '7d' ? 'Past 7 Days' : '30 Days'}
              </button>
            ))}
          </div>

          <button
            onClick={fetchOverview}
            disabled={loading}
            className="p-2 rounded-lg bg-[#0D1527] border border-[#1B2945] text-slate-300 hover:text-white hover:border-slate-600 transition-all cursor-pointer"
            title="Refresh SOC Feed"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00FF9D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Top SOC Metrics Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Security Score */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] relative overflow-hidden group hover:border-[#2D4370] transition-all">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Overall Security Score
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className={`text-4xl font-extrabold tracking-tight ${scoreColor}`}>
                  {data.security_score}
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-[#00FF9D]" />
                <span className="font-semibold text-slate-200">{data.security_posture}</span>
              </div>
            </div>
            <div className={`w-14 h-14 rounded-full border-2 ${scoreBorder} flex items-center justify-center bg-slate-900/60`}>
              <ShieldCheck className={`w-7 h-7 ${scoreColor}`} />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#16223B] flex items-center justify-between text-[11px] text-slate-400">
            <span>Dynamic GxP Risk Metric</span>
            <span className="text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +2.4% vs 24h
            </span>
          </div>
        </div>

        {/* Metric 2: Total Detected Threats */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] hover:border-[#2D4370] transition-all cursor-pointer" onClick={() => onNavigate('threats')}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Total Detected Threats
              </span>
              <div className="text-4xl font-extrabold text-white mt-2">
                {data.total_threats}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold">
                  {data.severity_breakdown.critical} Critical
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {data.severity_breakdown.high} High
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#16223B] flex items-center justify-between text-[11px] text-slate-400">
            <span>{data.severity_breakdown.medium} Medium • {data.severity_breakdown.low} Low</span>
            <span className="text-cyan-400 hover:underline flex items-center">
              View All <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Metric 3: Monitored Pharma Systems */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] hover:border-[#2D4370] transition-all cursor-pointer" onClick={() => onNavigate('infrastructure')}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Monitored Systems
              </span>
              <div className="text-4xl font-extrabold text-white mt-2 flex items-baseline gap-2">
                <span>{data.monitored_systems_count}</span>
                <span className="text-xs text-slate-400 font-normal">Virtual GxP Assets</span>
              </div>
              <div className="mt-2 text-xs flex items-center gap-1.5 text-slate-400">
                {data.degraded_systems_count > 0 ? (
                  <span className="text-amber-400 flex items-center gap-1 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {data.degraded_systems_count} Degraded / At Risk
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    All 7 Systems Nominal
                  </span>
                )}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Server className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#16223B] flex items-center justify-between text-[11px] text-slate-400">
            <span>MES • LIMS • EBR • WMS • ERP</span>
            <span className="text-cyan-400 hover:underline flex items-center">
              Monitor <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>

        {/* Metric 4: Active Security Incidents */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] hover:border-[#2D4370] transition-all cursor-pointer" onClick={() => onNavigate('incidents')}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Active Incidents
              </span>
              <div className="text-4xl font-extrabold text-white mt-2">
                {data.active_incidents}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                <span className="text-rose-400 font-semibold">Under Investigation / Contained</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#16223B] flex items-center justify-between text-[11px] text-slate-400">
            <span>Assigned to SOC Responders</span>
            <span className="text-cyan-400 hover:underline flex items-center">
              Incident Center <ArrowUpRight className="w-3 h-3 ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Threat Activity Over Time (2 Columns) */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0D1527] border border-[#1B2945]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#00FF9D]" />
                Threat & Anomaly Activity (Simulated Timeline)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Volumetric attack events, blocked intrusions, and pharmaceutical sensor anomalies
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-2.5 py-1 rounded">
              POLLING: 10 SEC
            </span>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.activity_timeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF3B5C" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF3B5C" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="blockedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF9D" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#00FF9D" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#16223B" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090E1A',
                    borderColor: '#1B2945',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#E2E8F0',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="threats"
                  name="Detected Threats"
                  stroke="#FF3B5C"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#threatGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="blocked"
                  name="Mitigated / Blocked"
                  stroke="#00FF9D"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#blockedGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Threat Distribution by Category (1 Column) */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Threats by Category
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Breakdown across the 7 core cybersecurity vectors
            </p>
          </div>

          <div className="h-[210px] w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.threat_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="count"
                  nameKey="category"
                >
                  {data.threat_distribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CATEGORY_COLORS[entry.category] || '#38BDF8'}
                      stroke="#0D1527"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#090E1A',
                    borderColor: '#1B2945',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px] text-slate-300 border-t border-[#16223B] pt-3">
            {data.threat_distribution.slice(0, 6).map((item) => (
              <div key={item.category} className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#38BDF8' }}
                />
                <span className="truncate">{item.category}</span>
                <span className="font-mono text-slate-400 ml-auto">({item.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Systems Status & Recent Events Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monitored Pharmaceutical Systems Quick Grid (1 Column) */}
        <div className="p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              Infrastructure Assets
            </h2>
            <button
              onClick={() => onNavigate('infrastructure')}
              className="text-xs text-cyan-400 hover:underline flex items-center"
            >
              Details <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {data.systems_summary.map((sys) => {
              const isDegraded = sys.operational_status !== 'NORMAL';
              return (
                <div
                  key={sys.code}
                  onClick={() => onNavigate('infrastructure')}
                  className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] hover:border-cyan-500/40 transition-all cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        isDegraded ? 'bg-amber-400 animate-pulse' : 'bg-[#00FF9D]'
                      }`}
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">{sys.code}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[150px]">
                        {sys.name.split('-')[1] || sys.name}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-right">
                    <div className="text-right">
                      <div
                        className={`text-xs font-mono font-bold ${
                          sys.risk_score > 50
                            ? 'text-rose-400'
                            : sys.risk_score > 25
                            ? 'text-amber-400'
                            : 'text-[#00FF9D]'
                        }`}
                      >
                        Risk {sys.risk_score}
                      </div>
                      <div className="text-[10px] text-slate-500">{sys.operational_status}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Security Events Feed (2 Columns) */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Recent Security Events Feed
              </h2>
              <p className="text-xs text-slate-400">
                Live threat detections recorded across pharmaceutical network enclaves
              </p>
            </div>
            <button
              onClick={() => onNavigate('threats')}
              className="text-xs text-cyan-400 hover:underline flex items-center"
            >
              All Threats <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {data.recent_events.map((evt) => {
              const sevBadge =
                evt.severity === 'CRITICAL'
                  ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  : evt.severity === 'HIGH'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-blue-500/20 text-blue-300 border-blue-500/40';

              return (
                <div
                  key={evt.id}
                  className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${sevBadge}`}>
                        {evt.severity}
                      </span>
                      <span className="text-xs font-semibold text-slate-200 truncate">
                        {evt.threat_name}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-3">
                      <span>Target: <span className="text-cyan-400">{evt.affected_system}</span></span>
                      {evt.ioc && (
                        <span className="hidden md:inline font-mono text-slate-500 truncate max-w-[220px]">
                          IOC: {evt.ioc}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 text-right">
                    <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {evt.detection_time.split(' ')[1] || evt.detection_time}
                    </span>
                    <button
                      onClick={() => onNavigate('threats')}
                      className="text-xs text-[#00FF9D] hover:underline flex items-center gap-0.5 mt-1"
                    >
                      Investigate <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  History,
  ShieldCheck,
  AlertTriangle,
  Server,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Filter
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AuditLog, ReportSummaryResponse } from '../types';
import { api } from '../services/api';

interface ReportsPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [reportSummary, setReportSummary] = useState<ReportSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [filterModule, setFilterModule] = useState('ALL');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [logs, summary] = await Promise.all([
        api.getAuditLogs(60),
        api.getReportSummary()
      ]);
      setAuditLogs(logs);
      setReportSummary(summary);
    } catch (err) {
      console.error('Failed to load reporting data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportPDF = () => {
    if (!reportSummary) return;
    try {
      setExportingPdf(true);
      const doc = new jsPDF();

      // Top Navy Header Banner
      doc.setFillColor(9, 14, 26);
      doc.rect(0, 0, 210, 35, 'F');

      // Title & Branding
      doc.setTextColor(0, 255, 157);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('PHARMASEC', 14, 18);

      doc.setFontSize(10);
      doc.setTextColor(0, 240, 255);
      doc.setFont('helvetica', 'normal');
      doc.text('Pharmaceutical Cybersecurity Intelligence Center', 14, 25);

      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(`REPORT ID: ${reportSummary.report_id}`, 140, 18);
      doc.text(`GENERATED: ${reportSummary.generation_date}`, 140, 25);

      // Executive Summary Section
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('1. Executive Cybersecurity Summary', 14, 45);

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const splitSummary = doc.splitTextToSize(reportSummary.executive_summary, 182);
      doc.text(splitSummary, 14, 52);

      // Threat Statistics Table
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('2. Threat Intelligence Metrics', 14, 72);

      autoTable(doc, {
        startY: 76,
        head: [['Metric', 'Observed Value', 'Defense Evaluation']],
        body: [
          ['Total Detected Threat Events', `${reportSummary.threat_metrics.total_detected}`, 'Recorded across 7 attack vectors'],
          ['Active Threats Under Containment', `${reportSummary.threat_metrics.active_threats}`, 'Requires continuous SOC monitoring'],
          ['Critical Severity Incursions', `${reportSummary.threat_metrics.critical_severity}`, 'Targeting production and batch records'],
          ['Threat Mitigation Success Rate', `${reportSummary.threat_metrics.mitigated_rate_pct}%`, 'Exceeds standard 90% GxP target baseline'],
        ],
        headStyles: { fillColor: [13, 21, 39], textColor: [0, 255, 157], fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 3 },
      });

      // Systems Infrastructure Matrix
      const afterThreatsY = (doc as any).lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('3. Pharmaceutical Infrastructure Status', 14, afterThreatsY);

      autoTable(doc, {
        startY: afterThreatsY + 4,
        head: [['Code', 'System Name', 'Operational Status', 'Risk Level (0-100)', 'Active Alerts']],
        body: reportSummary.systems_status.map((s) => [
          s.code,
          s.name,
          s.status,
          `${s.risk}/100`,
          `${s.alerts}`,
        ]),
        headStyles: { fillColor: [13, 21, 39], textColor: [0, 240, 255], fontStyle: 'bold' },
        styles: { fontSize: 8, cellPadding: 2.5 },
      });

      // Strategic Recommendations
      const afterSystemsY = (doc as any).lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text('4. Strategic GxP Defense Recommendations', 14, afterSystemsY);

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      let recY = afterSystemsY + 6;
      reportSummary.strategic_recommendations.forEach((rec, idx) => {
        doc.text(`• ${rec}`, 16, recY);
        recY += 5;
      });

      // Footer
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'CONFIDENTIAL PHARMACEUTICAL REPORT • Generated for educational and demonstration purposes • FDA 21 CFR Part 11 Compliant Audit Log',
        14,
        288
      );

      doc.save(`PHARMASEC_Executive_Report_${Date.now()}.pdf`);
    } catch (err) {
      console.error('Failed to export PDF', err);
      alert('Error generating PDF report');
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportCSV = () => {
    if (auditLogs.length === 0) return;
    const headers = ['ID', 'Action', 'Module', 'Details', 'Actor', 'Timestamp', 'IP Address'];
    const rows = auditLogs.map((l) => [
      l.id,
      `"${l.action}"`,
      `"${l.module}"`,
      `"${l.details.replace(/"/g, '""')}"`,
      `"${l.actor}"`,
      `"${l.timestamp}"`,
      `"${l.ip_address}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PHARMASEC_Audit_Logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLogs = auditLogs.filter((log) => {
    if (filterModule === 'ALL') return true;
    return log.module === filterModule;
  });

  return (
    <div className="space-y-6">
      {/* Title & Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-[#00FF9D]" />
            <span>Audit & Executive Intelligence Reports</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Generate formal executive PDF intelligence briefings, download CSV logs, and inspect immutable audit events.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0D1527] border border-[#1B2945] hover:border-slate-500 text-slate-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleExportPDF}
            disabled={exportingPdf || !reportSummary}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-600/30 cursor-pointer"
          >
            {exportingPdf ? (
              <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Generate Executive PDF Report</span>
          </button>
        </div>
      </div>

      {/* Executive Report Preview Card */}
      {reportSummary && (
        <div className="p-6 rounded-xl bg-[#0D1527] border border-[#1B2945] space-y-4">
          <div className="flex items-start justify-between pb-4 border-b border-[#1B2945]">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-semibold">
                EXECUTIVE BRIEFING PREVIEW
              </span>
              <h2 className="text-lg font-bold text-white mt-1">
                Pharmaceutical Cybersecurity Posture & Defense Analysis
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                Report Identifier: {reportSummary.report_id} • Generated: {reportSummary.generation_date}
              </span>
            </div>

            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-500/10 text-[#00FF9D] border border-emerald-500/30">
              MITIGATION RATE: {reportSummary.threat_metrics.mitigated_rate_pct}%
            </span>
          </div>

          <p className="text-slate-300 text-xs leading-relaxed bg-[#090E1A] p-4 rounded-lg border border-[#16223B]">
            {reportSummary.executive_summary}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Detected Threats</span>
              <span className="text-2xl font-extrabold text-white mt-1 block">
                {reportSummary.threat_metrics.total_detected}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Active Under Investigation</span>
              <span className="text-2xl font-extrabold text-amber-400 mt-1 block">
                {reportSummary.threat_metrics.active_threats}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Critical Severity</span>
              <span className="text-2xl font-extrabold text-rose-400 mt-1 block">
                {reportSummary.threat_metrics.critical_severity}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
              <span className="text-[10px] text-slate-500 uppercase font-mono block">Monitored Enclaves</span>
              <span className="text-2xl font-extrabold text-cyan-400 mt-1 block">
                {reportSummary.systems_status.length} GxP Assets
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Audit Log Trail */}
      <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <History className="w-4 h-4 text-cyan-400" />
            <span>Chronological GxP Audit Log History</span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterModule}
              onChange={(e) => setFilterModule(e.target.value)}
              className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Modules</option>
              <option value="CORE">CORE</option>
              <option value="THREAT_INTELLIGENCE">Threat Intel</option>
              <option value="INFRASTRUCTURE">Infrastructure</option>
              <option value="ATTACK_SIMULATOR">Simulator Lab</option>
              <option value="INCIDENT_CENTER">Incident Center</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#090E1A] border-b border-[#1B2945] text-[10px] font-mono uppercase text-slate-400">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Module</th>
                <th className="py-2.5 px-3">Action Type</th>
                <th className="py-2.5 px-3">Details & Telemetry</th>
                <th className="py-2.5 px-3">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#16223B]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-mono">
                    No audit records found for this module.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#111C35] transition-colors">
                    <td className="py-2.5 px-3 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                      {log.timestamp}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-cyan-400 text-[11px]">
                      {log.module}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-200">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 max-w-[380px] truncate">
                      {log.details}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                      {log.actor}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

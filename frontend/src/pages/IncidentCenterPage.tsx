import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Shield,
  User,
  ArrowRight,
  FileText,
  RefreshCw,
  X,
  Send,
  MessageSquare,
  AlertOctagon
} from 'lucide-react';
import { SecurityIncident, IncidentStatus, SeverityLevel } from '../types';
import { api } from '../services/api';

interface IncidentCenterPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const IncidentCenterPage: React.FC<IncidentCenterPageProps> = ({ onNavigate }) => {
  const [incidents, setIncidents] = useState<SecurityIncident[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // New incident form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Ransomware');
  const [newSeverity, setNewSeverity] = useState('HIGH');
  const [newSystem, setNewSystem] = useState('EBR - Electronic Batch Records');
  const [newDescription, setNewDescription] = useState('');
  const [newPlaybook, setNewPlaybook] = useState('');

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const data = await api.getIncidents({
        status: statusFilter,
        severity: severityFilter,
        search: searchTerm,
      });
      setIncidents(data);
      if (selectedIncident) {
        const updated = data.find((i) => i.incident_id === selectedIncident.incident_id);
        if (updated) setSelectedIncident(updated);
      }
    } catch (err) {
      console.error('Failed to load incidents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [statusFilter, severityFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchIncidents();
    }, 300);
    return () => clearInterval(timer);
  }, [searchTerm]);

  const handleStatusChange = async (incidentId: string, nextStatus: IncidentStatus) => {
    try {
      await api.updateIncident(incidentId, { status: nextStatus });
      setActionSuccess(`Updated ${incidentId} to ${nextStatus}`);
      fetchIncidents();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error updating status');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !newNote.trim()) return;
    try {
      await api.updateIncident(selectedIncident.incident_id, { notes: newNote.trim() });
      setNewNote('');
      fetchIncidents();
    } catch (err: any) {
      alert(err.message || 'Error adding note');
    }
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) {
      alert('Please fill in required fields.');
      return;
    }
    try {
      const created = await api.createIncident({
        title: newTitle.trim(),
        category: newCategory,
        severity: newSeverity,
        affected_system: newSystem,
        description: newDescription.trim(),
        response_playbook: newPlaybook.trim() || undefined,
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
      setNewPlaybook('');
      setActionSuccess(`Successfully logged incident ${created.incident_id}!`);
      fetchIncidents();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error creating incident');
    }
  };

  const parseTimeline = (notesStr?: string) => {
    try {
      return JSON.parse(notesStr || '[]');
    } catch {
      return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <span>Security Incident Center</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Active pharmaceutical cyber incident triage, responder assignment, containment playbooks, and forensic audit logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {actionSuccess && (
            <div className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-[#00FF9D] text-xs font-semibold">
              {actionSuccess}
            </div>
          )}

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-600/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Security Incident</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by ID, title, affected system..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono"
          />
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="New">New</option>
            <option value="Investigating">Investigating</option>
            <option value="Contained">Contained</option>
            <option value="Resolved">Resolved</option>
          </select>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-[#090E1A] border border-[#1B2945] text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <button
            onClick={fetchIncidents}
            className="p-2 rounded-lg bg-[#090E1A] border border-[#1B2945] text-slate-400 hover:text-white"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#00FF9D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Incidents Table & Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Incident List Table (7 Columns) */}
        <div className="lg:col-span-7 rounded-xl bg-[#0D1527] border border-[#1B2945] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#090E1A] border-b border-[#1B2945] text-[10px] font-mono uppercase text-slate-400">
                  <th className="py-3 px-3">ID</th>
                  <th className="py-3 px-3">Title & Category</th>
                  <th className="py-3 px-3">Severity</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Affected System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#16223B]">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-500 font-mono">
                      No incidents found matching current filters.
                    </td>
                  </tr>
                ) : (
                  incidents.map((inc) => {
                    const isSelected = selectedIncident?.incident_id === inc.incident_id;
                    const isCrit = inc.severity === 'CRITICAL';
                    const sevBadge = isCrit
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                      : inc.severity === 'HIGH'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-blue-500/20 text-blue-300 border-blue-500/40';

                    const statusBadge =
                      inc.status === 'Resolved'
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : inc.status === 'Contained'
                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                        : inc.status === 'Investigating'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/30';

                    return (
                      <tr
                        key={inc.id}
                        onClick={() => setSelectedIncident(inc)}
                        className={`transition-colors cursor-pointer ${
                          isSelected ? 'bg-[#16223B] border-l-4 border-cyan-400' : 'hover:bg-[#111C35]'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono font-bold text-cyan-400 whitespace-nowrap">
                          {inc.incident_id}
                        </td>
                        <td className="py-3 px-3 max-w-[220px]">
                          <div className="font-semibold text-slate-200 truncate">{inc.title}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">{inc.category}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${sevBadge}`}>
                            {inc.severity}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${statusBadge}`}>
                            {inc.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-400 truncate max-w-[140px]">
                          {inc.affected_system}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Incident Drawer (5 Columns) */}
        <div className="lg:col-span-5">
          {selectedIncident ? (
            <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-4 text-xs">
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-[#1B2945]">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 font-bold block">
                    {selectedIncident.incident_id} • DETECTED {selectedIncident.detection_time}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1 leading-snug">
                    {selectedIncident.title}
                  </h3>
                  <span className="text-xs text-slate-400 mt-0.5 block">
                    Target: <span className="text-slate-200 font-semibold">{selectedIncident.affected_system}</span>
                  </span>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded border uppercase ${
                    selectedIncident.severity === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {selectedIncident.severity}
                </span>
              </div>

              {/* Status Update Control */}
              <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] space-y-2">
                <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                  Update Investigation Status:
                </span>
                <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                  {(['New', 'Investigating', 'Contained', 'Resolved'] as IncidentStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedIncident.incident_id, st)}
                      className={`py-1.5 px-1 rounded font-semibold transition-all ${
                        selectedIncident.status === st
                          ? 'bg-cyan-600 text-slate-950 shadow-sm'
                          : 'bg-[#111C35] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 block">Incident Synopsis</span>
                <p className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedIncident.description}
                </p>
              </div>

              {/* Playbook */}
              {selectedIncident.response_playbook && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-cyan-400 block flex items-center gap-1 font-semibold">
                    <FileText className="w-3 h-3" />
                    Response Playbook SOP
                  </span>
                  <div className="p-3 rounded-lg bg-[#090E1A] border border-cyan-500/20 text-slate-300 leading-relaxed whitespace-pre-line font-mono text-[11px]">
                    {selectedIncident.response_playbook}
                  </div>
                </div>
              )}

              {/* Investigation Timeline */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                  Incident Response History & Timeline
                </span>
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                  {parseTimeline(selectedIncident.timeline_notes).map((item: any, idx: number) => (
                    <div key={idx} className="p-2 rounded bg-[#090E1A] border border-[#16223B] flex items-start gap-2 text-[11px]">
                      <span className="text-cyan-400 font-mono shrink-0">[{item.time}]</span>
                      <span className="text-slate-300">{item.text}</span>
                    </div>
                  ))}
                </div>

                {/* Add Note Input */}
                <form onSubmit={handleAddNote} className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Append investigation findings..."
                    className="flex-1 px-3 py-1.5 bg-[#090E1A] border border-[#16223B] rounded text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="p-1.5 rounded bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40"
                    title="Send Note"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-8 text-center text-slate-500 flex flex-col items-center justify-center min-h-[350px]">
              <AlertOctagon className="w-8 h-8 text-slate-600 mb-2" />
              <span className="text-xs">Select any incident row to view playbook and update status.</span>
            </div>
          )}
        </div>
      </div>

      {/* Log Security Incident Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl bg-[#0D1527] border border-[#1B2945] rounded-xl shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-[#1B2945] bg-[#090E1A] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Log New Pharmaceutical Security Incident</span>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="p-5 space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Incident Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cobalt Strike Beacon Detected on LIMS Chromatography Host"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Ransomware">Ransomware</option>
                    <option value="Phishing">Phishing</option>
                    <option value="Distributed Denial of Service (DDoS)">DDoS</option>
                    <option value="Malware">Malware</option>
                    <option value="Data Breach">Data Breach</option>
                    <option value="Unauthorized Access">Unauthorized Access</option>
                    <option value="Data Manipulation">Data Manipulation</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Severity</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value)}
                    className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="CRITICAL">Critical</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Affected Pharmaceutical Asset</label>
                <select
                  value={newSystem}
                  onChange={(e) => setNewSystem(e.target.value)}
                  className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="MES - Manufacturing Execution System">MES - Manufacturing Execution System</option>
                  <option value="LIMS - Lab Information Management">LIMS - Lab Information Management</option>
                  <option value="EBR - Electronic Batch Records">EBR - Electronic Batch Records</option>
                  <option value="WMS - Warehouse Management System">WMS - Warehouse Management System</option>
                  <option value="ERP - Enterprise Resource Planning">ERP - Enterprise Resource Planning</option>
                  <option value="Pharmaceutical Distribution Network">Pharmaceutical Distribution Network</option>
                  <option value="Pharmaceutical Inventory Database">Pharmaceutical Inventory Database</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Description & Initial Telemetry *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Detail the affected host, observed indicators, and potential batch release consequences..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Response Playbook / Actions</label>
                <textarea
                  rows={2}
                  placeholder="Steps to isolate, contain, and restore GxP compliance..."
                  value={newPlaybook}
                  onChange={(e) => setNewPlaybook(e.target.value)}
                  className="w-full px-3 py-2 bg-[#090E1A] border border-[#1B2945] rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#1B2945]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#16223B] hover:bg-[#203154] text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold"
                >
                  Submit Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

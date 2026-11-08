import {
  OverviewDashboardData,
  ThreatEvent,
  SecurityIncident,
  PharmaceuticalSystem,
  MapDataResponse,
  SimulationScenario,
  PassiveScanResponse,
  AuditLog,
  ReportSummaryResponse
} from '../types';

const API_BASE = '/api';

export const api = {
  // Overview
  async getOverview(): Promise<OverviewDashboardData> {
    const res = await fetch(`${API_BASE}/overview`);
    if (!res.ok) throw new Error('Failed to fetch overview data');
    return res.json();
  },

  // Threat Intelligence
  async getThreats(filters?: { category?: string; severity?: string; status?: string; search?: string }): Promise<ThreatEvent[]> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.severity) params.append('severity', filters.severity);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const res = await fetch(`${API_BASE}/threats?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch threats');
    return res.json();
  },

  async mitigateThreat(threatId: number): Promise<{ message: string; threat_id: number; status: string }> {
    const res = await fetch(`${API_BASE}/threats/${threatId}/mitigate`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to mitigate threat');
    return res.json();
  },

  async promoteThreatToIncident(threatId: number): Promise<{ message: string; incident_id: string; id: number }> {
    const res = await fetch(`${API_BASE}/threats/${threatId}/promote-incident`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to promote threat to incident');
    return res.json();
  },

  // Global Threat Map
  async getMapData(filters?: { category?: string; severity?: string }): Promise<MapDataResponse> {
    const params = new URLSearchParams();
    if (filters?.category) params.append('category', filters.category);
    if (filters?.severity) params.append('severity', filters.severity);

    const res = await fetch(`${API_BASE}/map-data?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch map data');
    return res.json();
  },

  // Infrastructure Monitor
  async getSystems(): Promise<PharmaceuticalSystem[]> {
    const res = await fetch(`${API_BASE}/systems`);
    if (!res.ok) throw new Error('Failed to fetch pharmaceutical systems');
    return res.json();
  },

  async getSystemDetail(code: string): Promise<any> {
    const res = await fetch(`${API_BASE}/systems/${code}`);
    if (!res.ok) throw new Error(`Failed to fetch system details for ${code}`);
    return res.json();
  },

  async performSystemAction(code: string, action: 'scan' | 'isolate' | 'normalize'): Promise<{ message: string; operational_status: string; risk_score: number }> {
    const res = await fetch(`${API_BASE}/systems/${code}/action?action=${action}`, { method: 'POST' });
    if (!res.ok) throw new Error(`Failed to perform action '${action}' on ${code}`);
    return res.json();
  },

  // Attack Simulator
  async getSimulationScenarios(): Promise<{ disclaimer: string; scenarios: { id: string; title: string; category: string; target_system: string; description: string; duration_seconds: number }[] }> {
    const res = await fetch(`${API_BASE}/simulations/scenarios`);
    if (!res.ok) throw new Error('Failed to fetch simulation scenarios');
    return res.json();
  },

  async getScenarioDetail(scenarioId: string): Promise<SimulationScenario> {
    const res = await fetch(`${API_BASE}/simulations/scenario/${scenarioId}`);
    if (!res.ok) throw new Error(`Failed to fetch details for scenario ${scenarioId}`);
    return res.json();
  },

  async executeSimulation(scenario: string, speed: 'fast' | 'normal' = 'normal'): Promise<any> {
    const res = await fetch(`${API_BASE}/simulations/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario, speed })
    });
    if (!res.ok) throw new Error('Failed to execute simulation');
    return res.json();
  },

  // Vulnerability Assessment
  async runPassiveScan(targetUrl: string, authorized: boolean = true): Promise<PassiveScanResponse> {
    const res = await fetch(`${API_BASE}/vulnerabilities/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target_url: targetUrl, authorized })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Scan failed');
    }
    return res.json();
  },

  async getComplianceChecklists(): Promise<{ checklists: any[]; disclaimer: string }> {
    const res = await fetch(`${API_BASE}/vulnerabilities/checklists`);
    if (!res.ok) throw new Error('Failed to fetch compliance checklists');
    return res.json();
  },

  // Incidents
  async getIncidents(filters?: { status?: string; severity?: string; category?: string; search?: string }): Promise<SecurityIncident[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.severity) params.append('severity', filters.severity);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.search) params.append('search', filters.search);

    const res = await fetch(`${API_BASE}/incidents?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch incidents');
    return res.json();
  },

  async createIncident(data: {
    title: string;
    category: string;
    severity: string;
    affected_system: string;
    description: string;
    responder?: string;
    response_playbook?: string;
  }): Promise<SecurityIncident> {
    const res = await fetch(`${API_BASE}/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create incident');
    return res.json();
  },

  async updateIncident(incidentId: string, updates: {
    status?: string;
    severity?: string;
    responder?: string;
    notes?: string;
  }): Promise<SecurityIncident> {
    const res = await fetch(`${API_BASE}/incidents/${incidentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error(`Failed to update incident ${incidentId}`);
    return res.json();
  },

  // Audit Logs & Reports
  async getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
    const res = await fetch(`${API_BASE}/audit?limit=${limit}`);
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  async getReportSummary(): Promise<ReportSummaryResponse> {
    const res = await fetch(`${API_BASE}/reports/summary`);
    if (!res.ok) throw new Error('Failed to fetch report summary');
    return res.json();
  },

  // Reset Database
  async resetDatabase(): Promise<{ message: string }> {
    const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset database');
    return res.json();
  }
};

export type ThreatCategory =
  | 'Phishing'
  | 'Ransomware'
  | 'Distributed Denial of Service (DDoS)'
  | 'Malware'
  | 'Data Breach'
  | 'Unauthorized Access'
  | 'Data Manipulation';

export type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type ThreatStatus = 'ACTIVE' | 'MITIGATED' | 'IN_REVIEW';

export type IncidentStatus = 'New' | 'Investigating' | 'Contained' | 'Resolved';

export type SystemOperationalStatus = 'NORMAL' | 'DEGRADED' | 'UNDER_ATTACK' | 'OFFLINE';

export type SystemSecurityStatus = 'SECURE' | 'ELEVATED_RISK' | 'COMPROMISED';

export interface ThreatEvent {
  id: number;
  threat_name: string;
  category: ThreatCategory;
  severity: SeverityLevel;
  affected_system: string;
  potential_impact: string;
  detection_time: string;
  recommended_mitigation: string;
  status: ThreatStatus;
  ioc?: string;
  mitre_tactic?: string;
  origin_country?: string;
  origin_city?: string;
  origin_lat?: number;
  origin_lng?: number;
  target_facility?: string;
  target_lat?: number;
  target_lng?: number;
}

export interface SecurityIncident {
  id: number;
  incident_id: string;
  title: string;
  category: string;
  severity: SeverityLevel;
  affected_system: string;
  detection_time: string;
  description: string;
  status: IncidentStatus;
  responder: string;
  response_playbook?: string;
  timeline_notes?: string; // JSON array string
}

export interface PharmaceuticalSystem {
  id: number;
  code: string;
  name: string;
  full_title: string;
  operational_status: SystemOperationalStatus;
  security_status: SystemSecurityStatus;
  risk_score: number;
  last_monitored: string;
  protocol: string;
  node_count: number;
  active_alerts: number;
  telemetry_data: string; // JSON string
  description?: string;
}

export interface OverviewDashboardData {
  security_score: number;
  security_posture: string;
  total_threats: number;
  severity_breakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  monitored_systems_count: number;
  degraded_systems_count: number;
  active_incidents: number;
  recent_events: ThreatEvent[];
  threat_distribution: { category: string; count: number }[];
  activity_timeline: { time: string; threats: number; blocked: number; anomalies: number }[];
  systems_summary: {
    code: string;
    name: string;
    operational_status: SystemOperationalStatus;
    security_status: SystemSecurityStatus;
    risk_score: number;
    active_alerts: number;
    last_monitored: string;
  }[];
}

export interface MapDataResponse {
  is_simulated: boolean;
  disclaimer: string;
  active_threat_events: {
    id: number;
    threat_name: string;
    category: string;
    severity: SeverityLevel;
    affected_system: string;
    status: string;
    origin: {
      country: string;
      city: string;
      lat: number;
      lng: number;
    };
    target: {
      facility: string;
      lat: number;
      lng: number;
    };
    ioc?: string;
    mitre_tactic?: string;
    detection_time: string;
  }[];
  pharmaceutical_facilities: {
    facility: string;
    lat: number;
    lng: number;
    threat_count: number;
    critical_count: number;
  }[];
  total_active_vectors: number;
}

export interface SimulationStep {
  step: number;
  phase: string;
  status: string;
  log: string;
  details: string;
  system_impact: string;
  risk_delta: number;
  rps?: number;
  latency_ms?: number;
  availability_pct?: number;
}

export interface SimulationScenario {
  id: string;
  title: string;
  category: string;
  target_system: string;
  description: string;
  duration_seconds: number;
  warning_indicators?: string[];
  sample_email?: {
    from: string;
    to: string;
    subject: string;
    body: string;
    lure_url: string;
  };
  before_after?: {
    batch_id: string;
    drug_product: string;
    parameters: {
      name: string;
      golden_standard: string;
      tampered_value: string;
      status: string;
      consequence: string;
    }[];
  };
  steps?: SimulationStep[];
  mitigation_recommendations?: string[];
}

export interface VulnerabilityFinding {
  category: string;
  check: string;
  status: 'PASS' | 'FAIL' | 'WARNING';
  severity?: SeverityLevel | 'INFO';
  score_impact: number;
  description: string;
  remediation: string;
}

export interface PassiveScanResponse {
  target: string;
  hostname: string;
  status_code: number;
  compliance_score: number;
  grade: string;
  is_https: boolean;
  headers_found: Record<string, string>;
  findings: VulnerabilityFinding[];
  timestamp: string;
}

export interface AuditLog {
  id: number;
  action: string;
  module: string;
  details: string;
  actor: string;
  timestamp: string;
  ip_address: string;
}

export interface ReportSummaryResponse {
  report_id: string;
  generation_date: string;
  executive_summary: string;
  threat_metrics: {
    total_detected: number;
    active_threats: number;
    critical_severity: number;
    mitigated_rate_pct: number;
  };
  systems_status: {
    code: string;
    name: string;
    status: string;
    risk: number;
    alerts: number;
  }[];
  incidents_summary: {
    id: string;
    title: string;
    severity: string;
    status: string;
    affected_system: string;
  }[];
  strategic_recommendations: string[];
}

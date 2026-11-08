from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class ThreatEventBase(BaseModel):
    threat_name: str
    category: str
    severity: str
    affected_system: str
    potential_impact: str
    detection_time: str
    recommended_mitigation: str
    status: Optional[str] = "ACTIVE"
    ioc: Optional[str] = None
    mitre_tactic: Optional[str] = None
    origin_country: Optional[str] = None
    origin_city: Optional[str] = None
    origin_lat: Optional[float] = None
    origin_lng: Optional[float] = None
    target_facility: Optional[str] = None
    target_lat: Optional[float] = None
    target_lng: Optional[float] = None

class ThreatEventCreate(ThreatEventBase):
    pass

class ThreatEventResponse(ThreatEventBase):
    id: int
    class Config:
        from_attributes = True

class IncidentCreate(BaseModel):
    title: str
    category: str
    severity: str
    affected_system: str
    description: str
    status: Optional[str] = "New"
    responder: Optional[str] = "SOC Incident Commander"
    response_playbook: Optional[str] = None

class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[str] = None
    severity: Optional[str] = None
    responder: Optional[str] = None
    notes: Optional[str] = None

class IncidentResponse(BaseModel):
    id: int
    incident_id: str
    title: str
    category: str
    severity: str
    affected_system: str
    detection_time: str
    description: str
    status: str
    responder: str
    response_playbook: Optional[str] = None
    timeline_notes: Optional[str] = "[]"
    class Config:
        from_attributes = True

class PharmaceuticalSystemResponse(BaseModel):
    id: int
    code: str
    name: str
    full_title: str
    operational_status: str
    security_status: str
    risk_score: int
    last_monitored: str
    protocol: str
    node_count: int
    active_alerts: int
    telemetry_data: str
    description: Optional[str] = None
    class Config:
        from_attributes = True

class SystemStatusUpdate(BaseModel):
    operational_status: Optional[str] = None
    security_status: Optional[str] = None
    risk_score: Optional[int] = None

class SimulationStartRequest(BaseModel):
    scenario: str # phishing, ransomware, ddos, data_breach, data_manipulation
    speed: Optional[str] = "normal" # fast, normal

class PassiveScanRequest(BaseModel):
    target_url: str
    authorized: bool = True

class AuditLogResponse(BaseModel):
    id: int
    action: str
    module: str
    details: str
    actor: str
    timestamp: str
    ip_address: str
    class Config:
        from_attributes = True

from sqlalchemy import Column, Integer, String, Text, Float, DateTime
from datetime import datetime
from .database import Base

class ThreatEvent(Base):
    __tablename__ = "threat_events"

    id = Column(Integer, primary_key=True, index=True)
    threat_name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False)  # Phishing, Ransomware, DDoS, Malware, Data Breach, Unauthorized Access, Data Manipulation
    severity = Column(String(20), nullable=False)   # CRITICAL, HIGH, MEDIUM, LOW
    affected_system = Column(String(100), nullable=False)
    potential_impact = Column(Text, nullable=False)
    detection_time = Column(String(50), nullable=False)
    recommended_mitigation = Column(Text, nullable=False)
    status = Column(String(50), default="ACTIVE")    # ACTIVE, MITIGATED, IN_REVIEW
    ioc = Column(String(255), nullable=True)         # Indicators of Compromise (IP/Domain/Hash/CVE)
    mitre_tactic = Column(String(100), nullable=True) # e.g. Initial Access, Impact, Exfiltration
    origin_country = Column(String(100), nullable=True)
    origin_city = Column(String(100), nullable=True)
    origin_lat = Column(Float, nullable=True)
    origin_lng = Column(Float, nullable=True)
    target_facility = Column(String(150), nullable=True)
    target_lat = Column(Float, nullable=True)
    target_lng = Column(Float, nullable=True)

class SecurityIncident(Base):
    __tablename__ = "security_incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(String(50), unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    category = Column(String(100), nullable=False)
    severity = Column(String(20), nullable=False)   # CRITICAL, HIGH, MEDIUM, LOW
    affected_system = Column(String(100), nullable=False)
    detection_time = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    status = Column(String(50), default="New")      # New, Investigating, Contained, Resolved
    responder = Column(String(100), default="SOC Incident Commander")
    response_playbook = Column(Text, nullable=True)
    timeline_notes = Column(Text, default="[]")     # JSON string of timeline items

class PharmaceuticalSystem(Base):
    __tablename__ = "pharmaceutical_systems"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(150), nullable=False)
    full_title = Column(String(255), nullable=False)
    operational_status = Column(String(50), default="NORMAL")  # NORMAL, DEGRADED, UNDER_ATTACK, OFFLINE
    security_status = Column(String(50), default="SECURE")     # SECURE, ELEVATED_RISK, COMPROMISED
    risk_score = Column(Integer, default=15)                   # 0 to 100
    last_monitored = Column(String(50), nullable=False)
    protocol = Column(String(100), default="OPC UA / HTTPS")
    node_count = Column(Integer, default=12)
    active_alerts = Column(Integer, default=0)
    telemetry_data = Column(Text, default="{}")                # JSON string
    description = Column(Text, nullable=True)

class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id = Column(Integer, primary_key=True, index=True)
    scenario_type = Column(String(100), nullable=False)  # phishing, ransomware, ddos, data_breach, data_manipulation
    status = Column(String(50), default="idle")          # idle, running, completed, stopped
    started_at = Column(String(50), nullable=True)
    completed_at = Column(String(50), nullable=True)
    current_step = Column(Integer, default=0)
    total_steps = Column(Integer, default=5)
    impact_metrics = Column(Text, default="{}")          # JSON string
    log_events = Column(Text, default="[]")              # JSON string

class VulnerabilityCheck(Base):
    __tablename__ = "vulnerability_checks"

    id = Column(Integer, primary_key=True, index=True)
    target = Column(String(255), nullable=False)
    scan_type = Column(String(100), default="passive_headers")
    compliance_score = Column(Integer, default=85)
    findings = Column(Text, default="[]")                # JSON string
    timestamp = Column(String(50), nullable=False)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String(150), nullable=False)
    module = Column(String(100), nullable=False)
    details = Column(Text, nullable=False)
    actor = Column(String(100), default="SOC Operator")
    timestamp = Column(String(50), nullable=False)
    ip_address = Column(String(50), default="10.240.12.8")

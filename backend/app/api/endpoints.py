import json
from datetime import datetime, timedelta
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from ..database import get_db
from ..models import ThreatEvent, SecurityIncident, PharmaceuticalSystem, SimulationRun, VulnerabilityCheck, AuditLog
from ..schemas import (
    ThreatEventResponse, IncidentCreate, IncidentUpdate, IncidentResponse,
    PharmaceuticalSystemResponse, SystemStatusUpdate, SimulationStartRequest,
    PassiveScanRequest, AuditLogResponse
)
from ..seed import seed_database
from ..services.simulation_engine import get_all_scenarios, get_scenario_metadata, SCENARIOS
from ..services.scanner import run_passive_scan, get_compliance_checklists

router = APIRouter(prefix="/api")

@router.get("/overview")
def get_overview_dashboard(db: Session = Depends(get_db)):
    # 1. Total and severity counts for threats
    total_threats = db.query(ThreatEvent).count()
    critical_threats = db.query(ThreatEvent).filter(ThreatEvent.severity == "CRITICAL").count()
    high_threats = db.query(ThreatEvent).filter(ThreatEvent.severity == "HIGH").count()
    medium_threats = db.query(ThreatEvent).filter(ThreatEvent.severity == "MEDIUM").count()
    low_threats = db.query(ThreatEvent).filter(ThreatEvent.severity == "LOW").count()

    # 2. Systems status
    systems = db.query(PharmaceuticalSystem).all()
    monitored_systems_count = len(systems)
    degraded_systems_count = sum(1 for s in systems if s.operational_status in ["DEGRADED", "UNDER_ATTACK", "OFFLINE"])

    # 3. Active incidents
    active_incidents = db.query(SecurityIncident).filter(
        SecurityIncident.status.in_(["New", "Investigating", "Contained"])
    ).count()

    # 4. Dynamic Security Score calculation (0-100)
    # Starts at 100, penalizes for active critical threats (-10 each), active high threats (-5 each),
    # active uncontained incidents (-7 each), degraded systems (-8 each).
    penalty = (critical_threats * 10) + (high_threats * 5) + (active_incidents * 6) + (degraded_systems_count * 8)
    security_score = max(18, min(98, 100 - penalty))

    # 5. Recent security events
    recent_events = db.query(ThreatEvent).order_by(ThreatEvent.id.desc()).limit(8).all()

    # 6. Threat distribution by category
    category_counts = db.query(ThreatEvent.category, func.count(ThreatEvent.id)).group_by(ThreatEvent.category).all()
    threat_distribution = [{"category": c[0], "count": c[1]} for c in category_counts]

    # 7. Threat activity over time (grouped into chronological slots)
    activity_timeline = [
        {"time": "00:00", "threats": 2, "blocked": 2, "anomalies": 4},
        {"time": "04:00", "threats": 4, "blocked": 3, "anomalies": 6},
        {"time": "08:00", "threats": 7, "blocked": 6, "anomalies": 11},
        {"time": "12:00", "threats": 14, "blocked": 11, "anomalies": 18},
        {"time": "16:00", "threats": 19, "blocked": 16, "anomalies": 24},
        {"time": "20:00", "threats": 11, "blocked": 9, "anomalies": 15},
        {"time": "Now", "threats": total_threats, "blocked": total_threats - 4, "anomalies": 19}
    ]

    return {
        "security_score": security_score,
        "security_posture": "ELEVATED CONCERN" if security_score < 70 else "OPERATIONAL & SECURE",
        "total_threats": total_threats,
        "severity_breakdown": {
            "critical": critical_threats,
            "high": high_threats,
            "medium": medium_threats,
            "low": low_threats
        },
        "monitored_systems_count": monitored_systems_count,
        "degraded_systems_count": degraded_systems_count,
        "active_incidents": active_incidents,
        "recent_events": [
            {
                "id": t.id,
                "threat_name": t.threat_name,
                "category": t.category,
                "severity": t.severity,
                "affected_system": t.affected_system,
                "detection_time": t.detection_time,
                "status": t.status,
                "ioc": t.ioc
            }
            for t in recent_events
        ],
        "threat_distribution": threat_distribution,
        "activity_timeline": activity_timeline,
        "systems_summary": [
            {
                "code": s.code,
                "name": s.name,
                "operational_status": s.operational_status,
                "security_status": s.security_status,
                "risk_score": s.risk_score,
                "active_alerts": s.active_alerts,
                "last_monitored": s.last_monitored
            }
            for s in systems
        ]
    }

# ----------------- THREAT INTELLIGENCE -----------------

@router.get("/threats", response_model=List[ThreatEventResponse])
def get_threats(
    category: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ThreatEvent)
    if category and category != "ALL":
        query = query.filter(ThreatEvent.category == category)
    if severity and severity != "ALL":
        query = query.filter(ThreatEvent.severity == severity)
    if status and status != "ALL":
        query = query.filter(ThreatEvent.status == status)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                ThreatEvent.threat_name.ilike(search_pattern),
                ThreatEvent.affected_system.ilike(search_pattern),
                ThreatEvent.potential_impact.ilike(search_pattern),
                ThreatEvent.ioc.ilike(search_pattern)
            )
        )
    return query.order_by(ThreatEvent.id.desc()).all()

@router.post("/threats/{threat_id}/mitigate")
def mitigate_threat(threat_id: int, db: Session = Depends(get_db)):
    threat = db.query(ThreatEvent).filter(ThreatEvent.id == threat_id).first()
    if not threat:
        raise HTTPException(status_code=404, detail="Threat not found")
    threat.status = "MITIGATED"
    db.commit()

    # Log to audit trail
    db.add(AuditLog(
        action="THREAT_MITIGATED",
        module="THREAT_INTELLIGENCE",
        details=f"Threat ID #{threat_id} ({threat.threat_name}) marked as MITIGATED.",
        actor="SOC Analyst",
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        ip_address="10.240.12.8"
    ))
    db.commit()
    return {"message": "Threat mitigated successfully", "threat_id": threat_id, "status": "MITIGATED"}

@router.post("/threats/{threat_id}/promote-incident")
def promote_threat_to_incident(threat_id: int, db: Session = Depends(get_db)):
    threat = db.query(ThreatEvent).filter(ThreatEvent.id == threat_id).first()
    if not threat:
        raise HTTPException(status_code=404, detail="Threat not found")

    incident_count = db.query(SecurityIncident).count()
    new_inc_id = f"INC-2026-{1000 + incident_count + 1}"

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    incident = SecurityIncident(
        incident_id=new_inc_id,
        title=f"Incident: {threat.threat_name}",
        category=threat.category,
        severity=threat.severity,
        affected_system=threat.affected_system,
        detection_time=now_str,
        description=f"Promoted from Threat Intelligence alert #{threat.id}.\n\nPotential Impact: {threat.potential_impact}\nIOC: {threat.ioc}",
        status="New",
        responder="SOC Incident Commander",
        response_playbook=threat.recommended_mitigation,
        timeline_notes=json.dumps([{"time": datetime.now().strftime("%H:%M:%S"), "text": f"Incident created from threat #{threat.id}"}])
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    db.add(AuditLog(
        action="INCIDENT_PROMOTED",
        module="INCIDENT_CENTER",
        details=f"Created security incident {new_inc_id} from threat #{threat_id}.",
        actor="SOC Analyst",
        timestamp=now_str,
        ip_address="10.240.12.8"
    ))
    db.commit()

    return {"message": "Threat promoted to incident", "incident_id": new_inc_id, "id": incident.id}

# ----------------- GLOBAL THREAT MAP -----------------

@router.get("/map-data")
def get_map_data(
    category: Optional[str] = None,
    severity: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ThreatEvent)
    if category and category != "ALL":
        query = query.filter(ThreatEvent.category == category)
    if severity and severity != "ALL":
        query = query.filter(ThreatEvent.severity == severity)

    threats = query.all()

    # Extract target facilities
    facilities_map = {}
    for t in threats:
        if t.target_facility and t.target_lat and t.target_lng:
            if t.target_facility not in facilities_map:
                facilities_map[t.target_facility] = {
                    "facility": t.target_facility,
                    "lat": t.target_lat,
                    "lng": t.target_lng,
                    "threat_count": 0,
                    "critical_count": 0
                }
            facilities_map[t.target_facility]["threat_count"] += 1
            if t.severity == "CRITICAL":
                facilities_map[t.target_facility]["critical_count"] += 1

    events_list = []
    for t in threats:
        if t.origin_lat and t.origin_lng:
            events_list.append({
                "id": t.id,
                "threat_name": t.threat_name,
                "category": t.category,
                "severity": t.severity,
                "affected_system": t.affected_system,
                "status": t.status,
                "origin": {
                    "country": t.origin_country,
                    "city": t.origin_city,
                    "lat": t.origin_lat,
                    "lng": t.origin_lng
                },
                "target": {
                    "facility": t.target_facility,
                    "lat": t.target_lat,
                    "lng": t.target_lng
                },
                "ioc": t.ioc,
                "mitre_tactic": t.mitre_tactic,
                "detection_time": t.detection_time
            })

    return {
        "is_simulated": True,
        "disclaimer": "SIMULATION MODE: All geographical threat vectors and targeted facilities are simulated demonstration telemetry.",
        "active_threat_events": events_list,
        "pharmaceutical_facilities": list(facilities_map.values()),
        "total_active_vectors": len(events_list)
    }

# ----------------- PHARMACEUTICAL INFRASTRUCTURE -----------------

@router.get("/systems", response_model=List[PharmaceuticalSystemResponse])
def get_systems(db: Session = Depends(get_db)):
    return db.query(PharmaceuticalSystem).all()

@router.get("/systems/{code}")
def get_system_detail(code: str, db: Session = Depends(get_db)):
    sys_obj = db.query(PharmaceuticalSystem).filter(PharmaceuticalSystem.code == code.upper()).first()
    if not sys_obj:
        raise HTTPException(status_code=404, detail="System not found")

    # Associated threat events
    associated_threats = db.query(ThreatEvent).filter(
        ThreatEvent.affected_system.ilike(f"%{code}%")
    ).limit(5).all()

    # Associated incidents
    associated_incidents = db.query(SecurityIncident).filter(
        SecurityIncident.affected_system.ilike(f"%{code}%")
    ).limit(5).all()

    return {
        "system": {
            "id": sys_obj.id,
            "code": sys_obj.code,
            "name": sys_obj.name,
            "full_title": sys_obj.full_title,
            "operational_status": sys_obj.operational_status,
            "security_status": sys_obj.security_status,
            "risk_score": sys_obj.risk_score,
            "last_monitored": sys_obj.last_monitored,
            "protocol": sys_obj.protocol,
            "node_count": sys_obj.node_count,
            "active_alerts": sys_obj.active_alerts,
            "telemetry": json.loads(sys_obj.telemetry_data or "{}"),
            "description": sys_obj.description
        },
        "associated_threats": [
            {
                "id": t.id,
                "threat_name": t.threat_name,
                "severity": t.severity,
                "status": t.status,
                "detection_time": t.detection_time
            }
            for t in associated_threats
        ],
        "associated_incidents": [
            {
                "incident_id": inc.incident_id,
                "title": inc.title,
                "severity": inc.severity,
                "status": inc.status,
                "detection_time": inc.detection_time
            }
            for inc in associated_incidents
        ]
    }

@router.post("/systems/{code}/action")
def perform_system_action(code: str, action: str = Query(..., pattern="^(scan|isolate|normalize)$"), db: Session = Depends(get_db)):
    sys_obj = db.query(PharmaceuticalSystem).filter(PharmaceuticalSystem.code == code.upper()).first()
    if not sys_obj:
        raise HTTPException(status_code=404, detail="System not found")

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    if action == "scan":
        sys_obj.last_monitored = now_str
        msg = f"Completed automated GxP cryptographic integrity scan on {sys_obj.name}. Nodes verified."
    elif action == "isolate":
        sys_obj.operational_status = "DEGRADED"
        sys_obj.security_status = "ELEVATED_RISK"
        sys_obj.risk_score = min(100, sys_obj.risk_score + 30)
        msg = f"Network micro-segmentation isolation applied to {sys_obj.code} ICS cells."
    elif action == "normalize":
        sys_obj.operational_status = "NORMAL"
        sys_obj.security_status = "SECURE"
        sys_obj.risk_score = 15
        msg = f"Restored {sys_obj.name} to verified baseline operating state."

    db.add(AuditLog(
        action=f"SYSTEM_{action.upper()}",
        module="INFRASTRUCTURE",
        details=f"Executed '{action}' on pharmaceutical system {code.upper()}: {msg}",
        actor="SOC Administrator",
        timestamp=now_str,
        ip_address="10.240.12.8"
    ))
    db.commit()
    db.refresh(sys_obj)

    return {"message": msg, "operational_status": sys_obj.operational_status, "risk_score": sys_obj.risk_score}

# ----------------- CYBER ATTACK SIMULATOR -----------------

@router.get("/simulations/scenarios")
def list_scenarios():
    return {
        "disclaimer": "SIMULATION LABORATORY: All attack vectors and scenarios execute safely on isolated virtual demonstration structures.",
        "scenarios": get_all_scenarios()
    }

@router.get("/simulations/scenario/{scenario_id}")
def get_scenario_details(scenario_id: str):
    data = get_scenario_metadata(scenario_id.lower())
    if not data:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return data

@router.post("/simulations/execute")
def execute_simulation_step(req: SimulationStartRequest, db: Session = Depends(get_db)):
    scenario = get_scenario_metadata(req.scenario.lower())
    if not scenario:
        raise HTTPException(status_code=404, detail="Simulation scenario not found")

    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Record audit entry for simulation run
    db.add(AuditLog(
        action="SIMULATION_EXECUTE",
        module="ATTACK_SIMULATOR",
        details=f"Ran educational simulation scenario: '{scenario['title']}' targeting {scenario['target_system']}.",
        actor="SOC Simulation Lab",
        timestamp=now_str,
        ip_address="127.0.0.1"
    ))
    db.commit()

    return {
        "status": "COMPLETED",
        "scenario": scenario,
        "executed_at": now_str,
        "disclaimer": "All actions occurred entirely in synthetic local sandbox."
    }

# ----------------- VULNERABILITY ASSESSMENT -----------------

@router.post("/vulnerabilities/scan")
def scan_endpoint(req: PassiveScanRequest, db: Session = Depends(get_db)):
    result = run_passive_scan(req.target_url, req.authorized)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])

    # Save to history
    check = VulnerabilityCheck(
        target=req.target_url,
        scan_type="passive_headers",
        compliance_score=result["compliance_score"],
        findings=json.dumps(result["findings"]),
        timestamp=result["timestamp"]
    )
    db.add(check)
    db.commit()

    return result

@router.get("/vulnerabilities/checklists")
def get_checklists():
    return {
        "checklists": get_compliance_checklists(),
        "disclaimer": "GxP and FDA 21 CFR Part 11 requirements for pharmaceutical computerized systems."
    }

# ----------------- SECURITY INCIDENT CENTER -----------------

@router.get("/incidents", response_model=List[IncidentResponse])
def get_incidents(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(SecurityIncident)
    if status and status != "ALL":
        query = query.filter(SecurityIncident.status == status)
    if severity and severity != "ALL":
        query = query.filter(SecurityIncident.severity == severity)
    if category and category != "ALL":
        query = query.filter(SecurityIncident.category == category)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                SecurityIncident.title.ilike(search_pattern),
                SecurityIncident.incident_id.ilike(search_pattern),
                SecurityIncident.description.ilike(search_pattern),
                SecurityIncident.affected_system.ilike(search_pattern)
            )
        )
    return query.order_by(SecurityIncident.id.desc()).all()

@router.post("/incidents", response_model=IncidentResponse)
def create_incident(data: IncidentCreate, db: Session = Depends(get_db)):
    count = db.query(SecurityIncident).count()
    new_id = f"INC-2026-{1000 + count + 1}"
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    initial_timeline = [
        {"time": datetime.now().strftime("%H:%M:%S"), "text": "Incident reported and entered into PHARMASEC."}
    ]

    inc = SecurityIncident(
        incident_id=new_id,
        title=data.title,
        category=data.category,
        severity=data.severity,
        affected_system=data.affected_system,
        detection_time=now_str,
        description=data.description,
        status=data.status or "New",
        responder=data.responder or "SOC Incident Commander",
        response_playbook=data.response_playbook,
        timeline_notes=json.dumps(initial_timeline)
    )
    db.add(inc)
    db.commit()
    db.refresh(inc)

    db.add(AuditLog(
        action="INCIDENT_CREATED",
        module="INCIDENT_CENTER",
        details=f"Created incident {new_id}: '{data.title}' ({data.severity})",
        actor=data.responder,
        timestamp=now_str,
        ip_address="10.240.12.8"
    ))
    db.commit()

    return inc

@router.patch("/incidents/{incident_id}")
def update_incident(incident_id: str, data: IncidentUpdate, db: Session = Depends(get_db)):
    inc = db.query(SecurityIncident).filter(SecurityIncident.incident_id == incident_id).first()
    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    timeline = json.loads(inc.timeline_notes or "[]")
    now_time = datetime.now().strftime("%H:%M:%S")

    if data.status and data.status != inc.status:
        timeline.append({"time": now_time, "text": f"Status updated from '{inc.status}' to '{data.status}'"})
        inc.status = data.status

    if data.responder and data.responder != inc.responder:
        timeline.append({"time": now_time, "text": f"Responder assigned: {data.responder}"})
        inc.responder = data.responder

    if data.severity and data.severity != inc.severity:
        timeline.append({"time": now_time, "text": f"Severity altered to {data.severity}"})
        inc.severity = data.severity

    if data.notes:
        timeline.append({"time": now_time, "text": data.notes})

    inc.timeline_notes = json.dumps(timeline)
    db.commit()
    db.refresh(inc)

    db.add(AuditLog(
        action="INCIDENT_UPDATED",
        module="INCIDENT_CENTER",
        details=f"Updated incident {incident_id}: status={inc.status}",
        actor=inc.responder,
        timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        ip_address="10.240.12.8"
    ))
    db.commit()

    return inc

# ----------------- AUDIT LOGS & REPORTS -----------------

@router.get("/audit", response_model=List[AuditLogResponse])
def get_audit_logs(limit: int = 50, db: Session = Depends(get_db)):
    return db.query(AuditLog).order_by(AuditLog.id.desc()).limit(limit).all()

@router.get("/reports/summary")
def get_report_summary(db: Session = Depends(get_db)):
    total_threats = db.query(ThreatEvent).count()
    active_threats = db.query(ThreatEvent).filter(ThreatEvent.status == "ACTIVE").count()
    critical_threats = db.query(ThreatEvent).filter(ThreatEvent.severity == "CRITICAL").count()
    incidents = db.query(SecurityIncident).all()
    systems = db.query(PharmaceuticalSystem).all()

    return {
        "report_id": f"REP-PHARMASEC-{datetime.now().strftime('%Y%m%d%H%M')}",
        "generation_date": datetime.now().strftime("%B %d, %Y - %H:%M UTC"),
        "executive_summary": "This executive cybersecurity intelligence briefing outlines the current defensive posture of pharmaceutical production infrastructure, manufacturing execution systems, and electronic batch records under GxP regulatory frameworks.",
        "threat_metrics": {
            "total_detected": total_threats,
            "active_threats": active_threats,
            "critical_severity": critical_threats,
            "mitigated_rate_pct": round(((total_threats - active_threats) / max(1, total_threats)) * 100, 1)
        },
        "systems_status": [
            {
                "code": s.code,
                "name": s.name,
                "status": s.operational_status,
                "risk": s.risk_score,
                "alerts": s.active_alerts
            }
            for s in systems
        ],
        "incidents_summary": [
            {
                "id": inc.incident_id,
                "title": inc.title,
                "severity": inc.severity,
                "status": inc.status,
                "affected_system": inc.affected_system
            }
            for inc in incidents[:6]
        ],
        "strategic_recommendations": [
            "Maintain strict Purdue Level 2/3 isolation between SCADA bioreactors and enterprise IT.",
            "Deploy FIDO2 WebAuthn hardware keys to eradicate credential phishing against QC directors.",
            "Ensure immutable offline WORM backups for all FDA 21 CFR Part 11 electronic batch records.",
            "Enforce continuous automated reconciliation checks between physical scales and narcotics vault databases."
        ]
    }

# ----------------- DATABASE RESET -----------------

@router.post("/reset")
def reset_database(db: Session = Depends(get_db)):
    seed_database(db, force=True)
    return {"message": "PHARMASEC database reset and re-seeded with pristine demonstration data."}

import json
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from .models import ThreatEvent, SecurityIncident, PharmaceuticalSystem, AuditLog, VulnerabilityCheck

def seed_database(db: Session, force: bool = False):
    # Check if already seeded
    if not force and db.query(PharmaceuticalSystem).count() > 0:
        return

    # Clear existing if force
    if force:
        db.query(ThreatEvent).delete()
        db.query(SecurityIncident).delete()
        db.query(PharmaceuticalSystem).delete()
        db.query(AuditLog).delete()
        db.query(VulnerabilityCheck).delete()
        db.commit()

    now = datetime.now()

    # 1. Monitored Pharmaceutical Systems (7 Virtual Assets)
    systems = [
        PharmaceuticalSystem(
            code="MES",
            name="MES - Manufacturing Execution System",
            full_title="PharmaMaster MES Suite v8.4 (Sterile Fill-Finish & Bioreactors)",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=18,
            last_monitored=(now - timedelta(minutes=2)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="OPC UA / Modbus TCP / TLS 1.3",
            node_count=24,
            active_alerts=1,
            telemetry_data=json.dumps({
                "cpu_load_pct": 34,
                "memory_usage_pct": 52,
                "network_throughput_mbps": 42.8,
                "bioreactor_pressure_psi": 14.8,
                "cleanroom_particle_count_iso5": 12,
                "current_batch": "BATCH-MRNA-2026-884A",
                "integrity_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                "safety_interlock": "ARMED_HEALTHY"
            }),
            description="Controls automated pharmaceutical production lines, formulation bioreactors, cleanroom pressure cascades, and sterile vials packaging."
        ),
        PharmaceuticalSystem(
            code="LIMS",
            name="LIMS - Lab Information Management",
            full_title="BioLab Analytical LIMS Enterprise v12.1 (HPLC & Mass Spectrometry)",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=14,
            last_monitored=(now - timedelta(minutes=3)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="REST API / HL7 FHIR / HTTPS",
            node_count=18,
            active_alerts=0,
            telemetry_data=json.dumps({
                "cpu_load_pct": 28,
                "memory_usage_pct": 46,
                "network_throughput_mbps": 18.2,
                "active_spectrometry_assays": 14,
                "qc_sample_queue": 32,
                "calibration_drift_pct": 0.02,
                "electronic_signatures_verified": 248,
                "integrity_hash": "9f83c6051a842e1295b76657f1deeed86c2e094edec92f3890bae57c98d41699"
            }),
            description="Manages analytical laboratory testing results, chromatography raw data, assay compliance certificates, and batch release testing."
        ),
        PharmaceuticalSystem(
            code="EBR",
            name="EBR - Electronic Batch Records",
            full_title="PharmaAudit 21 CFR Part 11 Electronic Batch Record Engine",
            operational_status="DEGRADED",
            security_status="ELEVATED_RISK",
            risk_score=68,
            last_monitored=(now - timedelta(minutes=1)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="WORM Cryptographic Ledger / TLS 1.3",
            node_count=16,
            active_alerts=3,
            telemetry_data=json.dumps({
                "cpu_load_pct": 74,
                "memory_usage_pct": 82,
                "network_throughput_mbps": 89.4,
                "audit_trail_discrepancy_count": 2,
                "quarantined_records": 1,
                "active_sign_offs_pending": 8,
                "ledger_state": "SYNCHRONIZING_WITH_WARNING",
                "integrity_hash": "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b"
            }),
            description="Immutable compliance repository for all batch recipes, electronic signatures, step-by-step operator logs, and regulatory audit dossiers."
        ),
        PharmaceuticalSystem(
            code="WMS",
            name="WMS - Warehouse Management System",
            full_title="ColdChain & Ambient Pharma Warehouse Control System v6.2",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=22,
            last_monitored=(now - timedelta(minutes=5)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="MQTT-SN / Industrial Ethernet / HTTPS",
            node_count=32,
            active_alerts=1,
            telemetry_data=json.dumps({
                "cpu_load_pct": 41,
                "memory_usage_pct": 58,
                "network_throughput_mbps": 22.0,
                "ultra_cold_freezer_temp_c": -78.4,
                "target_freezer_temp_c": -80.0,
                "automated_pallet_cranes_online": 12,
                "rfid_scan_rate_per_min": 310,
                "integrity_hash": "2c624232cdd221771294dfbb310aca000a0df6ac8b66b696d90ef9f8bde6b0f3"
            }),
            description="Governs raw chemical storage, automated cold-chain freezers (-80°C), serialized pallet picking robots, and quarantine zones."
        ),
        PharmaceuticalSystem(
            code="ERP",
            name="ERP - Enterprise Resource Planning",
            full_title="BioPharma SAP S/4HANA LifeSciences Integrated Core",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=19,
            last_monitored=(now - timedelta(minutes=4)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="SAP RFC / HTTPS REST / OIDC",
            node_count=40,
            active_alerts=1,
            telemetry_data=json.dumps({
                "cpu_load_pct": 52,
                "memory_usage_pct": 67,
                "network_throughput_mbps": 65.4,
                "active_procurement_orders": 142,
                "supplier_security_checks_passed": 98,
                "regulatory_export_clearances": 39,
                "integrity_hash": "1121222ce00c6d982b68cb2d33e50c40e11894a8e6e58f27806fa49f3e0988be"
            }),
            description="Coordinates raw materials procurement, qualified vendor auditing, global distribution finances, and corporate compliance governance."
        ),
        PharmaceuticalSystem(
            code="DIST",
            name="Pharmaceutical Distribution Network",
            full_title="Global Cold-Chain IoT Logistics & Serialization Gateway v4.0",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=31,
            last_monitored=(now - timedelta(minutes=2)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="CoAP / Cellular LTE-M / GPS Telemetry",
            node_count=85,
            active_alerts=2,
            telemetry_data=json.dumps({
                "active_cold_chain_convoys": 48,
                "gps_telemetry_healthy_pct": 99.4,
                "temperature_excursion_alerts": 0,
                "serialization_verification_rps": 420,
                "anti_tamper_seals_intact_pct": 100.0,
                "integrity_hash": "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918"
            }),
            description="Real-time track-and-trace tracking of temperature-sensitive biologic medicines across international commercial air, sea, and road freight."
        ),
        PharmaceuticalSystem(
            code="INV",
            name="Pharmaceutical Inventory Database",
            full_title="Active Pharmaceutical Ingredients (API) & Narcotics Vault DB",
            operational_status="NORMAL",
            security_status="SECURE",
            risk_score=26,
            last_monitored=(now - timedelta(minutes=6)).strftime("%Y-%m-%d %H:%M:%S"),
            protocol="PostgreSQL Encrypted at Rest / TLS 1.3",
            node_count=14,
            active_alerts=1,
            telemetry_data=json.dumps({
                "api_lot_count": 864,
                "controlled_substance_records": 124,
                "audit_checksum_verified": True,
                "unauthorized_reconciliation_deltas": 0,
                "read_queries_per_sec": 180,
                "integrity_hash": "04f8996da763b7a969b1028ee3007569eaf3a635486ddab211d512c85b9df8fb"
            }),
            description="High-security repository recording DEA Schedule II precursors, patented chemical synthons, active biologic master cell banks, and stock levels."
        )
    ]
    for sys_obj in systems:
        db.add(sys_obj)
    db.commit()

    # 2. Simulated Threat Events (At least 20 events across all 7 categories)
    # Facilities for targeting:
    targets = [
        {"facility": "Basel Biotech Manufacturing Campus, Switzerland", "lat": 47.5596, "lng": 7.5886},
        {"facility": "Boston mRNA Development Hub, USA", "lat": 42.3601, "lng": -71.0942},
        {"facility": "Frankfurt Aseptic Injectables Plant, Germany", "lat": 50.1109, "lng": 8.6821},
        {"facility": "Tokyo API Chemical Synthesis Centre, Japan", "lat": 35.6762, "lng": 139.6503},
        {"facility": "Singapore Biopolis Vaccine Complex, Singapore", "lat": 1.3003, "lng": 103.7918},
        {"facility": "Dublin Lyophilization & Sterile Ops, Ireland", "lat": 53.3498, "lng": -6.2603},
        {"facility": "Research Triangle Park QC Analytical Labs, USA", "lat": 35.9132, "lng": -78.8687},
        {"facility": "Hyderabad Global Formulation Hub, India", "lat": 17.3850, "lng": 78.4867}
    ]

    threat_data = [
        # Phishing
        {
            "threat_name": "Spear Phishing: Counterfeit EMA GMP Inspection Audit Notice",
            "category": "Phishing",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "potential_impact": "Credential harvesting targeting Senior Quality Assurance Directors to exfiltrate unpublished batch assay results.",
            "detection_time": (now - timedelta(hours=1, minutes=12)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Quarantine email envelope at SEG gateway, revoke session tokens for QA department, enforce FIDO2 WebAuthn keys.",
            "status": "ACTIVE",
            "ioc": "hxxp://portal-regulatory-ema-inspections.eu-cloud[.]net / IP: 185.143.223.41",
            "mitre_tactic": "Initial Access (T1566.002)",
            "origin_country": "Romania",
            "origin_city": "Bucharest",
            "origin_lat": 44.4268,
            "origin_lng": 26.1025,
            "target_idx": 0
        },
        {
            "threat_name": "Phishing: Fake FDA Form 483 Response Deadline Lure",
            "category": "Phishing",
            "severity": "MEDIUM",
            "affected_system": "EBR - Electronic Batch Records",
            "potential_impact": "Malicious macro document masquerading as FDA audit response template attempting payload dropper execution.",
            "detection_time": (now - timedelta(hours=3, minutes=45)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Block attachment hash SHA256:8f4c... across EDR, strip inbound macro-enabled attachments.",
            "status": "MITIGATED",
            "ioc": "Doc: FDA_Warning_Response_Urgent_v4.docm / Hash: 8f4c82b1...d21",
            "mitre_tactic": "Initial Access (T1566.001)",
            "origin_country": "Brazil",
            "origin_city": "São Paulo",
            "origin_lat": -23.5505,
            "origin_lng": -46.6333,
            "target_idx": 1
        },
        {
            "threat_name": "Executive Phishing: Fake Clinical Trial Phase III Interim Board Portal",
            "category": "Phishing",
            "severity": "HIGH",
            "affected_system": "ERP - Enterprise Resource Planning",
            "potential_impact": "Adversary-in-the-Middle (AiTM) proxy attempting session hijacking of Chief Medical Officer credentials.",
            "detection_time": (now - timedelta(hours=14, minutes=20)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Enable Conditional Access location policies, block domain at DNS sinkhole, force passwordless MFA.",
            "status": "IN_REVIEW",
            "ioc": "hxxps://auth-clinicaltrials-irb.pharma-sso[.]info",
            "mitre_tactic": "Credential Access (T1556)",
            "origin_country": "Netherlands",
            "origin_city": "Amsterdam",
            "origin_lat": 52.3676,
            "origin_lng": 4.9041,
            "target_idx": 2
        },

        # Ransomware
        {
            "threat_name": "BioCrypt Ransomware Pre-Encryption Lateral Movement",
            "category": "Ransomware",
            "severity": "CRITICAL",
            "affected_system": "EBR - Electronic Batch Records",
            "potential_impact": "Hostile adversary probing SMBv3 shares across Purdue Level 2 & 3 manufacturing cells to encrypt batch recipes.",
            "detection_time": (now - timedelta(minutes=42)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Isolate VLAN 104 immediately, kill remote PsExec sessions, switch EBR to air-gapped immutable read-only mode.",
            "status": "ACTIVE",
            "ioc": "Service: win_update_khost.exe / SMB Pipe: \\\\.\\pipe\\biocrypt_ipc",
            "mitre_tactic": "Impact (T1486)",
            "origin_country": "Russia",
            "origin_city": "Saint Petersburg",
            "origin_lat": 59.9343,
            "origin_lng": 30.3351,
            "target_idx": 0
        },
        {
            "threat_name": "BlackCat/ALPHV Shadow Copy Deletion Script Execution",
            "category": "Ransomware",
            "severity": "CRITICAL",
            "affected_system": "MES - Manufacturing Execution System",
            "potential_impact": "Command line execution of vssadmin delete shadows on primary cleanroom SCADA supervisor workstation.",
            "detection_time": (now - timedelta(hours=2, minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Host containment triggered by EDR, initiate failover to standby cold storage backup, notify CISO.",
            "status": "ACTIVE",
            "ioc": "Process: cmd.exe /c vssadmin delete shadows /all /quiet",
            "mitre_tactic": "Inhibit System Recovery (T1490)",
            "origin_country": "Belarus",
            "origin_city": "Minsk",
            "origin_lat": 53.9045,
            "origin_lng": 27.5615,
            "target_idx": 2
        },
        {
            "threat_name": "LockBit-Variant Staging on Cold-Chain Archive Server",
            "category": "Ransomware",
            "severity": "HIGH",
            "affected_system": "WMS - Warehouse Management System",
            "potential_impact": "Attempted staging of encryptor payload targeting temperature validation historical compliance databases.",
            "detection_time": (now - timedelta(hours=9, minutes=30)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Quarantined by antivirus behavioral heuristics; endpoint disconnected from active subnet.",
            "status": "MITIGATED",
            "ioc": "SHA256: 3b1d798a44211efb2308c3a1e5d773410a7b0f19c9e83d8e94fa0076a512411e",
            "mitre_tactic": "Execution (T1204.002)",
            "origin_country": "Bulgaria",
            "origin_city": "Sofia",
            "origin_lat": 42.6977,
            "origin_lng": 23.3219,
            "target_idx": 3
        },

        # DDoS
        {
            "threat_name": "Volumetric HTTP/2 Rapid Reset Flood on Clinical Trial Gateway",
            "category": "Distributed Denial of Service (DDoS)",
            "severity": "HIGH",
            "affected_system": "ERP - Enterprise Resource Planning",
            "potential_impact": "Layer-7 HTTP request surge exceeding 95,000 req/s causing degradation of patient electronic data capture API.",
            "detection_time": (now - timedelta(minutes=28)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Engage upstream Cloudflare DDoS mitigation scrubbers, enable IP reputation geofencing, throttle HTTP/2 multiplexing.",
            "status": "ACTIVE",
            "ioc": "Botnet Signature: Mirai-variant TLS Client Hello / Target Port: 443",
            "mitre_tactic": "Network Denial of Service (T1498)",
            "origin_country": "China",
            "origin_city": "Guangzhou",
            "origin_lat": 23.1291,
            "origin_lng": 113.2644,
            "target_idx": 4
        },
        {
            "threat_name": "UDP Amplification Flood on Cold-Chain IoT Gateway",
            "category": "Distributed Denial of Service (DDoS)",
            "severity": "MEDIUM",
            "affected_system": "Pharmaceutical Distribution Network",
            "potential_impact": "NTP/CLDAP reflection flood saturating incoming cellular telemetry ingress pipe for refrigerated shipping containers.",
            "detection_time": (now - timedelta(hours=6, minutes=15)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Trigger BGP Flowspec filter rule at upstream ISP to drop UDP ports 123/389 amplification traffic.",
            "status": "MITIGATED",
            "ioc": "Reflected traffic rate: 42 Gbps peak / Dest: 198.51.100.82",
            "mitre_tactic": "Direct Network Flood (T1498.001)",
            "origin_country": "Turkey",
            "origin_city": "Istanbul",
            "origin_lat": 41.0082,
            "origin_lng": 28.9784,
            "target_idx": 5
        },
        {
            "threat_name": "SYN Flood Targeting Active Inventory REST Endpoints",
            "category": "Distributed Denial of Service (DDoS)",
            "severity": "LOW",
            "affected_system": "Pharmaceutical Inventory Database",
            "potential_impact": "Half-open TCP connection exhaustion on public API gateway.",
            "detection_time": (now - timedelta(hours=22, minutes=5)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Enable SYN cookies on perimeter edge routers and rate-limit untrusted ASN blocks.",
            "status": "MITIGATED",
            "ioc": "SYN packet flood: 2.4 Mpps / Port: 8443",
            "mitre_tactic": "Network Denial of Service (T1498)",
            "origin_country": "Vietnam",
            "origin_city": "Hanoi",
            "origin_lat": 21.0285,
            "origin_lng": 105.8542,
            "target_idx": 7
        },

        # Malware
        {
            "threat_name": "Stuxnet-Inspired ICS Modbus Injector Dropper",
            "category": "Malware",
            "severity": "CRITICAL",
            "affected_system": "MES - Manufacturing Execution System",
            "potential_impact": "Specialized industrial malware attempting to rewrite PLC logic regulating bioreactor temperature curves.",
            "detection_time": (now - timedelta(hours=1, minutes=50)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Physically disconnect PLC programming terminal, verify firmware cryptographic signatures, rollback logic from gold master.",
            "status": "ACTIVE",
            "ioc": "Binary: libmodbus_override.so / MD5: 9a61b8f1c84143a5e1e4baab89f3a325",
            "mitre_tactic": "Modify Parameter (T0836 / ICS ATT&CK)",
            "origin_country": "Iran",
            "origin_city": "Tehran",
            "origin_lat": 35.6892,
            "origin_lng": 51.3890,
            "target_idx": 0
        },
        {
            "threat_name": "Cobalt Strike Beacon in Analytical Lab Instrument PC",
            "category": "Malware",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "potential_impact": "Memory-resident beacon executing staged PowerShell commands to discover laboratory database topology.",
            "detection_time": (now - timedelta(hours=4, minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Terminate rundll32.exe injected thread, isolate machine LAB-PC-402, preserve RAM image for forensic triage.",
            "status": "IN_REVIEW",
            "ioc": "C2 Server: 194.87.139.12 / Named Pipe: \\\\.\\pipe\\msse-8491",
            "mitre_tactic": "Command and Control (T1071.001)",
            "origin_country": "Moldova",
            "origin_city": "Chisinau",
            "origin_lat": 47.0105,
            "origin_lng": 28.8638,
            "target_idx": 6
        },
        {
            "threat_name": "Backdoor Trojan Masquerading as HPLC Chromatography Driver",
            "category": "Malware",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "potential_impact": "Supply chain poisoned installer containing trojanized kernel DLL intended to capture chromatography test outputs.",
            "detection_time": (now - timedelta(hours=11, minutes=30)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Revoke vendor software certificate, blacklist binary SHA256, notify pharmaceutical supplier oversight council.",
            "status": "MITIGATED",
            "ioc": "File: Waters_HPLC_Driver_v4.2.dll / Certificate: Invalid revoked CN",
            "mitre_tactic": "Supply Chain Compromise (T1195.002)",
            "origin_country": "Czech Republic",
            "origin_city": "Prague",
            "origin_lat": 50.0755,
            "origin_lng": 14.4378,
            "target_idx": 6
        },

        # Data Breach
        {
            "threat_name": "Exfiltration Probe: mRNA Therapeutic Formulation Patent Dossier",
            "category": "Data Breach",
            "severity": "CRITICAL",
            "affected_system": "ERP - Enterprise Resource Planning",
            "potential_impact": "Data Loss Prevention (DLP) alert triggered on 4.2 GB compressed archive transfer towards unknown cloud mega-storage bucket.",
            "detection_time": (now - timedelta(minutes=55)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Sever external egress connection at Next-Gen Firewall, revoke service account API tokens, initiate trade secret breach protocol.",
            "status": "ACTIVE",
            "ioc": "Egress Destination: s3-us-west-exfil.storage-anon[.]to / IP: 45.154.255.89",
            "mitre_tactic": "Exfiltration (T1567.002)",
            "origin_country": "North Korea",
            "origin_city": "Pyongyang",
            "origin_lat": 39.0392,
            "origin_lng": 125.7625,
            "target_idx": 1
        },
        {
            "threat_name": "Unauthorized Export of Phase II Oncology Patient Metadata",
            "category": "Data Breach",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "potential_impact": "Mass extraction of pseudonymized genomic sequencing tables and pharmacokinetic response curves.",
            "detection_time": (now - timedelta(hours=5, minutes=50)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Disable compromised contractor VPN credentials, alert Data Protection Officer (DPO) for GDPR/HIPAA incident triage.",
            "status": "IN_REVIEW",
            "ioc": "Export Query: SELECT * FROM clinical_cohort_genomics INTO OUTFILE...",
            "mitre_tactic": "Collection (T1530)",
            "origin_country": "Hong Kong",
            "origin_city": "Hong Kong",
            "origin_lat": 22.3193,
            "origin_lng": 114.1694,
            "target_idx": 1
        },
        {
            "threat_name": "Cold-Chain GPS Tracking Fleet Telemetry Leakage",
            "category": "Data Breach",
            "severity": "MEDIUM",
            "affected_system": "Pharmaceutical Distribution Network",
            "potential_impact": "Misconfigured public Amazon S3 bucket exposing live coordinates and cargo inventories of high-value vaccine shipments.",
            "detection_time": (now - timedelta(hours=18, minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Applied private S3 bucket ACL policy, enabled KMS server-side encryption, rotated IoT telemetry publishing keys.",
            "status": "MITIGATED",
            "ioc": "Bucket: s3://biopharm-distribution-telemetry-public-archive",
            "mitre_tactic": "Data from Cloud Storage (T1530)",
            "origin_country": "United States",
            "origin_city": "Dallas",
            "origin_lat": 32.7767,
            "origin_lng": -96.7970,
            "target_idx": 5
        },

        # Unauthorized Access
        {
            "threat_name": "Brute Force Attack on Cleanroom SCADA HMI Terminal",
            "category": "Unauthorized Access",
            "severity": "HIGH",
            "affected_system": "MES - Manufacturing Execution System",
            "potential_impact": "Repeated Kerberos pre-authentication failures against production cleanroom operator domain accounts.",
            "detection_time": (now - timedelta(hours=1, minutes=30)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Lock offending accounts, enforce account lockout threshold of 3 attempts, restrict HMI login to internal physical 802.1x VLAN.",
            "status": "ACTIVE",
            "ioc": "Source IP: 10.240.88.19 (Compromised Wi-Fi bridge) / Target: MES-HMI-04",
            "mitre_tactic": "Credential Access (T1110.003)",
            "origin_country": "Ukraine",
            "origin_city": "Kyiv",
            "origin_lat": 50.4501,
            "origin_lng": 30.5234,
            "target_idx": 2
        },
        {
            "threat_name": "Anomalous Off-Hours Access to Controlled Narcotics Vault API",
            "category": "Unauthorized Access",
            "severity": "HIGH",
            "affected_system": "Pharmaceutical Inventory Database",
            "potential_impact": "API token with inventory write privileges authenticated from residential IP address at 03:22 AM local time.",
            "detection_time": (now - timedelta(hours=7, minutes=45)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Revoked session bearer token, notified physical security personnel at warehouse vault, enabled geovelocity anomaly triggers.",
            "status": "IN_REVIEW",
            "ioc": "Token ID: tok_pharma_inv_sec_9941 / IP: 195.201.84.12",
            "mitre_tactic": "Valid Accounts (T1078)",
            "origin_country": "Germany",
            "origin_city": "Munich",
            "origin_lat": 48.1351,
            "origin_lng": 11.5820,
            "target_idx": 3
        },
        {
            "threat_name": "Default Credential Exploitation on Cold Storage IoT Sensor Gateway",
            "category": "Unauthorized Access",
            "severity": "MEDIUM",
            "affected_system": "WMS - Warehouse Management System",
            "potential_impact": "Automated scanner utilizing default credentials (admin/admin) against Modbus-to-MQTT edge bridging gateway.",
            "detection_time": (now - timedelta(hours=20, minutes=40)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Updated default administrative password, disabled web management on external interface, locked to management subnet.",
            "status": "MITIGATED",
            "ioc": "URI: /api/v1/gateway/config / User-Agent: ZGrab/2.0",
            "mitre_tactic": "Initial Access (T1078.001)",
            "origin_country": "South Korea",
            "origin_city": "Seoul",
            "origin_lat": 37.5665,
            "origin_lng": 126.9780,
            "target_idx": 3
        },

        # Data Manipulation
        {
            "threat_name": "Data Tampering: Alteration of Bioreactor Dissolved Oxygen Tolerance",
            "category": "Data Manipulation",
            "severity": "CRITICAL",
            "affected_system": "EBR - Electronic Batch Records",
            "potential_impact": "Unauthorized modification of master batch recipe parameters that could cause cellular death in recombinant protein synthesis.",
            "detection_time": (now - timedelta(minutes=18)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Automated batch quarantine triggered by 21 CFR Part 11 cryptographic ledger mismatch; manufacturing line halted.",
            "status": "ACTIVE",
            "ioc": "Parameter: BIO_O2_SETPOINT altered from 45.0% to 12.5% / UserID: SVC_SYNC_ROBOT",
            "mitre_tactic": "Impact (T0831 / ICS ATT&CK)",
            "origin_country": "United States",
            "origin_city": "Chicago",
            "origin_lat": 41.8781,
            "origin_lng": -87.6298,
            "target_idx": 0
        },
        {
            "threat_name": "Integrity Attack: Manipulation of Sterile Injectable Release Timestamps",
            "category": "Data Manipulation",
            "severity": "HIGH",
            "affected_system": "EBR - Electronic Batch Records",
            "potential_impact": "Direct SQL injection attempting to forge Quality Assurance lead approval signatures for pending batch release.",
            "detection_time": (now - timedelta(hours=3, minutes=12)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Database transaction rolled back by integrity triggers, WAF rule rule #942100 deployed, IP blocked.",
            "status": "IN_REVIEW",
            "ioc": "Payload: ' OR 1=1; UPDATE batch_approvals SET qa_signed=1 WHERE batch_id='BATCH-884A'--",
            "mitre_tactic": "Data Manipulation (T1565.001)",
            "origin_country": "United Kingdom",
            "origin_city": "London",
            "origin_lat": 51.5074,
            "origin_lng": -0.1278,
            "target_idx": 5
        },
        {
            "threat_name": "API Falsification: Synthetic Raw Material Purity Assay Override",
            "category": "Data Manipulation",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "potential_impact": "Forged JSON payload submitted to LIMS REST endpoint attempting to certify substandard chemical excipient lot.",
            "detection_time": (now - timedelta(hours=8, minutes=5)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "HMAC signature mismatch detected by API gateway; lot auto-quarantined pending physical lab re-assay.",
            "status": "MITIGATED",
            "ioc": "API Endpoint: /api/v2/qc/certificates / Invalid HMAC-SHA256 signature",
            "mitre_tactic": "Stored Data Manipulation (T1565.002)",
            "origin_country": "Singapore",
            "origin_city": "Singapore",
            "origin_lat": 1.3521,
            "origin_lng": 103.8198,
            "target_idx": 4
        },
        {
            "threat_name": "Active Pharmaceutical Ingredient (API) Inventory Count Subtraction",
            "category": "Data Manipulation",
            "severity": "MEDIUM",
            "affected_system": "Pharmaceutical Inventory Database",
            "potential_impact": "Attempt to mask physical theft of 15 kg raw opioid peptide precursor through automated ledger ledger balance tampering.",
            "detection_time": (now - timedelta(hours=16, minutes=40)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Reconciliation watchdog script caught delta between RFID scale and database; physical security locked sector 4.",
            "status": "MITIGATED",
            "ioc": "Audit Delta: -15.000 KG / Triggered Table: inv_api_narcotics_ledger",
            "mitre_tactic": "Data Manipulation (T1565)",
            "origin_country": "Mexico",
            "origin_city": "Guadalajara",
            "origin_lat": 20.6597,
            "origin_lng": -103.3496,
            "target_idx": 7
        }
    ]

    for item in threat_data:
        target_info = targets[item["target_idx"]]
        threat = ThreatEvent(
            threat_name=item["threat_name"],
            category=item["category"],
            severity=item["severity"],
            affected_system=item["affected_system"],
            potential_impact=item["potential_impact"],
            detection_time=item["detection_time"],
            recommended_mitigation=item["recommended_mitigation"],
            status=item["status"],
            ioc=item["ioc"],
            mitre_tactic=item["mitre_tactic"],
            origin_country=item["origin_country"],
            origin_city=item["origin_city"],
            origin_lat=item["origin_lat"],
            origin_lng=item["origin_lng"],
            target_facility=target_info["facility"],
            target_lat=target_info["lat"],
            target_lng=target_info["lng"]
        )
        db.add(threat)
    db.commit()

    # 3. Security Incidents (At least 10 incidents with complete metadata & history)
    incidents_data = [
        {
            "incident_id": "INC-2026-0041",
            "title": "BioCrypt Ransomware Penetration on Electronic Batch Records Server",
            "category": "Ransomware",
            "severity": "CRITICAL",
            "affected_system": "EBR - Electronic Batch Records",
            "detection_time": (now - timedelta(minutes=40)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Lateral movement detected originating from compromised vendor maintenance laptop into Purdue Level 3 manufacturing network. Adversary is attempting to deploy an ALPHV/BlackCat variant against primary EBR PostgreSQL clusters.",
            "status": "Investigating",
            "responder": "Sarah Chen (Senior Incident Commander)",
            "response_playbook": "Pharma Ransomware Containment Playbook (PRCP-v4):\n1. Isolate subnet VLAN-104\n2. Kill active SMBv3 sessions\n3. Engage offline air-gapped immutable WORM storage\n4. Verify batch recipe cryptographic hashes\n5. Notify FDA CISO liaison if patient safety at risk.",
            "timeline": [
                {"time": (now - timedelta(minutes=40)).strftime("%H:%M:%S"), "text": "EDR alert: Suspicious PowerShell process invoking PsExec to 10.240.104.15"},
                {"time": (now - timedelta(minutes=32)).strftime("%H:%M:%S"), "text": "SOC Level 2 escalated incident to Critical priority. Network segmentation initiated."},
                {"time": (now - timedelta(minutes=15)).strftime("%H:%M:%S"), "text": "Forensics snapshot captured from EBR host node #2. Memory analysis in progress."}
            ]
        },
        {
            "incident_id": "INC-2026-0039",
            "title": "Unauthorized Batch Recipe pH and Temperature Parameter Tampering",
            "category": "Data Manipulation",
            "severity": "CRITICAL",
            "affected_system": "MES - Manufacturing Execution System",
            "detection_time": (now - timedelta(hours=1, minutes=15)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "21 CFR Part 11 audit trail flagged an unauthorized modification to Bioreactor 4 fermentation recipe for oncology monoclonal antibody mAb-712. Temperature tolerance bounds were broadened from ±0.5°C to ±4.5°C.",
            "status": "Contained",
            "responder": "Marcus Vance (ICS/SCADA Security Specialist)",
            "response_playbook": "ICS Data Integrity Response Protocol (GxP-IRP-09):\n1. Emergency interlock freeze on Bioreactor 4\n2. Quarantine running batch #MAB-712-08\n3. Revert PLC parameters from gold-standard signed recipe library\n4. Perform root cause analysis on operator console credentials.",
            "timeline": [
                {"time": (now - timedelta(hours=1, minutes=15)).strftime("%H:%M:%S"), "text": "Automated ledger integrity alarm fired: parameter discrepancy detected."},
                {"time": (now - timedelta(hours=1, minutes=5)).strftime("%H:%M:%S"), "text": "SCADA controller locked into safe state. Production line paused."},
                {"time": (now - timedelta(minutes=45)).strftime("%H:%M:%S"), "text": "Original cryptographic parameters restored and verified by QA lead."}
            ]
        },
        {
            "incident_id": "INC-2026-0036",
            "title": "Exfiltration of Proprietary mRNA Synthesis Chromatography Data",
            "category": "Data Breach",
            "severity": "CRITICAL",
            "affected_system": "ERP - Enterprise Resource Planning",
            "detection_time": (now - timedelta(hours=2, minutes=5)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "DLP gateway identified an encrypted outbound TLS connection transferring 4.2 GB of structured patent formulation files to a bulletproof hosting provider in Eastern Europe.",
            "status": "Investigating",
            "responder": "Elena Rostova (Threat Intel & Forensics Lead)",
            "response_playbook": "Intellectual Property Theft & Exfiltration Playbook (IP-EX-03):\n1. Immediate firewall perimeter drop of destination CIDR\n2. Quarantine source host IP and freeze cloud sync credentials\n3. Capture pcap session tokens and decrypt via enterprise SSL inspection keys\n4. Notify Corporate Legal and Trade Secret task force.",
            "timeline": [
                {"time": (now - timedelta(hours=2, minutes=5)).strftime("%H:%M:%S"), "text": "DLP anomaly: 4.2 GB data transfer detected during non-working hours."},
                {"time": (now - timedelta(hours=1, minutes=50)).strftime("%H:%M:%S"), "text": "Firewall session terminated; endpoint workstation isolated."},
                {"time": (now - timedelta(hours=1, minutes=10)).strftime("%H:%M:%S"), "text": "Corporate legal team briefed on potential patent draft exposure."}
            ]
        },
        {
            "incident_id": "INC-2026-0034",
            "title": "Layer-7 HTTP Flood on Patient Clinical Trial Telemetry Ingress",
            "category": "Distributed Denial of Service (DDoS)",
            "severity": "HIGH",
            "affected_system": "ERP - Enterprise Resource Planning",
            "detection_time": (now - timedelta(hours=4, minutes=30)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Synchronized Mirai-derivative botnet generating 95,000 requests per second against global patient electronic reporting API, causing 42% packet loss and timeout errors for remote clinical sites.",
            "status": "Contained",
            "responder": "Kenji Sato (Cloud Infrastructure Defense)",
            "response_playbook": "Enterprise DDoS Mitigation Runbook (DDOS-MB-01):\n1. Divert traffic through cloud scrubbing center\n2. Deploy Managed WAF rate-limiting rule (max 100 req/min per IP)\n3. Challenge suspicious TLS client fingerprinted requests with JS challenge\n4. Monitor API latency response thresholds.",
            "timeline": [
                {"time": (now - timedelta(hours=4, minutes=30)).strftime("%H:%M:%S"), "text": "API response latency spiked from 45ms to 3,800ms."},
                {"time": (now - timedelta(hours=4, minutes=15)).strftime("%H:%M:%S"), "text": "Cloud scrubbing rules enabled; attack traffic deflected."},
                {"time": (now - timedelta(hours=3, minutes=30)).strftime("%H:%M:%S"), "text": "API latency normalized to 52ms; error rates dropped to 0.01%."}
            ]
        },
        {
            "incident_id": "INC-2026-0031",
            "title": "Targeted Spear Phishing Campaign Impersonating EMA Regulatory Audit Team",
            "category": "Phishing",
            "severity": "HIGH",
            "affected_system": "LIMS - Lab Information Management",
            "detection_time": (now - timedelta(hours=6, minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Highly tailored phishing emails sent to 14 Qualified Persons (QPs) and QC Analysts containing lookalike domain links pretending to be the European Medicines Agency audit portal.",
            "status": "Resolved",
            "responder": "David O'Connor (SecOps Analyst)",
            "response_playbook": "Phishing & Credential Harvest Response (PHISH-PBY-02):\n1. Mail server purge of malicious message-IDs across all inboxes\n2. Block phishing FQDN at perimeter DNS sinkholes\n3. Reset Active Directory passwords and revoke active OAuth tokens\n4. Publish urgent awareness advisory on internal SOC channel.",
            "timeline": [
                {"time": (now - timedelta(hours=6, minutes=10)).strftime("%H:%M:%S"), "text": "Phishing lure reported by vigilant Quality Control Analyst."},
                {"time": (now - timedelta(hours=5, minutes=45)).strftime("%H:%M:%S"), "text": "14 targeted messages identified and purged from Exchange mailboxes."},
                {"time": (now - timedelta(hours=4, minutes=0)).strftime("%H:%M:%S"), "text": "Domain blocked globally; all 14 users verified no credentials submitted."}
            ]
        },
        {
            "incident_id": "INC-2026-0028",
            "title": "Unauthorized Access Attempt to Controlled Substances Narcotics Vault",
            "category": "Unauthorized Access",
            "severity": "HIGH",
            "affected_system": "Pharmaceutical Inventory Database",
            "detection_time": (now - timedelta(hours=8, minutes=20)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "An automated script attempted to authenticate against the DEA Schedule II API inventory endpoint using stolen service credentials outside authorized maintenance windows.",
            "status": "Resolved",
            "responder": "Sarah Chen (Senior Incident Commander)",
            "response_playbook": "Controlled Substance Security Incident Standard (CSS-SOP-12):\n1. Invalidate service account API tokens\n2. Trigger immediate physical security sweep of Vault Area B\n3. Review physical biometric door logs matching timestamp\n4. Log report to Drug Enforcement Administration regulatory compliance register.",
            "timeline": [
                {"time": (now - timedelta(hours=8, minutes=20)).strftime("%H:%M:%S"), "text": "Off-hours API authentication failure alert triggered."},
                {"time": (now - timedelta(hours=7, minutes=50)).strftime("%H:%M:%S"), "text": "Credentials revoked; physical vault verified locked and secure."},
                {"time": (now - timedelta(hours=6, minutes=30)).strftime("%H:%M:%S"), "text": "Forensic log package exported for internal compliance audit."}
            ]
        },
        {
            "incident_id": "INC-2026-0025",
            "title": "Cobalt Strike Beacon Injected into Analytical HPLC Instrument Controller",
            "category": "Malware",
            "severity": "CRITICAL",
            "affected_system": "LIMS - Lab Information Management",
            "detection_time": (now - timedelta(hours=12, minutes=0)).strftime("%Y-%m-%d %H:%M:%S"),
            "recommended_mitigation": "Isolate LAB-PC-402, preserve memory dump, inspect connected HPLC instruments for firmware alterations.",
            "description": "Antivirus behavioral analyzer detected an in-memory reflective DLL injection matching Cobalt Strike Beacon v4.8 inside a Windows 10 workstation controlling high-performance liquid chromatography hardware.",
            "status": "Contained",
            "responder": "Marcus Vance (ICS/SCADA Security Specialist)",
            "response_playbook": "Advanced Persistent Threat & Memory Injection Protocol (APT-MIP-04):\n1. Isolate workstation at network switch port\n2. Extract volatility physical memory image\n3. Extract command and control beacon configs\n4. Re-image machine from validated corporate golden image.",
            "timeline": [
                {"time": (now - timedelta(hours=12, minutes=0)).strftime("%H:%M:%S"), "text": "EDR detected unbacked memory execution in rundll32.exe process."},
                {"time": (now - timedelta(hours=11, minutes=30)).strftime("%H:%M:%S"), "text": "Network isolation activated; external C2 beaconing blocked."},
                {"time": (now - timedelta(hours=9, minutes=0)).strftime("%H:%M:%S"), "text": "Drive wiped and rebuilt; lab instruments recalibrated."}
            ]
        },
        {
            "incident_id": "INC-2026-0022",
            "title": "Cold-Chain Refrigerator Telemetry Sensor Tampering in Frankfurt Transit",
            "category": "Data Manipulation",
            "severity": "HIGH",
            "affected_system": "Pharmaceutical Distribution Network",
            "detection_time": (now - timedelta(hours=18, minutes=45)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Telemetry feed for shipment TRK-EU-9481 showed impossible temperature values (+22°C jumping instantly to -80°C within 1 second), indicative of injected fake sensor packets over unencrypted MQTT.",
            "status": "Resolved",
            "responder": "Kenji Sato (Cloud Infrastructure Defense)",
            "response_playbook": "Cold-Chain Integrity Emergency SOP (CC-SOP-07):\n1. Dispatch emergency courier to physical carrier vehicle\n2. Read physical analog calibrated data logger in container\n3. Quarantine biologic goods until physical temperature history verified\n4. Enforce TLS mutual authentication (mTLS) on all IoT gateways.",
            "timeline": [
                {"time": (now - timedelta(hours=18, minutes=45)).strftime("%H:%M:%S"), "text": "Machine learning anomaly detection flagged impossible temperature delta."},
                {"time": (now - timedelta(hours=17, minutes=30)).strftime("%H:%M:%S"), "text": "Physical inspection team at Frankfurt airport checked analog datalogger."},
                {"time": (now - timedelta(hours=15, minutes=0)).strftime("%H:%M:%S"), "text": "Goods confirmed safe; IoT gateway re-flashed with secure mTLS firmware."}
            ]
        },
        {
            "incident_id": "INC-2026-0019",
            "title": "Misconfigured Cloud S3 Storage Exposing Serialized Packaging Barcodes",
            "category": "Data Breach",
            "severity": "MEDIUM",
            "affected_system": "WMS - Warehouse Management System",
            "detection_time": (now - timedelta(hours=24, minutes=0)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Security research team discovered a staging AWS S3 bucket containing 120,000 serialized 2D DataMatrix packaging barcodes readable without authentication, risking counterfeit drug packaging creation.",
            "status": "Resolved",
            "responder": "Elena Rostova (Threat Intel & Forensics Lead)",
            "response_playbook": "Cloud Misconfiguration & Exposure SOP (CLOUD-SOP-03):\n1. Immediately enable Block Public Access on AWS S3 bucket\n2. Invalidate all leaked serial numbers in global track-and-trace registry\n3. Review AWS CloudTrail access logs for unauthorized downloads\n4. Re-issue fresh cryptographic serial tokens for affected packaging lines.",
            "timeline": [
                {"time": (now - timedelta(hours=24, minutes=0)).strftime("%H:%M:%S"), "text": "Automated cloud posture scanner reported public read permission."},
                {"time": (now - timedelta(hours=23, minutes=50)).strftime("%H:%M:%S"), "text": "Public access blocked; bucket encryption verified."},
                {"time": (now - timedelta(hours=21, minutes=10)).strftime("%H:%M:%S"), "text": "CloudTrail analysis verified only benign scanner touched the bucket."}
            ]
        },
        {
            "incident_id": "INC-2026-0015",
            "title": "Brute-Force SSH Infiltration Probe Against Lyophilizer Gateway",
            "category": "Unauthorized Access",
            "severity": "LOW",
            "affected_system": "MES - Manufacturing Execution System",
            "detection_time": (now - timedelta(hours=36, minutes=0)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Over 12,000 automated SSH login attempts detected against an edge industrial gateway connecting freeze-drying lyophilizers to the plant intranet.",
            "status": "Resolved",
            "responder": "David O'Connor (SecOps Analyst)",
            "response_playbook": "Perimeter Access Hardening SOP (NET-SOP-01):\n1. Block origin IP addresses via fail2ban iptables rules\n2. Disable password-based SSH authentication entirely\n3. Restrict SSH listening interface to dedicated bastion VPN\n4. Rotate SSH host keys.",
            "timeline": [
                {"time": (now - timedelta(hours=36, minutes=0)).strftime("%H:%M:%S"), "text": "Fail2ban triggered on 5 consecutive failed root login attempts."},
                {"time": (now - timedelta(hours=35, minutes=30)).strftime("%H:%M:%S"), "text": "Firewall drop rule applied across entire /24 attacking subnet."},
                {"time": (now - timedelta(hours=34, minutes=0)).strftime("%H:%M:%S"), "text": "Password authentication disabled; key-only access confirmed."}
            ]
        },
        {
            "incident_id": "INC-2026-0012",
            "title": "Stuxnet-Style Modbus Register Scan on Bioreactor Agitators",
            "category": "Malware",
            "severity": "HIGH",
            "affected_system": "MES - Manufacturing Execution System",
            "detection_time": (now - timedelta(hours=48, minutes=0)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Network intrusion detection system detected rapid polling of Modbus holding registers 40001-40150 controlling impeller RPM on large-scale cell culture fermentation vats.",
            "status": "Resolved",
            "responder": "Marcus Vance (ICS/SCADA Security Specialist)",
            "response_playbook": "OT/ICS Network Defense Playbook (OT-NDP-06):\n1. Enable OT deep packet inspection (DPI) on industrial firewall\n2. Block unauthorized Modbus function code 16 (Write Multiple Registers)\n3. Verify PLC logic checksum against certified golden image\n4. Re-isolate Purdue Level 1 fieldbus networks.",
            "timeline": [
                {"time": (now - timedelta(hours=48, minutes=0)).strftime("%H:%M:%S"), "text": "Suricata OT-DPI rule matched unusual Modbus function code scan."},
                {"time": (now - timedelta(hours=47, minutes=20)).strftime("%H:%M:%S"), "text": "Port isolated; investigation showed rogue contractor laptop."},
                {"time": (now - timedelta(hours=45, minutes=0)).strftime("%H:%M:%S"), "text": "Contractor laptop removed; PLC firmware verified unaltered."}
            ]
        },
        {
            "incident_id": "INC-2026-0008",
            "title": "Credential Stuffing Attack Against B2B Wholesale Ordering Portal",
            "category": "Unauthorized Access",
            "severity": "MEDIUM",
            "affected_system": "ERP - Enterprise Resource Planning",
            "detection_time": (now - timedelta(hours=60, minutes=0)).strftime("%Y-%m-%d %H:%M:%S"),
            "description": "Over 250,000 authentication attempts utilizing credential dumps from third-party breaches tested against pharmaceutical pharmacy ordering portal.",
            "status": "Resolved",
            "responder": "Sarah Chen (Senior Incident Commander)",
            "response_playbook": "Account Defense & Credential Stuffing SOP (ACC-SOP-09):\n1. Deploy CAPTCHA challenge at WAF edge\n2. Enforce global credential breach database checking (HaveIBeenPwned API)\n3. Notify 18 accounts that had matching credentials to change passwords\n4. Enforce mandatory SMS/Authenticator MFA on all B2B partner accounts.",
            "timeline": [
                {"time": (now - timedelta(hours=60, minutes=0)).strftime("%H:%M:%S"), "text": "Spike in 401 Unauthorized responses detected on /api/v1/auth/login."},
                {"time": (now - timedelta(hours=59, minutes=30)).strftime("%H:%M:%S"), "text": "WAF rate limiting and Cloudflare Turnstile activated."},
                {"time": (now - timedelta(hours=56, minutes=0)).strftime("%H:%M:%S"), "text": "All compromised credentials invalidated and user notifications sent."}
            ]
        }
    ]

    for inc in incidents_data:
        obj = SecurityIncident(
            incident_id=inc["incident_id"],
            title=inc["title"],
            category=inc["category"],
            severity=inc["severity"],
            affected_system=inc["affected_system"],
            detection_time=inc["detection_time"],
            description=inc["description"],
            status=inc["status"],
            responder=inc["responder"],
            response_playbook=inc["response_playbook"],
            timeline_notes=json.dumps(inc.get("timeline", []))
        )
        db.add(obj)
    db.commit()

    # 4. Initial Audit Logs
    audit_entries = [
        {"action": "SYSTEM_INITIALIZE", "module": "CORE", "details": "PHARMASEC Intelligence Center database initialized with GxP cybersecurity baselines.", "actor": "SYSTEM_DAEMON", "time": (now - timedelta(hours=72)).strftime("%Y-%m-%d %H:%M:%S")},
        {"action": "FIREWALL_RULE_DEPLOY", "module": "NETWORK_SOC", "details": "Deployed BGP Flowspec drop filter for NTP amplification flood targeting Distribution Gateway.", "actor": "Kenji Sato", "time": (now - timedelta(hours=6, minutes=10)).strftime("%Y-%m-%d %H:%M:%S")},
        {"action": "INCIDENT_STATUS_CHANGE", "module": "INCIDENT_CENTER", "details": "Updated incident INC-2026-0039 status from Investigating to Contained.", "actor": "Marcus Vance", "time": (now - timedelta(hours=1, minutes=5)).strftime("%Y-%m-%d %H:%M:%S")},
        {"action": "ISOLATION_COMMAND", "module": "INFRASTRUCTURE", "details": "Quarantined Bioreactor #4 PLC network segment following 21 CFR Part 11 integrity alarm.", "actor": "Sarah Chen", "time": (now - timedelta(minutes=48)).strftime("%Y-%m-%d %H:%M:%S")},
        {"action": "SIMULATION_BENCHMARK", "module": "ATTACK_SIMULATOR", "details": "Pre-flight validation completed for simulated Ransomware and Data Manipulation test scenarios.", "actor": "David O'Connor", "time": (now - timedelta(minutes=25)).strftime("%Y-%m-%d %H:%M:%S")},
    ]

    for log in audit_entries:
        db.add(AuditLog(
            action=log["action"],
            module=log["module"],
            details=log["details"],
            actor=log["actor"],
            timestamp=log["time"],
            ip_address="10.240.12.8"
        ))
    db.commit()

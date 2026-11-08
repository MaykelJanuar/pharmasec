import json
import time
from datetime import datetime
from typing import Dict, Any, List

SCENARIOS = {
    "phishing": {
        "id": "phishing",
        "title": "Phishing Simulation: Targeted Regulatory Spear-Phishing",
        "category": "Phishing",
        "target_system": "LIMS / Corporate Email",
        "duration_seconds": 25,
        "description": "Simulates a deceptive email pretending to be from an international health regulatory agency (FDA/EMA) requesting urgent verification of batch release records.",
        "warning_indicators": [
            "Lookalike domain: 'portal-fda-regulatory-audit.co' instead of '.gov'",
            "Mismatched SPF/DKIM cryptographical signature on sender envelope",
            "Artificial urgency: 'Immediate 24h License Suspension Warning'",
            "Credential harvesting login form with reverse-proxy session interception"
        ],
        "sample_email": {
            "from": "compliance-officer@fda-regulatory-inspections.co",
            "to": "dr.elena.vance@pharmasec-biotech.com (Head of Quality Control)",
            "subject": "URGENT: Notice of Immediate Inspection Deficiency (Form 483 Citation Review Required)",
            "body": "Dear Dr. Vance,\n\nDuring our ongoing automated review of electronic batch release archives for Q3 2026, our inspection division flagged unresolved discrepancies in Lot #MRNA-884.\n\nYou are required to access the secure regulatory portal below within 24 hours to review and countersign the deficiency audit, or batch manufacturing licenses will be placed on hold.\n\n[Access Regulatory Verification Portal]\n\nRegards,\nOffice of Pharmaceutical Quality & Regulatory Oversight",
            "lure_url": "hxxps://portal-fda-regulatory-inspections.co/auth/verify?session=9821"
        },
        "steps": [
            {
                "step": 1,
                "phase": "Delivery & Ingress",
                "status": "DETECTED",
                "log": "[00:00] Inbound SMTP message received from 185.143.223.41 targeting dr.elena.vance@pharmasec-biotech.com.",
                "details": "Mail gateway flagged SPF fail (softfail). Domain registered 48 hours ago.",
                "system_impact": "LOW",
                "risk_delta": 5
            },
            {
                "step": 2,
                "phase": "User Interaction",
                "status": "SIMULATED_CLICK",
                "log": "[00:06] Simulated recipient opened message and clicked embedded link to lookalike portal.",
                "details": "Browser redirected to credential harvesting mirror page.",
                "system_impact": "MEDIUM",
                "risk_delta": 20
            },
            {
                "step": 3,
                "phase": "Credential Exposure",
                "status": "HARVESTING_ATTEMPT",
                "log": "[00:12] Simulated credentials entered on spoofed page: username and temporary OTP token submitted.",
                "details": "AiTM reverse-proxy attempted session hijacking of corporate LIMS account.",
                "system_impact": "HIGH",
                "risk_delta": 35
            },
            {
                "step": 4,
                "phase": "SOC Telemetry Interception",
                "status": "ALERT_TRIGGERED",
                "log": "[00:18] PHARMASEC behavioral analytics flagged impossible travel and untrusted ASN token usage.",
                "details": "Automated security rule triggered: Session invalidated in Active Directory.",
                "system_impact": "CONTAINED",
                "risk_delta": -25
            },
            {
                "step": 5,
                "phase": "Remediation & Defense",
                "status": "RESOLVED",
                "log": "[00:24] Threat domain sinkholed, email purged from 3 other inboxes, mandatory FIDO2 hardware token enforced.",
                "details": "Simulation concluded safely. No real credentials compromised.",
                "system_impact": "NORMAL",
                "risk_delta": -35
            }
        ],
        "mitigation_recommendations": [
            "Enforce FIDO2 / WebAuthn passwordless authentication (immune to reverse-proxy phishing)",
            "Implement DMARC quarantine/reject policy on mail transport layer",
            "Deploy AI-driven natural language phishing detection at the Secure Email Gateway (SEG)",
            "Run continuous role-based phishing awareness simulations for GxP-authorized personnel"
        ]
    },

    "ransomware": {
        "id": "ransomware",
        "title": "Ransomware Simulation: BioCrypt Attack on Production Database",
        "category": "Ransomware",
        "target_system": "EBR - Electronic Batch Records & MES",
        "duration_seconds": 30,
        "description": "Simulates lateral movement and staged encryption against electronic batch records and manufacturing supervisory systems, demonstrating containment and immutable recovery.",
        "steps": [
            {
                "step": 1,
                "phase": "Initial Breach & Staging",
                "status": "ACTIVE_BREACH",
                "log": "[00:00] Compromised maintenance contractor endpoint begins SMBv3 port 445 sweep across Purdue Level 3 network.",
                "details": "Adversary executing automated network reconnaissance using living-off-the-land binaries (WMI/PowerShell).",
                "system_impact": "ELEVATED",
                "risk_delta": 25
            },
            {
                "step": 2,
                "phase": "Inhibition of Recovery",
                "status": "DEFENSE_EVASION",
                "log": "[00:07] Execution of 'vssadmin delete shadows /all /quiet' detected on secondary EBR node.",
                "details": "Volume Shadow Copies targeted to prevent local file restoration. EDR behavioral tripwire alerted.",
                "system_impact": "CRITICAL",
                "risk_delta": 40
            },
            {
                "step": 3,
                "phase": "Simulated Encryption",
                "status": "DATA_LOCK_SIMULATION",
                "log": "[00:15] Synthetic encryption process targeting demonstration directory 'C:\\Simulated_Pharma_Records\\Lot_Data\\'.",
                "details": "Batch database availability disrupted. Virtual manufacturing line automated interlock engaged.",
                "system_impact": "OFFLINE_TRIGGERED",
                "risk_delta": 30
            },
            {
                "step": 4,
                "phase": "Automated Containment",
                "status": "ISOLATION_ENGAGED",
                "log": "[00:22] PHARMASEC automated orchestration severed network bridge to cleanroom VLAN. Host quarantined.",
                "details": "Lateral propagation arrested. Primary bioreactor PLC networks remain untouched.",
                "system_impact": "CONTAINED",
                "risk_delta": -45
            },
            {
                "step": 5,
                "phase": "Immutable Vault Restoration",
                "status": "RESTORED",
                "log": "[00:29] Restoring verified cryptographic batch snapshots from offline air-gapped WORM storage.",
                "details": "21 CFR Part 11 ledger verification complete: 100% hash parity achieved. System restored to NORMAL.",
                "system_impact": "NORMAL",
                "risk_delta": -50
            }
        ],
        "mitigation_recommendations": [
            "Strict network micro-segmentation between IT corporate network and OT/ICS manufacturing cells (Purdue Model)",
            "Immutable, air-gapped Write-Once-Read-Many (WORM) offsite backups for electronic batch records",
            "Endpoint Detection and Response (EDR) with automatic host isolation on shadow copy tampering",
            "Rapid failover procedures for sterile fill-finish operations to prevent product spoil"
        ]
    },

    "ddos": {
        "id": "ddos",
        "title": "DDoS Simulation: Layer-7 Flood on Clinical & Cold-Chain Gateway",
        "category": "Distributed Denial of Service (DDoS)",
        "target_system": "Distribution Network & ERP Telemetry",
        "duration_seconds": 25,
        "description": "Simulates a massive distributed HTTP/2 rapid reset and UDP reflection attack against pharmaceutical distribution telemetry gateways, demonstrating traffic scrubbing.",
        "steps": [
            {
                "step": 1,
                "phase": "Baseline Normal Traffic",
                "status": "NORMAL",
                "log": "[00:00] Ingress traffic baseline: 320 req/s, average API latency: 38ms, CPU load: 24%.",
                "details": "Cold-chain GPS and temperature telemetry streaming normally from 48 active convoys.",
                "system_impact": "HEALTHY",
                "risk_delta": 0,
                "rps": 320,
                "latency_ms": 38,
                "availability_pct": 100.0
            },
            {
                "step": 2,
                "phase": "Volumetric Surge Initiated",
                "status": "FLOOD_DETECTED",
                "log": "[00:06] Synchronized botnet traffic surges to 28,000 req/s from 4,500 distributed IP addresses.",
                "details": "HTTP/2 stream cancellation flood causes connection table exhaustion.",
                "system_impact": "DEGRADED",
                "risk_delta": 30,
                "rps": 28000,
                "latency_ms": 480,
                "availability_pct": 82.5
            },
            {
                "step": 3,
                "phase": "Peak Saturation & Dropouts",
                "status": "SATURATION_PEAK",
                "log": "[00:12] Peak traffic reaches 85,000 req/s. API response latency spikes to 2,850ms, packet drop: 45%.",
                "details": "Distribution cold-chain updates experiencing severe queuing delays. Automated alert fired.",
                "system_impact": "UNDER_ATTACK",
                "risk_delta": 45,
                "rps": 85000,
                "latency_ms": 2850,
                "availability_pct": 41.2
            },
            {
                "step": 4,
                "phase": "Scrubbing Center Activation",
                "status": "DEFENSE_ACTIVE",
                "log": "[00:18] BGP route diversion to cloud scrubbing center engaged. WAF rate-limiting rule applied.",
                "details": "Malicious HTTP/2 multiplexed streams dropped via cryptographic client challenge.",
                "system_impact": "MITIGATING",
                "risk_delta": -40,
                "rps": 8500,
                "latency_ms": 120,
                "availability_pct": 94.0
            },
            {
                "step": 5,
                "phase": "Traffic Cleansed & Normalcy",
                "status": "NORMALIZED",
                "log": "[00:24] Attack mitigated. Clean traffic throughput: 345 req/s, latency restored to 42ms.",
                "details": "100% of telemetry updates recovered from local edge gateway queues with zero data loss.",
                "system_impact": "HEALTHY",
                "risk_delta": -35,
                "rps": 345,
                "latency_ms": 42,
                "availability_pct": 99.9
            }
        ],
        "mitigation_recommendations": [
            "Deploy Cloud-based DDoS scrubbing with multi-terabit edge capacity",
            "Enforce rate-limiting per API key and token for cold-chain IoT gateways",
            "Utilize Edge WAF with automated bot management and TLS fingerprinting",
            "Configure offline caching on distribution telemetry sensors to buffer during transit drops"
        ]
    },

    "data_breach": {
        "id": "data_breach",
        "title": "Data Breach Simulation: Exfiltration of mRNA Formulation Dossier",
        "category": "Data Breach",
        "target_system": "ERP & LIMS Intellectual Property Vault",
        "duration_seconds": 25,
        "description": "Simulates an insider threat or compromised privileged credential attempting to exfiltrate proprietary mRNA lipid nanoparticle formulations and clinical trial patent drafts.",
        "steps": [
            {
                "step": 1,
                "phase": "Reconnaissance & Staging",
                "status": "STAGING_DETECTED",
                "log": "[00:00] User account 'svc_lab_transfer' queries confidential formulation tables outside normal shift hours.",
                "details": "Database query: SELECT formulation_id, lipid_ratio, patent_ref FROM proprietary_mrna_vault.",
                "system_impact": "LOW",
                "risk_delta": 15
            },
            {
                "step": 2,
                "phase": "Compression & Encryption",
                "status": "ARCHIVE_CREATION",
                "log": "[00:06] 1.8 GB 7-Zip encrypted archive created in temporary directory C:\\Windows\\Temp\\~dossier.tmp.",
                "details": "EDR flags creation of password-protected archive with high entropy.",
                "system_impact": "ELEVATED",
                "risk_delta": 30
            },
            {
                "step": 3,
                "phase": "Exfiltration Attempt",
                "status": "OUTBOUND_BLOCKED",
                "log": "[00:13] Simulated egress connection initiated to external IP 45.154.255.89 over encrypted TLS port 8443.",
                "details": "DLP (Data Loss Prevention) gateway inspects SNI and matches trade secret fingerprint signature.",
                "system_impact": "CRITICAL",
                "risk_delta": 45
            },
            {
                "step": 4,
                "phase": "DLP Severance & Token Revocation",
                "status": "INTERCEPTED",
                "log": "[00:19] Network firewall immediately severs connection. 0 bytes of intellectual property leaked.",
                "details": "Compromised service account locked; Kerberos ticket-granting tickets invalidated.",
                "system_impact": "CONTAINED",
                "risk_delta": -40
            },
            {
                "step": 5,
                "phase": "Regulatory Audit & Forensics",
                "status": "RESOLVED",
                "log": "[00:25] Automated forensic snapshot captured; legal trade secret breach response team notified.",
                "details": "Audit trail generated for compliance reporting with no patient or proprietary data loss.",
                "system_impact": "NORMAL",
                "risk_delta": -50
            }
        ],
        "mitigation_recommendations": [
            "Enforce strict Least-Privilege Access and Just-In-Time (JIT) administrative credentials",
            "Deploy endpoint and network Data Loss Prevention (DLP) with content fingerprinting for drug patents",
            "Implement database activity monitoring (DAM) alerting on abnormal bulk export queries",
            "Apply confidential computing and enclave memory encryption for sensitive formulation recipes"
        ]
    },

    "data_manipulation": {
        "id": "data_manipulation",
        "title": "Data Manipulation Simulation: Batch Record & Quality Parameter Tampering",
        "category": "Data Manipulation",
        "target_system": "EBR - Electronic Batch Records & MES Bioreactor",
        "duration_seconds": 25,
        "description": "Simulates an integrity attack attempting to secretly alter active pharmaceutical ingredient (API) concentration and dissolved oxygen tolerances in Batch #PH-2026-904.",
        "before_after": {
            "batch_id": "BATCH-MRNA-2026-884A",
            "drug_product": "OncoMab-712 Injectable Monoclonal Solution",
            "parameters": [
                {
                    "name": "API Concentration (mg/mL)",
                    "golden_standard": "50.0 ± 0.5",
                    "tampered_value": "32.4",
                    "status": "CRITICAL_DEFICIENCY",
                    "consequence": "Sub-potent therapeutic dosage; patient non-response"
                },
                {
                    "name": "Bioreactor Dissolved Oxygen (%)",
                    "golden_standard": "45.0 ± 2.0",
                    "tampered_value": "12.0",
                    "status": "CELL_DEATH_RISK",
                    "consequence": "Hypoxia in recombinant host cells; complete batch ruin"
                },
                {
                    "name": "Sterile Cleanroom Delta P (Pa)",
                    "golden_standard": "+15.0 ± 1.0",
                    "tampered_value": "+2.0",
                    "status": "CONTAMINATION_HAZARD",
                    "consequence": "Loss of positive pressure cascade; airborne particulate ingress"
                },
                {
                    "name": "21 CFR Part 11 Hash Signature",
                    "golden_standard": "e3b0c44298fc1c14...855",
                    "tampered_value": "9a61b8f1c84143a5...325",
                    "status": "MISMATCH_DETECTED",
                    "consequence": "Cryptographic ledger alert fired; automatic batch hold"
                }
            ]
        },
        "steps": [
            {
                "step": 1,
                "phase": "Recipe Infiltration",
                "status": "INJECTION_ATTEMPT",
                "log": "[00:00] Adversary crafts rogue SQL transaction against EBR active staging table via compromised SCADA bridge.",
                "details": "Target parameter: API concentration altered from 50.0 mg/mL to 32.4 mg/mL.",
                "system_impact": "LOW",
                "risk_delta": 20
            },
            {
                "step": 2,
                "phase": "PLC Tolerance Broadening",
                "status": "TAMPERING_ACTIVE",
                "log": "[00:07] Secondary injection modifies bioreactor dissolved oxygen alert thresholds to suppress alarm bells.",
                "details": "Dissolved oxygen setpoint lowered to 12.0%, risking cellular suffocation in culture vats.",
                "system_impact": "HIGH",
                "risk_delta": 35
            },
            {
                "step": 3,
                "phase": "21 CFR Part 11 Audit Trail Alarm",
                "status": "INTEGRITY_MISMATCH",
                "log": "[00:13] Cryptographic WORM hash validator detects discrepancy between signed master recipe and working memory.",
                "details": "Signature check FAILED: Hash mismatch triggers emergency interlock across filling line.",
                "system_impact": "QUARANTINE_TRIGGERED",
                "risk_delta": 25
            },
            {
                "step": 4,
                "phase": "Automated Batch Quarantine",
                "status": "BATCH_HALTED",
                "log": "[00:18] Batch #BATCH-MRNA-2026-884A locked into physical quarantine zone. Solenoid valves safely closed.",
                "details": "Physical product integrity preserved before compromised mixture entered sterile vials.",
                "system_impact": "CONTAINED",
                "risk_delta": -40
            },
            {
                "step": 5,
                "phase": "Ledger Rollback & Verification",
                "status": "INTEGRITY_RESTORED",
                "log": "[00:24] Original signed recipe parameters restored from immutable compliance ledger. Hash verified.",
                "details": "Quality Assurance Qualified Person (QP) notified. System returned to verified sterile baseline.",
                "system_impact": "NORMAL",
                "risk_delta": -40
            }
        ],
        "mitigation_recommendations": [
            "Enforce strict 21 CFR Part 11 compliant cryptographic append-only audit trails for all recipe edits",
            "Dual-authorization (two-person rule) for any recipe tolerance parameter modification",
            "Hardware-enforced write-protection on PLC firmware and runtime setpoints during active production",
            "Automated continuous batch integrity validation comparing real-time telemetry to signed golden master"
        ]
    }
}

def get_scenario_metadata(scenario_id: str) -> Dict[str, Any]:
    return SCENARIOS.get(scenario_id)

def get_all_scenarios() -> List[Dict[str, Any]]:
    return [
        {
            "id": k,
            "title": v["title"],
            "category": v["category"],
            "target_system": v["target_system"],
            "description": v["description"],
            "duration_seconds": v["duration_seconds"]
        }
        for k, v in SCENARIOS.items()
    ]

# PHARMASEC – Pharmaceutical Cybersecurity Intelligence Center

![PHARMASEC Banner](https://img.shields.io/badge/PHARMASEC-SOC%20v1.0.4-00FF9D?style=for-the-badge&logo=shield&logoColor=070B14)
![GxP Standard](https://img.shields.io/badge/COMPLIANCE-FDA%2021%20CFR%20PART%2011-00F0FF?style=for-the-badge)
![License](https://img.shields.io/badge/LICENSE-MIT%20DEMO-amber?style=for-the-badge)

**PHARMASEC** is a premier cybersecurity monitoring, threat intelligence, and educational simulation platform tailored specifically for the pharmaceutical and life sciences manufacturing industry.

The platform provides an enterprise Security Operations Center (SOC) interface defending simulated pharmaceutical manufacturing infrastructure, bioreactors, laboratory analytical systems (HPLC), electronic batch records (EBR), and serialized cold-chain distribution logistics.

---

## ⚠️ Educational & Safety Notice

> **IMPORTANT:** This is an educational and demonstration project. All attack activities, threat telemetry, indicators of compromise (IOCs), geographic coordinates, and incident scenarios are synthetic demonstration data.
>
> **No actual ransomware, malware, credential harvesting, unauthorized network penetration, or destructive payloads are contained or executed.** All simulations run in a strictly isolated local demonstration sandbox.

---

## 🏛️ Architecture & System Modules

### 1. Overview Dashboard
- **Dynamic Security Score (0–100):** Real-time posture scoring derived from active threat penalties, uncontained incidents, and degraded system enclaves.
- **Threat Breakdown:** Volumetric statistics across Critical, High, Medium, and Low severity classifications.
- **Recharts Analytics:**
  - Threat & Anomaly Activity Timeline (Area chart with dual gradient fills).
  - Threat Distribution by Category (Donut chart across all 7 threat vectors).
- **Recent Security Events Feed:** Live detection stream with IOCs and quick investigation triggers.
- **Infrastructure Status Cards:** Quick-glance health metrics for all 7 GxP computerized systems.

### 2. Global Threat Map (React Leaflet)
- Interactive world map powered by **React Leaflet** with CartoDB Dark Matter tiles.
- Simulated threat origin clusters with animated pulsating rings.
- 8 international pharmaceutical manufacturing facilities (Basel, Boston, Frankfurt, Tokyo, Singapore, Dublin, Research Triangle Park, Hyderabad).
- Dynamic attack vector polylines linking threat sources to targeted pharmaceutical facilities.
- Multi-dimensional filters (Category & Severity) and an interactive threat investigation drawer.

### 3. Threat Intelligence Center
- Deep inspection across the 7 core pharmaceutical cybersecurity vectors:
  1. **Phishing:** Counterfeit regulatory audit notifications, AiTM session hijacking lures.
  2. **Ransomware:** BioCrypt & BlackCat variants targeting batch databases and shadow copies.
  3. **DDoS:** Layer-7 HTTP/2 rapid reset and UDP reflection on clinical trial APIs.
  4. **Malware:** Industrial Modbus PLC logic droppers, memory-resident Cobalt Strike beacons.
  5. **Data Breach:** Exfiltration attempts against proprietary mRNA lipid formulation dossiers.
  6. **Unauthorized Access:** Off-hours brute-force on narcotics vaults and cleanroom HMIs.
  7. **Data Manipulation:** Silent alteration of dissolved oxygen tolerances and batch API ratios.
- Search, filter, sorting, and direct actions to **Mitigate Threat** or **Promote to Active Incident**.

### 4. Pharmaceutical Infrastructure Monitor
Monitors 7 virtual computerized systems:
1. **MES (Manufacturing Execution System):** Bioreactors, cleanroom pressure cascades, sterile fill lines.
2. **LIMS (Laboratory Information Management System):** HPLC chromatography, mass spectrometry.
3. **EBR (Electronic Batch Records):** FDA 21 CFR Part 11 append-only compliance ledger.
4. **WMS (Warehouse Management System):** Ultra-cold -80°C biologic freezers, automated cranes.
5. **ERP (Enterprise Resource Planning):** Life sciences supply chain, qualified vendor auditing.
6. **Pharmaceutical Distribution Network:** Cold-chain IoT GPS telemetry and serialization.
7. **Pharmaceutical Inventory Database:** DEA Schedule II precursors and active chemical lots.
- Interactive controls: **GxP Scan**, **Isolate Cell (Purdue IDMZ)**, and **Normalize Baseline**.

### 5. Cyber Attack Simulator Laboratory
An interactive simulation laboratory with 5 realistic pharmaceutical attack scenarios:
- **Phishing Simulation:** Analyzes lookalike domain lures and AiTM credential exposure.
- **Ransomware Simulation:** Simulates volume shadow deletion, lateral movement, and immutable WORM vault recovery.
- **DDoS Simulation:** Demonstrates real-time RPS surge (320 -> 85,000 req/s) and BGP Anycast scrubbing mitigation.
- **Data Breach Simulation:** Demonstrates DLP tripwires intercepting mRNA patent exfiltration.
- **Data Manipulation Simulation:** Features side-by-side **Before & After** parameter comparison and 21 CFR Part 11 hash verification.
- Includes playback controls (Start, Pause, Stop, Reset, Speed) and an animated real-time terminal event stream.

### 6. Vulnerability Assessment & Compliance
- **Passive HTTP Security Scanner:** Non-invasive header evaluation (HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Server disclosure).
- Explicit operator authorization verification.
- **GxP Compliance Checklists:** FDA 21 CFR Part 11, Purdue Model Industrial DMZ, and DEA Precursor protection controls.

### 7. Security Incident Center
- Comprehensive incident ticketing and triage system.
- Incident creation modal with validation.
- Lifecycle tracking: `New` ➔ `Investigating` ➔ `Contained` ➔ `Resolved`.
- Incident timeline note appending and responder assignment.

### 8. Audit & Executive Reporting
- Immutable historical audit trail.
- **Executive PDF Report Generator** using `jsPDF` and `jspdf-autotable` with PHARMASEC headers, metrics tables, and recommendations.
- CSV and JSON raw data export.

### 9. Platform Settings
- SOC analyst profile configuration.
- DEFCON audible alarm preferences and auto-refresh intervals.
- One-click SQLite database re-seed and demonstration reset.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Recharts, React Leaflet, jsPDF, jspdf-autotable |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic, Requests |
| **Database** | SQLite 3 (Automatic seed with 22 threats, 12 incidents, 7 GxP systems) |
| **Operating System** | Windows 11 / Linux / macOS |

---

## 🚀 Quick Start Instructions (Windows 11)

### Prerequisites
- Node.js LTS (v20+ or v22+)
- Python 3.11+

### Option A: One-Click Startup (Recommended)
Double-click `start.bat` or run:
```powershell
.\start.ps1
```

### Option B: Manual Startup

#### 1. Start Backend
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
The FastAPI documentation is accessible at: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

#### 2. Start Frontend
In a new terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open your browser at: [http://127.0.0.1:5173](http://127.0.0.1:5173)

---

## 📂 Project Directory Structure

```
pharmasec/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints.py          # REST API endpoints (overview, threats, map, systems, sims, incidents)
│   │   ├── database.py               # SQLAlchemy engine & SQLite configuration
│   │   ├── models.py                 # Database ORM entities
│   │   ├── schemas.py                # Pydantic request/response models
│   │   ├── seed.py                   # Initial database seed data (22 threats, 12 incidents, 7 systems)
│   │   └── services/
│   │       ├── simulation_engine.py  # 5 simulation scenarios & step progression
│   │       └── scanner.py            # Passive header auditor & GxP checklists
│   ├── main.py                       # FastAPI application entry point & CORS
│   └── requirements.txt              # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/               # Reusable UI widgets
│   │   ├── layouts/
│   │   │   └── MainLayout.tsx        # Top navbar, collapsible sidebar, DEFCON ticker
│   │   ├── pages/
│   │   │   ├── OverviewPage.tsx      # SOC metrics, Recharts timeline & donut chart
│   │   │   ├── ThreatMapPage.tsx     # React Leaflet world threat radar
│   │   │   ├── ThreatIntelligencePage.tsx # Threat catalog & IOC inspection
│   │   │   ├── InfrastructurePage.tsx     # 7 virtual systems & SCADA telemetry
│   │   │   ├── SimulatorPage.tsx     # Safe cyber attack lab & animated terminal
│   │   │   ├── VulnerabilityPage.tsx # Passive scanner & 21 CFR Part 11 checklist
│   │   │   ├── IncidentCenterPage.tsx# Incident ticketing & response playbooks
│   │   │   ├── ReportsPage.tsx       # PDF report generation & audit logs
│   │   │   └── SettingsPage.tsx      # Operator profile & database reset
│   │   ├── services/
│   │   │   └── api.ts                # Frontend API client
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript domain types
│   │   ├── App.tsx                   # Master page router & state
│   │   ├── index.css                 # Dark SOC styling & Tailwind v4
│   │   └── main.tsx                  # React DOM root
│   ├── index.html                    # Dark SOC page title & favicon
│   ├── package.json                  # Frontend dependencies
│   ├── tsconfig.json                 # TypeScript compiler configuration
│   └── vite.config.ts                # Vite config & API reverse proxy
├── .env.example                      # Environment variables template
├── .gitignore                        # Git exclusion rules
├── start.bat                         # Windows Batch one-click launcher
├── start.ps1                         # Windows PowerShell one-click launcher
└── README.md                         # Documentation
```

---

## 🛡️ License & Standards
Developed for pharmaceutical cybersecurity education in compliance with:
- **US FDA 21 CFR Part 11** (Electronic Records; Electronic Signatures)
- **EU GMP EudraLex Volume 4, Annex 11** (Computerised Systems)
- **ISA/IEC 62443** (Security for Industrial Automation and Control Systems)
- **MITRE ATT&CK for Enterprise & ICS**

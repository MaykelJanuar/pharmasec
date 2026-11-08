import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Play,
  Square,
  RotateCcw,
  Pause,
  AlertTriangle,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Server,
  Database,
  Sliders,
  CheckCircle2,
  Terminal,
  Activity,
  Check,
  FileCode2,
  Lock,
  ArrowRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { SimulationScenario } from '../types';
import { api } from '../services/api';

interface SimulatorPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

export const SimulatorPage: React.FC<SimulatorPageProps> = ({ onNavigate }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('phishing');
  const [scenarioData, setScenarioData] = useState<SimulationScenario | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [simulationSpeed, setSimulationSpeed] = useState<'normal' | 'fast'>('normal');
  const [simulationComplete, setSimulationComplete] = useState<boolean>(false);

  const timerRef = useRef<any>(null);

  const scenariosList = [
    { id: 'phishing', label: '1. Phishing Simulation', icon: Mail, tag: 'Social Eng.' },
    { id: 'ransomware', label: '2. Ransomware Simulation', icon: ShieldAlert, tag: 'Availability' },
    { id: 'ddos', label: '3. DDoS Attack Simulation', icon: Activity, tag: 'Network Flood' },
    { id: 'data_breach', label: '4. Data Breach Simulation', icon: Database, tag: 'Exfiltration' },
    { id: 'data_manipulation', label: '5. Data Manipulation Simulation', icon: Sliders, tag: 'GxP Integrity' },
  ];

  const loadScenario = async (id: string) => {
    try {
      handleReset();
      const data = await api.getScenarioDetail(id);
      setScenarioData(data);
    } catch (err) {
      console.error('Failed to load scenario', err);
    }
  };

  useEffect(() => {
    loadScenario(selectedScenarioId);
  }, [selectedScenarioId]);

  // Simulation step execution loop
  useEffect(() => {
    if (isRunning && !isPaused && scenarioData && scenarioData.steps) {
      const stepDuration = simulationSpeed === 'fast' ? 2000 : 4500;

      timerRef.current = setTimeout(() => {
        if (currentStepIndex < scenarioData.steps!.length - 1) {
          const nextIndex = currentStepIndex + 1;
          const nextStep = scenarioData.steps![nextIndex];
          setCurrentStepIndex(nextIndex);
          setSimulationLogs((prev) => [...prev, `${nextStep.log} — [${nextStep.status}]`]);
        } else {
          setIsRunning(false);
          setSimulationComplete(true);
          setSimulationLogs((prev) => [
            ...prev,
            `[SIMULATION COMPLETE] Target defended. All educational objectives and defensive mitigations verified.`
          ]);
          // Call backend to record simulation run
          api.executeSimulation(selectedScenarioId, simulationSpeed);
        }
      }, stepDuration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isRunning, isPaused, currentStepIndex, scenarioData, simulationSpeed]);

  const handleStart = () => {
    if (!scenarioData || !scenarioData.steps) return;
    if (simulationComplete) {
      handleReset();
    }
    setIsRunning(true);
    setIsPaused(false);
    if (simulationLogs.length === 0) {
      const firstStep = scenarioData.steps[0];
      setSimulationLogs([`[INITIALIZING] Launching synthetic test suite for: ${scenarioData.title}`, `${firstStep.log} — [${firstStep.status}]`]);
    }
  };

  const handlePause = () => {
    setIsPaused(!isPaused);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    setSimulationLogs((prev) => [...prev, `[USER HALT] Simulation stopped by SOC operator.`]);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setCurrentStepIndex(0);
    setSimulationLogs([]);
    setSimulationComplete(false);
  };

  const currentStep = scenarioData?.steps ? scenarioData.steps[currentStepIndex] : null;

  return (
    <div className="space-y-6">
      {/* Title & Safe Environment Warning */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-amber-400" />
            <span>Cyber Attack Simulation Laboratory</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Safe, isolated interactive cybersecurity training environment targeting virtual pharmaceutical systems.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-[#00FF9D]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>ISOLATED SANDBOX — ZERO EXTERNAL NETWORK TRAFFIC</span>
        </div>
      </div>

      {/* Scenario Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {scenariosList.map((sc) => {
          const Icon = sc.icon;
          const isSelected = selectedScenarioId === sc.id;
          return (
            <button
              key={sc.id}
              onClick={() => {
                if (isRunning) handleStop();
                setSelectedScenarioId(sc.id);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#111C35] border-amber-400/70 text-white shadow-lg shadow-amber-950/20'
                  : 'bg-[#0D1527] border-[#1B2945] text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`w-5 h-5 ${isSelected ? 'text-amber-400' : 'text-slate-400'}`} />
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#090E1A] text-slate-400 border border-[#16223B]">
                  {sc.tag}
                </span>
              </div>
              <div className="mt-2 text-xs font-bold truncate">{sc.label}</div>
            </button>
          );
        })}
      </div>

      {/* Simulation Control Deck */}
      <div className="p-4 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-wrap items-center justify-between gap-4">
        {/* Buttons */}
        <div className="flex items-center gap-3">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-600/30 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{simulationComplete ? 'Replay Simulation' : 'Start Simulation'}</span>
            </button>
          ) : (
            <>
              <button
                onClick={handlePause}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 border border-amber-500/40 font-semibold text-xs transition-all cursor-pointer"
              >
                {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                <span>{isPaused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                onClick={handleStop}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/40 font-semibold text-xs transition-all cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>Stop</span>
              </button>
            </>
          )}

          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#090E1A] border border-[#1B2945] text-slate-400 hover:text-white text-xs transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Speed & Step Counter */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 bg-[#090E1A] border border-[#1B2945] p-1 rounded-lg">
            <span className="text-slate-400 px-2 text-[11px]">Speed:</span>
            <button
              onClick={() => setSimulationSpeed('normal')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                simulationSpeed === 'normal' ? 'bg-[#1E2D4A] text-[#00FF9D]' : 'text-slate-400'
              }`}
            >
              1x Normal
            </button>
            <button
              onClick={() => setSimulationSpeed('fast')}
              className={`px-2 py-0.5 rounded text-[11px] ${
                simulationSpeed === 'fast' ? 'bg-[#1E2D4A] text-cyan-400' : 'text-slate-400'
              }`}
            >
              2x Fast
            </button>
          </div>

          <div className="font-mono text-slate-300 bg-[#090E1A] border border-[#1B2945] px-3 py-1.5 rounded-lg">
            Phase: <span className="text-amber-400 font-bold">{currentStepIndex + 1}</span> / {scenarioData?.steps?.length || 5}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {scenarioData?.steps && (
        <div className="space-y-2">
          <div className="w-full bg-[#0D1527] h-2 rounded-full overflow-hidden border border-[#1B2945]">
            <div
              className="bg-gradient-to-r from-amber-500 via-cyan-400 to-[#00FF9D] h-full transition-all duration-500"
              style={{
                width: `${((currentStepIndex + 1) / scenarioData.steps.length) * 100}%`,
              }}
            />
          </div>

          <div className="flex justify-between text-[11px] font-mono text-slate-400 px-1">
            {scenarioData.steps.map((st, i) => (
              <span
                key={st.step}
                className={`truncate ${
                  i === currentStepIndex
                    ? 'text-amber-400 font-bold'
                    : i < currentStepIndex
                    ? 'text-[#00FF9D]'
                    : 'text-slate-600'
                }`}
              >
                P{st.step}: {st.phase}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main Simulation Viewports (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scenario Specific Visual Module (7 Columns) */}
        <div className="lg:col-span-7 rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 space-y-4">
          <div className="flex items-start justify-between pb-3 border-b border-[#1B2945]">
            <div>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider">
                ACTIVE LAB SCENARIO
              </span>
              <h2 className="text-base font-bold text-white mt-0.5">{scenarioData?.title}</h2>
              <p className="text-xs text-slate-400 mt-1">{scenarioData?.description}</p>
            </div>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#090E1A] text-cyan-400 border border-[#1B2945]">
              Target: {scenarioData?.target_system}
            </span>
          </div>

          {/* 1. Phishing Simulation Visual View */}
          {selectedScenarioId === 'phishing' && scenarioData?.sample_email && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#090E1A] border border-[#16223B] overflow-hidden text-xs">
                <div className="bg-[#111C35] px-4 py-2.5 border-b border-[#1B2945] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-cyan-400" />
                    <span className="font-semibold text-slate-200">Simulated Fraudulent Inbound Message</span>
                  </div>
                  <span className="text-[10px] font-mono text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                    SPOOFED ENVELOPE
                  </span>
                </div>

                <div className="p-4 space-y-2 border-b border-[#16223B] text-[11px]">
                  <div>
                    <span className="text-slate-500">From: </span>
                    <span className="text-rose-400 font-mono font-semibold">{scenarioData.sample_email.from}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">To: </span>
                    <span className="text-slate-300 font-mono">{scenarioData.sample_email.to}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Subject: </span>
                    <span className="text-white font-semibold">{scenarioData.sample_email.subject}</span>
                  </div>
                </div>

                <div className="p-4 whitespace-pre-line text-slate-300 text-xs leading-relaxed bg-[#060A12]">
                  {scenarioData.sample_email.body}
                </div>
              </div>

              {/* Phishing Warning Indicators */}
              <div>
                <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Warning Indicators Flagged by Security Gateway
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {scenarioData.warning_indicators?.map((item, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-[#090E1A] border border-amber-500/20 text-slate-300 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. Ransomware Simulation Visual View */}
          {selectedScenarioId === 'ransomware' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Synthetic Target</span>
                  <span className="font-bold text-white mt-1 inline-block">EBR Production DB</span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Shadow Copies</span>
                  <span className="font-bold text-rose-400 mt-1 inline-block">
                    {currentStepIndex >= 1 ? 'DELETED (Simulated)' : 'NORMAL'}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Immutable Vault</span>
                  <span className="font-bold text-[#00FF9D] mt-1 inline-block">Air-Gapped WORM</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-xs space-y-2">
                <div className="flex items-center gap-2 text-rose-400 font-bold uppercase">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Simulated Ransomware Impact Projection</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  In an actual incident without immutable backups, batch release operations would be completely paralyzed, costing an estimated <span className="text-white font-bold">$420,000 / hour</span> in downtime and risking compliance revocation under FDA 21 CFR Part 11.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] space-y-2 text-xs">
                <span className="font-mono text-cyan-400 font-semibold block">
                  Containment Checklist Executed:
                </span>
                <div className="space-y-1.5 text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${currentStepIndex >= 3 ? 'text-[#00FF9D]' : 'text-slate-600'}`} />
                    <span>Industrial DMZ firewall severed SMBv3 propagation between Level 2 & Level 3.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${currentStepIndex >= 4 ? 'text-[#00FF9D]' : 'text-slate-600'}`} />
                    <span>Cryptographic snapshot hash verified against offline WORM ledger.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. DDoS Simulation Visual View */}
          {selectedScenarioId === 'ddos' && (
            <div className="space-y-4">
              <div className="h-[220px] w-full bg-[#090E1A] p-3 rounded-xl border border-[#16223B]">
                <div className="flex items-center justify-between mb-2 text-xs">
                  <span className="font-semibold text-slate-200">Requests Per Second (RPS) Surge</span>
                  <span className="font-mono text-amber-400">
                    Current: {currentStep?.rps?.toLocaleString() || 345} req/s
                  </span>
                </div>
                <ResponsiveContainer width="100%" height="80%">
                  <AreaChart
                    data={[
                      { time: 'T-0', rps: 320, avail: 100 },
                      { time: 'T-6', rps: 28000, avail: 82 },
                      { time: 'T-12', rps: 85000, avail: 41 },
                      { time: 'T-18', rps: 8500, avail: 94 },
                      { time: 'T-24', rps: 345, avail: 100 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#16223B" />
                    <XAxis dataKey="time" stroke="#64748B" fontSize={10} />
                    <YAxis stroke="#64748B" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#090E1A', borderColor: '#1B2945' }} />
                    <Area type="monotone" dataKey="rps" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Service Availability</span>
                  <span className="text-lg font-bold text-cyan-400 mt-1 inline-block">
                    {currentStep?.availability_pct !== undefined ? `${currentStep.availability_pct}%` : '100%'}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B]">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">API Response Latency</span>
                  <span className="text-lg font-bold text-amber-400 mt-1 inline-block">
                    {currentStep?.latency_ms !== undefined ? `${currentStep.latency_ms} ms` : '42 ms'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4. Data Breach Simulation Visual View */}
          {selectedScenarioId === 'data_breach' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#090E1A] border border-[#16223B] space-y-3 text-xs">
                <span className="font-semibold text-slate-200 block">Exfiltration Target Profile:</span>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 rounded bg-[#0D1527] border border-[#1B2945]">
                    <span className="text-[10px] text-slate-500 block uppercase">Data Category</span>
                    <span className="text-slate-200 font-bold">mRNA Lipid Formulation Dossier</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#0D1527] border border-[#1B2945]">
                    <span className="text-[10px] text-slate-500 block uppercase">Regulatory Scope</span>
                    <span className="text-rose-400 font-bold">FDA Trade Secret / Patent</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#0D1527] border border-[#1B2945]">
                    <span className="text-[10px] text-slate-500 block uppercase">Archive Size</span>
                    <span className="text-slate-200 font-mono">1.8 GB High-Entropy 7z</span>
                  </div>
                  <div className="p-2.5 rounded bg-[#0D1527] border border-[#1B2945]">
                    <span className="text-[10px] text-slate-500 block uppercase">DLP Interception</span>
                    <span className="text-[#00FF9D] font-bold">100% BLOCKED AT EDGE</span>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300">
                <span className="font-bold">DLP Enforcement Summary: </span>
                Next-Gen Firewall detected the synthetic outbound transfer of confidential chromatography tables and automatically terminated the TCP session with zero leaked bytes.
              </div>
            </div>
          )}

          {/* 5. Data Manipulation Simulation Visual View */}
          {selectedScenarioId === 'data_manipulation' && scenarioData?.before_after && (
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-[#090E1A] border border-[#16223B] flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-mono">Batch Identification</span>
                  <span className="font-bold text-white">{scenarioData.before_after.batch_id}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase block font-mono">Drug Product</span>
                  <span className="font-bold text-cyan-400">{scenarioData.before_after.drug_product}</span>
                </div>
              </div>

              {/* Before and After Table */}
              <div className="rounded-xl border border-[#16223B] overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#111C35] text-[10px] uppercase font-mono text-slate-400 border-b border-[#1B2945]">
                      <th className="py-2.5 px-3">Parameter Name</th>
                      <th className="py-2.5 px-3">Golden Baseline</th>
                      <th className="py-2.5 px-3">Tampered Value</th>
                      <th className="py-2.5 px-3">21 CFR Part 11 Integrity Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#16223B] bg-[#090E1A]">
                    {scenarioData.before_after.parameters.map((param, idx) => (
                      <tr key={idx} className="hover:bg-[#0D1527]">
                        <td className="py-2.5 px-3 font-semibold text-slate-200">
                          {param.name}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-emerald-400">
                          {param.golden_standard}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-rose-400 font-bold">
                          {param.tampered_value}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                            {param.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                <span className="font-bold">21 CFR Part 11 Audit Trail Importance: </span>
                The cryptographic ledger immediately exposed the parameter disparity before the medicine could be bottled in sterile cleanrooms, preventing harmful patient dosing.
              </div>
            </div>
          )}
        </div>

        {/* Real-time Terminal Log & Recommendations (5 Columns) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Animated Terminal */}
          <div className="rounded-xl bg-[#090E1A] border border-[#1B2945] p-4 flex flex-col h-[340px] font-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#16223B]">
              <div className="flex items-center gap-2 text-slate-300">
                <Terminal className="w-4 h-4 text-[#00FF9D]" />
                <span className="text-[11px] font-bold">SOC SIMULATION EVENT STREAM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] text-slate-500">LIVE FEED</span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-[11px] text-slate-300">
              {simulationLogs.length === 0 ? (
                <div className="text-slate-600 italic py-8 text-center">
                  Click 'Start Simulation' above to initiate the scenario timeline and witness real-time intrusion events.
                </div>
              ) : (
                simulationLogs.map((log, i) => (
                  <div key={i} className="leading-relaxed">
                    <span className="text-[#00FF9D] select-none mr-1">&gt;</span>
                    <span className={log.includes('CRITICAL') || log.includes('DELETED') || log.includes('FAILED') ? 'text-rose-400' : 'text-slate-300'}>
                      {log}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mitigation Recommendations */}
          <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#00FF9D]" />
              <span>Recommended Defensive Measures</span>
            </h3>

            <div className="space-y-2 text-xs">
              {scenarioData?.mitigation_recommendations?.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-slate-300">
                  <Check className="w-3.5 h-3.5 text-[#00FF9D] mt-0.5 shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

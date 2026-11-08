import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Globe2,
  ShieldAlert,
  Server,
  Zap,
  SearchCode,
  AlertTriangle,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Activity,
  Clock,
  Radio,
  UserCheck,
  AlertCircle
} from 'lucide-react';

interface MainLayoutProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  children: React.ReactNode;
  activeThreatCount?: number;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  currentTab,
  onTabChange,
  children,
  activeThreatCount = 0
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toUTCString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toUTCString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Global Threat Map', icon: Globe2 },
    { id: 'threats', label: 'Threat Intelligence', icon: ShieldAlert, badge: activeThreatCount > 0 ? activeThreatCount : undefined },
    { id: 'infrastructure', label: 'Pharma Infrastructure', icon: Server },
    { id: 'simulator', label: 'Attack Simulator Lab', icon: Zap, highlight: true },
    { id: 'vulnerability', label: 'Vulnerability Assessment', icon: SearchCode },
    { id: 'incidents', label: 'Security Incident Center', icon: AlertTriangle },
    { id: 'reports', label: 'Audit & Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#070B14] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside
        className={`relative z-30 flex flex-col bg-[#090E1A] border-r border-[#1B2945] transition-all duration-300 ease-in-out ${
          collapsed ? 'w-20' : 'w-72'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#1B2945] bg-[#0B1220]">
          <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => onTabChange('overview')}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 text-[#00FF9D]">
              <Shield className="w-5 h-5 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00FF9D] ring-4 ring-[#090E1A]" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-base tracking-wider text-white flex items-center gap-1.5">
                  PHARMA<span className="text-[#00FF9D]">SEC</span>
                </span>
                <span className="text-[10px] tracking-widest uppercase text-cyan-400 font-mono">
                  Pharma SOC Intelligence
                </span>
              </div>
            )}
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#16223B] transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-transparent text-[#00FF9D] border-l-4 border-[#00FF9D] shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#111C35]'
                } ${item.highlight && !isActive ? 'hover:border-l-2 hover:border-amber-400' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#00FF9D]'
                      : item.highlight
                      ? 'text-amber-400 group-hover:text-amber-300'
                      : 'text-slate-400 group-hover:text-cyan-400'
                  }`}
                />
                {!collapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40">
                    {item.badge}
                  </span>
                )}
                {!collapsed && item.highlight && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    LAB
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-[#1B2945] bg-[#070D18]">
          {!collapsed ? (
            <div className="flex items-center gap-3 p-2 rounded-lg bg-[#0D1527] border border-[#1A2846]">
              <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <UserCheck className="w-4 h-4" />
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-medium text-white truncate">Dr. Sarah Chen</div>
                <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Lead CISO • Clearance L4
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="Dr. Sarah Chen - Lead CISO">
              <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top SOC Navigation Bar */}
        <header className="h-16 bg-[#090E1A] border-b border-[#1B2945] flex items-center justify-between px-6 z-20">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#0D1527] border border-[#1B2945] text-xs">
              <Radio className="w-3.5 h-3.5 text-emerald-400 animate-ping" />
              <span className="text-slate-400">SOC DEFENSE STATUS:</span>
              <span className="font-mono font-semibold text-emerald-400">DEFCON 3 (GUARDED)</span>
            </div>

            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>SIMULATION ENVIRONMENT — DEMONSTRATION DATA</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400 bg-[#0D1527] px-3 py-1.5 rounded border border-[#1B2945]">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentTime}</span>
            </div>

            <button
              onClick={() => onTabChange('simulator')}
              className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Run Attack Simulation</span>
            </button>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 overflow-y-auto bg-[#070B14] p-6">
          <div className="max-w-[1700px] mx-auto">
            {children}
          </div>
        </main>

        {/* SOC Bottom Status Bar */}
        <footer className="h-8 bg-[#090E1A] border-t border-[#1B2945] px-6 flex items-center justify-between text-[11px] font-mono text-slate-400 shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>DATABASE: SQLite ORM Online</span>
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:inline text-slate-400">
              REGULATORY STANDARD: FDA 21 CFR Part 11 / EU Annex 11
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-500">
            <span>PHARMASEC v1.0.4-PROD</span>
            <span>•</span>
            <span>REST API: 127.0.0.1:8000</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { MainLayout } from './layouts/MainLayout';
import { OverviewPage } from './pages/OverviewPage';
import { ThreatMapPage } from './pages/ThreatMapPage';
import { ThreatIntelligencePage } from './pages/ThreatIntelligencePage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { SimulatorPage } from './pages/SimulatorPage';
import { VulnerabilityPage } from './pages/VulnerabilityPage';
import { IncidentCenterPage } from './pages/IncidentCenterPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { api } from './services/api';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('overview');
  const [activeThreatCount, setActiveThreatCount] = useState<number>(0);

  const fetchThreatCount = async () => {
    try {
      const data = await api.getOverview();
      setActiveThreatCount(data.severity_breakdown.critical + data.severity_breakdown.high);
    } catch {
      // Ignore background sync errors
    }
  };

  useEffect(() => {
    fetchThreatCount();
    const interval = setInterval(fetchThreatCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleNavigate = (tab: string, extra?: any) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MainLayout
      currentTab={currentTab}
      onTabChange={setCurrentTab}
      activeThreatCount={activeThreatCount}
    >
      {currentTab === 'overview' && <OverviewPage onNavigate={handleNavigate} />}
      {currentTab === 'map' && <ThreatMapPage onNavigate={handleNavigate} />}
      {currentTab === 'threats' && <ThreatIntelligencePage onNavigate={handleNavigate} />}
      {currentTab === 'infrastructure' && <InfrastructurePage onNavigate={handleNavigate} />}
      {currentTab === 'simulator' && <SimulatorPage onNavigate={handleNavigate} />}
      {currentTab === 'vulnerability' && <VulnerabilityPage onNavigate={handleNavigate} />}
      {currentTab === 'incidents' && <IncidentCenterPage onNavigate={handleNavigate} />}
      {currentTab === 'reports' && <ReportsPage onNavigate={handleNavigate} />}
      {currentTab === 'settings' && <SettingsPage onNavigate={handleNavigate} />}
    </MainLayout>
  );
};

export default App;

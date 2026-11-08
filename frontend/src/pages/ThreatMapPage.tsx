import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Globe2,
  Filter,
  ShieldAlert,
  AlertTriangle,
  Building2,
  Radio,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Info
} from 'lucide-react';
import { MapDataResponse } from '../types';
import { api } from '../services/api';

interface ThreatMapPageProps {
  onNavigate: (tab: string, extra?: any) => void;
}

// Custom Leaflet DivIcon for Pharmaceutical Facilities
const createFacilityIcon = (label: string, isCritical: boolean) => {
  return L.divIcon({
    className: 'custom-facility-marker',
    html: `
      <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px;">
        <div style="position: absolute; width: 28px; height: 28px; border-radius: 50%; background: ${
          isCritical ? 'rgba(239, 68, 68, 0.25)' : 'rgba(0, 255, 157, 0.2)'
        }; border: 1.5px solid ${isCritical ? '#EF4444' : '#00FF9D'}; animation: pulse 2s infinite;"></div>
        <div style="width: 14px; height: 14px; border-radius: 50%; background: ${
          isCritical ? '#EF4444' : '#00FF9D'
        }; box-shadow: 0 0 10px ${isCritical ? '#EF4444' : '#00FF9D'};"></div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

export const ThreatMapPage: React.FC<ThreatMapPageProps> = ({ onNavigate }) => {
  const [mapData, setMapData] = useState<MapDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [selectedThreat, setSelectedThreat] = useState<any | null>(null);

  const fetchMap = async () => {
    try {
      setLoading(true);
      const res = await api.getMapData({
        category: categoryFilter,
        severity: severityFilter,
      });
      setMapData(res);
    } catch (err) {
      console.error('Failed to load map data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMap();
  }, [categoryFilter, severityFilter]);

  const categories = [
    'ALL',
    'Phishing',
    'Ransomware',
    'Distributed Denial of Service (DDoS)',
    'Malware',
    'Data Breach',
    'Unauthorized Access',
    'Data Manipulation',
  ];

  const severities = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

  return (
    <div className="space-y-5">
      {/* Simulation Warning & Disclaimer Bar */}
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="font-semibold tracking-wide uppercase font-mono">
            EDUCATIONAL SIMULATION NOTICE:
          </span>
          <span className="text-slate-300">
            All geographic threat origins and pharmaceutical target facilities are synthetic demonstration models. Never present as verified real-world attack data.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono text-[11px]">
            ACTIVE VECTORS: {mapData?.total_active_vectors || 0}
          </span>
        </div>
      </div>

      {/* Control Filters Bar */}
      <div className="p-4 rounded-xl bg-[#0D1527] border border-[#1B2945] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <span>FILTER THREATS:</span>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[#090E1A] border border-[#1B2945] text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-400"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Severity:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="bg-[#090E1A] border border-[#1B2945] text-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-cyan-400"
            >
              {severities.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span>Threat Origin</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00FF9D]" />
              <span>Pharma Facility</span>
            </span>
          </div>

          <button
            onClick={fetchMap}
            disabled={loading}
            className="p-1.5 rounded-md bg-[#090E1A] border border-[#1B2945] text-slate-300 hover:text-white"
            title="Refresh Map"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#00FF9D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Leaflet Map & Detail Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Map Container (3 Columns) */}
        <div className="lg:col-span-3 h-[600px] rounded-xl overflow-hidden border border-[#1B2945] relative bg-[#080D18]">
          <MapContainer
            center={[30.0, 15.0]}
            zoom={2.5}
            minZoom={2}
            maxZoom={8}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%', background: '#080D18' }}
          >
            {/* Dark Matter CartoDB Tiles */}
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CartoDB</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />

            {/* Target Facilities Markers */}
            {mapData?.pharmaceutical_facilities.map((fac, idx) => (
              <Marker
                key={`facility-${idx}`}
                position={[fac.lat, fac.lng]}
                icon={createFacilityIcon(fac.facility, fac.critical_count > 0)}
              >
                <Popup>
                  <div className="p-1 space-y-1 text-xs">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#00FF9D]" />
                      <span>{fac.facility}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Targeted in <span className="text-amber-400 font-bold">{fac.threat_count}</span> active simulations
                    </div>
                    {fac.critical_count > 0 && (
                      <div className="text-[10px] text-rose-400 font-semibold">
                        {fac.critical_count} Critical Level Threats
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}

            {/* Threat Origins & Attack Vectors */}
            {mapData?.active_threat_events.map((threat) => {
              const isCrit = threat.severity === 'CRITICAL';
              const isHigh = threat.severity === 'HIGH';
              const color = isCrit ? '#FF3B5C' : isHigh ? '#F59E0B' : '#00F0FF';

              const originPos: [number, number] = [threat.origin.lat, threat.origin.lng];
              const targetPos: [number, number] = [threat.target.lat, threat.target.lng];

              return (
                <React.Fragment key={`threat-${threat.id}`}>
                  {/* Origin Pulsing Circle */}
                  <CircleMarker
                    center={originPos}
                    radius={isCrit ? 9 : 6}
                    pathOptions={{
                      color: color,
                      fillColor: color,
                      fillOpacity: 0.6,
                      weight: 2,
                    }}
                    eventHandlers={{
                      click: () => setSelectedThreat(threat),
                    }}
                  >
                    <Popup>
                      <div className="p-1.5 space-y-1 text-xs">
                        <div className="font-bold text-white">{threat.threat_name}</div>
                        <div className="text-slate-300 text-[11px]">
                          Origin: <span className="font-semibold text-slate-100">{threat.origin.city}, {threat.origin.country}</span>
                        </div>
                        <div className="text-slate-300 text-[11px]">
                          Severity: <span className="font-bold text-rose-400">{threat.severity}</span>
                        </div>
                        <div className="text-slate-300 text-[11px]">
                          Target: <span className="text-cyan-400">{threat.affected_system}</span>
                        </div>
                        <button
                          onClick={() => setSelectedThreat(threat)}
                          className="mt-1 w-full text-center py-1 rounded bg-[#1B2945] text-cyan-300 hover:bg-[#253960] text-[10px] font-semibold"
                        >
                          View Full Intel
                        </button>
                      </div>
                    </Popup>
                  </CircleMarker>

                  {/* Polyline Vector */}
                  <Polyline
                    positions={[originPos, targetPos]}
                    pathOptions={{
                      color: color,
                      weight: isCrit ? 1.8 : 1.2,
                      opacity: 0.45,
                      dashArray: '5, 8',
                    }}
                  />
                </React.Fragment>
              );
            })}
          </MapContainer>

          {/* Map Overlay Badge */}
          <div className="absolute top-4 left-4 z-[1000] bg-[#090E1A]/90 backdrop-blur-md border border-[#1B2945] p-2.5 rounded-lg text-xs shadow-lg">
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <Globe2 className="w-4 h-4 text-[#00FF9D]" />
              <span>Pharma Threat Radar</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Tracking simulated industrial ICS vectors & GxP facilities
            </div>
          </div>
        </div>

        {/* Threat Detail Sidebar (1 Column) */}
        <div className="rounded-xl bg-[#0D1527] border border-[#1B2945] p-5 flex flex-col justify-between h-[600px] overflow-y-auto">
          {selectedThreat ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    selectedThreat.severity === 'CRITICAL'
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {selectedThreat.severity}
                </span>
                <span className="text-xs font-mono text-slate-500">ID #{selectedThreat.id}</span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white leading-snug">
                  {selectedThreat.threat_name}
                </h3>
                <span className="text-xs text-cyan-400 mt-1 inline-block">
                  Category: {selectedThreat.category}
                </span>
              </div>

              <div className="space-y-2 text-xs bg-[#090E1A] p-3 rounded-lg border border-[#16223B]">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Simulated Origin:</span>
                  <span className="font-semibold text-slate-200">
                    {selectedThreat.origin.city}, {selectedThreat.origin.country}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Targeted Facility:</span>
                  <span className="font-semibold text-slate-200">
                    {selectedThreat.target.facility}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Target Subsystem:</span>
                  <span className="font-semibold text-cyan-300">
                    {selectedThreat.affected_system}
                  </span>
                </div>
                {selectedThreat.ioc && (
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Observed IOC:</span>
                    <span className="font-mono text-[11px] text-amber-300 break-all">
                      {selectedThreat.ioc}
                    </span>
                  </div>
                )}
                {selectedThreat.mitre_tactic && (
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">MITRE ATT&CK:</span>
                    <span className="font-mono text-[11px] text-[#00FF9D]">
                      {selectedThreat.mitre_tactic}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => onNavigate('threats')}
                  className="w-full py-2 px-3 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition-all"
                >
                  Inspect in Threat Intelligence
                </button>
                <button
                  onClick={() => onNavigate('incidents')}
                  className="w-full py-2 px-3 rounded-lg bg-[#16223B] hover:bg-[#203154] text-slate-300 text-xs font-semibold transition-all"
                >
                  Open Incident Playbook
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-4 space-y-3">
              <Globe2 className="w-10 h-10 text-slate-600 animate-pulse" />
              <div className="text-xs font-semibold text-slate-300">Interactive Map Inspection</div>
              <p className="text-[11px] text-slate-500">
                Click any simulated threat origin marker or target pharmaceutical plant to inspect real-time threat telemetry and vector details.
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-[#16223B] text-[10px] font-mono text-slate-500 text-center">
            CartoDB Dark Matter • WGS84 Coords
          </div>
        </div>
      </div>
    </div>
  );
};

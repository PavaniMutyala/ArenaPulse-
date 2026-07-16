import React, { useState } from "react";
import {
  ShieldAlert,
  Users,
  Activity,
  Zap,
  Leaf,
  Plus,
  RefreshCw,
  Sparkles,
  CheckCircle,
  Clock,
  ArrowRight,
  UserCheck,
  TrendingDown,
  Gauge
} from "lucide-react";
import { TelemetryState, AIInsights, Incident, Gate } from "../types";

interface OperationsDashboardProps {
  telemetry: TelemetryState;
  onTelemetryChange: (updated: TelemetryState) => void;
  stadiumName: string;
}

export default function OperationsDashboard({
  telemetry,
  onTelemetryChange,
  stadiumName,
}: OperationsDashboardProps) {
  // New Incident State
  const [newIncidentType, setNewIncidentType] = useState("Crowd Congestion");
  const [newIncidentLocation, setNewIncidentLocation] = useState("Gate C Concourse");
  const [newIncidentDetails, setNewIncidentDetails] = useState("");
  const [newIncidentSeverity, setNewIncidentSeverity] = useState<"low" | "medium" | "high">("medium");

  // AI Insights State
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | null>(null);

  // Trigger Gemini API to Analyze Current Stadium State
  const generateInsights = async () => {
    setLoadingInsights(true);
    setInsightsError(null);
    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telemetry }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to fetch operational decisions from Gemini.");
      }

      const data: AIInsights = await response.json();
      setAiInsights(data);
    } catch (err: any) {
      console.error(err);
      setInsightsError(err.message || "Could not generate insights. Please check Gemini API configuration.");
    } finally {
      setLoadingInsights(false);
    }
  };

  // Add Incident Handler
  const handleAddIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIncidentDetails.trim()) return;

    const added: Incident = {
      id: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
      type: newIncidentType,
      location: newIncidentLocation,
      status: "Open",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      details: newIncidentDetails,
      severity: newIncidentSeverity,
    };

    onTelemetryChange({
      ...telemetry,
      incidents: [added, ...telemetry.incidents],
    });

    setNewIncidentDetails("");
  };

  // Toggle/Resolve Incident
  const advanceIncidentStatus = (id: string) => {
    const updatedIncidents = telemetry.incidents.map((inc) => {
      if (inc.id === id) {
        const nextStatus: "Open" | "Dispatched" | "Resolved" =
          inc.status === "Open" ? "Dispatched" : "Resolved";
        return { ...inc, status: nextStatus };
      }
      return inc;
    });

    onTelemetryChange({
      ...telemetry,
      incidents: updatedIncidents,
    });
  };

  // Delete Incident
  const removeIncident = (id: string) => {
    onTelemetryChange({
      ...telemetry,
      incidents: telemetry.incidents.filter((inc) => inc.id !== id),
    });
  };

  // Slider controls to manipulate telemetry for testing Gemini changes
  const updateGateMetrics = (index: number, key: keyof Gate, value: any) => {
    const updatedGates = [...telemetry.gates];
    updatedGates[index] = {
      ...updatedGates[index],
      [key]: value,
      // Auto-compute status label based on wait time & congestion
      status:
        value > 25 || (key === "crowdDensity" && value > 85)
          ? "Critical"
          : value > 15 || (key === "crowdDensity" && value > 60)
          ? "Congested"
          : "Normal",
    };

    onTelemetryChange({
      ...telemetry,
      gates: updatedGates,
    });
  };

  // Adjust Sustainability Numbers
  const adjustSustain = (key: keyof typeof telemetry.sustain, change: number) => {
    const maxVal = key === "recycleRatio" ? 1.0 : 10000;
    const minVal = 0;
    const newVal = Math.max(minVal, Math.min(maxVal, telemetry.sustain[key] + change));

    onTelemetryChange({
      ...telemetry,
      sustain: {
        ...telemetry.sustain,
        [key]: Number(newVal.toFixed(2)),
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Simulation Controls banner */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 uppercase tracking-widest font-mono">
            <Gauge className="w-4 h-4 text-indigo-500 animate-spin-slow" />
            Live Stadium IoT Simulation Panel
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Modify stadium sensors or add incident logs. Then trigger the Gemini AI Director below to see real-time rerouting, safety alerts, and volunteer dispatches adapt!
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => {
              // Reset telemetry to sensible defaults
              onTelemetryChange({
                gates: [
                  { gate: "Gate A (North)", crowdDensity: 45, waitTimeMinutes: 10, activeIncident: false, status: "Normal" },
                  { gate: "Gate B (East/ADA)", crowdDensity: 75, waitTimeMinutes: 22, activeIncident: false, status: "Congested" },
                  { gate: "Gate C (South)", crowdDensity: 90, waitTimeMinutes: 35, activeIncident: true, status: "Critical" },
                  { gate: "Gate D (West)", crowdDensity: 30, waitTimeMinutes: 8, activeIncident: false, status: "Normal" },
                ],
                incidents: [
                  {
                    id: "INC-8192",
                    type: "Scanner Failure",
                    location: "Gate C Pedestrian Lane 3",
                    status: "Open",
                    timestamp: "09:05 AM",
                    details: "Ticket scanner RFID loop lost network connectivity. Lines backing up into main corridor.",
                    severity: "high",
                  },
                ],
                sustain: {
                  powerUsageKwh: 3420,
                  solarPowerKwh: 1210,
                  wasteTons: 12.4,
                  recycleRatio: 0.58,
                  carbonFootprintCo2: 2.1,
                },
                volunteers: [
                  { area: "Gate C Main Entrance", assignedCount: 8, status: "Understaffed", task: "Direct queues & check security" },
                  { area: "ADA Elevator Corridor B", assignedCount: 4, status: "Adequate", task: "Assist mobility challenged spectators" },
                  { area: "Concourse Food Court", assignedCount: 12, status: "Adequate", task: "Sustainability guidance & waste sorting" },
                ],
              });
              setAiInsights(null);
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            Reset IoT Data
          </button>
        </div>
      </div>

      {/* Main Grid: Telemetry, Incidents, Sustainability */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left / Center: Interactive Telemetry (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Gate Access Wait-Times */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  Access Gate IoT Gateways ({stadiumName})
                </h2>
                <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">
                  Real-time pedestrian load and ticketing queues per security zone.
                </p>
              </div>
              <span className="text-[9px] text-indigo-300 font-mono bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                REFRESH: 10S INTERVALS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {telemetry.gates.map((g, index) => (
                <div
                  key={g.gate}
                  className={`p-4 rounded-xl border transition-all ${
                    g.status === "Critical"
                      ? "bg-red-500/10 border-red-500/30"
                      : g.status === "Congested"
                      ? "bg-amber-500/10 border-amber-500/30"
                      : "bg-slate-950/50 border-slate-850"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-slate-100">{g.gate}</h4>
                      <div className="flex gap-1.5 mt-1.5">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            g.status === "Critical"
                              ? "bg-red-500/20 text-red-300 border border-red-500/30"
                              : g.status === "Congested"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {g.status}
                        </span>
                        {g.activeIncident && (
                          <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/30 font-bold px-2 py-0.5 rounded-full animate-pulse uppercase tracking-wider">
                            Incident Flagged
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-white font-mono">
                        {g.waitTimeMinutes}<span className="text-[10px] font-normal text-slate-400">m</span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Density: {g.crowdDensity}%
                      </p>
                    </div>
                  </div>

                  {/* Interactive Sliders (to mock data changes) */}
                  <div className="mt-4 space-y-2 pt-3 border-t border-slate-800/40">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Wait Time (min):</span>
                        <span className="font-bold font-mono text-indigo-400">{g.waitTimeMinutes}m</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="60"
                        value={g.waitTimeMinutes}
                        onChange={(e) => updateGateMetrics(index, "waitTimeMinutes", parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-900 rounded-lg cursor-ew-resize"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Density (%):</span>
                        <span className="font-bold font-mono text-indigo-400">{g.crowdDensity}%</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="100"
                        value={g.crowdDensity}
                        onChange={(e) => updateGateMetrics(index, "crowdDensity", parseInt(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-900 rounded-lg cursor-ew-resize"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Environmental Grid & Carbon Metrics */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-emerald-400" />
                FIFA GreenStadium - Sustainability Dashboard
              </h2>
              <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">
                Eco-monitoring representing power optimization, waste recycling, and carbon tracking offsets.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Power Grid Card */}
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <span>Power Usage</span>
                    <Zap className="w-3.5 h-3.5 text-yellow-500" />
                  </div>
                  <p className="text-xl font-extrabold text-white font-mono mt-2">
                    {telemetry.sustain.powerUsageKwh}{" "}
                    <span className="text-[10px] font-normal text-slate-400">kW/h</span>
                  </p>
                </div>
                <div className="flex gap-2 mt-4 pt-2 border-t border-slate-850 justify-center">
                  <button
                    onClick={() => adjustSustain("powerUsageKwh", -150)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    -150
                  </button>
                  <button
                    onClick={() => adjustSustain("powerUsageKwh", 150)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    +150
                  </button>
                </div>
              </div>

              {/* Solar offset Card */}
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <span>Solar Capture</span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xl font-extrabold text-white font-mono mt-2">
                    {telemetry.sustain.solarPowerKwh}{" "}
                    <span className="text-[10px] font-normal text-slate-400">kW/h</span>
                  </p>
                  <p className="text-[10px] text-emerald-400 font-bold font-mono mt-1">
                    OFFSET: {((telemetry.sustain.solarPowerKwh / telemetry.sustain.powerUsageKwh) * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="flex gap-2 mt-2 pt-2 border-t border-slate-850 justify-center">
                  <button
                    onClick={() => adjustSustain("solarPowerKwh", -100)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    -100
                  </button>
                  <button
                    onClick={() => adjustSustain("solarPowerKwh", 100)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    +100
                  </button>
                </div>
              </div>

              {/* Waste Recycling */}
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-slate-400">
                    <span>Recycle Ratio</span>
                    <TrendingDown className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-xl font-extrabold text-white font-mono mt-2">
                    {(telemetry.sustain.recycleRatio * 100).toFixed(0)}%
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">
                    ACCUM: {telemetry.sustain.wasteTons} Tons
                  </p>
                </div>
                <div className="flex gap-2 mt-4 pt-2 border-t border-slate-850 justify-center">
                  <button
                    onClick={() => adjustSustain("recycleRatio", -0.05)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    -5%
                  </button>
                  <button
                    onClick={() => adjustSustain("recycleRatio", 0.05)}
                    className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold rounded"
                  >
                    +5%
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Incident Logger & Active Incidents list (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active Log and Operations Dispatcher */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md space-y-4">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                Active Logistics Incident Log
              </h2>
              <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">
                Registered venue alarms requiring volunteer or staff intervention.
              </p>
            </div>

            {/* List */}
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {telemetry.incidents.length === 0 ? (
                <div className="text-center py-6 text-slate-400 bg-slate-950/45 rounded-xl border border-dashed border-slate-800">
                  <CheckCircle className="w-6 h-6 text-slate-600 mx-auto mb-1" />
                  <span className="text-xs">No active operational alarms!</span>
                </div>
              ) : (
                telemetry.incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 transition-all ${
                      inc.status === "Resolved"
                        ? "bg-slate-950/30 text-slate-500 border-slate-900"
                        : inc.severity === "high"
                        ? "bg-red-500/10 text-red-200 border-red-500/20"
                        : "bg-amber-500/10 text-amber-200 border-amber-500/20"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold font-mono text-[10px] bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800 text-slate-300">
                        {inc.id}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{inc.timestamp}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-200">{inc.type}</h4>
                      <p className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider">📍 {inc.location}</p>
                      <p className="text-[11px] text-slate-300 mt-1 italic">"{inc.details}"</p>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-800/40 justify-between items-center">
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
                          inc.status === "Open"
                            ? "bg-red-500/20 text-red-300 border border-red-500/30"
                            : inc.status === "Dispatched"
                            ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                            : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        }`}
                      >
                        {inc.status}
                      </span>
                      <div className="flex gap-1.5">
                        {inc.status !== "Resolved" && (
                          <button
                            onClick={() => advanceIncidentStatus(inc.id)}
                            className="px-2.5 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold uppercase tracking-wider text-white rounded transition-colors"
                          >
                            {inc.status === "Open" ? "Dispatch" : "Resolve"}
                          </button>
                        )}
                        <button
                          onClick={() => removeIncident(inc.id)}
                          className="px-1 py-0.5 text-[9px] font-bold uppercase rounded hover:bg-slate-850 text-red-400"
                          title="Delete Alarm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Log Incident Form */}
            <form onSubmit={handleAddIncident} className="pt-3 border-t border-slate-800 space-y-3">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">Log Live Operations Incident</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="inc-type" className="text-[10px] text-slate-400 block mb-1 font-semibold uppercase tracking-wider">Incident Type</label>
                  <select
                    id="inc-type"
                    value={newIncidentType}
                    onChange={(e) => setNewIncidentType(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option className="bg-slate-950">Crowd Congestion</option>
                    <option className="bg-slate-950">RFID Scanner Fail</option>
                    <option className="bg-slate-950">Spill / Slippery floor</option>
                    <option className="bg-slate-950">Medical Dispatch</option>
                    <option className="bg-slate-950">Facilities (HVAC/Light)</option>
                    <option className="bg-slate-950">Sustainability Alarm</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inc-severity" className="text-[10px] text-slate-400 block mb-1 font-semibold uppercase tracking-wider">Severity</label>
                  <select
                    id="inc-severity"
                    value={newIncidentSeverity}
                    onChange={(e) => setNewIncidentSeverity(e.target.value as any)}
                    className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option className="bg-slate-950" value="low">Low</option>
                    <option className="bg-slate-950" value="medium">Medium</option>
                    <option className="bg-slate-950" value="high">High (Red Alarm)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inc-location" className="text-[10px] text-slate-400 block mb-1 font-semibold uppercase tracking-wider">Location</label>
                <input
                  type="text"
                  id="inc-location"
                  placeholder="e.g. Concourse A Gate 2"
                  value={newIncidentLocation}
                  onChange={(e) => setNewIncidentLocation(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div>
                <label htmlFor="inc-desc" className="text-[10px] text-slate-400 block mb-1 font-semibold uppercase tracking-wider">Description</label>
                <textarea
                  id="inc-desc"
                  rows={2}
                  placeholder="Describe details for volunteer dispatch..."
                  value={newIncidentDetails}
                  onChange={(e) => setNewIncidentDetails(e.target.value)}
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-lg"
              >
                <Plus className="w-3.5 h-3.5 text-white" />
                Register Alarm
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Dynamic GenAI Ops Director Module (Gemini Integration) */}
      <div className="bg-gradient-to-br from-[#0b132b]/80 to-slate-900 border border-indigo-500/30 text-white rounded-2xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Background gradient decor */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-100 flex items-center gap-2">
                  Gemini-3.5 Operations Decision Intelligence
                </h2>
                <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider mt-0.5">
                  Leverages live sensors, energy metrics, and alarms to draft immediate crowd reroutes and volunteer tasks.
                </p>
              </div>
            </div>
          </div>

          <button
            id="trigger-ai-insights"
            onClick={generateInsights}
            disabled={loadingInsights}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-950/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-indigo-500/30 shrink-0"
          >
            {loadingInsights ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                Processing IoT State...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                Generate Ops Advisory
              </>
            )}
          </button>
        </div>

        {/* AI Output Panels */}
        {insightsError && (
          <div className="p-4 bg-red-950/50 border border-red-500/30 text-red-200 rounded-xl text-xs">
            <p className="font-bold uppercase tracking-wider font-mono">Error connecting to operations analyzer:</p>
            <p className="mt-1 font-mono">{insightsError}</p>
          </div>
        )}

        {loadingInsights && (
          <div className="py-12 flex flex-col items-center justify-center space-y-3 bg-slate-950/40 rounded-xl border border-slate-800">
            <div className="h-8 w-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-indigo-300 font-mono tracking-wider animate-pulse uppercase">
              Gemini is auditing gate sensor feeds, incident priority logs, and power grids...
            </p>
          </div>
        )}

        {!loadingInsights && !aiInsights && !insightsError && (
          <div className="text-center py-8 bg-slate-950/35 rounded-xl border border-dashed border-slate-850">
            <Activity className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Ready to execute decision models. Click the button above to receive a full-spectrum security, queue-busting, and green sustainability recommendation list.
            </p>
          </div>
        )}

        {aiInsights && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-4 border-t border-slate-800/60 relative z-10">
            {/* Left: Summary advisory (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center border-b border-slate-800/40 pb-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Stadium Health Summary
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase ${
                      aiInsights.severity === "high"
                        ? "bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse"
                        : aiInsights.severity === "medium"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    Severity: {aiInsights.severity}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {aiInsights.summaryText}
                </p>

                <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-lg p-3 text-xs flex gap-2.5 items-start">
                  <span className="p-1 bg-indigo-500/20 rounded text-indigo-300 shrink-0 font-bold font-mono text-[9px] uppercase tracking-wider">
                    ALERT
                  </span>
                  <p className="text-indigo-200 leading-relaxed">
                    <strong>Advisory Alert:</strong> {aiInsights.alertBanner}
                  </p>
                </div>
              </div>

              {/* Transit & Green Saves */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-4">
                  <h4 className="text-xs font-bold text-indigo-400 flex items-center gap-1.5 mb-2 uppercase tracking-wider">
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-400" /> Transit &amp; Shuttle Directives
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {aiInsights.transitUpdates}
                  </p>
                </div>

                <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-4">
                  <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 mb-2 uppercase tracking-wider">
                    <Leaf className="w-3.5 h-3.5 text-emerald-400" /> Energy &amp; Waste Operations
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {aiInsights.sustainabilitySaves}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Actions, Gate Controls & Volunteers (5 cols) */}
            <div className="md:col-span-5 space-y-4">
              {/* Gate controls list */}
              <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-4 space-y-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Pedestrian Rerouting Actions
                </span>
                <div className="space-y-2">
                  {aiInsights.gateControls.map((ctl, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between items-start gap-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-200">{ctl.gate}</span>
                        <p className="text-slate-400 text-[11px] mt-0.5">{ctl.action}</p>
                      </div>
                      <span className="text-[9px] font-bold bg-white/5 border border-white/10 text-indigo-300 px-1.5 py-0.5 rounded whitespace-nowrap uppercase">
                        {ctl.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Volunteer dispatches list */}
              <div className="bg-slate-950/45 border border-slate-800 rounded-xl p-4 space-y-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  AI Volunteer Force Dispatch
                </span>
                <div className="space-y-2">
                  {aiInsights.volunteerDistribution.map((vol, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold">
                        <span className="text-slate-200">{vol.area}</span>
                        <span className="text-indigo-400 font-mono text-[10px] uppercase">+{vol.countNeeded} Staff</span>
                      </div>
                      <p className="text-slate-400 text-[11px]">{vol.task}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

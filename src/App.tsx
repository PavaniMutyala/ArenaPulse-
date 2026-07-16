import React, { useState } from "react";
import { ShieldAlert, Info, AlertTriangle, CheckCircle, Ticket } from "lucide-react";
import HeroHeader from "./components/HeroHeader";
import OperationsDashboard from "./components/OperationsDashboard";
import FanCompanion from "./components/FanCompanion";
import { MatchInfo, TelemetryState } from "./types";

// List of live and upcoming WC matches matched to host stadiums
const INITIAL_MATCHES: MatchInfo[] = [
  {
    id: "m-1",
    stadium: "MetLife Stadium",
    city: "New York / New Jersey",
    teamA: "United States",
    teamB: "England",
    time: "LIVE (72')",
    status: "LIVE",
    score: "2 - 1",
    crowdCount: 81920,
  },
  {
    id: "m-2",
    stadium: "SoFi Stadium",
    city: "Los Angeles",
    teamA: "Mexico",
    teamB: "Argentina",
    time: "LIVE (14')",
    status: "LIVE",
    score: "0 - 0",
    crowdCount: 70150,
  },
  {
    id: "m-3",
    stadium: "Estadio Azteca",
    city: "Mexico City",
    teamA: "Canada",
    teamB: "Colombia",
    time: "18:00 Local",
    status: "UPCOMING",
    crowdCount: 0,
  },
  {
    id: "m-4",
    stadium: "BC Place",
    city: "Vancouver",
    teamA: "Brazil",
    teamB: "France",
    time: "Completed",
    status: "COMPLETED",
    score: "1 - 3",
    crowdCount: 53890,
  },
];

// Initial telemetry mapping per stadium to give the simulation realistic variety
const INITIAL_TELEMETRY: Record<string, TelemetryState> = {
  "MetLife Stadium": {
    gates: [
      { gate: "Gate A (North)", crowdDensity: 45, waitTimeMinutes: 10, activeIncident: false, status: "Normal" },
      { gate: "Gate B (East/ADA)", crowdDensity: 75, waitTimeMinutes: 22, activeIncident: false, status: "Congested" },
      { gate: "Gate C (South)", crowdDensity: 90, waitTimeMinutes: 35, activeIncident: true, status: "Critical" },
      { gate: "Gate D (West)", crowdDensity: 30, waitTimeMinutes: 8, activeIncident: false, status: "Normal" },
    ],
    incidents: [
      {
        id: "INC-1029",
        type: "RFID Scanner Failure",
        location: "Gate C Pedestrian Lane 3",
        status: "Open",
        timestamp: "09:05 AM",
        details: "Ticket scanner RFID loop lost connectivity. Line backs up into main corridor.",
        severity: "high",
      },
      {
        id: "INC-4412",
        type: "Spill Alert",
        location: "Concourse Level 2, Food Stand 14",
        status: "Dispatched",
        timestamp: "09:12 AM",
        details: "Slippery drink spill. Safety yellow cone deployed. Janitorial volunteer dispatched.",
        severity: "low",
      },
    ],
    sustain: {
      powerUsageKwh: 3850,
      solarPowerKwh: 1420,
      wasteTons: 14.8,
      recycleRatio: 0.62,
      carbonFootprintCo2: 2.3,
    },
    volunteers: [
      { area: "Gate C Main entrance", assignedCount: 8, status: "Understaffed", task: "Direct queues & support ticketing" },
      { area: "Level 2 Food Concourse", assignedCount: 14, status: "Adequate", task: "Direct trash disposal & clean leaks" },
      { area: "ADA Elevator Hub", assignedCount: 4, status: "Adequate", task: "Assist mobility challenged spectators" },
    ],
  },
  "SoFi Stadium": {
    gates: [
      { gate: "Canyon Gate 1", crowdDensity: 80, waitTimeMinutes: 25, activeIncident: false, status: "Congested" },
      { gate: "Canyon Gate 2", crowdDensity: 60, waitTimeMinutes: 14, activeIncident: false, status: "Normal" },
      { gate: "East ADA Access", crowdDensity: 40, waitTimeMinutes: 9, activeIncident: false, status: "Normal" },
      { gate: "VIP South Gateway", crowdDensity: 20, waitTimeMinutes: 4, activeIncident: false, status: "Normal" },
    ],
    incidents: [
      {
        id: "INC-8812",
        type: "Wheelchair Assist Request",
        location: "Section 214 Row ADA",
        status: "Open",
        timestamp: "09:14 AM",
        details: "Spectator requires transport assistance to Lot B shuttle station post-match.",
        severity: "low",
      },
    ],
    sustain: {
      powerUsageKwh: 2980,
      solarPowerKwh: 950,
      wasteTons: 8.2,
      recycleRatio: 0.74,
      carbonFootprintCo2: 1.6,
    },
    volunteers: [
      { area: "Canyon Gate 1", assignedCount: 12, status: "Adequate", task: "Manage ticketing flow" },
      { area: "Section 214 ADA Zone", assignedCount: 3, status: "Understaffed", task: "Assist mobility transport requests" },
    ],
  },
  "Estadio Azteca": {
    gates: [
      { gate: "Acceso Principal Norte", crowdDensity: 15, waitTimeMinutes: 3, activeIncident: false, status: "Normal" },
      { gate: "Acceso Oriente", crowdDensity: 25, waitTimeMinutes: 5, activeIncident: false, status: "Normal" },
      { gate: "Acceso Sur (Estacionamiento)", crowdDensity: 10, waitTimeMinutes: 2, activeIncident: false, status: "Normal" },
      { gate: "Acceso Especial Poniente", crowdDensity: 12, waitTimeMinutes: 3, activeIncident: false, status: "Normal" },
    ],
    incidents: [],
    sustain: {
      powerUsageKwh: 1200,
      solarPowerKwh: 480,
      wasteTons: 1.1,
      recycleRatio: 0.45,
      carbonFootprintCo2: 0.8,
    },
    volunteers: [
      { area: "Sur Gate Zone", assignedCount: 4, status: "Adequate", task: "Parking lot navigation" },
    ],
  },
  "BC Place": {
    gates: [
      { gate: "Gate A (Terry Fox Plaza)", crowdDensity: 95, waitTimeMinutes: 40, activeIncident: true, status: "Critical" },
      { gate: "Gate C (Pacific Blvd)", crowdDensity: 50, waitTimeMinutes: 12, activeIncident: false, status: "Normal" },
      { gate: "Gate E (Beatty St)", crowdDensity: 35, waitTimeMinutes: 8, activeIncident: false, status: "Normal" },
      { gate: "Gate H (Accessible)", crowdDensity: 20, waitTimeMinutes: 4, activeIncident: false, status: "Normal" },
    ],
    incidents: [
      {
        id: "INC-3921",
        type: "Elevator B Interruption",
        location: "West Plaza Lift Zone",
        status: "Open",
        timestamp: "09:01 AM",
        details: "Elevator B is currently offline for maintenance. Wheelchair users must detour to East Plaza Lifts.",
        severity: "high",
      },
    ],
    sustain: {
      powerUsageKwh: 3100,
      solarPowerKwh: 0, // Retractable roof closed during overcast weather
      wasteTons: 11.5,
      recycleRatio: 0.68,
      carbonFootprintCo2: 2.1,
    },
    volunteers: [
      { area: "Gate A Plaza", assignedCount: 16, status: "Adequate", task: "Reroute spectators to Gate C/E" },
      { area: "West Lift Zone", assignedCount: 5, status: "Adequate", task: "Guide wheelchair users to alternative lifts" },
    ],
  },
};

export default function App() {
  // Navigation Role
  const [currentRole, setCurrentRole] = useState<"operations" | "fan">("operations");

  // Selected Stadium
  const [selectedStadium, setSelectedStadium] = useState<string>("MetLife Stadium");

  // Telemetry dictionary containing all states
  const [telemetryState, setTelemetryState] = useState<Record<string, TelemetryState>>(INITIAL_TELEMETRY);

  const activeMatch = INITIAL_MATCHES.find((m) => m.stadium === selectedStadium);
  const activeTelemetry = telemetryState[selectedStadium] || {
    gates: [],
    incidents: [],
    sustain: { powerUsageKwh: 0, solarPowerKwh: 0, wasteTons: 0, recycleRatio: 0, carbonFootprintCo2: 0 },
    volunteers: [],
  };

  // Update telemetry for a specific stadium
  const handleTelemetryUpdate = (updated: TelemetryState) => {
    setTelemetryState({
      ...telemetryState,
      [selectedStadium]: updated,
    });
  };

  // Check if any critical incident exists in current stadium to show sticky advisor banner
  const hasCriticalIncident = activeTelemetry.incidents.some((inc) => inc.severity === "high" && inc.status !== "Resolved");

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Sticky Critical Incident Alert Strip */}
      {hasCriticalIncident && (
        <div className="bg-red-500 text-white text-xs font-semibold py-2.5 px-4 shadow-lg text-center flex items-center justify-center gap-2 relative z-50 border-b border-red-500/30">
          <ShieldAlert className="w-4 h-4 animate-bounce shrink-0" />
          <span>
            <strong>CRITICAL STADIUM INCIDENT ACTIVE:</strong> Gate congestion or scanner failures flagged. Turn-by-turn routing recommended below.
          </span>
        </div>
      )}

      {/* Elegant Header with Roles & Tickers */}
      <HeroHeader
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        selectedStadium={selectedStadium}
        onStadiumChange={setSelectedStadium}
        matches={INITIAL_MATCHES}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {currentRole === "operations" ? (
          /* Operations Dashboard Tab */
          <div className="animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold uppercase tracking-tight text-white flex items-center gap-2 font-sans">
                  🏟️ Stadium Operations Command Center
                </h2>
                <p className="text-xs text-indigo-400 font-mono uppercase tracking-widest mt-0.5">
                  METLIFE STADIUM — REAL-TIME IOT TELEMETRY FEED
                </p>
              </div>
              <div className="flex gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Telemetry Active
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Ticket className="w-3.5 h-3.5 text-indigo-400" />
                  World Cup Mode
                </span>
              </div>
            </div>

            <OperationsDashboard
              telemetry={activeTelemetry}
              onTelemetryChange={handleTelemetryUpdate}
              stadiumName={selectedStadium}
            />
          </div>
        ) : (
          /* Fan Companion Tab */
          <div className="animate-fadeIn">
            <div className="mb-5">
              <h2 className="text-lg font-bold uppercase tracking-tight text-white">
                ⚽ Spectator Matchday Companion
              </h2>
              <p className="text-xs text-indigo-400 font-mono uppercase tracking-widest mt-0.5">
                MULTILINGUAL AI INTERACTIVE FAN GUIDE
              </p>
            </div>

            <FanCompanion selectedStadium={selectedStadium} activeMatch={activeMatch} />
          </div>
        )}
      </main>

      {/* Compact Elegant Footer */}
      <footer className="bg-slate-950 text-slate-500 py-6 border-t border-slate-900 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
            FIFA World Cup 2026™ ArenaPulse Operations Hub
          </p>
          <p className="text-slate-600 font-mono">
            Structured Bento Dashboard powered by Gemini-3.5-Flash
          </p>
        </div>
      </footer>
    </div>
  );
}

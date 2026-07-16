export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Gate {
  gate: string;
  crowdDensity: number; // percentage 0-100
  waitTimeMinutes: number;
  activeIncident: boolean;
  status: "Normal" | "Congested" | "Critical";
}

export interface VolunteerArea {
  area: string;
  assignedCount: number;
  status: "Adequate" | "Understaffed" | "Critical";
  task: string;
}

export interface Incident {
  id: string;
  type: string;
  location: string;
  status: "Open" | "Dispatched" | "Resolved";
  timestamp: string;
  details: string;
  severity: "low" | "medium" | "high";
}

export interface SustainTelemetry {
  powerUsageKwh: number;
  solarPowerKwh: number;
  wasteTons: number;
  recycleRatio: number; // e.g. 0.65 for 65%
  carbonFootprintCo2: number;
}

export interface TelemetryState {
  gates: Gate[];
  incidents: Incident[];
  sustain: SustainTelemetry;
  volunteers: VolunteerArea[];
}

export interface AIInsights {
  summaryText: string;
  severity: "low" | "medium" | "high";
  alertBanner: string;
  gateControls: {
    gate: string;
    action: string;
    status: string;
  }[];
  volunteerDistribution: {
    area: string;
    countNeeded: number;
    task: string;
  }[];
  transitUpdates: string;
  sustainabilitySaves: string;
}

export interface MatchInfo {
  id: string;
  stadium: string;
  city: string;
  teamA: string;
  teamB: string;
  time: string;
  status: "LIVE" | "UPCOMING" | "COMPLETED";
  score?: string;
  crowdCount?: number;
}

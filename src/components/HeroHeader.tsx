import React from "react";
import { Shield, Users, Trophy, Radio, MapPin, Clock } from "lucide-react";
import { MatchInfo } from "../types";

interface HeroHeaderProps {
  currentRole: "operations" | "fan";
  onRoleChange: (role: "operations" | "fan") => void;
  selectedStadium: string;
  onStadiumChange: (stadium: string) => void;
  matches: MatchInfo[];
}

export default function HeroHeader({
  currentRole,
  onRoleChange,
  selectedStadium,
  onStadiumChange,
  matches,
}: HeroHeaderProps) {
  const activeStadiumInfo = matches.find((m) => m.stadium === selectedStadium);

  return (
    <header className="relative bg-[#090d1f]/60 backdrop-blur-md text-slate-100 border-b border-slate-900">
      {/* Top micro brand highlight */}
      <div className="h-[2px] bg-gradient-to-r from-indigo-500 via-emerald-400 to-yellow-400 w-full" />

      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          {/* Logo & Title styled in Bento brand */}
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-indigo-600 rounded-xl flex items-center justify-center font-extrabold text-white text-xl shadow-lg shadow-indigo-950/50 border border-indigo-500/20 shrink-0">
              F
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-bold tracking-widest text-indigo-400 font-mono uppercase">
                  FIFA 2026 • WORLD CUP HUB
                </span>
                <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  ONLINE
                </span>
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-white uppercase font-sans">
                ArenaPulse <span className="text-indigo-400 font-light">Command</span>
              </h1>
              <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider">
                {selectedStadium} — {activeStadiumInfo?.city || "Host Venue"}
              </p>
            </div>
          </div>

          {/* Core Selectors (Stadium + Role) */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Stadium Dropdown Selector */}
            <div className="flex items-center bg-slate-950/80 hover:bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 transition-all">
              <MapPin className="h-3.5 w-3.5 text-indigo-400 mr-2 shrink-0" />
              <select
                id="stadium-selector"
                value={selectedStadium}
                onChange={(e) => onStadiumChange(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-100 focus:outline-none cursor-pointer pr-1"
              >
                {matches.map((m) => (
                  <option key={m.id} value={m.stadium} className="bg-slate-950 text-slate-100 text-xs font-semibold">
                    {m.stadium} ({m.city})
                  </option>
                ))}
              </select>
            </div>

            {/* High-Contrast Role Switcher Tab */}
            <div className="bg-slate-950/80 p-1 rounded-xl border border-slate-800 flex gap-1">
              <button
                id="toggle-operations"
                onClick={() => onRoleChange("operations")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  currentRole === "operations"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Ops Command</span>
              </button>
              <button
                id="toggle-fan"
                onClick={() => onRoleChange("fan")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  currentRole === "fan"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Fan Guide</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Match & Venue Telemetry Ribbon styled as Bento panel */}
        {activeStadiumInfo && (
          <div className="mt-4 pt-4 border-t border-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-2.5 py-1 bg-red-500/10 border border-red-500/30 rounded-full flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                <span className="text-[9px] font-extrabold font-mono uppercase tracking-wider text-red-400">Live Intel</span>
              </div>
              <span className="font-bold tracking-wider text-slate-400 uppercase font-mono">
                {activeStadiumInfo.teamA} v {activeStadiumInfo.teamB}
              </span>
              {activeStadiumInfo.score && (
                <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-mono px-2 py-0.5 rounded font-extrabold text-[11px]">
                  {activeStadiumInfo.score}
                </span>
              )}
              <span className="text-slate-700 hidden sm:inline">|</span>
              <span className="text-slate-400 font-mono hidden sm:inline text-[11px]">
                Capacity: {activeStadiumInfo.crowdCount?.toLocaleString()} Spectators Active
              </span>
            </div>

            <div className="flex items-center gap-2 text-indigo-300 font-mono text-[11px]">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Kickoff Status: {activeStadiumInfo.time}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

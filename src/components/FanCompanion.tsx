import React, { useState } from "react";
import {
  MessageSquare,
  Sparkles,
  MapPin,
  Compass,
  Accessibility,
  HeartHandshake,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  Languages,
  CheckCircle,
  HelpCircle,
  Clock,
  Loader2
} from "lucide-react";
import { Message, MatchInfo } from "../types";

interface FanCompanionProps {
  selectedStadium: string;
  activeMatch: MatchInfo | undefined;
}

// Rich descriptive details for the host stadiums
const STADIUM_GUIDES: Record<
  string,
  {
    capacity: string;
    foodStands: string[];
    adaServices: string[];
    sustainInitiatives: string[];
    funFact: string;
  }
> = {
  "MetLife Stadium": {
    capacity: "82,500",
    foodStands: ["Uncle Jack's Steaks", "Nonna Fusco's Italian", "Kosher Express", "Halal Cart Section 124", "Vegan Stadium Dogs"],
    adaServices: ["Wheelchair Companion Seating (all levels)", "Sensory Inclusive Rooms (Section 315)", "Assistive Listening Receivers", "ADA shuttle service from parking Lot G"],
    sustainInitiatives: ["100% LED lighting", "Compostable serving ware", "Waterless urinals reducing 1.5M gallons of water annually", "Solar panel array over pedestrian walkway"],
    funFact: "Will host the grand final of the FIFA World Cup 2026!",
  },
  "SoFi Stadium": {
    capacity: "70,240 (expandable to 100k)",
    foodStands: ["Sawtelle Boulevard Bowls", "Olvera Street Tacos", "San Vicente Sausage", "Stoller Family Wine", "Gluten-Free Bakery Sec 211"],
    adaServices: ["Accessible golf cart parking shuttles", "Closed captioning on Oculus screen", "Tactile wayfinding tiles", "Open-captioned visual alerts"],
    sustainInitiatives: ["Recycled water landscaping", "Natural canyon breezes cooling (zero HVAC bowl)", "Single-use plastic ban", "Smart waste sorting bins"],
    funFact: "Features an architectural translucent canopy and the dual-sided Infinity Screen by Samsung.",
  },
  "Estadio Azteca": {
    capacity: "87,523",
    foodStands: ["Tacos de Cochinita Sec 104", "El Cardenal Cantina", "Tlayudas Gigantes", "Churrería El Moro", "Vegan Cactus Salad"],
    adaServices: ["Elevator escorts from main gate", "Dedicated wheelchair ramps in Upper/Lower tiers", "Audio described commentary on 90.1 FM"],
    sustainInitiatives: ["Rainwater harvesting cisterns", "Solar lighting inside access ramps", "E-waste collection checkpoints"],
    funFact: "The only stadium in history to host three different FIFA World Cup opening matches (1970, 1986, 2026)!",
  },
  "BC Place": {
    capacity: "54,500",
    foodStands: ["West Coast Salmon Burgers", "BC Poutine Express", "Vij's Indian Fusion", "Gluten-Free Bowls Section 239", "Pacific Craft Brewery"],
    adaServices: ["Sensory calming kits available at Guest Services", "Step-free ticketing entrances", "ADA Assist team dispatches"],
    sustainInitiatives: ["Retractable roof saves energy", "100% zero-carbon electricity grid matching", "Local food sourcing within BC"],
    funFact: "Features the largest cable-supported retractable roof in North America.",
  },
};

export default function FanCompanion({ selectedStadium, activeMatch }: FanCompanionProps) {
  // Stadium meta fallback
  const guide = STADIUM_GUIDES[selectedStadium] || {
    capacity: "70,000+",
    foodStands: ["Local Culinary Specialties", "Halal Grill", "Vegan Bistro", "Gluten-Free Snacks"],
    adaServices: ["ADA shuttle service", "Sensory relief stations", "Companion seating options"],
    sustainInitiatives: ["LED stadium arrays", "Compostable cups", "Carbon offset integration"],
    funFact: "Part of the prestigious 16 host cities of World Cup 2026.",
  };

  // Multilingual Chat State
  const [chatMessages, setChatMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: `Welcome to ${selectedStadium}! ⚽ I am your ArenaPulse AI Matchday Companion. 

I can help you translate guidelines, find accessible routing, list the best dietary food options (Halal, Gluten-free, Vegan), or find the nearest services in your preferred language. How can I support your World Cup experience today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Routing State
  const [routeStart, setRouteStart] = useState("Gate A Entry");
  const [routeDest, setRouteDest] = useState("Section 204, Row 10, Seat 8");
  const [routeAccessibility, setRouteAccessibility] = useState<string[]>([]);
  const [routeDirections, setRouteDirections] = useState<string>("");
  const [isRoutingLoading, setIsRoutingLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Preset prompts
  const PRESET_PROMPTS = [
    "📍 ADA Elevator locations",
    "🥗 Gluten-free & Halal stands",
    "🚌 Post-match Shuttle route",
    "🚽 Nearest Family Restrooms",
  ];

  // Send message to Gemini server
  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend || chatInput;
    if (!rawText.trim() || isChatLoading) return;

    // Create new user message
    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      content: rawText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newMessages = [...chatMessages, userMessage];
    setChatMessages(newMessages);
    if (!textToSend) setChatInput("");
    setIsChatLoading(true);

    try {
      // Proxy call to Express
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to communicate with AI.");
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: "assistant",
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-error`,
          role: "assistant",
          content: `⚠️ Error: ${err.message || "Could not retrieve AI response. Verify API key is added in Secrets Panel."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Generate turn-by-turn route
  const handleGetRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRoutingLoading(true);
    setRouteError(null);
    setRouteDirections("");

    try {
      const response = await fetch("/api/route-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          start: routeStart,
          destination: routeDest,
          accessibility: routeAccessibility,
          language: "English",
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to calculate navigation route.");
      }

      const data = await response.json();
      setRouteDirections(data.directions);
    } catch (err: any) {
      console.error(err);
      setRouteError(err.message || "Failed to compile navigation guidelines. Please configure secrets.");
    } finally {
      setIsRoutingLoading(false);
    }
  };

  // Toggle accessibility tag
  const toggleAccessTag = (tag: string) => {
    if (routeAccessibility.includes(tag)) {
      setRouteAccessibility(routeAccessibility.filter((t) => t !== tag));
    } else {
      setRouteAccessibility([...routeAccessibility, tag]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: Routing planner & Stadium directory (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Navigation Assist Card */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">ADA-Enabled Accessibility Route Planner</h2>
              <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider mt-0.5">
                Customized indoor/outdoor turn-by-turn routing avoiding stairs, slopes, or congestion.
              </p>
            </div>
          </div>

          <form onSubmit={handleGetRoute} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="route-start" className="text-[10px] text-slate-400 font-bold block mb-1 uppercase tracking-wider">Starting Point</label>
                <input
                  type="text"
                  id="route-start"
                  value={routeStart}
                  onChange={(e) => setRouteStart(e.target.value)}
                  placeholder="e.g. Gate B Access ramp or Parking Lot F"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-medium focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                  required
                />
              </div>
              <div>
                <label htmlFor="route-dest" className="text-[10px] text-slate-400 font-bold block mb-1 uppercase tracking-wider">Destination Seat / Stand</label>
                <input
                  type="text"
                  id="route-dest"
                  value={routeDest}
                  onChange={(e) => setRouteDest(e.target.value)}
                  placeholder="e.g. Section 124 row ADA, Food Court"
                  className="w-full text-xs bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-200 font-medium focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Accessibility features checkbox */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Accessibility Filter Needs</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "wheelchair", label: "Wheelchair Accessible Only", icon: "♿" },
                  { key: "stroller", label: "Stroller Friendly", icon: "👶" },
                  { key: "visual", label: "Braille/Tactile Assist", icon: "👁️" },
                  { key: "quiet", label: "Sensory Calm Route", icon: "🎧" },
                ].map((item) => {
                  const active = routeAccessibility.includes(item.key);
                  return (
                    <button
                      type="button"
                      key={item.key}
                      onClick={() => toggleAccessTag(item.key)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "bg-indigo-500/20 text-indigo-200 border-indigo-500/40 shadow-xs"
                          : "bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-850"
                      }`}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={isRoutingLoading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all border border-indigo-500/30 shadow-lg"
            >
              {isRoutingLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  Calculating Route with Gemini AI...
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5 text-white" />
                  Generate Custom Directions
                </>
              )}
            </button>
          </form>

          {/* Directions Output panel */}
          {routeError && (
            <div className="p-3 bg-red-950/50 border border-red-500/30 text-red-200 rounded-xl text-xs">
              <strong className="font-mono uppercase text-[10px] tracking-wider block">Error plotting route:</strong> {routeError}
            </div>
          )}

          {routeDirections && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                <span className="font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <Compass className="w-3.5 h-3.5 text-indigo-400" />
                  Ada-Compliant Directions List
                </span>
                <span className="text-[9px] font-mono bg-indigo-500/20 text-indigo-300 px-1.5 rounded font-bold border border-indigo-500/30 uppercase tracking-wider">
                  Gemini Verified Route
                </span>
              </div>
              <div className="whitespace-pre-line leading-relaxed font-sans text-slate-300">
                {routeDirections}
              </div>
            </div>
          )}
        </div>

        {/* Stadium Services Card */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl">
              <Accessibility className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">{selectedStadium} Guest Services</h2>
              <p className="text-[11px] text-slate-400 font-mono uppercase tracking-wider mt-0.5">
                Official specifications and specialized matchday amenities.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* ADA & Inclusion services */}
            <div className="bg-slate-950/50 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                ♿ Inclusion &amp; Accessibility Services
              </h4>
              <ul className="space-y-1">
                {guide.adaServices.map((srv, idx) => (
                  <li key={idx} className="text-[11px] text-slate-400 flex items-start gap-1">
                    <span className="text-emerald-400 shrink-0">✓</span>
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Stadium Green Initiatives */}
            <div className="bg-slate-950/50 p-3.5 rounded-xl border border-slate-800 space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                🍃 Green &amp; Sustainability Goals
              </h4>
              <ul className="space-y-1">
                {guide.sustainInitiatives.map((sust, idx) => (
                  <li key={idx} className="text-[11px] text-slate-400 flex items-start gap-1">
                    <span className="text-emerald-400 shrink-0">🍀</span>
                    <span>{sust}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Local Foods & Dietary Standout */}
          <div className="bg-slate-950/50 border border-slate-800 p-4 rounded-xl space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              🍔 Dietary Highlight &amp; Local Cuisine stands
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {guide.foodStands.map((food, idx) => (
                <span
                  key={idx}
                  className="bg-slate-900 border border-slate-800 text-slate-300 text-[10px] px-2.5 py-1 rounded-lg font-mono font-bold"
                >
                  {food}
                </span>
              ))}
            </div>
          </div>

          {/* Fun Fact footer */}
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-xs text-indigo-200 italic flex gap-2">
            <span className="font-bold text-indigo-400 font-mono text-[10px] uppercase tracking-wider">DID YOU KNOW?</span>
            <span>{guide.funFact}</span>
          </div>
        </div>
      </div>

      {/* Right Column: Multilingual Chat Companion (5 cols) */}
      <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-2xl backdrop-blur-md flex flex-col h-[580px]">
        
        {/* Chat Header */}
        <div className="pb-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Multilingual Fan Copilot</h3>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mt-0.5">Online support • Generative Answers</p>
            </div>
          </div>

          {/* Language translation tip indicator */}
          <div className="flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-lg uppercase tracking-wider">
            <Languages className="w-3 h-3 text-emerald-400 animate-pulse" />
            <span>AI Translates</span>
          </div>
        </div>

        {/* Chat message viewport */}
        <div className="flex-1 my-4 overflow-y-auto space-y-4 pr-1">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                msg.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none font-medium"
                    : "bg-slate-950 text-slate-300 border border-slate-800 shadow-xs rounded-tl-none font-normal"
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[9px] text-slate-500 font-mono mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))}

          {isChatLoading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs mr-auto bg-slate-950 border border-slate-800 p-3 rounded-2xl rounded-tl-none">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span className="font-mono text-[10px] uppercase">AI is drafting answer...</span>
            </div>
          )}
        </div>

        {/* Chat Presets panel */}
        <div className="pt-3 border-t border-slate-800/60 space-y-1.5">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block px-1 font-mono">
            Suggested Spectator Queries
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => handleSendMessage(prompt.substring(2))}
                className="text-[10px] bg-slate-950 hover:bg-slate-850 text-slate-300 hover:text-white border border-slate-800 px-2.5 py-1 rounded-xl font-mono font-semibold transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="pt-3 border-t border-slate-800 flex gap-2"
        >
          <input
            type="text"
            placeholder="Ask AI in Spanish, French, or English..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={isChatLoading}
            className="flex-1 text-xs border border-slate-800 rounded-xl px-3.5 py-2.5 bg-slate-950 text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50 placeholder:text-slate-600"
          />
          <button
            type="submit"
            disabled={isChatLoading || !chatInput.trim()}
            className="px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center transition-all cursor-pointer disabled:cursor-not-allowed border border-indigo-500/30"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse mr-1" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

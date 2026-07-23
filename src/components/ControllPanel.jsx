import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_ASV_API_URL || "http://localhost:3000";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || "alam123";

const MODES = ["HOLD", "MANUAL", "AUTO"];

export default function ControlPanel({
  telemetry,
  recordedPath,
  onAddWaypoint,
  onClear,
  onUpload,
}) {
  const mode = telemetry?.mode ?? "-";
  const armed = telemetry?.armed ?? false;

  const [selectedMode, setSelectedMode] = useState(mode);
  const [selectedArmState, setSelectedArmState] = useState(armed ? "ARMED" : "DISARMED");
  const [loading, setLoading] = useState(false);
  const [speedInput, setSpeedInput] = useState(1.5);

  useEffect(() => setSelectedMode(mode), [mode]);
  useEffect(() => setSelectedArmState(armed ? "ARMED" : "DISARMED"), [armed]);

  async function sendCommand(endpoint, payload = {}) {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
        body: Object.keys(payload).length > 0 ? JSON.stringify(payload) : null,
      });
      if (!res.ok) throw new Error(`Command failed: ${endpoint}`);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function handleModeChange(nextMode) {
    setSelectedMode(nextMode);
    sendCommand("/api/mode", { mode: nextMode });
  }

  function handleArmChange(nextState) {
    setSelectedArmState(nextState);
    if (nextState === "ARMED") sendCommand("/api/arm");
    else sendCommand("/api/disarm");
  }

  return (
    <div className="bg-slate-100 rounded-2xl shadow-md shadow-teal-800 p-6 border border-gray-200">
      <div className="grid grid-cols-3 gap-6">
        
        {/* PANEL MODE */}
        <div className="flex flex-col gap-3 rounded-xl border bg-gray-50 p-4">
          <p className="text-lg text-gray-500 font-semibold uppercase">Mode :</p>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((item) => (
              <button
                key={item}
                disabled={loading}
                onClick={() => handleModeChange(item)}
                className={`p-2 rounded-lg text-sm font-extrabold uppercase border transition ${
                  selectedMode === item
                    ? "bg-teal-700 text-white border-teal-800 shadow-md"
                    : "bg-white text-teal-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* PANEL ARMED */}
        <div className="flex flex-col gap-3 rounded-xl px-4 py-4 border bg-gray-50 border-gray-200">
          <p className="text-lg text-gray-500 font-bold uppercase opacity-70">Armed :</p>
          <div className="flex flex-wrap gap-3">
            {["DISARMED", "ARMED"].map((item) => (
              <button
                key={item}
                disabled={loading}
                onClick={() => handleArmChange(item)}
                className={`px-4 py-2 rounded-lg text-sm font-extrabold uppercase border transition ${
                  selectedArmState === item
                    ? "bg-teal-700 text-white border-teal-800 shadow-md"
                    : "bg-white text-teal-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* PANEL WAYPOINT & SPEED */}
        <div className="rounded-xl px-4 py-4 border bg-gray-50 border-gray-200">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 font-semibold uppercase">
              WP Count: <span className="text-teal-800 font-black text-lg">{recordedPath?.length || 0}</span>
            </p>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <label className="text-xs font-bold text-gray-600">Speed (m/s):</label>
            <input 
              type="number" step="0.1" 
              value={speedInput} 
              onChange={(e) => setSpeedInput(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-md px-2 py-1 text-sm font-bold text-teal-800 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => onAddWaypoint(speedInput)}
              className="py-1 rounded-lg text-sm font-bold text-teal-800 bg-yellow-300 hover:bg-yellow-400 border border-gray-300"
            >
              + Save WP
            </button>
            <button
              type="button"
              onClick={onUpload}
              disabled={recordedPath?.length < 2}
              className="py-1 rounded-lg text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50"
            >
              Upload
            </button>
            <button
              type="button"
              onClick={onClear}
              className="py-1 rounded-lg text-sm font-bold text-white bg-teal-700 hover:bg-red-200"
            >
              Clear WP
            </button>
            <button
              type="button"
              onClick={() => window.open(`${API_URL}/api/jury/export-csv`, "_blank")}
              className="py-1 rounded-lg text-sm font-bold text-white bg-teal-700 hover:bg-gray-900"
            >
              Data Juri
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
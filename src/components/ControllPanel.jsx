import { useEffect, useState } from "react";
import { sendCommand } from "../api";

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

  async function handleAction(endpoint, payload = {}) {
    setLoading(true);
    try {
      await sendCommand(endpoint, payload);
    } catch (err) {
      alert(`Gagal memproses aksi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function handleModeChange(nextMode) {
    setSelectedMode(nextMode);
    handleAction("/api/mode", { mode: nextMode });
  }

  function handleArmChange(nextState) {
    setSelectedArmState(nextState);
    if (nextState === "ARMED") handleAction("/api/arm");
    else handleAction("/api/disarm");
  }

  return (
    <div className="bg-slate-100 border-4 border-teal-700 rounded-2xl p-6 shadow-lg shadow-black/20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* PANEL MODE */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white shadow-sm p-4">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">Mode</p>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {MODES.map((item) => (
              <button
                key={item}
                disabled={loading}
                onClick={() => handleModeChange(item)}
                className={`py-2 px-1 rounded-lg text-xs tracking-wider font-extrabold uppercase border transition-all duration-200 ${
                  selectedMode === item
                    ? "bg-teal-700 text-white border-teal-800 shadow-md"
                    : "bg-gray-50 text-teal-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* PANEL ARMED */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white shadow-sm p-4">
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase opacity-80">Armed</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {["DISARMED", "ARMED"].map((item) => (
              <button
                key={item}
                disabled={loading}
                onClick={() => handleArmChange(item)}
                className={`px-4 py-2 rounded-lg text-xs tracking-wider font-extrabold uppercase border transition-all duration-200 ${
                  selectedArmState === item
                    ? item === "ARMED" 
                      ? "bg-red-500 text-white border-red-600 shadow-md" 
                      : "bg-teal-700 text-white border-teal-800 shadow-md"
                    : "bg-gray-50 text-teal-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* PANEL WAYPOINT & SPEED */}
        <div className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white shadow-sm p-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">
                WP Count: 
              </p>
              <div className="text-teal-800 font-black text-lg">
                {recordedPath?.length || 0}
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <label className="text-xs font-bold text-gray-400 tracking-widest uppercase">Speed (m/s):</label>
              <input 
                type="number" step="0.1" 
                value={speedInput} 
                onChange={(e) => setSpeedInput(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-md px-2 py-1 text-sm font-bold text-teal-800 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => onAddWaypoint(speedInput)}
              className="py-1.5 rounded-lg text-xs tracking-wider font-bold text-teal-900 bg-yellow-400 hover:bg-yellow-500 border border-yellow-500 transition-colors shadow-sm"
            >
              + Save WP
            </button>
            <button
              type="button"
              onClick={onUpload}
              disabled={recordedPath?.length < 2}
              className="py-1.5 rounded-lg text-xs tracking-wider font-bold text-white bg-teal-700 hover:bg-teal-800 border border-teal-800 disabled:opacity-50 transition-colors shadow-sm"
            >
              Upload
            </button>
            <button
              type="button"
              onClick={onClear}
              className="py-1.5 rounded-lg text-xs tracking-wider font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
            >
              Clear WP
            </button>
            <button
              type="button"
              onClick={() => alert("Data Juri clicked (implement endpoint!)")}
              className="py-1.5 rounded-lg text-xs tracking-wider font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 border border-gray-200 transition-colors"
            >
              Data Juri
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
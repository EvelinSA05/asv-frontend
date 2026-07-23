import { useState, useEffect } from "react";
import Grid from "./components/Grid";
import MissionPanel from "./components/MissionPanel";
import StatusTelemetry from "./components/StatusTelemetry";
import ControlPanel from "./components/ControllPanel";
import logoupn from "../src/assets/images/logo-1.png";

export default function App() {
  const [connected, setConnected] = useState(true);
  
  const [telemetry, setTelemetry] = useState({
    lat: -7.250445,
    lon: 112.768845,
    hdg: 45.5,
    speed: 1.2,
    mode: "AUTO",
    armed: true,
    voltage: 12.4
  });

  const [mission, setMission] = useState({
    mission_state: 2,
    wp_seq: 1,
    wp_count: 5,
    mission_id: 123
  });

  const [trail, setTrail] = useState([
    { lat: -7.250445, lon: 112.768845 },
    { lat: -7.250500, lon: 112.768900 }
  ]);
  
  const [recordedPath, setRecordedPath] = useState([]);

  // Dummy actions
  function clearTrail() {
    setTrail([]);
  }

  function addWaypoint(speed) {
    setRecordedPath((prev) => [
      ...prev,
      { lat: telemetry.lat, lon: telemetry.lon, speed }
    ]);
  }

  function clearRecording() {
    setRecordedPath([]);
  }

  async function handleUploadMission() {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert(`Berhasil upload ${recordedPath.length} titik waypoint ke kapal!`);
    } catch (error) {
      console.error(error);
      alert("Gagal upload misi. Cek koneksi kapal.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-10 font-sans">
      <header className="z-50 fixed top-0 left-0 right-0 bg-teal-900/90 backdrop-blur-md border-b border-teal-800 py-3 px-8 flex items-center gap-4">
        <img src={logoupn} alt="Logo UPN" className="w-12 drop-shadow-sm" />
        <h1 className="font-extrabold text-2xl tracking-tight text-white drop-shadow-sm">
          NAUTRONICA <span className="text-yellow-400 font-black">ASV</span> <span className="font-medium opacity-90 text-xl ml-1">UPN "VETERAN" JAWA TIMUR</span>
        </h1>
      </header>

      <div className="px-8 mt-24 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <StatusTelemetry telemetry={telemetry} connected={connected} />
            <MissionPanel mission={mission} />
          </div>
          
          <div className="lg:col-span-7 flex flex-col gap-6">
            <ControlPanel
              telemetry={telemetry}
              recordedPath={recordedPath}
              onAddWaypoint={addWaypoint}
              onClear={clearRecording}
              onUpload={handleUploadMission}
            />
            <Grid
              telemetry={telemetry}
              trail={trail}
              onClearTrail={clearTrail}
              recordedPath={recordedPath}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
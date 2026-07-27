import { useState } from "react";
import Grid from "./components/Grid";
import MissionPanel from "./components/MissionPanel";
import StatusTelemetry from "./components/StatusTelemetry";
import ControlPanel from "./components/ControllPanel";
import logoupn from "../src/assets/images/logo-1.png";
import { useAsvWebSocket } from "./hooks/useAsvWebSocket";

export default function App() {
  const { connected, telemetry } = useAsvWebSocket();
  
  const [mission, setMission] = useState({});
  const [trail, setTrail] = useState([]);
  const [recordedPath, setRecordedPath] = useState([]);

  // Dummy actions
  function clearTrail() {
    setTrail([]);
  }

  function addWaypoint(speed) {
    if (telemetry.lat !== undefined && telemetry.lon !== undefined) {
      setRecordedPath((prev) => [
        ...prev,
        { lat: telemetry.lat, lon: telemetry.lon, speed }
      ]);
    }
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
    <div className="font-sans text-slate-800 pb-10 bg-white min-h-screen">
      <header className="z-50 fixed top-0 left-0 right-0 bg-teal-800 shadow-md shadow-teal-800/50 py-3 px-4 md:px-8 lg:px-12 w-full flex items-center gap-3 md:gap-4 flex-wrap">
        <img src={logoupn} alt="Logo UPN" className="w-10 md:w-12" />
        <h1 className="font-extrabold text-xl md:text-2xl tracking-wide text-white flex flex-wrap items-baseline gap-1.5 md:gap-2">
          <span>NAUTRONICA</span>
          <span className="text-yellow-300 text-2xl md:text-3xl font-black tracking-widest">ASV</span>
          <span className="font-bold text-lg md:text-xl tracking-normal opacity-90 hidden sm:inline">UPN "VETERAN" JAWA TIMUR</span>
          <span className="font-bold text-lg tracking-normal opacity-90 sm:hidden">UPN JATIM</span>
        </h1>
      </header>

      <div className="px-4 sm:px-8 lg:px-12 mt-28 md:mt-24 lg:mt-28">
        <div className="grid grid-cols-1 min-[1150px]:grid-cols-7 gap-6 lg:gap-12 w-full">
          <div className="min-[1150px]:col-span-3 flex flex-col gap-6 lg:gap-8">
            <StatusTelemetry telemetry={telemetry} connected={connected} />
            <MissionPanel mission={mission} />
          </div>
          
          <div className="min-[1150px]:col-span-4 flex flex-col gap-6 lg:gap-8">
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
import Grid from "./components/Grid";
import MissionPanel from "./components/MissionPanel";
import StatusTelemetry from "./components/StatusTelemetry";
import ControlPanel from "./components/ControllPanel";
import logoupn from "../src/assets/images/logo-1.png";

import useAsvWebSocket from "./hooks/useAsvWebSocket";

export default function App() {
  const {
    connected,
    telemetry,
    mission,
    trail,
    clearTrail,
    recordedPath,
    addWaypoint,
    clearRecording,
    uploadRecordingMission,
  } = useAsvWebSocket();

  async function handleUploadMission() {
    try {
      const result = await uploadRecordingMission();
      console.log("Upload mission result:", result);
      alert(`Berhasil upload ${result.wp_count} titik waypoint ke kapal!`);
    } catch (error) {
      console.error(error);
      alert("Gagal upload misi. Cek koneksi kapal.");
    }
  }

  return (
    <div className="page text-lg pb-6">
      <header className="header z-50 fixed top-0 left-0 right-0 bg-teal-800 shadow-md shadow-teal-800/50 py-4 px-12 min-w-full flex gap-3">
        <img src={logoupn} alt="Logo UPN" className="w-14" />
        <h1 className="font-extrabold text-3xl text-white">
          NAUTRONICA <span className="text-yellow-300 text-5xl">ASV</span> UPN "VETERAN" JAWA TIMUR
        </h1>
      </header>

      <div className="px-12 mt-32">
        <div className="grid grid-cols-7 gap-12 min-w-full">
          <div className="col-span-3 flex flex-col gap-8">
            <StatusTelemetry telemetry={telemetry} connected={connected} />
            <MissionPanel mission={mission} />
          </div>
          
          <div className="col-span-4 flex flex-col gap-8">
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
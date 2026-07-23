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

  useEffect(() => {
    const wsUrl = "ws://10.18.1.30:3000/ws";
    let ws;
    let reconnectTimer;

    const connectWS = () => {
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log("Connected to WS:", wsUrl);
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // console.log("Raw WS Data:", data); // Berhasil, jadi kita matikan agar console tidak penuh
          
          // Memeriksa jika datanya dibungkus di dalam "topic" dan "msg" (sesuai format baru)
          if (data.topic === "asv/telemetry" && data.msg) {
            setTelemetry(prev => ({ ...prev, ...data.msg }));
          } 
          // Antisipasi jika sewaktu-waktu dibungkus dengan "payload"
          else if (data.topic === "asv/telemetry" && data.payload) {
            setTelemetry(prev => ({ ...prev, ...data.payload }));
          } 
          // Jika datanya ada "topic" tapi isinya langsung disebar di object
          else if (data.topic === "asv/telemetry") {
            const { topic, ...telemetryData } = data;
            setTelemetry(prev => ({ ...prev, ...telemetryData }));
          } 
          // Jika datanya mentah langsung (fallback)
          else if (data.lat !== undefined || data.lon !== undefined || data.latitude !== undefined) {
            setTelemetry(prev => ({ ...prev, ...data }));
          }
        } catch (e) {
          console.error("Failed to parse WS message:", e);
        }
      };

      ws.onclose = () => {
        console.log("Disconnected from WS. Reconnecting in 5s...");
        setConnected(false);
        reconnectTimer = setTimeout(connectWS, 5000);
      };

      ws.onerror = (err) => {
        console.error("WS error:", err);
        ws.close();
      };
    };

    connectWS();

    return () => {
      clearTimeout(reconnectTimer);
      if (ws) {
        ws.onclose = null;
        ws.close();
      }
    };
  }, []);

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
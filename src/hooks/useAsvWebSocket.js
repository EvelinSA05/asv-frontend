import { useEffect, useRef, useState } from "react";

const WS_URL = import.meta.env.VITE_ASV_WS_URL || `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/ws`;
const API_URL = import.meta.env.VITE_ASV_API_URL || "http://localhost:3000";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN || "alam123"; // Samakan dengan backend

export default function useAsvWebSocket() {
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const manuallyClosedRef = useRef(false);

  const [connected, setConnected] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [mission, setMission] = useState(null);
  const [waypoint, setWaypoint] = useState(null);
  const [command, setCommand] = useState(null);

  const [trail, setTrail] = useState([]);
  const [recordedPath, setRecordedPath] = useState([]);

  // Load awal data Trail & Waypoint
  useEffect(() => {
    fetch(`${API_URL}/api/trail`)
      .then((res) => res.json())
      .then((data) => setTrail(data.trail || []))
      .catch((err) => console.error(err));

    fetch(`${API_URL}/api/recording`)
      .then((res) => res.json())
      .then((data) => setRecordedPath(data.points || []))
      .catch((err) => console.error(err));
  }, []);

  async function clearTrail() {
    const res = await fetch(`${API_URL}/api/trail`, { method: "DELETE" });
    if (res.ok) setTrail([]);
  }

  // --- FUNGSI ADMIN UNTUK WAYPOINT ---
  async function addWaypoint(speed) {
    const res = await fetch(`${API_URL}/api/recording/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-token": ADMIN_TOKEN },
      body: JSON.stringify({ speed: Number(speed) }),
    });
    const data = await res.json();
    if (res.ok) setRecordedPath(data.points || []);
  }

  async function clearRecording() {
    const res = await fetch(`${API_URL}/api/recording`, {
      method: "DELETE",
      headers: { "x-admin-token": ADMIN_TOKEN },
    });
    if (res.ok) setRecordedPath([]);
  }

  async function uploadRecordingMission() {
    const res = await fetch(`${API_URL}/api/recording/upload`, {
      method: "POST",
      headers: { "x-admin-token": ADMIN_TOKEN },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Gagal upload misi");
    return data;
  }

  // --- WEBSOCKET CONNECTION ---
  useEffect(() => {
    manuallyClosedRef.current = false;

    function connect() {
      if (manuallyClosedRef.current) return;
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => setConnected(true);

      ws.onmessage = (event) => {
        try {
          const { topic, msg } = JSON.parse(event.data);

          if (topic === "snapshot") {
            setSnapshot(msg);
            setTelemetry(msg?.telemetry ?? null);
            setMission(msg?.mission ?? null);
            setWaypoint(msg?.waypoint ?? null);
            setCommand(msg?.command ?? null);
          } else if (topic === "asv/telemetry") setTelemetry(msg);
          else if (topic === "asv/mission/status") setMission(msg);
          else if (topic === "asv/events/waypoint_reached") setWaypoint(msg);
          else if (topic === "asv/command/result") setCommand(msg);
          else if (topic === "asv/trail/point") setTrail((prev) => [...prev, msg]);
          else if (topic === "asv/recording/point") setRecordedPath((prev) => [...prev, msg]);
        } catch (err) {
          console.error("Gagal parse WS:", err);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        if (!manuallyClosedRef.current) {
          reconnectTimerRef.current = setTimeout(connect, 1000);
        }
      };
    }

    connect();

    return () => {
      manuallyClosedRef.current = true;
      clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  return {
    connected,
    snapshot,
    telemetry,
    mission,
    waypoint,
    command,
    trail,
    clearTrail,
    recordedPath,
    addWaypoint,
    clearRecording,
    uploadRecordingMission,
  };
}
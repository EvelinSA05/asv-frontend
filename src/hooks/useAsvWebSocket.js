import { useState, useEffect } from "react";

export function useAsvWebSocket(url = "ws://10.18.1.30:3000/ws") {
  const [connected, setConnected] = useState(false);
  const [telemetry, setTelemetry] = useState({});

  useEffect(() => {
    let ws;
    let reconnectTimer;

    const connectWS = () => {
      ws = new WebSocket(url);

      ws.onopen = () => {
        console.log("Connected to WS:", url);
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.topic === "asv/telemetry" && data.msg) {
            setTelemetry(prev => ({ ...prev, ...data.msg }));
          } 
          else if (data.topic === "asv/telemetry" && data.payload) {
            setTelemetry(prev => ({ ...prev, ...data.payload }));
          } 
          else if (data.topic === "asv/telemetry") {
            const { topic, ...telemetryData } = data;
            setTelemetry(prev => ({ ...prev, ...telemetryData }));
          } 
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
  }, [url]);

  return { connected, telemetry };
}

export const API_BASE = "http://localhost:3000";
export const API_WS = "ws://localhost:3000/ws";

export async function fetchSnapshot() {
  const res = await fetch(`${API_BASE}/api/snapshot`);

  if (!res.ok) {
    throw new Error(`Snapshot request failed: ${res.status}`);
  }

  return res.json();
}
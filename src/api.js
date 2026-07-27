export const API_URL = import.meta.env.VITE_ASV_API_URL || "http://10.18.1.30:3000";

export async function sendCommand(endpoint, payload = {}) {
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: Object.keys(payload).length > 0 ? JSON.stringify(payload) : null,
    });
    
    if (!res.ok) {
      throw new Error(`Command failed: ${endpoint}`);
    }
    
    return await res.json();
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

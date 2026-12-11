// EchoScape backend REST client.
// Uses relative URLs so the Vite dev/preview proxy forwards /api -> Flask.

const BASE = "/api";
const IS_DEMO = import.meta.env.VITE_DEMO_MODE === "true";

const DEMO_ROOM = {
  room: { width: 6, depth: 5, height: 3 },
  source: "demo",
  objects: [
    { name: "Workstation Desk", type: "desk", x: -1.6, y: 0.38, z: -1.4, width: 1.5, depth: 0.75, height: 0.76, rotation: 0 },
    { name: "Studio Chair", type: "chair", x: -1.6, y: 0.45, z: -0.65, width: 0.6, depth: 0.6, height: 0.9, rotation: 0 },
    { name: "Bookshelf", type: "shelf", x: 2.2, y: 0.9, z: -1.8, width: 1.2, depth: 0.4, height: 1.8, rotation: 0 },
    { name: "Floor Lamp", type: "lamp", x: 2.1, y: 0.85, z: 1.6, width: 0.35, depth: 0.35, height: 1.7, rotation: 0 },
    { name: "Center Rug", type: "rug", x: 0, y: 0.02, z: 0.2, width: 2.6, depth: 2.0, height: 0.03, rotation: 0 },
  ],
};

async function request(path, options = {}) {
  if (IS_DEMO) {
    if (path === "/health") return { ok: true, mode: "demo-static" };
    if (path === "/room" || path === "/room/reset") return DEMO_ROOM;
    if (path === "/sensor/status") return { mode: "demo", running: false, room: DEMO_ROOM };
    if (path === "/devices") return { devices: [] };
    if (path === "/sensor/stop") return { ok: true, mode: null };
    throw new Error("Static demo mode: live audio capture & Groq Vision require the local Python backend.");
  }
  const resp = await fetch(`${BASE}${path}`, options);
  let body = null;
  try {
    body = await resp.json();
  } catch {
    body = null;
  }
  if (!resp.ok) {
    const message = body?.error || `Request failed (${resp.status})`;
    throw new Error(message);
  }
  return body;
}

export function getHealth() {
  return request("/health");
}

export function getRoom() {
  return request("/room");
}

export function getStatus() {
  return request("/sensor/status");
}

export function getDevices() {
  return request("/devices");
}

export function analyzeRoomImage(file) {
  const form = new FormData();
  form.append("image", file);
  return request("/analyze-room", { method: "POST", body: form });
}

export function resetRoom() {
  return request("/room/reset", { method: "POST" });
}

export function startSensor(mode = "real") {
  return request("/sensor/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode }),
  });
}

export function stopSensor() {
  return request("/sensor/stop", { method: "POST" });
}

export function calibrateSensor(seconds = 3) {
  return request("/sensor/calibrate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seconds }),
  });
}

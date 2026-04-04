// frontend/src/components/MapView.jsx
import { MapContainer, TileLayer, Circle, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

// Complete coordinates for all 9 zones
const zoneCoords = {
  Velachery: [12.9791, 80.2209],
  Andheri: [19.1136, 72.8697],
  "T Nagar": [13.0418, 80.2337],
  Kurla: [19.0755, 72.8858],
  Bandra: [19.0596, 72.8295],
  Powai: [19.1178, 72.9057],
  Borivali: [19.2288, 72.8569],
  Thane: [19.2183, 72.9781],
  "Navi Mumbai": [19.033, 73.0297],
};

// Helper to get color from ML risk score (0–100)
function getRiskColor(riskScore) {
  if (riskScore >= 70) return "#ef4444"; // red – high
  if (riskScore >= 40) return "#f59e0b"; // orange – medium
  return "#22c55e"; // green – low
}

// Custom rider icon (blue dot with white border)
const riderIcon = L.divIcon({
  className: "custom-rider-marker",
  html: `<div style="
    width: 20px;
    height: 20px;
    background: #007aff;
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 0 0 4px rgba(0,122,255,0.4);
    animation: pulse-blue 1.5s infinite;
  "></div>`,
  iconSize: [20, 20],
  popupAnchor: [0, -10],
});

// Global CSS for animations
const animationStyle = `
@keyframes pulse-blue {
  0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(0,122,255,0.7); }
  70% { transform: scale(1.1); box-shadow: 0 0 0 10px rgba(0,122,255,0); }
  100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(0,122,255,0); }
}
.pulsing-circle {
  animation: pulse-red 1.5s infinite;
}
@keyframes pulse-red {
  0% { opacity: 0.4; r: 3000; }
  50% { opacity: 0.8; r: 3800; }
  100% { opacity: 0.4; r: 3000; }
}
.custom-rider-marker {
  background: transparent;
  border: none;
}
`;

// Inject styles once
if (typeof document !== "undefined") {
  const styleTag = document.createElement("style");
  styleTag.textContent = animationStyle;
  document.head.appendChild(styleTag);
}

export default function MapView({ zones }) {
  const mapRef = useRef(null);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(zoneCoords.Andheri, 11);
    }
  }, []);

  return (
    <MapContainer
      center={[19.1136, 72.8697]}
      zoom={11}
      style={{ height: "400px", borderRadius: "16px", width: "100%" }}
      ref={mapRef}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {zones.map((zone) => {
        const coords = zoneCoords[zone.name];
        if (!coords) return null;

        // zone.riskScore is now an integer from the XGBoost model
        const riskScore = zone.riskScore ?? 50;
        const isHighRisk = riskScore >= 70;
        const color = getRiskColor(riskScore);

        const circleOptions = {
          color: color,
          fillColor: color,
          fillOpacity: 0.35,
          weight: 2,
          className: isHighRisk ? "pulsing-circle" : "",
        };

        return (
          <Circle
            key={zone.name}
            center={coords}
            radius={3500}
            pathOptions={circleOptions}
            eventHandlers={{
              mouseover: (e) => {
                e.target.setStyle({ weight: 4, fillOpacity: 0.6 });
              },
              mouseout: (e) => {
                e.target.setStyle({ weight: 2, fillOpacity: 0.35 });
              },
            }}
          >
            <Popup>
              <div style={{ textAlign: "center", fontWeight: "bold" }}>
                {zone.name}
                <br />
                🔥 Risk: {riskScore}% {isHighRisk ? "(High)" : riskScore >= 40 ? "(Medium)" : "(Low)"}
                {zone.name === "Andheri" && <br />}
                {zone.name === "Andheri" && "📍 You are here"}
              </div>
            </Popup>
          </Circle>
        );
      })}

      {/* Rider Dot */}
      <Marker position={zoneCoords.Andheri} icon={riderIcon}>
        <Popup>
          <strong>You</strong>
          <br />
          Andheri West
          <br />
          Active policy: ✅
        </Popup>
      </Marker>
    </MapContainer>
  );
}
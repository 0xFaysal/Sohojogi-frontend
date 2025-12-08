"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icon in Leaflet with Next.js
const icon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

export default function LocationMap() {
    // United International University coordinates
    const position = [23.7982, 90.4499];

    return (
        <div className="aspect-video rounded-xl overflow-hidden relative z-10 border-2 border-border/50">
            <MapContainer
                center={position}
                zoom={16}
                style={{ height: "100%", width: "100%" }}
                scrollWheelZoom={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={position} icon={icon}>
                    <Popup>
                        <div className="text-center p-1">
                            <strong className="text-purple-600">United International University</strong>
                            <br />
                            <span className="text-gray-600 text-sm">Dhaka, Bangladesh</span>
                        </div>
                    </Popup>
                </Marker>
            </MapContainer>
        </div>
    );
}

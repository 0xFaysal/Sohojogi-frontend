"use client";

import {MapContainer, TileLayer, Marker, Popup, useMap} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {useEffect} from "react";

// ── Custom marker icons ──────────────────────────────────
const shopIcon = L.icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

const userIcon = L.divIcon({
    html: `<div style="
        width: 20px; height: 20px;
        background: #3b82f6;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 0 8px rgba(59,130,246,0.6);
    "></div>`,
    className: "",
    iconSize: [20, 20],
    iconAnchor: [10, 10],
});

// ── Recenter map helper ──────────────────────────────────
function RecenterMap({center, zoom}) {
    const map = useMap();
    useEffect(() => {
        if (center && center[0] && center[1]) {
            map.setView(center, zoom || map.getZoom());
        }
    }, [center, zoom, map]);
    return null;
}

// ── Fit bounds to all markers ────────────────────────────
function FitBounds({shops, userLocation}) {
    const map = useMap();
    useEffect(() => {
        const points = shops
            .filter((s) => s.latitude && s.longitude)
            .map((s) => [parseFloat(s.latitude), parseFloat(s.longitude)]);
        if (userLocation) {
            points.push([userLocation.lat, userLocation.lng]);
        }
        if (points.length > 1) {
            const bounds = L.latLngBounds(points);
            map.fitBounds(bounds, {padding: [40, 40], maxZoom: 15});
        }
    }, [shops, userLocation, map]);
    return null;
}

export default function ShopMap({
    shops = [],
    center = [23.8103, 90.4125],
    zoom = 12,
    height = "400px",
    onShopClick,
    userLocation,
    interactive = true,
}) {
    return (
        <MapContainer
            center={center}
            zoom={zoom}
            style={{height, width: "100%"}}
            scrollWheelZoom={interactive}
            dragging={interactive}
            zoomControl={interactive}
            doubleClickZoom={interactive}
            attributionControl={false}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            />

            <RecenterMap center={center} zoom={zoom} />
            {shops.length > 1 && (
                <FitBounds shops={shops} userLocation={userLocation} />
            )}

            {/* User location marker */}
            {userLocation && (
                <Marker
                    position={[userLocation.lat, userLocation.lng]}
                    icon={userIcon}
                >
                    <Popup>
                        <div className='text-center p-1'>
                            <strong className='text-blue-600'>
                                Your Location
                            </strong>
                        </div>
                    </Popup>
                </Marker>
            )}

            {/* Shop markers */}
            {shops.map((shop) => {
                const lat = parseFloat(shop.latitude);
                const lng = parseFloat(shop.longitude);
                if (isNaN(lat) || isNaN(lng)) return null;

                const shopId = shop.shop_id || shop.id;
                const shopName = shop.shop_name || shop.name || "Shop";
                const category = shop.shop_type || shop.category || "";
                const rating = Number(
                    shop.avg_rating || shop.average_rating || shop.rating || 0,
                );
                const distance = shop.distance_km;

                return (
                    <Marker
                        key={shopId}
                        position={[lat, lng]}
                        icon={shopIcon}
                        eventHandlers={{
                            click: () => onShopClick && onShopClick(shopId),
                        }}
                    >
                        <Popup>
                            <div className='min-w-[180px]'>
                                <p className='font-bold text-sm text-gray-900'>
                                    {shopName}
                                </p>
                                <p className='text-xs text-gray-500 capitalize'>
                                    {category}
                                </p>
                                <div className='flex items-center gap-2 mt-1'>
                                    {rating > 0 && (
                                        <span className='text-xs text-yellow-600'>
                                            ⭐ {rating.toFixed(1)}
                                        </span>
                                    )}
                                    {distance != null && (
                                        <span className='text-xs text-blue-600'>
                                            📍 {distance.toFixed(1)} km
                                        </span>
                                    )}
                                </div>
                                {onShopClick && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onShopClick(shopId);
                                        }}
                                        className='mt-2 w-full text-xs bg-purple-600 text-white py-1.5 rounded-md hover:bg-purple-700 transition-colors'
                                    >
                                        View Details
                                    </button>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </MapContainer>
    );
}

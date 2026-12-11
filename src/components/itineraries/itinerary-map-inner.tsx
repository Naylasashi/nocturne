"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

export interface MapPoint {
  id: string;
  name: string;
  location: string;
  date: string;
  time: string;
  latitude: number;
  longitude: number;
}

function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(
      points.map((point) => [point.latitude, point.longitude] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 11 });
  }, [map, points]);

  return null;
}

function markerIcon(index: number) {
  return L.divIcon({
    className: "nocturne-map-marker",
    html: `<div style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:999px;background:#17212B;color:#D8D3C7;border:2px solid #D8D3C7;box-shadow:0 8px 20px rgba(8,12,16,.45);font-size:10px;font-weight:600;font-family:DM Sans,sans-serif">${index + 1}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
}

export default function ItineraryMapInner({ points }: { points: MapPoint[] }) {
  if (points.length === 0) {
    return (
      <div className="flex h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-hairline/60 bg-forest/50 px-6 text-center">
        <p className="font-display text-xl text-ink">Belum ada penanda.</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-secondary/50">
          Aktivitas muncul di sini saat OpenStreetMap menemukan lokasinya.
          Rencana aktivitas tetap tersimpan dengan aman tanpa koordinat.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline/60 bg-[#eef1ec]">
      <MapContainer
        center={[points[0].latitude, points[0].longitude]}
        zoom={6}
        scrollWheelZoom={false}
        className="h-[360px] w-full bg-[#eef1ec]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {points.map((point, index) => (
          <Marker
            key={point.id}
            position={[point.latitude, point.longitude]}
            icon={markerIcon(index)}
          >
            <Popup>
              <div className="min-w-40">
                <p className="font-semibold text-ink">{point.name}</p>
                <p className="mt-0.5 text-[11px] text-secondary/70">
                  {point.location}
                </p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-sage">
                  {point.date} {point.time ? `Â· ${point.time}` : ""}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}


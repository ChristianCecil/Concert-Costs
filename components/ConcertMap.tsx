"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Concert } from "@/lib/concerts";
import {
  formatCurrency,
  formatDate,
  formatFunPoints,
  formatNumber,
} from "@/lib/format";
import {
  funPointsPer100,
  totalCost,
} from "@/lib/concerts";
import { createClient } from "@/lib/supabase/client";

// Default Leaflet marker icons break in bundlers — point to CDN copies
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function FitBounds({ concerts }: { concerts: Concert[] }) {
  const map = useMap();
  const points = useMemo(
    () =>
      concerts
        .filter((c) => c.latitude != null && c.longitude != null)
        .map((c) => [c.latitude!, c.longitude!] as [number, number]),
    [concerts]
  );

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 10);
      return;
    }
    map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 12 });
  }, [map, points]);

  return null;
}

async function fetchCoordinates(
  venue: string,
  city: string,
  state: string
): Promise<{ latitude: number; longitude: number } | null> {
  const res = await fetch("/api/geocode", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ venue, city, state }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return { latitude: data.latitude, longitude: data.longitude };
}

function ConcertTooltipContent({ concert }: { concert: Concert }) {
  const total = totalCost(concert);
  const fp100 = funPointsPer100(concert.fun_rating, total);

  return (
    <div className="text-sm space-y-1 min-w-[12rem]">
      <p className="font-bold text-base-content">{concert.concert_name}</p>
      <p>
        <span className="text-base-content/60">Artist: </span>
        {concert.artist}
      </p>
      <p>
        <span className="text-base-content/60">Date: </span>
        {formatDate(concert.concert_date)}
      </p>
      <p>
        <span className="text-base-content/60">Hours at event: </span>
        {formatNumber(Number(concert.hours_at_event), 1)}
      </p>
      <p>
        <span className="text-base-content/60">Venue: </span>
        {concert.venue}
      </p>
      <p className="text-base-content/70">
        {concert.city}, {concert.state}
      </p>
      <p>
        <span className="text-base-content/60">Fun: </span>
        {concert.fun_rating}/10 · {formatCurrency(total)}
      </p>
      <p>
        <span className="text-base-content/60">Fun Points per $100: </span>
        {formatFunPoints(fp100)}
      </p>
    </div>
  );
}

export function ConcertMap({ concerts: initial }: { concerts: Concert[] }) {
  const [concerts, setConcerts] = useState(initial);
  const [geocoding, setGeocoding] = useState(false);
  const [geocodeProgress, setGeocodeProgress] = useState("");

  const mapped = useMemo(
    () => concerts.filter((c) => c.latitude != null && c.longitude != null),
    [concerts]
  );

  const backfillMissing = useCallback(async () => {
    const missing = concerts.filter(
      (c) => c.latitude == null || c.longitude == null
    );
    if (missing.length === 0) return;

    setGeocoding(true);
    const supabase = createClient();

    for (let i = 0; i < missing.length; i++) {
      const c = missing[i];
      setGeocodeProgress(`Finding locations… ${i + 1} of ${missing.length}`);
      const coords = await fetchCoordinates(c.venue, c.city, c.state);
      if (coords) {
        await supabase
          .from("concerts")
          .update({
            latitude: coords.latitude,
            longitude: coords.longitude,
          })
          .eq("id", c.id);
        setConcerts((prev) =>
          prev.map((row) =>
            row.id === c.id
              ? {
                  ...row,
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                }
              : row
          )
        );
      }
      // Nominatim usage policy: max 1 request per second
      await new Promise((r) => setTimeout(r, 1100));
    }

    setGeocoding(false);
    setGeocodeProgress("");
  }, [concerts]);

  useEffect(() => {
    const missing = initial.some(
      (c) => c.latitude == null || c.longitude == null
    );
    if (missing && initial.length > 0) {
      backfillMissing();
    }
    // Only run once when the page loads with concerts missing coordinates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const defaultCenter: [number, number] = [39.8283, -98.5795]; // US center

  if (concerts.length === 0) {
    return (
      <div className="app-card flex items-center justify-center h-[28rem] md:h-[32rem]">
        <p className="text-base-content/70 p-8 text-center">
          Add a concert to see your shows on the map.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {geocoding && (
        <div className="alert alert-info shadow-sm">
          <span className="loading loading-spinner loading-sm" />
          <span>{geocodeProgress}</span>
        </div>
      )}

      {mapped.length === 0 && !geocoding && (
        <div className="alert alert-warning shadow-sm">
          <span>
            Could not place your concerts on the map yet. Check that venue, city,
            and state are spelled correctly, then refresh.
          </span>
        </div>
      )}

      <div className="app-card overflow-hidden h-[28rem] md:h-[32rem] z-0">
        <MapContainer
          center={defaultCenter}
          zoom={4}
          scrollWheelZoom
          className="h-full w-full rounded-2xl"
          aria-label="Map of concert venues"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitBounds concerts={mapped} />
          {mapped.map((concert) => (
            <Marker
              key={concert.id}
              position={[concert.latitude!, concert.longitude!]}
              icon={icon}
            >
              <Tooltip
                direction="top"
                offset={[0, -36]}
                opacity={1}
                className="concert-map-tooltip"
              >
                <ConcertTooltipContent concert={concert} />
              </Tooltip>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <p className="text-xs text-base-content/60 text-center">
        Hover a pin to see concert details. {mapped.length} of {concerts.length}{" "}
        shows on the map.
      </p>
    </div>
  );
}

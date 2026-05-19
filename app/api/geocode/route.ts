import { NextResponse } from "next/server";
import { buildVenueQuery } from "@/lib/geocode";

export const dynamic = "force-dynamic";

type GeocodeBody = {
  venue?: string;
  city?: string;
  state?: string;
};

export async function POST(request: Request) {
  let body: GeocodeBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { venue = "", city = "", state = "" } = body;
  if (!venue.trim() || !city.trim() || !state.trim()) {
    return NextResponse.json(
      { error: "Venue, city, and state are required to find the map location." },
      { status: 400 }
    );
  }

  const q = buildVenueQuery(venue, city, state);
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");

  try {
    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "ConcertCostTracker/1.0 (local student app)",
        Accept: "application/json",
      },
      next: { revalidate: 0 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Could not look up this location right now." },
        { status: 502 }
      );
    }

    const data = (await res.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
    }>;

    if (!data.length) {
      return NextResponse.json(
        { error: "No map location found for this venue. Check city and state spelling." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      latitude: parseFloat(data[0].lat),
      longitude: parseFloat(data[0].lon),
      displayName: data[0].display_name,
    });
  } catch {
    return NextResponse.json(
      { error: "Location lookup failed. Try again in a moment." },
      { status: 500 }
    );
  }
}

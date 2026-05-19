import { NextResponse } from "next/server";
import { ARTIST_SEARCH_MIN_CHARS, type ArtistMatch } from "@/lib/artist-search";

export const dynamic = "force-dynamic";

type DeezerArtist = {
  id: number;
  name: string;
  picture_medium?: string;
  picture?: string;
};

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (q.length < ARTIST_SEARCH_MIN_CHARS) {
    return NextResponse.json({ artists: [] as ArtistMatch[] });
  }

  const url = new URL("https://api.deezer.com/search/artist");
  url.searchParams.set("q", q);
  url.searchParams.set("limit", "6");

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Artist lookup failed. Try again in a moment." },
        { status: 502 }
      );
    }

    const body = (await res.json()) as { data?: DeezerArtist[] };
    const artists: ArtistMatch[] = (body.data ?? [])
      .map((a) => ({
        id: a.id,
        name: a.name,
        imageUrl: a.picture_medium || a.picture || "",
      }))
      .filter((a) => a.imageUrl);

    return NextResponse.json({ artists });
  } catch {
    return NextResponse.json(
      { error: "Artist lookup failed. Try again in a moment." },
      { status: 500 }
    );
  }
}

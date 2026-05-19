"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { ConcertCard } from "@/components/ConcertCard";
import { EmptyState } from "@/components/EmptyState";
import { StaggerItem, StaggerList } from "@/components/PageTransition";
import { ARTIST_SEARCH_MIN_CHARS, type ArtistMatch } from "@/lib/artist-search";
import type { Concert } from "@/lib/concerts";

export function ConcertsListWithSearch({ concerts }: { concerts: Concert[] }) {
  const [query, setQuery] = useState("");
  const [artistPreview, setArtistPreview] = useState<ArtistMatch | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return concerts;
    return concerts.filter((c) => c.artist.toLowerCase().includes(q));
  }, [concerts, query]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < ARTIST_SEARCH_MIN_CHARS) {
      setArtistPreview(null);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingImage(true);
      try {
        const res = await fetch(
          `/api/artist-search?q=${encodeURIComponent(q)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setArtistPreview(null);
          return;
        }
        const data = (await res.json()) as { artists?: ArtistMatch[] };
        const artists = data.artists ?? [];
        const exact = artists.find((a) => a.name.toLowerCase() === q.toLowerCase());
        setArtistPreview(exact ?? artists[0] ?? null);
      } catch {
        if (!controller.signal.aborted) setArtistPreview(null);
      } finally {
        if (!controller.signal.aborted) setLoadingImage(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  if (concerts.length === 0) {
    return (
      <EmptyState
        message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        action={
          <Link href="/add" className="btn btn-primary min-h-11 focus-ring">
            Add your first concert
          </Link>
        }
      />
    );
  }

  return (
    <div className="section-stack">
      <div className="app-card">
        <div className="card-body gap-4">
          <label className="label" htmlFor="concert-artist-search">
            <span className="label-text font-medium">Search by artist or band</span>
          </label>
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-40 pointer-events-none"
              aria-hidden
            />
            <input
              id="concert-artist-search"
              type="search"
              className="input input-bordered input-md w-full pl-10 focus-ring"
              placeholder="Type an artist name to filter your shows…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {loadingImage && (
              <span className="loading loading-spinner loading-sm absolute right-3 top-1/2 -translate-y-1/2" />
            )}
          </div>

          {artistPreview && query.trim().length >= ARTIST_SEARCH_MIN_CHARS && (
            <div className="flex items-center gap-4 p-3 rounded-box bg-base-200/80 border border-base-300/60">
              <Image
                src={artistPreview.imageUrl}
                alt=""
                width={72}
                height={72}
                className="rounded-lg object-cover shadow-sm shrink-0"
                unoptimized
              />
              <div className="min-w-0">
                <p className="text-xs text-base-content/60">Artist match</p>
                <p className="font-semibold truncate">{artistPreview.name}</p>
                <p className="text-sm text-base-content/70 mt-0.5">
                  {filtered.length} show{filtered.length === 1 ? "" : "s"} in your list
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message={`No concerts found for "${query.trim()}".`} />
      ) : (
        <StaggerList className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((concert) => (
            <StaggerItem key={concert.id}>
              <ConcertCard concert={concert} />
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </div>
  );
}

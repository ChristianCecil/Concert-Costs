"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { Music2, Search } from "lucide-react";
import { ARTIST_SEARCH_MIN_CHARS, type ArtistMatch } from "@/lib/artist-search";

type ArtistSearchInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
  label?: string;
};

export function ArtistSearchInput({
  id: idProp,
  value,
  onChange,
  required,
  className = "input input-bordered input-md w-full focus-ring",
  label = "Artist or band",
}: ArtistSearchInputProps) {
  const autoId = useId();
  const inputId = idProp ?? `artist-${autoId}`;
  const listId = `${inputId}-suggestions`;

  const [suggestions, setSuggestions] = useState<ArtistMatch[]>([]);
  const [preview, setPreview] = useState<ArtistMatch | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const query = value.trim();

    if (query.length < ARTIST_SEARCH_MIN_CHARS) {
      setSuggestions([]);
      setPreview(null);
      setLoading(false);
      return;
    }

    if (preview && preview.name.toLowerCase() === query.toLowerCase()) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/artist-search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          setSuggestions([]);
          setPreview(null);
          return;
        }
        const data = (await res.json()) as { artists?: ArtistMatch[] };
        const artists = data.artists ?? [];
        setSuggestions(artists);
        const exact = artists.find(
          (a) => a.name.toLowerCase() === query.toLowerCase()
        );
        setPreview(exact ?? artists[0] ?? null);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setPreview(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, preview]);

  function pickArtist(artist: ArtistMatch) {
    onChange(artist.name);
    setPreview(artist);
    setSuggestions([]);
    setOpen(false);
  }

  function handleBlur() {
    blurTimer.current = setTimeout(() => setOpen(false), 150);
  }

  function handleFocus() {
    if (blurTimer.current) clearTimeout(blurTimer.current);
    if (value.trim().length >= ARTIST_SEARCH_MIN_CHARS) setOpen(true);
  }

  const showDropdown = open && suggestions.length > 0;
  const showPreview = preview && value.trim().length >= ARTIST_SEARCH_MIN_CHARS;

  return (
    <div className="relative w-full space-y-3">
      <label className="label" htmlFor={inputId}>
        <span className="label-text font-medium">{label}</span>
      </label>
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-40 pointer-events-none"
          aria-hidden
        />
        <input
          id={inputId}
          type="search"
          className={`${className} pl-10`}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setPreview(null);
            setOpen(true);
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          autoComplete="off"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls={listId}
          aria-autocomplete="list"
          placeholder="Start typing an artist or band…"
        />
        {loading && (
          <span className="loading loading-spinner loading-sm absolute right-3 top-1/2 -translate-y-1/2" />
        )}
        {showDropdown && (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-30 left-0 right-0 top-full mt-1 max-h-64 overflow-auto rounded-box border border-base-300 bg-base-100 shadow-lg"
          >
            {suggestions.map((artist) => (
              <li
                key={artist.id}
                role="option"
                aria-selected={
                  preview?.id === artist.id ||
                  artist.name.toLowerCase() === value.trim().toLowerCase()
                }
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2.5 hover:bg-base-200 text-left min-h-11 focus-ring"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pickArtist(artist)}
                >
                  <Image
                    src={artist.imageUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="rounded-md object-cover shrink-0"
                    unoptimized
                  />
                  <span className="font-medium truncate">{artist.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showPreview && preview && (
        <div className="flex items-center gap-4 p-3 rounded-box bg-base-200/80 border border-base-300/60">
          <Image
            src={preview.imageUrl}
            alt=""
            width={80}
            height={80}
            className="rounded-lg object-cover shadow-sm shrink-0"
            unoptimized
          />
          <div className="min-w-0">
            <p className="text-xs text-base-content/60 flex items-center gap-1">
              <Music2 className="h-3.5 w-3.5" aria-hidden />
              Artist preview
            </p>
            <p className="font-semibold text-lg truncate">{preview.name}</p>
            <p className="text-xs text-base-content/50 mt-0.5">
              Pick a match from the list or keep typing your own spelling.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

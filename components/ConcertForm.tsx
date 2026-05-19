"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { ArtistSearchInput } from "@/components/ArtistSearchInput";
import { FormField } from "@/components/ui/FormField";
import { TapButton } from "@/components/PageTransition";

import {
  COST_FIELDS,
  emptyConcertForm,
  totalCost,
  type ConcertFormInput,
} from "@/lib/concerts";
import { formatCurrency } from "@/lib/format";

const inputClass = "input input-bordered input-md w-full focus-ring";

export function ConcertForm() {
  const [form, setForm] = useState<ConcertFormInput>(emptyConcertForm());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const liveTotal = useMemo(() => totalCost(form), [form]);

  function update<K extends keyof ConcertFormInput>(
    key: K,
    value: ConcertFormInput[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function parseNum(value: string): number {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (form.hours_at_event <= 0) {
      setError("Hours at the event must be greater than zero.");
      setLoading(false);
      return;
    }

    const venue = form.venue.trim();
    const city = form.city.trim();
    const state = form.state.trim();

    let latitude: number | null = null;
    let longitude: number | null = null;

    const geoRes = await fetch("/api/geocode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ venue, city, state }),
    });

    if (geoRes.ok) {
      const geo = await geoRes.json();
      latitude = geo.latitude;
      longitude = geo.longitude;
    } else {
      toast.warning(
        "Concert saved, but we could not find this venue on the map. Check the city and state spelling."
      );
    }

    const payload = {
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue,
      city,
      state,
      concert_date: form.concert_date,
      distance_from_home: form.distance_from_home,
      hours_at_event: form.hours_at_event,
      ticket_cost: form.ticket_cost,
      ticket_fees: form.ticket_fees,
      parking_cost: form.parking_cost,
      food_drink_cost: form.food_drink_cost,
      merchandise_cost: form.merchandise_cost,
      lodging_cost: form.lodging_cost,
      travel_cost: form.travel_cost,
      other_cost: form.other_cost,
      fun_rating: form.fun_rating,
      notes: form.notes?.trim() || null,
      latitude,
      longitude,
    };

    const supabase = createClient();
    const { error: insertError } = await supabase.from("concerts").insert(payload);

    setLoading(false);
    if (insertError) {
      setError(insertError.message);
      toast.error(insertError.message);
      return;
    }

    toast.success("Concert saved! Your dashboard will update with this show.");
    setForm(emptyConcertForm());
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-20 md:pb-0">
      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <div className="app-card">
        <div className="card-body">
          <h2 className="card-title text-lg">Concert details</h2>
          <p className="text-sm text-base-content/70 mb-2">
            Tell us about the show you went to.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Concert name" htmlFor="concert_name">
              <input
                id="concert_name"
                className={inputClass}
                value={form.concert_name}
                onChange={(e) => update("concert_name", e.target.value)}
                required
              />
            </FormField>
            <div className="md:col-span-2">
              <ArtistSearchInput
                id="artist"
                value={form.artist}
                onChange={(v) => update("artist", v)}
                required
              />
            </div>
            <FormField label="Venue" htmlFor="venue">
              <input
                id="venue"
                className={inputClass}
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
                required
              />
            </FormField>
            <FormField label="City" htmlFor="city">
              <input
                id="city"
                className={inputClass}
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                required
              />
            </FormField>
            <FormField label="State" htmlFor="state">
              <input
                id="state"
                className={inputClass}
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                required
              />
            </FormField>
            <FormField label="Concert date" htmlFor="concert_date">
              <input
                id="concert_date"
                type="date"
                className={inputClass}
                value={form.concert_date}
                onChange={(e) => update("concert_date", e.target.value)}
                required
              />
            </FormField>
            <FormField
              label="Distance from home (miles)"
              htmlFor="distance"
              hint="How far you traveled, one way or round trip — your choice, just stay consistent."
            >
              <input
                id="distance"
                type="number"
                min={0}
                step={0.1}
                className={inputClass}
                value={form.distance_from_home || ""}
                onChange={(e) =>
                  update("distance_from_home", parseNum(e.target.value))
                }
              />
            </FormField>
            <FormField
              label="Hours at the event"
              htmlFor="hours"
              hint="Include travel time at the venue if you want — whatever best matches your experience."
            >
              <input
                id="hours"
                type="number"
                min={0.5}
                step={0.5}
                className={inputClass}
                value={form.hours_at_event}
                onChange={(e) =>
                  update("hours_at_event", parseNum(e.target.value))
                }
                required
              />
            </FormField>
          </div>
          <FormField label="Notes" htmlFor="notes" hint="Optional memories, setlist highlights, etc.">
            <textarea
              id="notes"
              className="textarea textarea-bordered textarea-md w-full focus-ring"
              rows={3}
              value={form.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
            />
          </FormField>
        </div>
      </div>

      <div className="app-card">
        <div className="card-body">
          <h2 className="card-title text-lg">Costs</h2>
          <p className="text-sm text-base-content/70 mb-2">
            Enter what you spent. Leave blank fields as zero.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {COST_FIELDS.map(({ key, label }) => (
              <FormField key={key} label={label} htmlFor={key} currency>
                <input
                  id={key}
                  type="number"
                  min={0}
                  step={0.01}
                  className="grow min-h-0 border-0 bg-transparent focus:outline-none w-full"
                  value={form[key] || ""}
                  onChange={(e) => update(key, parseNum(e.target.value))}
                />
              </FormField>
            ))}
          </div>
          <div className="stat bg-primary/10 rounded-box mt-4 border border-primary/20">
            <div className="stat-title">Total concert cost (auto-calculated)</div>
            <div className="stat-value text-primary">{formatCurrency(liveTotal)}</div>
          </div>
        </div>
      </div>

      <div className="app-card">
        <div className="card-body">
          <h2 className="card-title text-lg">Fun rating</h2>
          <p className="text-sm text-base-content/70">
            How much fun was it? 1 = Terrible Time · 10 = Best Time Ever
          </p>
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              className="range range-primary flex-1 min-w-[12rem] min-h-11"
              value={form.fun_rating}
              onChange={(e) => update("fun_rating", parseInt(e.target.value, 10))}
            />
            <motion.div
              key={form.fun_rating}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              className="badge badge-primary badge-lg text-lg px-4 min-h-11"
            >
              {form.fun_rating}
            </motion.div>
          </div>
          <div className="flex justify-between text-xs text-base-content/60 mt-1">
            <span>Terrible Time (1)</span>
            <span>Best Time Ever (10)</span>
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <TapButton
          type="submit"
          className="btn btn-primary btn-lg min-h-11"
          disabled={loading}
        >
          {loading && <span className="loading loading-spinner loading-sm" />}
          {loading ? "Saving…" : "Save concert"}
        </TapButton>
      </div>

      <div className="md:hidden fixed bottom-16 left-0 right-0 z-20 px-4 pb-[env(safe-area-inset-bottom)] bg-gradient-to-t from-base-200 via-base-200 to-transparent pt-4">
        <TapButton
          type="submit"
          className="btn btn-primary btn-lg w-full min-h-12 shadow-lg"
          disabled={loading}
        >
          {loading && <span className="loading loading-spinner loading-sm" />}
          {loading ? "Saving…" : "Save concert"}
        </TapButton>
      </div>
    </form>
  );
}

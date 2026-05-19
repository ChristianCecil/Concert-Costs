export type GeocodeResult = {
  latitude: number;
  longitude: number;
  displayName: string;
};

export function buildVenueQuery(venue: string, city: string, state: string): string {
  return [venue.trim(), city.trim(), state.trim(), "USA"].filter(Boolean).join(", ");
}

import { setOptions, importLibrary } from "@googlemaps/js-api-loader";

let initialized = false;
let placesPromise: Promise<google.maps.PlacesLibrary> | null = null;

export function loadPlaces(): Promise<google.maps.PlacesLibrary> {
  if (!initialized) {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "",
      v: "weekly",
      libraries: ["places"],
    });
    initialized = true;
  }
  if (!placesPromise) placesPromise = importLibrary("places");
  return placesPromise;
}

export type ParsedAddress = {
  line1: string;
  city: string;
  state: string;
  zip: string;
  lat?: number;
  lng?: number;
  placeId?: string;
};

export function parsePlace(place: google.maps.places.Place): ParsedAddress | null {
  const components = place.addressComponents ?? [];
  const get = (type: string) =>
    components.find((c) => c.types.includes(type))?.shortText ?? "";
  const streetNumber = get("street_number");
  const route = get("route");
  const city = get("locality") || get("sublocality") || get("postal_town");
  const state = get("administrative_area_level_1");
  const zip = get("postal_code");
  if (!streetNumber || !route || !city || !state || !zip) return null;
  const loc = place.location;
  return {
    line1: `${streetNumber} ${route}`,
    city,
    state,
    zip,
    lat: loc ? loc.lat() : undefined,
    lng: loc ? loc.lng() : undefined,
    placeId: place.id ?? undefined,
  };
}

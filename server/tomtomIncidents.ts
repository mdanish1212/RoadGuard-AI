import { ENV } from "./_core/env";
import { isWithinPakistanOperationalExtent } from "./liveContext";

type TomTomIncidentResponse = {
  incidents?: Array<{
    type?: string;
    geometry?: { coordinates?: [number, number] };
    properties?: {
      id?: string;
      iconCategory?: number;
      magnitudeOfDelay?: number;
      events?: Array<{ description?: string; code?: number; iconCategory?: number }>;
      startTime?: string;
      endTime?: string;
      from?: string;
      to?: string;
      length?: number;
    };
  }>;
};

export type PakistanIncidentContext = {
  source: "TomTom Traffic Incidents";
  sourceStatus: "live" | "unavailable";
  fetchedAt: string;
  unavailableReason?: string;
  location: { label: string; latitude: number; longitude: number };
  query: {
    bbox: [number, number, number, number];
    scope: "selected-location";
    coverageNote: string;
  };
  incidents: Array<{
    providerId: string | null;
    category: number | null;
    delaySeconds: number | null;
    description: string;
    from: string | null;
    to: string | null;
    latitude: number | null;
    longitude: number | null;
    startTime: string | null;
    endTime: string | null;
  }>;
};

type CachedIncidentContext = { expiresAt: number; value: PakistanIncidentContext };
const incidentCache = new Map<string, CachedIncidentContext>();
const CACHE_TTL_MS = 2 * 60 * 1000;
const QUERY_LATITUDE_SPAN = 0.12;
const QUERY_LONGITUDE_SPAN = 0.16;

function round(value: number) {
  return Number(value.toFixed(5));
}

export function getPakistanIncidentQueryBounds(latitude: number, longitude: number): [number, number, number, number] {
  if (!isWithinPakistanOperationalExtent(latitude, longitude)) {
    throw new Error("RoadGuard incident context currently accepts coordinates within the Pakistan operational extent only.");
  }

  const minLongitude = Math.max(60.8, longitude - QUERY_LONGITUDE_SPAN);
  const minLatitude = Math.max(23.2, latitude - QUERY_LATITUDE_SPAN);
  const maxLongitude = Math.min(77.9, longitude + QUERY_LONGITUDE_SPAN);
  const maxLatitude = Math.min(37.2, latitude + QUERY_LATITUDE_SPAN);
  return [round(minLongitude), round(minLatitude), round(maxLongitude), round(maxLatitude)];
}

export function normalizeTomTomIncidents(incidents: TomTomIncidentResponse["incidents"] = []): PakistanIncidentContext["incidents"] {
  return incidents.slice(0, 50).map(incident => {
    const properties = incident.properties ?? {};
    const coordinates = incident.geometry?.coordinates;
    const event = properties.events?.find(item => item.description) ?? properties.events?.[0];
    return {
      providerId: properties.id ?? null,
      category: event?.iconCategory ?? properties.iconCategory ?? null,
      delaySeconds: properties.magnitudeOfDelay ?? null,
      description: event?.description?.trim() || "Provider-reported traffic incident",
      from: properties.from?.trim() || null,
      to: properties.to?.trim() || null,
      latitude: Array.isArray(coordinates) && Number.isFinite(coordinates[1]) ? coordinates[1] : null,
      longitude: Array.isArray(coordinates) && Number.isFinite(coordinates[0]) ? coordinates[0] : null,
      startTime: properties.startTime ?? null,
      endTime: properties.endTime ?? null,
    };
  });
}

export async function fetchPakistanIncidentContext(input: { latitude: number; longitude: number; label?: string }): Promise<PakistanIncidentContext> {
  const bbox = getPakistanIncidentQueryBounds(input.latitude, input.longitude);
  const unavailable = (reason: string): PakistanIncidentContext => ({
    source: "TomTom Traffic Incidents",
    sourceStatus: "unavailable",
    fetchedAt: new Date().toISOString(),
    unavailableReason: reason,
    location: { label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`, latitude: input.latitude, longitude: input.longitude },
    query: { bbox, scope: "selected-location", coverageNote: "TomTom incident context is currently unavailable for this selected area. This does not establish nationwide incident completeness." },
    incidents: [],
  });
  if (!ENV.tomtomApiKey) return unavailable("TomTom is not configured in this deployment.");
  const cacheKey = `${input.latitude.toFixed(3)}:${input.longitude.toFixed(3)}`;
  const cached = incidentCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const url = new URL("https://api.tomtom.com/traffic/services/5/incidentDetails");
  url.searchParams.set("key", ENV.tomtomApiKey);
  url.searchParams.set("bbox", bbox.join(","));
  url.searchParams.set("timeValidityFilter", "present");
  url.searchParams.set("language", "en-GB");
  let payload: TomTomIncidentResponse;
  try {
    const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12_000) });
    if (!response.ok) return unavailable(`TomTom returned ${response.status} for this selected-area query.`);
    payload = (await response.json()) as TomTomIncidentResponse;
  } catch {
    return unavailable("TomTom could not be reached for this selected-area query.");
  }
  const value: PakistanIncidentContext = {
    source: "TomTom Traffic Incidents",
    sourceStatus: "live",
    fetchedAt: new Date().toISOString(),
    location: {
      label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`,
      latitude: input.latitude,
      longitude: input.longitude,
    },
    query: {
      bbox,
      scope: "selected-location",
      coverageNote: "This provider response covers only the queried area around the selected Pakistan location. It does not establish nationwide incident completeness.",
    },
    incidents: normalizeTomTomIncidents(payload.incidents),
  };
  incidentCache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

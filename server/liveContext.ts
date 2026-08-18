import { PAKISTAN_REFERENCE_LOCATIONS, type PakistanReferenceLocation } from "../shared/pakistanCoverage";

export type PakistanLocation = PakistanReferenceLocation;
export { PAKISTAN_REFERENCE_LOCATIONS };

type OpenMeteoCurrent = {
  time: string;
  temperature_2m: number;
  apparent_temperature: number;
  precipitation: number;
  rain: number;
  weather_code: number;
  wind_speed_10m: number;
};

type OpenMeteoResponse = {
  timezone: string;
  current?: OpenMeteoCurrent;
};

function isCompleteCurrentObservation(value: unknown): value is OpenMeteoCurrent {
  if (!value || typeof value !== "object") return false;
  const current = value as Record<string, unknown>;
  return typeof current.time === "string" && [
    "temperature_2m",
    "apparent_temperature",
    "precipitation",
    "rain",
    "weather_code",
    "wind_speed_10m",
  ].every((field) => typeof current[field] === "number" && Number.isFinite(current[field]));
}

export type LiveContext = {
  source: "Open-Meteo";
  sourceStatus: "live";
  fetchedAt: string;
  observedAt: string;
  timezone: string;
  location: { label: string; latitude: number; longitude: number };
  weather: {
    temperatureC: number;
    apparentTemperatureC: number;
    precipitationMm: number;
    rainMm: number;
    windSpeedKph: number;
    weatherCode: number;
    summary: string;
  };
  weatherExposureIndex: number;
  exposureBand: "Low" | "Moderate" | "Elevated" | "High";
  factors: Array<{ label: string; value: number; description: string; tone: "cyan" | "amber" | "coral" }>;
  advisory: string;
};

type CachedContext = { expiresAt: number; value: LiveContext };
const contextCache = new Map<string, CachedContext>();
const CACHE_TTL_MS = 5 * 60 * 1000;

export function isWithinPakistanOperationalExtent(latitude: number, longitude: number) {
  return latitude >= 23.2 && latitude <= 37.2 && longitude >= 60.8 && longitude <= 77.9;
}

export function describeWeatherCode(code: number) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Cloud cover";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather observation";
}

export function calculateWeatherExposure(current: OpenMeteoCurrent) {
  const precipitationContribution = Math.min(48, current.precipitation * 12 + current.rain * 7);
  const windContribution = Math.min(22, Math.max(0, current.wind_speed_10m - 18) * 0.9);
  const heatContribution = Math.min(24, Math.max(0, current.apparent_temperature - 32) * 2);
  const weatherCodeContribution = [95, 96, 99].includes(current.weather_code)
    ? 20
    : [61, 63, 65, 66, 67, 80, 81, 82].includes(current.weather_code)
      ? 10
      : [45, 48].includes(current.weather_code)
        ? 8
        : 0;
  const score = Math.round(Math.min(100, 8 + precipitationContribution + windContribution + heatContribution + weatherCodeContribution));
  const exposureBand: LiveContext["exposureBand"] = score >= 70 ? "High" : score >= 45 ? "Elevated" : score >= 25 ? "Moderate" : "Low";
  return { score, exposureBand, precipitationContribution, windContribution, heatContribution };
}

export async function fetchLivePakistanContext(input: { latitude: number; longitude: number; label?: string }): Promise<LiveContext> {
  if (!isWithinPakistanOperationalExtent(input.latitude, input.longitude)) {
    throw new Error("RoadGuard live context currently accepts coordinates within the Pakistan operational extent only.");
  }

  const key = `${input.latitude.toFixed(3)}:${input.longitude.toFixed(3)}`;
  const cached = contextCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const params = new URLSearchParams({
    latitude: String(input.latitude),
    longitude: String(input.longitude),
    current: "temperature_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m",
    timezone: "Asia/Karachi",
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`Live weather source returned ${response.status}.`);
  const payload = (await response.json()) as OpenMeteoResponse;
  if (!isCompleteCurrentObservation(payload.current)) {
    throw new Error("Live weather source returned an incomplete current observation.");
  }

  const current = payload.current;
  const exposure = calculateWeatherExposure(current);
  const value: LiveContext = {
    source: "Open-Meteo",
    sourceStatus: "live",
    fetchedAt: new Date().toISOString(),
    observedAt: current.time,
    timezone: payload.timezone || "Asia/Karachi",
    location: {
      label: input.label?.trim() || `${input.latitude.toFixed(4)}, ${input.longitude.toFixed(4)}`,
      latitude: input.latitude,
      longitude: input.longitude,
    },
    weather: {
      temperatureC: current.temperature_2m,
      apparentTemperatureC: current.apparent_temperature,
      precipitationMm: current.precipitation,
      rainMm: current.rain,
      windSpeedKph: current.wind_speed_10m,
      weatherCode: current.weather_code,
      summary: describeWeatherCode(current.weather_code),
    },
    weatherExposureIndex: exposure.score,
    exposureBand: exposure.exposureBand,
    factors: [
      { label: "Precipitation", value: Math.round((exposure.precipitationContribution / 48) * 100), description: `${current.precipitation.toFixed(1)} mm current`, tone: current.precipitation > 0 ? "coral" : "cyan" },
      { label: "Wind speed", value: Math.round((exposure.windContribution / 22) * 100), description: `${current.wind_speed_10m.toFixed(1)} km/h`, tone: current.wind_speed_10m >= 28 ? "amber" : "cyan" },
      { label: "Apparent heat", value: Math.round((exposure.heatContribution / 24) * 100), description: `${current.apparent_temperature.toFixed(1)} °C`, tone: current.apparent_temperature >= 38 ? "amber" : "cyan" },
    ],
    advisory: "This is a transparent rules-based weather exposure index from live conditions. It is not a validated crash-prediction model or incident feed.",
  };
  contextCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
}

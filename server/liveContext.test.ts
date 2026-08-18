import { describe, expect, it } from "vitest";
import { calculateWeatherExposure, describeWeatherCode, isWithinPakistanOperationalExtent } from "./liveContext";

describe("Pakistan live-context rules", () => {
  it("accepts Islamabad and rejects coordinates outside the Pakistan operational extent", () => {
    expect(isWithinPakistanOperationalExtent(33.6844, 73.0479)).toBe(true);
    expect(isWithinPakistanOperationalExtent(40.7128, -74.006)).toBe(false);
  });

  it("labels WMO rain and computes a higher weather exposure under wet, windy, hot conditions", () => {
    const calm = calculateWeatherExposure({ time: "2026-08-15T12:00", temperature_2m: 28, apparent_temperature: 30, precipitation: 0, rain: 0, weather_code: 0, wind_speed_10m: 8 });
    const adverse = calculateWeatherExposure({ time: "2026-08-15T12:00", temperature_2m: 34, apparent_temperature: 41, precipitation: 3.2, rain: 2.6, weather_code: 63, wind_speed_10m: 36 });
    expect(describeWeatherCode(63)).toBe("Rain");
    expect(adverse.score).toBeGreaterThan(calm.score);
    expect(adverse.exposureBand).toBe("High");
  });
});

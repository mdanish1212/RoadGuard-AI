import { afterEach, describe, expect, it, vi } from "vitest";
import { getPakistanIncidentQueryBounds, normalizeTomTomIncidents } from "./tomtomIncidents";

describe("TomTom Pakistan incident context", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("creates a bounded local query around a Pakistan location and rejects out-of-country coordinates", () => {
    expect(getPakistanIncidentQueryBounds(33.6844, 73.0479)).toEqual([72.8879, 33.5644, 73.2079, 33.8044]);
    expect(() => getPakistanIncidentQueryBounds(40.7128, -74.006)).toThrow(/Pakistan operational extent/);
  });

  it("normalizes provider incidents without creating a risk score or a nationwide coverage claim", () => {
    const incidents = normalizeTomTomIncidents([
      {
        geometry: { coordinates: [73.01, 33.69] },
        properties: {
          id: "provider-123",
          magnitudeOfDelay: 180,
          from: "Zero Point",
          to: "Faizabad",
          events: [{ description: "Road works", iconCategory: 8 }],
        },
      },
    ]);

    expect(incidents).toEqual([{ providerId: "provider-123", category: 8, delaySeconds: 180, description: "Road works", from: "Zero Point", to: "Faizabad", latitude: 33.69, longitude: 73.01, startTime: null, endTime: null }]);
  });

  it("returns a typed unavailable response rather than throwing when the deployment has no TomTom key", async () => {
    vi.stubEnv("TOMTOM_API_KEY", "");
    vi.resetModules();
    const { fetchPakistanIncidentContext } = await import("./tomtomIncidents");

    await expect(fetchPakistanIncidentContext({ latitude: 33.6844, longitude: 73.0479, label: "Islamabad" })).resolves.toMatchObject({
      source: "TomTom Traffic Incidents",
      sourceStatus: "unavailable",
      incidents: [],
      unavailableReason: expect.stringMatching(/not configured/i),
    });
  });
});

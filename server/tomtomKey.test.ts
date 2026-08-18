import { describe, expect, it } from "vitest";

describe("TomTom Traffic Incidents credential", () => {
  it("retrieves a current incident response for an Islamabad coverage box", async () => {
    const key = process.env.TOMTOM_API_KEY;
    expect(key, "TOMTOM_API_KEY must be configured").toBeTruthy();

    const url = new URL("https://api.tomtom.com/traffic/services/5/incidentDetails");
    url.searchParams.set("key", key ?? "");
    url.searchParams.set("bbox", "72.75,33.62,73.25,33.86");
    url.searchParams.set("timeValidityFilter", "present");
    url.searchParams.set("language", "en-GB");

    const response = await fetch(url);
    expect(response.ok, `TomTom incident request returned ${response.status}`).toBe(true);

    const payload = (await response.json()) as { incidents?: unknown[] };
    expect(Array.isArray(payload.incidents)).toBe(true);
  }, 20_000);
});

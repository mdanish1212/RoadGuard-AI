import { describe, expect, it } from "vitest";

describe("Google Maps JavaScript API credential", () => {
  it("loads the Maps JavaScript bootstrap for the configured key", async () => {
    const key = process.env.VITE_GOOGLE_MAPS_API_KEY;
    expect(key, "VITE_GOOGLE_MAPS_API_KEY must be configured").toBeTruthy();

    const response = await fetch(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key ?? "")}&v=weekly&libraries=geometry`);
    const script = await response.text();

    expect(response.ok, script.slice(0, 240)).toBe(true);
    expect(script).toContain("google.maps");
  }, 20_000);
});

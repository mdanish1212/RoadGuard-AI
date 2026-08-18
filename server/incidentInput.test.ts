import { describe, expect, it } from "vitest";
import { createIncidentReportInput } from "./incidentInput";

describe("createIncidentReportInput", () => {
  it("accepts a bounded Pakistan operator report", () => {
    const result = createIncidentReportInput.safeParse({
      corridorCode: "M2-ISB-LHR",
      locationLabel: "Islamabad–Lahore Motorway, Salt Range",
      latitude: 32.739,
      longitude: 72.886,
      category: "hazard",
      severity: "high",
      summary: "Operator observed standing water near the southbound carriageway.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects reports outside the configured Pakistan operational extent", () => {
    const result = createIncidentReportInput.safeParse({
      locationLabel: "Outside coverage",
      latitude: 40,
      longitude: 72,
      category: "collision",
      severity: "moderate",
      summary: "This report must not be accepted by the Pakistan deployment.",
    });
    expect(result.success).toBe(false);
  });
});

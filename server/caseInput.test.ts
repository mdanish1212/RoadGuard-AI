import { describe, expect, it } from "vitest";
import { createEscalationCaseInput } from "./caseInput";

describe("createEscalationCaseInput", () => {
  const validCase = {
    locationLabel: "Islamabad, Pakistan",
    latitude: 33.6844,
    longitude: 73.0479,
    priority: "watch" as const,
    summary: "Current weather context requires a documented operational review.",
  };

  it("accepts an operational review within the Pakistan coverage boundary", () => {
    expect(createEscalationCaseInput.safeParse(validCase).success).toBe(true);
  });

  it("rejects a coordinate outside the Pakistan coverage boundary", () => {
    expect(createEscalationCaseInput.safeParse({ ...validCase, latitude: 41.0082 }).success).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { filterPakistanReferenceCorridors, filterPakistanReferenceLocations } from "../shared/pakistanCoverage";

describe("Pakistan-wide coverage reference filters", () => {
  it("limits city options to the chosen province", () => {
    expect(filterPakistanReferenceLocations("Punjab").map(location => location.name)).toEqual(["Lahore", "Multan", "Faisalabad"]);
  });

  it("limits corridors by province and city without representing a model result", () => {
    const corridors = filterPakistanReferenceCorridors({ province: "Punjab", city: "Lahore" });
    expect(corridors).toHaveLength(1);
    expect(corridors[0]).toMatchObject({ code: "PK-LHE-BS", city: "Lahore", province: "Punjab" });
  });
});

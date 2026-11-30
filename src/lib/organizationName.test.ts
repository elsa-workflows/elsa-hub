import { describe, expect, it } from "vitest";
import { normalizeOrganizationName } from "./organizationName";

describe("shared organization name validation", () => {
  it("trims surrounding whitespace", () => {
    expect(normalizeOrganizationName(" \tMettler Toledo SWDC-CH\n ")).toBe("Mettler Toledo SWDC-CH");
  });
  it.each(["", " ", "\t\n"])("rejects blank input %j", (name) => {
    expect(() => normalizeOrganizationName(name)).toThrow("Organization name cannot be blank.");
  });
});
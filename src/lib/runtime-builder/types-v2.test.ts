import { describe, expect, it } from "vitest";
import { DEFAULT_PACKAGE_SOURCES } from "./types-v2";

describe("DEFAULT_PACKAGE_SOURCES", () => {
  it("keeps nuget.org as the stable source and points the elsa-myget preset at feedz.io preview builds", () => {
    expect(DEFAULT_PACKAGE_SOURCES).toEqual([
      {
        id: "nuget-org",
        name: "nuget.org",
        url: "https://api.nuget.org/v3/index.json",
        protocol: "nuget-v3",
        authMode: "none",
        enabled: true,
      },
      {
        id: "elsa-myget",
        name: "Elsa 3 preview builds (feedz.io)",
        url: "https://f.feedz.io/elsa-workflows/elsa-3/nuget/index.json",
        protocol: "nuget-v3",
        authMode: "none",
        enabled: false,
      },
    ]);
  });
});

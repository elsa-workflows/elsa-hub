import { describe, expect, it } from "vitest";
import {
  APPS_IMAGES,
  COMMUNITY_IMAGES,
  ELSA_COMMUNITY_COMBINED_DOCKER_NOTE,
  ELSA_COMMUNITY_COMBINED_DOCKER_TAG,
  ELSA_COMMUNITY_DOCKER_MINOR_TAG,
  ELSA_COMMUNITY_DOCKER_TAG,
  ELSA_DOCKER_PULL_COMMAND,
  ELSA_DOCKER_QUICKSTART_NOTE,
  ELSA_DOCKER_RUN_COMMAND,
  ELSA_DOCKER_SERVER_PULL_COMMAND,
  ELSA_DOCKER_VERSIONED_EXAMPLE,
} from "./canonicalSamples";

describe("Elsa Community Docker samples", () => {
  it("pins the Community server image to 3.11.0 and keeps the combined image on 3.10.3", () => {
    expect(COMMUNITY_IMAGES.server).toBe("elsaworkflows/elsa-server-v3");
    expect(COMMUNITY_IMAGES).not.toHaveProperty("studio");
    expect(COMMUNITY_IMAGES.combined).toBe("elsaworkflows/elsa-server-and-studio-v3");
    expect(ELSA_COMMUNITY_DOCKER_TAG).toBe("3.11.0");
    expect(ELSA_COMMUNITY_DOCKER_MINOR_TAG).toBe("3.11");
    // The combined 3.11.0 image doesn't include Elsa Studio (3.11.0 release notes, Known issues).
    expect(ELSA_COMMUNITY_COMBINED_DOCKER_TAG).toBe("3.10.3");
    expect(ELSA_DOCKER_PULL_COMMAND).toContain(`${COMMUNITY_IMAGES.combined}:3.10.3`);
    expect(ELSA_DOCKER_RUN_COMMAND).toContain(`${COMMUNITY_IMAGES.combined}:3.10.3`);
    expect(ELSA_DOCKER_PULL_COMMAND).not.toContain(`${COMMUNITY_IMAGES.combined}:3.11.0`);
    expect(ELSA_DOCKER_RUN_COMMAND).not.toContain(`${COMMUNITY_IMAGES.combined}:3.11.0`);
    expect(ELSA_DOCKER_SERVER_PULL_COMMAND).toContain(`${COMMUNITY_IMAGES.server}:3.11.0`);
    expect(ELSA_DOCKER_VERSIONED_EXAMPLE).toContain(`${COMMUNITY_IMAGES.server}:3.11.0`);
    expect(ELSA_DOCKER_VERSIONED_EXAMPLE).toContain(`${COMMUNITY_IMAGES.combined}:3.10.3`);
    expect(ELSA_DOCKER_VERSIONED_EXAMPLE).not.toContain(`${COMMUNITY_IMAGES.combined}:3.11`);
    expect(ELSA_DOCKER_VERSIONED_EXAMPLE).not.toContain("elsa-studio-v3");
    expect(ELSA_DOCKER_PULL_COMMAND).not.toContain(":latest");
  });

  it("explains why the combined quickstart stays on 3.10.3", () => {
    expect(ELSA_DOCKER_QUICKSTART_NOTE).toContain(`${COMMUNITY_IMAGES.combined}:3.10.3`);
    expect(ELSA_DOCKER_QUICKSTART_NOTE).toContain(ELSA_COMMUNITY_COMBINED_DOCKER_NOTE);
    expect(ELSA_COMMUNITY_COMBINED_DOCKER_NOTE).toContain("doesn't include Elsa Studio");
    expect(ELSA_COMMUNITY_COMBINED_DOCKER_NOTE).toContain("Until 3.11.1");
  });

  it("leaves Apps aliases distinct from Community image names", () => {
    expect(APPS_IMAGES.server).toBe("elsaworkflows/elsa-server");
    expect(APPS_IMAGES.studio).toBe("elsaworkflows/elsa-studio");
    expect(APPS_IMAGES.server).not.toBe(COMMUNITY_IMAGES.server);
  });
});

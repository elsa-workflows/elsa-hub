// Canonical Elsa samples shared across the public site.
// Source of truth: https://github.com/elsa-workflows/elsa-core/tree/3.10.1
// Community Docker images: Docker Hub elsaworkflows/*-v3, pinned to ELSA_COMMUNITY_DOCKER_TAG.
//
// Do not duplicate these strings inline. Import from here so the homepage
// and get-started docs stay in lockstep with the release branch.

// Embedding Elsa in a .NET host.
// Source paths (tag 3.10.1):
//   src/modules/Elsa/Extensions/DependencyInjectionExtensions.cs:18   -> AddElsa
//   src/modules/Elsa.Workflows.Core/Extensions/ModuleExtensions.cs:11 -> UseWorkflows
//   src/modules/Elsa.Http/Extensions/ModuleExtensions.cs:15           -> UseHttp
//   src/modules/Elsa.Scheduling/Extensions/ModuleExtensions.cs:18     -> UseScheduling
//   src/apps/Elsa.Server.Web/Program.cs                               -> integrated module configuration
export const ELSA_EMBED_SNIPPET = `// Program.cs — embed Elsa in your .NET app
services.AddElsa(elsa =>
{
    elsa.UseWorkflows();
    elsa.UseHttp();
    elsa.UseScheduling();
});`;

// Canonical container registries.
// Elsa Community images are public on Docker Hub (no login). Elsa Runtime paid
// images ship from a private Azure Container Registry and require `docker login`.
/** Docker Hub namespace shared by the Elsa 3 Community images and the separate Apps aliases. */
export const DOCKER_HUB_NAMESPACE = "elsaworkflows";
export const PAID_REGISTRY = "valenceruntimeimages.azurecr.io";

export const PAID_REGISTRY_LOGIN_COMMAND = `docker login ${PAID_REGISTRY}`;

/** Published Community server image tag (elsa-server-v3), tracked independently of NuGet. */
export const ELSA_COMMUNITY_DOCKER_TAG = "3.11.0";

/** Floating Community minor tag. Moves when a newer patch on this line ships. */
export const ELSA_COMMUNITY_DOCKER_MINOR_TAG = ELSA_COMMUNITY_DOCKER_TAG.split(".").slice(0, 2).join(".");

/**
 * Combined Community image tag (elsa-server-and-studio-v3).
 *
 * The 3.11.0 combined image (sha256:bcb30b20) doesn't include Elsa Studio.
 * The 3.11.0 release notes say: until 3.11.1, pin the combined image to
 * 3.10.3, or run elsa-server-v3:3.11.0 and elsa-studio-v3:3.11.0 separately.
 * The combined image's 3.11 and latest tags point back to the 3.10.3 image.
 * Move this to 3.11.1 once the fixed combined image is published.
 * Source: https://github.com/elsa-workflows/elsa-core/releases/tag/3.11.0 (Known issues)
 */
export const ELSA_COMMUNITY_COMBINED_DOCKER_TAG = "3.10.3";

/**
 * Elsa 3 Community images (source-built reference hosts on Docker Hub).
 * elsa-studio-v3 is not listed: at 3.9.0 it ran Elsa.ModularServer.Web (a
 * second full server), not a standalone designer. The 3.10.3 Community
 * publish is elsaworkflows/elsa-server-v3 and
 * elsaworkflows/elsa-server-and-studio-v3 only, so the Community path still
 * documents Combined and Server.
 */
export const COMMUNITY_IMAGES = {
  server: `${DOCKER_HUB_NAMESPACE}/elsa-server-v3`,
  combined: `${DOCKER_HUB_NAMESPACE}/elsa-server-and-studio-v3`,
} as const;

/**
 * Elsa Apps aliases on Docker Hub. Separate product from Community images;
 * they did not change with the Community move to the *-v3 images.
 */
export const APPS_IMAGES = {
  server: `${DOCKER_HUB_NAMESPACE}/elsa-server`,
  studio: `${DOCKER_HUB_NAMESPACE}/elsa-studio`,
} as const;

export const PAID_IMAGES = {
  server: `${PAID_REGISTRY}/runtime-server`,
  studio: `${PAID_REGISTRY}/runtime-studio`,
  combined: `${PAID_REGISTRY}/runtime-combined`,
} as const;

// Combined single-container quick start (Community, public, login-free).
export const ELSA_DOCKER_PULL_COMMAND = `docker pull ${COMMUNITY_IMAGES.combined}:${ELSA_COMMUNITY_COMBINED_DOCKER_TAG}`;

export const ELSA_DOCKER_RUN_COMMAND = `docker run -it \\
  -e ASPNETCORE_ENVIRONMENT=Development \\
  -e HTTP_PORTS=8080 \\
  -e HTTP__BASEURL=http://localhost:13000 \\
  -p 13000:8080 \\
  ${COMMUNITY_IMAGES.combined}:${ELSA_COMMUNITY_COMBINED_DOCKER_TAG}`;

export const ELSA_DOCKER_QUICKSTART = `${ELSA_DOCKER_PULL_COMMAND}\n${ELSA_DOCKER_RUN_COMMAND}`;

/**
 * Visitor-facing note on why the combined Community snippets stay on 3.10.3.
 */
export const ELSA_COMMUNITY_COMBINED_DOCKER_NOTE =
  `The combined ${COMMUNITY_IMAGES.combined}:${ELSA_COMMUNITY_DOCKER_TAG} image doesn't include Elsa Studio. ` +
  `Until 3.11.1, use the combined image at ${ELSA_COMMUNITY_COMBINED_DOCKER_TAG}, or run ${COMMUNITY_IMAGES.server}:${ELSA_COMMUNITY_DOCKER_TAG} and ${DOCKER_HUB_NAMESPACE}/elsa-studio-v3:${ELSA_COMMUNITY_DOCKER_TAG} separately.`;

export const ELSA_DOCKER_QUICKSTART_NOTE =
  `Community image: ${COMMUNITY_IMAGES.combined}:${ELSA_COMMUNITY_COMBINED_DOCKER_TAG} on Docker Hub. ` +
  ELSA_COMMUNITY_COMBINED_DOCKER_NOTE;

// Standalone Server (Community).
export const ELSA_DOCKER_SERVER_PULL_COMMAND = `docker pull ${COMMUNITY_IMAGES.server}:${ELSA_COMMUNITY_DOCKER_TAG}`;

export const ELSA_DOCKER_SERVER_RUN_COMMAND = `docker run -it \\
  -e ASPNETCORE_ENVIRONMENT=Development \\
  -e HTTP_PORTS=8080 \\
  -e HTTP__BASEURL=http://localhost:13000 \\
  -p 13000:8080 \\
  --name elsa-server \\
  ${COMMUNITY_IMAGES.server}:${ELSA_COMMUNITY_DOCKER_TAG}`;

// Pinning examples. Prefer X.Y.Z in copy-paste snippets; X.Y is the floating minor.
export const ELSA_DOCKER_VERSIONED_EXAMPLE = `# Pin a release (preferred)
docker pull ${COMMUNITY_IMAGES.server}:${ELSA_COMMUNITY_DOCKER_TAG}

# Combined image: stay on ${ELSA_COMMUNITY_COMBINED_DOCKER_TAG} until 3.11.1 (the ${ELSA_COMMUNITY_DOCKER_TAG} combined image has no Studio)
docker pull ${COMMUNITY_IMAGES.combined}:${ELSA_COMMUNITY_COMBINED_DOCKER_TAG}

# Follow the ${ELSA_COMMUNITY_DOCKER_MINOR_TAG} minor of the server image (moves when a newer ${ELSA_COMMUNITY_DOCKER_MINOR_TAG}.x ships)
docker pull ${COMMUNITY_IMAGES.server}:${ELSA_COMMUNITY_DOCKER_MINOR_TAG}`;

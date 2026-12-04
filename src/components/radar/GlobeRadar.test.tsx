import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ElsaUsageLocation } from "@/data/elsaUsageLocations";

const { globeBehavior, webglState } = vi.hoisted(() => ({
  globeBehavior: { mode: "ok" as "ok" | "throw" },
  webglState: { supported: true },
}));

vi.mock("@/lib/webgl", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/webgl")>();
  return {
    ...actual,
    isWebGLSupported: () => webglState.supported,
  };
});

vi.mock("react-globe.gl", () => ({
  default: function MockGlobe() {
    if (globeBehavior.mode === "throw") {
      throw new Error("THREE.WebGLRenderer: Error creating WebGL context.");
    }
    return <div data-testid="mock-webgl-globe">3D Globe</div>;
  },
}));

import { GlobeRadar } from "./GlobeRadar";

const sampleLocations: ElsaUsageLocation[] = [
  {
    id: "loc-1",
    latitude: 59.91,
    longitude: 10.75,
    city: "Oslo",
    country: "Norway",
    region: "Europe",
    anonymous: false,
    companyName: "Nordic Flow",
    industry: "SaaS",
  },
  {
    id: "loc-2",
    latitude: 52.37,
    longitude: 4.89,
    city: "Amsterdam",
    country: "Netherlands",
    region: "Europe",
    anonymous: true,
  },
];

describe("GlobeRadar WebGL resilience", () => {
  beforeEach(() => {
    webglState.supported = true;
    globeBehavior.mode = "ok";
  });

  it("renders the accessible fallback list without crashing when WebGL is unavailable", () => {
    webglState.supported = false;
    const onSelect = vi.fn();

    render(<GlobeRadar locations={sampleLocations} onSelect={onSelect} selectedId={null} />);

    expect(screen.getByText(/3D globe view is unavailable in this browser/i)).toBeInTheDocument();
    expect(screen.queryByTestId("mock-webgl-globe")).not.toBeInTheDocument();

    const btn = screen.getByRole("button", { name: /Nordic Flow/i });
    fireEvent.click(btn);
    expect(onSelect).toHaveBeenCalledWith(sampleLocations[0]);
  });

  it("isolates WebGL runtime errors in an error boundary and falls back to the list", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    globeBehavior.mode = "throw";

    render(<GlobeRadar locations={sampleLocations} onSelect={vi.fn()} selectedId={null} />);

    expect(
      await screen.findByText(/3D globe view is unavailable in this browser/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Nordic Flow/i)).toBeInTheDocument();

    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("preserves the 3D globe when WebGL is available", async () => {
    render(<GlobeRadar locations={sampleLocations} onSelect={vi.fn()} selectedId={null} />);

    expect(await screen.findByTestId("mock-webgl-globe")).toBeInTheDocument();
    expect(
      screen.queryByText(/3D globe view is unavailable in this browser/i),
    ).not.toBeInTheDocument();
  });
});

describe("isWebGLSupported", () => {
  it("returns false when canvas cannot create a WebGL context", async () => {
    const { isWebGLSupported } = await vi.importActual<typeof import("@/lib/webgl")>("@/lib/webgl");
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue(null);
    expect(isWebGLSupported()).toBe(false);
    getContextSpy.mockRestore();
  });

  it("returns true when canvas returns a WebGL context and releases it", async () => {
    const { isWebGLSupported } = await vi.importActual<typeof import("@/lib/webgl")>("@/lib/webgl");
    const loseContext = vi.fn();
    const hadWebGL = "WebGLRenderingContext" in window;
    if (!hadWebGL) {
      Object.defineProperty(window, "WebGLRenderingContext", { value: function () {}, configurable: true });
    }
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, "getContext")
      .mockReturnValue({
        getExtension: () => ({ loseContext }),
      } as unknown as RenderingContext);

    expect(isWebGLSupported()).toBe(true);
    expect(loseContext).toHaveBeenCalledTimes(1);

    getContextSpy.mockRestore();
    if (!hadWebGL) {
      delete (window as unknown as Record<string, unknown>).WebGLRenderingContext;
    }
  });
});
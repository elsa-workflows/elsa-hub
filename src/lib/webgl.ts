/**
 * Feature-detect WebGL support without leaking a rendering context.
 * Returns false in SSR, headless browsers without WebGL, or restricted GPUs.
 */
export function isWebGLSupported(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  if (!("WebGLRenderingContext" in window) && !("WebGL2RenderingContext" in window)) {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;

    const loseCtx = (gl as WebGLRenderingContext).getExtension?.("WEBGL_lose_context");
    loseCtx?.loseContext();
    return true;
  } catch {
    return false;
  }
}
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../StepPlayer";

export interface SceneViewportProps {
  title: string;
  descriptionMy: string;
  render3D: () => ReactNode;
  render2DFallback: () => ReactNode;
  mobileBreakpointPx?: number;
}

let cachedWebGLSupport: boolean | null = null;

function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const supported = Boolean(gl);
    if (gl && "getExtension" in gl) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    cachedWebGLSupport = supported;
    return supported;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

/**
 * Wraps every 3D scene with instant 2D SVG default + on-demand 3D WebGL launch,
 * mobile auto-downgrade (R10), reduced-motion respect (R9), and explicit GPU release
 * so Safari/WebKit never leaks WebGL contexts across chapters.
 */
export function SceneViewport({
  title,
  descriptionMy,
  render3D,
  render2DFallback,
  mobileBreakpointPx = 768,
}: SceneViewportProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth <= mobileBreakpointPx : false
  );
  const [hasWebGL] = useState<boolean>(detectWebGLSupport);
  const [enable3D, setEnable3D] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      setIsMobile(window.innerWidth <= mobileBreakpointPx);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobileBreakpointPx]);

  const autoDowngraded = isMobile || prefersReducedMotion || !hasWebGL;
  const show2D = !enable3D || autoDowngraded;

  return (
    <section className="scene-viewport card" aria-label={title}>
      <div className="scene-viewport-header">
        <div>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <p className="scene-desc">{descriptionMy}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={autoDowngraded}
          onClick={() => setEnable3D((prev) => !prev)}
          title={
            autoDowngraded
              ? "2D fallback active for mobile, reduced-motion, or non-WebGL"
              : "Toggle interactive 3D WebGL view on demand (keeps browser RAM low)"
          }
        >
          {autoDowngraded
            ? "2D Fallback Active"
            : show2D
              ? "Launch Interactive 3D"
              : "Switch to 2D (Free GPU)"}
        </button>
      </div>

      {show2D ? (
        <div data-testid="scene-fallback-view">{render2DFallback()}</div>
      ) : (
        <Suspense
          fallback={
            <div className="scene-loading">Loading 3D visualization...</div>
          }
        >
          {render3D()}
        </Suspense>
      )}
    </section>
  );
}

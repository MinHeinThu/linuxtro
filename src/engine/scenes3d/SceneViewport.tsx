import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../StepPlayer";

export interface SceneViewportProps {
  title: string;
  descriptionMy: string;
  render3D: () => ReactNode;
  render2DFallback: () => ReactNode;
  mobileBreakpointPx?: number;
}

function detectWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

/**
 * Wraps every 3D scene with mandatory 2D fallback, mobile auto-downgrade (R10),
 * reduced-motion respect (R9), and a text description for accessibility.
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
  const [force2D, setForce2D] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => {
      setIsMobile(window.innerWidth <= mobileBreakpointPx);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobileBreakpointPx]);

  const autoDowngraded = isMobile || prefersReducedMotion || !hasWebGL;
  const show2D = force2D || autoDowngraded;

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
          onClick={() => setForce2D((prev) => !prev)}
          title={
            autoDowngraded
              ? "2D fallback active for mobile, reduced-motion, or non-WebGL"
              : "Switch between 3D and 2D fallback"
          }
        >
          {show2D ? "2D Fallback Active" : "View: 3D (Switch to 2D)"}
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

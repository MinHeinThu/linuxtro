import { useEffect, useRef, type ComponentProps } from "react";
import { Canvas } from "@react-three/fiber";
import type * as THREE from "three";

type SafeCanvasProps = ComponentProps<typeof Canvas>;

/**
 * Safari/WebKit-safe Three.js Canvas wrapper:
 * - Caps DPR at 1 (prevents 4x-9x Retina Metal GPU framebuffer spikes)
 * - Uses frameloop="demand" (zero idle 60/120fps GPU burn)
 * - Explicitly disposes WebGLRenderer and releases the WebGL context on unmount
 */
export function SafeCanvas({
  dpr = 1,
  frameloop = "demand",
  gl,
  onCreated,
  ...rest
}: SafeCanvasProps) {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  useEffect(() => {
    return () => {
      const renderer = rendererRef.current;
      rendererRef.current = null;
      if (renderer) {
        try {
          renderer.dispose();
          renderer.forceContextLoss();
        } catch {
          // ignore disposal errors on already-lost contexts
        }
      }
    };
  }, []);

  const mergedGl =
    typeof gl === "object" && gl !== null && !("render" in gl)
      ? {
          antialias: false,
          powerPreference: "low-power" as const,
          preserveDrawingBuffer: false,
          ...gl,
        }
      : gl ?? {
          antialias: false,
          powerPreference: "low-power" as const,
          preserveDrawingBuffer: false,
        };

  return (
    <Canvas
      dpr={dpr}
      frameloop={frameloop}
      gl={mergedGl}
      onCreated={(state) => {
        rendererRef.current = state.gl;
        onCreated?.(state);
      }}
      {...rest}
    />
  );
}

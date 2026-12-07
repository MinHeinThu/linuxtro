import { SceneMeta, type Phase } from "../../schema";

/**
 * Authoritative metadata registry for all 2D and 3D scenes (§5.5).
 * Kept free of WebGL/DOM imports so Node validation scripts can import it directly.
 * Scenes are added here as engine/chapter implementations land (T1.5, Phase 2+).
 */
export const SCENE_REGISTRY: SceneMeta[] = [];

export function validateSceneRegistry(
  scenes: readonly SceneMeta[]
): Map<string, SceneMeta> {
  const map = new Map<string, SceneMeta>();
  for (const raw of scenes) {
    const parsed = SceneMeta.parse(raw);
    if (map.has(parsed.id)) {
      throw new Error(`Duplicate SceneMeta id in registry: "${parsed.id}"`);
    }
    map.set(parsed.id, parsed);
  }
  // Verify every 3D scene's fallbackSceneId resolves to a registered 2D scene
  for (const scene of map.values()) {
    if (scene.kind === "3d" && scene.fallbackSceneId) {
      const fb = map.get(scene.fallbackSceneId);
      if (!fb || fb.kind !== "2d") {
        throw new Error(
          `3D scene "${scene.id}" fallbackSceneId "${scene.fallbackSceneId}" must reference a registered 2D scene`
        );
      }
    }
  }
  return map;
}

export function getSceneMeta(
  id: string,
  scenes: readonly SceneMeta[] = SCENE_REGISTRY
): SceneMeta | undefined {
  return scenes.find((s) => s.id === id);
}

export function sceneSupportsPhases(
  scene: SceneMeta,
  phases: readonly Phase[]
): boolean {
  return phases.every((p) => scene.supportsPhases.includes(p));
}

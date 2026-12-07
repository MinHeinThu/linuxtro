import { describe, expect, it } from "vitest";
import {
  getSceneMeta,
  sceneSupportsPhases,
  validateSceneRegistry,
} from "../index";
import type { SceneMeta } from "../../../schema";

describe("SceneMeta registry", () => {
  it("validates a 3D scene paired with a registered 2D fallback", () => {
    const scenes: SceneMeta[] = [
      {
        id: "MountTheater",
        kind: "2d",
        chapter: 4,
        layers: ["shell", "syscall", "vfs", "user"],
        supportsPhases: ["shell-parse", "syscalls", "kernel-path", "state-diff"],
        descriptionMy: "Mount operation 2D animation",
      },
      {
        id: "DiskAnatomy3D",
        kind: "3d",
        chapter: 4,
        layers: ["kernel", "driver", "hardware"],
        supportsPhases: ["kernel-path"],
        descriptionMy: "Disk anatomy 3D layers",
        fallbackSceneId: "MountTheater",
      },
    ];

    const map = validateSceneRegistry(scenes);
    expect(map.size).toBe(2);
    const mt = getSceneMeta("MountTheater", scenes);
    expect(mt).toBeDefined();
    expect(sceneSupportsPhases(mt!, ["shell-parse", "kernel-path"])).toBe(true);
    expect(sceneSupportsPhases(mt!, ["evidence"])).toBe(false);
  });

  it("rejects 3D scene whose fallbackSceneId is not a registered 2D scene", () => {
    const invalid: SceneMeta[] = [
      {
        id: "Broken3D",
        kind: "3d",
        chapter: 1,
        layers: ["kernel"],
        supportsPhases: ["kernel-path"],
        descriptionMy: "Missing fallback",
        fallbackSceneId: "NonExistent2D",
      },
    ];

    expect(() => validateSceneRegistry(invalid)).toThrow(/fallbackSceneId/);
  });
});

import { useCallback, useEffect, useState, type RefObject } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export interface UseStepPlayerOptions {
  totalSteps: number;
  initialStep?: number;
  stepIndex?: number;
  onStepChange?: (nextIndex: number) => void;
  baseIntervalMs?: number;
  enableKeyboard?: boolean;
  containerRef?: RefObject<HTMLElement | null>;
}

export interface StepPlayerControls {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  slowMo: boolean;
  prefersReducedMotion: boolean;
  canPrev: boolean;
  canNext: boolean;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  goTo: (index: number) => void;
  setSpeed: (speed: number) => void;
  toggleSlowMo: () => void;
}

function clampStep(index: number, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  return Math.max(0, Math.min(totalSteps - 1, index));
}

/**
 * Shared playback controller for 2D scenes, 3D scenes, and TraceReplay (§6).
 */
export function useStepPlayer({
  totalSteps,
  initialStep = 0,
  stepIndex,
  onStepChange,
  baseIntervalMs = 1500,
  enableKeyboard = true,
  containerRef,
}: UseStepPlayerOptions): StepPlayerControls {
  const [uncontrolledStep, setUncontrolledStep] = useState(() =>
    clampStep(initialStep, totalSteps)
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [slowMo, setSlowMo] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  const isControlled = stepIndex !== undefined;
  const currentStep = clampStep(
    isControlled ? stepIndex : uncontrolledStep,
    totalSteps
  );

  const commitStep = useCallback(
    (nextIndex: number) => {
      const clamped = clampStep(nextIndex, totalSteps);
      if (!isControlled) {
        setUncontrolledStep(clamped);
      }
      onStepChange?.(clamped);
    },
    [isControlled, onStepChange, totalSteps]
  );

  const pause = useCallback(() => setIsPlaying(false), []);

  const play = useCallback(() => {
    if (totalSteps <= 1) return;
    if (currentStep >= totalSteps - 1) {
      commitStep(0);
    }
    setIsPlaying(true);
  }, [commitStep, currentStep, totalSteps]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const next = useCallback(() => {
    pause();
    commitStep(currentStep + 1);
  }, [commitStep, currentStep, pause]);

  const prev = useCallback(() => {
    pause();
    commitStep(currentStep - 1);
  }, [commitStep, currentStep, pause]);

  const reset = useCallback(() => {
    pause();
    commitStep(0);
  }, [commitStep, pause]);

  const goTo = useCallback(
    (index: number) => {
      pause();
      commitStep(index);
    },
    [commitStep, pause]
  );

  const toggleSlowMo = useCallback(() => {
    setSlowMo((prevSlow) => !prevSlow);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }

    const effectiveRate = slowMo ? 0.35 : speed;
    const delayMs = Math.max(250, Math.round(baseIntervalMs / effectiveRate));
    const id = window.setInterval(() => {
      if (currentStep + 1 >= totalSteps - 1) {
        commitStep(totalSteps - 1);
        setIsPlaying(false);
      } else {
        commitStep(currentStep + 1);
      }
    }, delayMs);

    return () => window.clearInterval(id);
  }, [baseIntervalMs, commitStep, currentStep, isPlaying, slowMo, speed, totalSteps]);

  useEffect(() => {
    if (!enableKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest?.(".dts-block"))
      ) {
        return;
      }

      const activePlayer = document.activeElement?.closest?.(".step-player");
      if (activePlayer && containerRef?.current && activePlayer !== containerRef.current) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(totalSteps - 1);
      } else if (e.key === "r" || e.key === "R") {
        reset();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [containerRef, enableKeyboard, goTo, next, prev, reset, totalSteps]);

  return {
    currentStep,
    totalSteps,
    isPlaying,
    speed,
    slowMo,
    prefersReducedMotion,
    canPrev: currentStep > 0,
    canNext: currentStep < totalSteps - 1,
    play,
    pause,
    togglePlay,
    next,
    prev,
    reset,
    goTo,
    setSpeed,
    toggleSlowMo,
  };
}

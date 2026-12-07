import type { CommandTrace, Layer, TraceStep } from "../../schema";

export interface ParsedStraceLine {
  lineNumber: number;
  raw: string;
  kind: "syscall" | "unrecognized";
  pid?: string;
  timestamp?: string;
  syscall?: string;
  args?: string;
  returnValue?: string;
  layer?: Layer;
}

const SYSCALL_LAYER_MAP: Record<string, Layer> = {
  execve: "syscall",
  clone: "kernel",
  clone3: "kernel",
  fork: "kernel",
  vfork: "kernel",
  wait4: "kernel",
  exit_group: "kernel",
  openat: "vfs",
  open: "vfs",
  stat: "vfs",
  lstat: "vfs",
  fstat: "vfs",
  newfstatat: "vfs",
  mount: "vfs",
  umount2: "vfs",
  mkdir: "vfs",
  unlink: "vfs",
  unlinkat: "vfs",
  link: "vfs",
  chmod: "vfs",
  read: "kernel",
  write: "kernel",
  pread64: "kernel",
  ioctl: "driver",
  brk: "kernel",
  mmap: "kernel",
  mprotect: "kernel",
  socket: "network",
  connect: "network",
  accept: "network",
  bind: "network",
  sendto: "network",
  recvfrom: "network",
};

const STRACE_LINE_RE =
  /^(?:\[pid\s+(\d+)\]\s+)?(?:(\d{2}:\d{2}:\d{2}(?:\.\d+)?)\s+)?([a-zA-Z0-9_]+)\((.*)\)\s+=\s+(.+)$/;

export function mapSyscallToLayer(syscall: string): Layer {
  return SYSCALL_LAYER_MAP[syscall] ?? "syscall";
}

/**
 * Parses `strace -f -tt` output without dropping unrecognized lines (§7.4).
 */
export function parseStraceOutput(rawText: string): ParsedStraceLine[] {
  const lines = rawText.split(/\r?\n/);
  const result: ParsedStraceLine[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    const m = trimmed.match(STRACE_LINE_RE);
    if (!m) {
      result.push({
        lineNumber: idx + 1,
        raw: trimmed,
        kind: "unrecognized",
      });
      return;
    }

    const [, pid, timestamp, syscall, args, returnValue] = m;
    result.push({
      lineNumber: idx + 1,
      raw: trimmed,
      kind: "syscall",
      pid,
      timestamp,
      syscall,
      args,
      returnValue,
      layer: mapSyscallToLayer(syscall),
    });
  });

  return result;
}

/**
 * Converts recognized strace lines into a CommandTrace for TraceReplay.
 */
export function buildTraceFromStrace(
  parsed: readonly ParsedStraceLine[],
  command = "imported strace",
  sectionRef = "4.2.3"
): CommandTrace | null {
  const steps: TraceStep[] = parsed
    .filter((l): l is ParsedStraceLine & { kind: "syscall"; syscall: string; layer: Layer } =>
      l.kind === "syscall" && !!l.syscall && !!l.layer
    )
    .map((l) => ({
      layer: l.layer,
      whatMy: `${l.syscall}(${l.args ?? ""}) -> ${l.returnValue ?? ""}`,
      whyMy: l.timestamp
        ? `Recorded at ${l.timestamp}${l.pid ? ` (pid ${l.pid})` : ""}`
        : "Captured from real VM strace output",
      evidence: l.raw,
      beyondBook: true,
    }));

  if (steps.length === 0) return null;

  return {
    id: "trace.strace.imported",
    command,
    sectionRef,
    steps,
  };
}

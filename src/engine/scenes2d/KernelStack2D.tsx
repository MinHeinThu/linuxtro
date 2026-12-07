import type { Layer } from "../../schema";

export interface KernelStack2DProps {
  activeLayer?: Layer;
  captionMy?: string;
}

const STACK_LAYERS: Array<{ id: Layer; label: string; subMy: string }> = [
  { id: "shell", label: "shell", subMy: "Command parse, quoting, globbing" },
  { id: "user", label: "user space", subMy: "ls, mount, systemd, applications" },
  { id: "syscall", label: "syscall boundary", subMy: "User ↔ Kernel transition (openat, mount, fork)" },
  { id: "vfs", label: "VFS / subsystems", subMy: "Virtual File System, page cache, network stack" },
  { id: "kernel", label: "kernel core", subMy: "Scheduler, memory manager, IPC" },
  { id: "driver", label: "device drivers", subMy: "SCSI, nvme, loop, NIC drivers" },
  { id: "hardware", label: "hardware", subMy: "CPU, RAM, disk controller, NIC" },
];

/**
 * Accessible 2D SVG fallback for KernelStackScene (R9, R10).
 */
export function KernelStack2D({ activeLayer, captionMy }: KernelStack2DProps) {
  return (
    <div className="scene-2d-wrap" data-testid="kernel-stack-2d">
      <svg
        viewBox="0 0 560 320"
        className="scene-svg"
        role="img"
        aria-label="Linux Kernel and User Space Layer Stack"
      >
        {STACK_LAYERS.map((layer, index) => {
          const y = 12 + index * 42;
          const isActive =
            activeLayer === layer.id ||
            (activeLayer === "network" && layer.id === "vfs");
          return (
            <g key={layer.id}>
              <rect
                x={16}
                y={y}
                width={528}
                height={34}
                rx={6}
                fill={isActive ? "var(--accent-soft)" : "var(--bg)"}
                stroke={isActive ? "var(--accent)" : "var(--line)"}
                strokeWidth={isActive ? 2 : 1}
              />
              <text
                x={30}
                y={y + 21}
                fill={isActive ? "var(--accent)" : "var(--fg)"}
                fontFamily="var(--mono)"
                fontSize={12}
                fontWeight={isActive ? 600 : 400}
              >
                {layer.label}
              </text>
              <text
                x={175}
                y={y + 21}
                fill="var(--fg-2)"
                fontFamily="var(--sans)"
                fontSize={11}
              >
                {layer.subMy}
              </text>
            </g>
          );
        })}
      </svg>
      {captionMy ? <p className="scene-caption">{captionMy}</p> : null}
    </div>
  );
}

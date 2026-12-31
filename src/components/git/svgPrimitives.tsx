import type { ReactNode } from "react";

export type SvgTone = "default" | "accent" | "ok" | "warn" | "danger" | "beyond" | "muted";

const TONE_STROKE: Record<SvgTone, string> = {
  default: "var(--line)",
  accent: "var(--accent)",
  ok: "var(--ok)",
  warn: "var(--warn)",
  danger: "var(--danger)",
  beyond: "var(--beyond)",
  muted: "var(--line)",
};

const TONE_FILL: Record<SvgTone, string> = {
  default: "var(--bg-2)",
  accent: "var(--accent-soft)",
  ok: "var(--ok-soft)",
  warn: "var(--warn-soft)",
  danger: "var(--danger-soft)",
  beyond: "var(--beyond-soft)",
  muted: "var(--bg)",
};

const TONE_TEXT: Record<SvgTone, string> = {
  default: "var(--fg)",
  accent: "var(--accent)",
  ok: "var(--ok)",
  warn: "var(--warn)",
  danger: "var(--danger)",
  beyond: "var(--beyond)",
  muted: "var(--fg-2)",
};

export function toneColor(tone: SvgTone = "default"): string {
  return TONE_STROKE[tone];
}

export function toneFill(tone: SvgTone = "default"): string {
  return TONE_FILL[tone];
}

export function toneText(tone: SvgTone = "default"): string {
  return TONE_TEXT[tone];
}

/**
 * Reusable arrow marker definitions for crisp 2D Git SVG diagrams.
 * Scope marker IDs by prefix so multiple SVGs on one page never collide.
 */
export function SvgArrowDefs({ prefix }: { prefix: string }) {
  const tones: Array<{ key: SvgTone; color: string }> = [
    { key: "default", color: "var(--fg-2)" },
    { key: "accent", color: "var(--accent)" },
    { key: "ok", color: "var(--ok)" },
    { key: "warn", color: "var(--warn)" },
    { key: "danger", color: "var(--danger)" },
    { key: "beyond", color: "var(--beyond)" },
    { key: "muted", color: "var(--line)" },
  ];
  return (
    <defs>
      {tones.map(({ key, color }) => (
        <marker
          key={key}
          id={`${prefix}-arr-${key}`}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill={color} />
        </marker>
      ))}
    </defs>
  );
}

/** Rounded commit node (Pro Git pill/box style) */
export function CommitNode({
  x,
  y,
  label,
  sub,
  tone = "default",
  dashed = false,
  w = 68,
  h = 34,
}: {
  x: number;
  y: number;
  label: string;
  sub?: string;
  tone?: SvgTone;
  dashed?: boolean;
  w?: number;
  h?: number;
}) {
  return (
    <g transform={`translate(${x - w / 2}, ${y - h / 2})`}>
      <rect
        width={w}
        height={h}
        rx={7}
        fill={TONE_FILL[tone]}
        stroke={TONE_STROKE[tone]}
        strokeWidth={tone === "default" || tone === "muted" ? 1.5 : 2}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
      <text
        x={w / 2}
        y={sub ? h / 2 - 2 : h / 2 + 4}
        textAnchor="middle"
        fontFamily="var(--mono)"
        fontSize="12"
        fontWeight="700"
        fill={tone === "muted" ? "var(--fg-2)" : TONE_TEXT[tone]}
      >
        {label}
      </text>
      {sub ? (
        <text
          x={w / 2}
          y={h / 2 + 11}
          textAnchor="middle"
          fontFamily="var(--mono)"
          fontSize="9.5"
          fill="var(--fg-2)"
        >
          {sub}
        </text>
      ) : null}
    </g>
  );
}

/** Branch / Tag / HEAD pointer badge */
export function RefTag({
  x,
  y,
  label,
  tone = "accent",
  w,
  h = 24,
  solid = false,
}: {
  x: number;
  y: number;
  label: string;
  tone?: SvgTone;
  w?: number;
  h?: number;
  solid?: boolean;
}) {
  const width = w ?? Math.max(58, label.length * 7.6 + 18);
  const bg = solid
    ? tone === "accent"
      ? "var(--accent)"
      : tone === "danger"
        ? "var(--danger)"
        : tone === "ok"
          ? "var(--ok)"
          : tone === "warn"
            ? "var(--warn)"
            : "var(--fg)"
    : TONE_FILL[tone];
  const fg = solid ? "var(--accent-fg)" : TONE_TEXT[tone];
  return (
    <g transform={`translate(${x - width / 2}, ${y - h / 2})`}>
      <rect
        width={width}
        height={h}
        rx={5}
        fill={bg}
        stroke={solid ? bg : TONE_STROKE[tone]}
        strokeWidth={1.5}
      />
      <text
        x={width / 2}
        y={h / 2 + 4}
        textAnchor="middle"
        fontFamily="var(--mono)"
        fontSize="11"
        fontWeight="700"
        fill={fg}
      >
        {label}
      </text>
    </g>
  );
}

/** Straight or curved SVG connector arrow */
export function FlowArrow({
  prefix,
  x1,
  y1,
  x2,
  y2,
  tone = "default",
  dashed = false,
  label,
  labelDy = -6,
}: {
  prefix: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone?: SvgTone;
  dashed?: boolean;
  label?: string;
  labelDy?: number;
}) {
  const stroke = tone === "default" ? "var(--fg-2)" : TONE_STROKE[tone];
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={stroke}
        strokeWidth={tone === "default" || tone === "muted" ? 1.5 : 2}
        strokeDasharray={dashed ? "5 3" : undefined}
        markerEnd={`url(#${prefix}-arr-${tone})`}
      />
      {label ? (
        <text
          x={mx}
          y={my + labelDy}
          textAnchor="middle"
          fontFamily="var(--mono)"
          fontSize="10"
          fontWeight="600"
          fill={tone === "default" ? "var(--fg-2)" : TONE_TEXT[tone]}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** Curved path arrow for merge / fork / rebase arcs */
export function CurvedArrow({
  prefix,
  d,
  tone = "default",
  dashed = false,
}: {
  prefix: string;
  d: string;
  tone?: SvgTone;
  dashed?: boolean;
}) {
  const stroke = tone === "default" ? "var(--fg-2)" : TONE_STROKE[tone];
  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={tone === "default" || tone === "muted" ? 1.5 : 2}
      strokeDasharray={dashed ? "5 3" : undefined}
      markerEnd={`url(#${prefix}-arr-${tone})`}
    />
  );
}

/** Framed zone/area container (Working Directory, Staging Area, .git Repo, Remote, etc.) */
export function AreaBox({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  tone = "default",
  active = false,
  dashed = false,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle?: string;
  tone?: SvgTone;
  active?: boolean;
  dashed?: boolean;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        width={w}
        height={h}
        rx={9}
        fill={active ? TONE_FILL[tone] : "var(--bg)"}
        stroke={active || tone !== "default" ? TONE_STROKE[tone] : "var(--line)"}
        strokeWidth={active ? 2 : 1.5}
        strokeDasharray={dashed ? "5 3" : undefined}
      />
      <rect
        width={w}
        height={subtitle ? 40 : 28}
        rx={9}
        fill={tone === "default" ? "var(--bg-2)" : TONE_FILL[tone]}
      />
      <line
        x1={0}
        y1={subtitle ? 40 : 28}
        x2={w}
        y2={subtitle ? 40 : 28}
        stroke="var(--line)"
        strokeWidth={1}
      />
      <text
        x={w / 2}
        y={18}
        textAnchor="middle"
        fontFamily="var(--sans)"
        fontSize="12"
        fontWeight="700"
        fill={tone === "default" ? "var(--fg)" : TONE_TEXT[tone]}
      >
        {title}
      </text>
      {subtitle ? (
        <text
          x={w / 2}
          y={33}
          textAnchor="middle"
          fontFamily="var(--mono)"
          fontSize="10"
          fill="var(--fg-2)"
        >
          {subtitle}
        </text>
      ) : null}
      {children}
    </g>
  );
}

/** Small file / object row chip inside an AreaBox */
export function FileChip({
  x,
  y,
  w,
  h = 28,
  name,
  badge,
  tone = "default",
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  name: string;
  badge?: string;
  tone?: SvgTone;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        width={w}
        height={h}
        rx={6}
        fill={tone === "default" ? "var(--bg-2)" : TONE_FILL[tone]}
        stroke={tone === "default" ? "var(--line)" : TONE_STROKE[tone]}
        strokeWidth={1.25}
      />
      <text
        x={10}
        y={h / 2 + 4}
        fontFamily="var(--mono)"
        fontSize="10.5"
        fontWeight="600"
        fill="var(--fg)"
      >
        {name}
      </text>
      {badge ? (
        <text
          x={w - 10}
          y={h / 2 + 4}
          textAnchor="end"
          fontFamily="var(--mono)"
          fontSize="10"
          fontWeight="700"
          fill={TONE_TEXT[tone]}
        >
          {badge}
        </text>
      ) : null}
    </g>
  );
}

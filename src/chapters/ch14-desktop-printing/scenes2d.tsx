import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const X_WAYLAND_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Xorg (Centralized)",
    tag: "LEGACY X11",
    tagTone: "accent",
    heading: "X Window System: Centralized X Server + Separate Window Manager Client",
    bodyMy: "X တွင် X server (`Xorg`) သည် rendering, input, နှင့် window placement အားလုံးကို ကြားခံကိုင်တွယ်ပြီး Window Manager သည် helper X client တစ်ခုအဖြစ်သာ အလုပ်လုပ်သဖြင့် bottleneck ဖြစ်နိုင်သည်။",
    kpis: [{ label: "Display", value: "DISPLAY=:0 (vt7)" }, { label: "Remote", value: "SSH X11 (-nolisten tcp)" }],
    diffs: [{ kind: "mod", symbol: "~", text: "X Client -> X Server <-> Window Manager Client -> Framebuffer" }],
  },
  {
    shortLabel: "2. Wayland (Decentralized)",
    tag: "MODERN STD",
    tagTone: "ok",
    heading: "Wayland: Client Buffers -> Compositing WM (Mutter/KWin) -> Framebuffer",
    bodyMy: "Wayland တွင် client တိုင်း ကိုယ်ပိုင် memory buffer ရေးပြီး Compositing Window Manager ကိုယ်တိုင်က server အဖြစ် buffers များကို hardware-accelerated framebuffer ထဲ ပေါင်းစပ်ပေးသည်။",
    kpis: [{ label: "Socket", value: "/run/user/<uid>/wayland-0", tone: "ok" }, { label: "Legacy X", value: "Xwayland layer" }],
    diffs: [{ kind: "add", symbol: "+", text: "Middleman X server မရှိတော့ဘဲ Xwayland ဖြင့် legacy X apps များကို ပံ့ပိုးသည်" }],
  },
];

export function XVsWaylandArch() {
  return (
    <DiagramStage
      title="XVsWaylandArch — Centralized Xorg vs Decentralized Wayland Compositor"
      sectionRef="14.1.3"
      steps={X_WAYLAND_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 210" role="img" aria-label="X Window System versus Wayland architecture">
          {(step === 0
            ? [
                { t: "X Client App", s: "Browser / xterm", x: 20 },
                { t: "X Server (Xorg)", s: "Central Hub (:0)", x: 205 },
                { t: "Window Manager", s: "Separate X Client", x: 390 },
                { t: "Framebuffer", s: "Screen Pixels", x: 575 },
              ]
            : [
                { t: "Wayland Client", s: "Own Window Buffer", x: 20 },
                { t: "Xwayland (Opt)", s: "Legacy X11 Bridge", x: 205 },
                { t: "Compositor WM", s: "Mutter / KWin / Weston", x: 390 },
                { t: "Framebuffer", s: "Direct HW Composite", x: 575 },
              ]
          ).map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 54)`}>
              <rect width="165" height="96" rx="8" fill="var(--bg-2)" stroke={i === 2 ? "var(--accent)" : "var(--line)"} strokeWidth={i === 2 ? 2 : 1} />
              <text x="82" y="36" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={i === 2 ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="48" x2="185" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const INPUT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Kernel evdev",
    tag: "/dev/input",
    tagTone: "accent",
    heading: "Hardware Keyboard/Mouse → Kernel /dev/input/event* Devices",
    bodyMy: "Keyboard, mouse, touchpad နှင့် power button interrupts များကို kernel `evdev` driver က `/dev/input/event*` character devices များအဖြစ် ထုတ်ပေးသည်။",
    kpis: [{ label: "Device", value: "/dev/input/event*" }, { label: "Inspect", value: "libinput list-devices" }],
    diffs: [{ kind: "add", symbol: "+", text: "libinput debug-events --show-keycodes ဖြင့် raw key events စစ်နိုင်သည်" }],
  },
  {
    shortLabel: "2. libinput -> Client",
    tag: "STANDARDIZED",
    tagTone: "ok",
    heading: "libinput က Events ကို Standardize လုပ်ပြီး Wayland Compositor / Xorg ထံ ပို့သည်",
    bodyMy: "`libinput` ကို Wayland နှင့် Xorg နှစ်မျိုးလုံးတွင် သုံးပြီး Wayland compositor က Wayland protocol events (X တွင် `xev` / `xinput` / XKB) အဖြစ် focused app ထံ ပို့ပေးသည်။",
    kpis: [{ label: "Wayland", value: "Compositor -> Client", tone: "ok" }, { label: "X11", value: "xinput / setxkbmap" }],
    diffs: [{ kind: "mod", symbol: "~", text: "X11 တွင် virtual core pointer/keyboard (xinput --list) မှတစ်ဆင့် စုစည်းပေးသည်" }],
  },
];

export function InputEventPath() {
  return (
    <DiagramStage
      title="InputEventPath — Hardware -> /dev/input/event* -> libinput -> App"
      sectionRef="14.3.2"
      steps={INPUT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Linux desktop input event path">
          {[
            { t: "Keyboard / Mouse", s: "USB / PS2 IRQ", x: 20, hi: step === 0 },
            { t: "Kernel evdev", s: "/dev/input/event*", x: 205, hi: step === 0 },
            { t: "libinput", s: "Standardized Events", x: 390, hi: step === 1 },
            { t: "Compositor / Xorg", s: "Focused Window App", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const DBUS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. System Bus",
    tag: "CORE SYSTEM",
    tagTone: "accent",
    heading: "System Bus (/run/dbus/system_bus_socket): Boot ချိန် init/systemd စတင်သည်",
    bodyMy: "`systemd`, `udisks-daemon`, `NetworkManager` စသော core services များသည် `/run/dbus/system_bus_socket` မှတစ်ဆင့် USB insert ကဲ့သို့ system-wide events များ မျှဝေကြသည်။",
    kpis: [{ label: "Socket", value: "/run/dbus/system_bus_socket" }, { label: "Monitor", value: "dbus-monitor --system", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Headless Linux servers များတွင်လည်း System D-Bus သည် အမြဲ run နေသည်" }],
  },
  {
    shortLabel: "2. Session Bus",
    tag: "USER DESKTOP",
    tagTone: "ok",
    heading: "Session Bus: Desktop Login ဝင်မှသာ စတင်သော Per-User IPC Hub",
    bodyMy: "File manager, notification daemon, media player ကဲ့သို့ desktop apps များ အချင်းချင်း ဆက်သွယ်ရန် သီးခြား session bus ကို သုံးပြီး `dbus-monitor --session` ဖြင့် စောင့်ကြည့်နိုင်သည်။",
    kpis: [{ label: "Scope", value: "Per Desktop Login" }, { label: "Monitor", value: "dbus-monitor --session", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "System bus နှင့် Session bus ခွဲထား၍ core OS သည် desktop dependencies မလိုအပ်ပါ" }],
  },
];

export function DbusHub() {
  return (
    <DiagramStage
      title="DbusHub — D-Bus System Bus vs Session Bus Message Hub"
      sectionRef="14.5"
      steps={DBUS_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 205" role="img" aria-label="D-Bus system and session message hub">
          <g transform="translate(24, 34)">
            <rect width="340" height="136" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">System Bus (--system)</text>
            <text x="170" y="66" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">/run/dbus/system_bus_socket</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">systemd · udisks · NetworkManager</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="136" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Session Bus (--session)</text>
            <text x="170" y="66" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">$XDG_RUNTIME_DIR/bus</text>
            <text x="170" y="102" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">File Manager · Notifications · Desktop Apps</text>
          </g>
        </svg>
      )}
    />
  );
}

const PRINT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. App -> CUPS Queue",
    tag: "IPP :631",
    tagTone: "accent",
    heading: "App (PostScript/PDF) → lpr / IPP (Port 631) → cupsd Print Queue",
    bodyMy: "Application က document ကို PostScript (သို့ PDF) အဖြစ် ထုတ်၍ CUPS server daemon (`cupsd`, TCP port 631 IPP) ၏ print queue ထဲသို့ ပို့သည်။",
    kpis: [{ label: "Daemon", value: "cupsd (IPP :631)" }, { label: "Config", value: "/etc/cups" }],
    diffs: [{ kind: "add", symbol: "+", text: "http://localhost:631 တွင် CUPS web status နှင့် print jobs များ ကြည့်နိုင်သည်" }],
  },
  {
    shortLabel: "2. RIP/Filter -> Printer",
    tag: "GS + PPD",
    tagTone: "ok",
    heading: "Print Filter (Ghostscript RIP) + PPD Driver → Backend → Physical Printer",
    bodyMy: "PostScript နားမလည်သော printers များအတွက် CUPS သည် Ghostscript (`gs`) RIP နှင့် printer-specific PPD (PostScript Printer Definition) file ကို သုံး၍ raster bitmap ပြောင်းပြီး backend မှ ပို့ပေးသည်။",
    kpis: [{ label: "RIP", value: "Ghostscript (gs)" }, { label: "Driver Spec", value: "PPD File", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "PPD သည် resolution, paper size, duplexing options များကို သတ်မှတ်ပေးသည်" }],
  },
];

export function PrintPipeline() {
  return (
    <DiagramStage
      title="PrintPipeline — CUPS (IPP :631), Ghostscript RIP, PPD & Backend"
      sectionRef="14.6"
      steps={PRINT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="CUPS Linux printing pipeline">
          {[
            { t: "App / lpr", s: "PostScript / PDF", x: 20, hi: step === 0 },
            { t: "CUPS (cupsd)", s: "IPP :631 Queue", x: 205, hi: step === 0 },
            { t: "RIP & Filter", s: "Ghostscript + PPD", x: 390, hi: step === 1 },
            { t: "Backend -> Printer", s: "USB / IPP / SMB", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

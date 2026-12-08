import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const MAKE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Full Build",
    tag: "INITIAL",
    tagTone: "accent",
    heading: "make (First Run): main.c -> main.o, aux.c -> aux.o, Link -> myprog",
    bodyMy: "Built-in rules ကြောင့် `main.c` နှင့် `aux.c` ကို `cc -c` ဖြင့် `.o` object files ထုတ်ပြီး TAB-indented rule `$(CC) -o myprog $(OBJS)` ဖြင့် link လုပ်ပေးသည်။",
    kpis: [{ label: "Default Target", value: "all: myprog" }, { label: "Compiled", value: "main.o + aux.o -> myprog", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Command recipe တိုင်း၏ ရှေ့တွင် TAB character မဖြစ်မနေ ပါရမည်" }],
  },
  {
    shortLabel: "2. Incremental Update",
    tag: "MTIME CHECK",
    tagTone: "ok",
    heading: "touch aux.c → aux.o နှင့် myprog ကိုသာ ပြန် Build (main.o Skip!)",
    bodyMy: "`make` သည် file timestamps ကို နှိုင်းယှဉ်၍ `aux.c` သာ ပိုသစ်နေကြောင်း သိသဖြင့် `aux.o` ကို ပြန် compile လုပ်ပြီး `myprog` ကို re-link လုပ်ကာ `main.o` ကို ကျော်သွားသည်။",
    kpis: [{ label: "Skipped", value: "main.o (Up to date)", tone: "ok" }, { label: "Rebuilt", value: "aux.o -> myprog" }],
    diffs: [{ kind: "mod", symbol: "~", text: "ဘာမှမပြောင်းဘဲ ထပ် run လျှင်: make: Nothing to be done for 'all'." }],
  },
];

export function MakeDependencyGraph() {
  return (
    <DiagramStage
      title="MakeDependencyGraph — Incremental Timestamp-Based Rebuild"
      sectionRef="15.2.4"
      steps={MAKE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 215" role="img" aria-label="Makefile dependency graph">
          <g transform="translate(26, 26)">
            <rect width="160" height="58" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="80" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fill="var(--fg)">main.c</text>
          </g>
          <g transform="translate(26, 126)">
            <rect width="160" height="58" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="80" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fill="var(--accent)">{step === 1 ? "aux.c (touched!)" : "aux.c"}</text>
          </g>
          <g transform="translate(290, 26)">
            <rect width="160" height="58" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} />
            <text x="80" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fill="var(--fg)">{step === 1 ? "main.o (skip)" : "main.o"}</text>
          </g>
          <g transform="translate(290, 126)">
            <rect width="160" height="58" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="80" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fill="var(--accent)">aux.o (rebuild)</text>
          </g>
          <g transform="translate(554, 76)">
            <rect width="180" height="62" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="90" y="36" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--accent)">myprog (relink)</text>
          </g>
          <line x1="186" y1="55" x2="290" y2="55" stroke="var(--line)" strokeWidth="2" />
          <line x1="186" y1="155" x2="290" y2="155" stroke="var(--accent)" strokeWidth="2" />
          <line x1="450" y1="55" x2="554" y2="107" stroke="var(--line)" strokeWidth="2" />
          <line x1="450" y1="155" x2="554" y2="107" stroke="var(--accent)" strokeWidth="2" />
        </svg>
      )}
    />
  );
}

const LDSO_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. rpath & ld.so.cache",
    tag: "CLEAN ORDER",
    tagTone: "ok",
    heading: "ld.so Search Order: Embedded rpath → /etc/ld.so.cache (ldconfig) → /lib, /usr/lib",
    bodyMy: "Executable run ချိန် `ld.so` သည် `-Wl,-rpath=/opt/lib` embedded path ကို အရင်ရှာပြီး ထို့နောက် `/etc/ld.so.conf.d/*` မှ `ldconfig` ဖြင့် build ထားသော `/etc/ld.so.cache` နှင့် `/lib`, `/usr/lib` တွင် ရှာသည်။",
    kpis: [{ label: "Inspect", value: "ldd /bin/bash" }, { label: "Cache Rebuild", value: "sudo ldconfig -v", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Obscure library path အတွက် -Wl,-rpath=/opt/lib -L/opt/lib -lweird သုံးပါ" }],
  },
  {
    shortLabel: "2. LD_LIBRARY_PATH Trap",
    tag: "AVOID GLOBAL",
    tagTone: "danger",
    heading: "LD_LIBRARY_PATH သည် Search Order ရှေ့ဆုံးမှ ကြားဖြတ်ဝင်၍ Conflicts ဖြစ်စေသည်!",
    bodyMy: "`LD_LIBRARY_PATH` ကို shell startup file သို့ global သတ်မှတ်ထားပါက program တိုင်းအတွက် directory အားလုံးကို အကြိမ်ကြိမ် ရှာရ၍ နှေးကွေးပြီး library version mismatches ဖြစ်စေသည်။ Wrapper script ထဲတွင်သာ သုံးပါ။",
    kpis: [{ label: "Safe Escape", value: "Wrapper Script + exec", tone: "danger" }, { label: "Edit Existing", value: "patchelf" }],
    diffs: [{ kind: "err", symbol: "!", text: "Never set LD_LIBRARY_PATH in ~/.bashrc or during software compilation" }],
  },
];

export function LdSoSearchOrder() {
  return (
    <DiagramStage
      title="LdSoSearchOrder — Dynamic Linker (ld.so) Shared Library Lookup"
      sectionRef="15.1.3"
      steps={LDSO_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 205" role="img" aria-label="ld.so shared library search order">
          {[
            { t: "0. LD_LIBRARY_PATH", s: step === 1 ? "OVERRIDE TRAP!" : "(Unset / Wrapper only)", x: 18, danger: step === 1 },
            { t: "1. Binary rpath", s: "-Wl,-rpath=/opt/lib", x: 202, danger: false },
            { t: "2. /etc/ld.so.cache", s: "ldconfig -v", x: 386, danger: false },
            { t: "3. /lib & /usr/lib", s: "Implicit System Dirs", x: 570, danger: false },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="170" height="96" rx="8" fill="var(--bg-2)" stroke={b.danger ? "#dc2626" : i > 0 && step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={b.danger || (i > 0 && step === 0) ? 2 : 1} />
              <text x="85" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={b.danger ? "#dc2626" : "var(--fg)"}>{b.t}</text>
              <text x="85" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.danger ? "#dc2626" : "var(--fg-2)"}>{b.s}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const STATIC_SHARED_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Static (.a)",
    tag: "COPIED IN",
    tagTone: "accent",
    heading: "Static Library (libfoo.a): Machine Code ကို Binary တိုင်းထဲ ကူးထည့်သည်",
    bodyMy: "Executable သည် self-contained ဖြစ်ပြီး runtime library မလိုတော့သော်လည်း disk/RAM ပိုကုန်ပြီး security patch ထွက်လျှင် binary အားလုံးကို ပြန် compile လုပ်ရသည်။",
    kpis: [{ label: "Suffix", value: ".a (Archive)" }, { label: "Security Patch", value: "Must Recompile All", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Disk နှင့် RAM တွင် process တိုင်း ကိုယ်ပိုင် library copy ရှိနေသည်" }],
  },
  {
    shortLabel: "2. Shared (.so)",
    tag: "SHARED RAM",
    tagTone: "ok",
    heading: "Shared Library (libc.so.6): Processes များစွာက RAM တစ်ခုတည်းကို မျှဝေသုံးသည်",
    bodyMy: "Binary ထဲတွင် library name reference သာ ပါပြီး runtime တွင် `ld.so` က RAM ထဲ map လုပ်ပေးသည်။ Library security update လုပ်လိုက်ရုံဖြင့် apps အားလုံး patch ရရှိသည်။",
    kpis: [{ label: "Suffix", value: ".so (Shared Object)" }, { label: "Memory", value: "Shared Across Procs", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Distro update ပြီးနောက် reboot တောင်းခြင်းမှာ running processes များ .so အသစ်သုံးစေရန် ဖြစ်သည်" }],
  },
];

export function StaticVsSharedMemory() {
  return (
    <DiagramStage
      title="StaticVsSharedMemory — Static (.a) vs Shared (.so) Libraries"
      sectionRef="15.1.3"
      steps={STATIC_SHARED_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Static versus shared libraries">
          <g transform="translate(24, 34)">
            <rect width="340" height="132" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Static Linking (.a)</text>
            <text x="170" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">App1 [code + lib.a] · App2 [code + lib.a]</text>
            <text x="170" y="104" textAnchor="middle" fontSize="11.5" fill="var(--accent)">Self-contained · Larger · Recompile to patch</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="132" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Shared Linking (.so)</text>
            <text x="170" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">App1 + App2 ──▶ Shared RAM [libc.so.6]</text>
            <text x="170" y="104" textAnchor="middle" fontSize="11.5" fill="var(--accent)">Smaller · Shared RAM · Update library once</text>
          </g>
        </svg>
      )}
    />
  );
}

const ERR_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Missing Header",
    tag: "COMPILE (-I)",
    tagTone: "danger",
    heading: "fatal error: notfound.h: No such file or directory → Fix: -I/dir",
    bodyMy: "Preprocessor (`cpp`) က `/usr/include` ထဲတွင် `#include <notfound.h>` ရှာမတွေ့ခြင်းဖြစ်သည်။ `-I/usr/junk/include` flag ထည့်၍ include path ညွှန်ပေးရမည်။",
    kpis: [{ label: "Phase", value: "Preprocessor (cpp)" }, { label: "Fix Flag", value: "-I/path/to/include", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "#include \"local.h\" (quotes) သည် source folder ထဲ ရှာပြီး <sys.h> သည် system include ထဲ ရှာသည်" }],
  },
  {
    shortLabel: "2. Undefined Ref",
    tag: "LINK (-L -l)",
    tagTone: "accent",
    heading: "undefined reference to 'initscr' → Fix: -L/dir -lcurses (or missing .o)",
    bodyMy: "Compile အောင်မြင်သော်လည်း Linker (`ld`) က function definition ရှာမတွေ့ခြင်းဖြစ်သည်။ `-l<libname>` (ဥပမာ `-lcurses`, `-lm`) နှင့် nonstandard dir အတွက် `-L/dir` ထည့်ပေးရမည်။",
    kpis: [{ label: "Phase", value: "Linker (ld)" }, { label: "Fix Flag", value: "-L/dir -l<name>", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "nm --defined-only libfoo.a ဖြင့် library ထဲရှိ exported symbols များ ရှာနိုင်သည်" }],
  },
];

export function LinkerErrorDecode() {
  return (
    <DiagramStage
      title="LinkerErrorDecode — Header Missing (-I) vs Undefined Reference (-L / -l)"
      sectionRef="15.1.2"
      steps={ERR_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Decoding compiler header errors versus linker undefined reference errors">
          <g transform="translate(30, 34)">
            <rect width="700" height="122" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "#dc2626" : "var(--accent)"} strokeWidth="2" />
            <text x="350" y="42" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fontWeight="700" fill={step === 0 ? "#dc2626" : "var(--accent)"}>
              {step === 0
                ? "badinclude.c:1:22: fatal error: notfound.h: No such file or directory"
                : "badobject.o(.text+0x28): undefined reference to 'initscr'"}
            </text>
            <text x="350" y="88" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">
              {step === 0
                ? "Fix -> cc -c -I/usr/junk/include badinclude.c"
                : "Fix -> cc -o badobject badobject.o -L/usr/junk/lib -lcurses"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

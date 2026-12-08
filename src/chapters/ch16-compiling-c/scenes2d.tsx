import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const PROBE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Templates (.in)",
    tag: "INPUT",
    tagTone: "accent",
    heading: "./configure သည် System ကို Probe လုပ်၍ Makefile.in နှင့် config.h.in မှ Build Files ထုတ်သည်",
    bodyMy: "Source tarball ထဲရှိ `Makefile.in` နှင့် `config.h.in` templates များထဲသို့ compiler, headers, libraries, နှင့် `--prefix` settings များ အစားထိုးထည့်ပေးသည်။",
    kpis: [{ label: "Inputs", value: "Makefile.in · config.h.in" }, { label: "Env", value: "CPPFLAGS / LDFLAGS", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Header paths (-I) အတွက် CFLAGS အစား CPPFLAGS=-I... ကို သုံးရသည်" }],
  },
  {
    shortLabel: "2. Out-of-Tree Build",
    tag: "CLEAN TREE",
    tagTone: "ok",
    heading: "Separate Build Directory: ../src/configure ဖြင့် Source Tree ကို မညစ်ပတ်စေပါ",
    bodyMy: "Build directory အသစ်ထဲမှ `../pkg-1.0/configure --prefix=$HOME/app` ဟု run ခြင်းဖြင့် original source tree ကို မပြင်ဘဲ config အမျိုးမျိုး စမ်း build နိုင်သည်။",
    kpis: [{ label: "Safe Prefix", value: "--prefix=$HOME/app", tone: "ok" }, { label: "Reset", value: "make distclean" }],
    diffs: [{ kind: "mod", symbol: "~", text: "make install-strip သည် debug symbols ဖြုတ်၍ binary size လျှော့ပေးသည်" }],
  },
];

export function ConfigureProbes() {
  return (
    <DiagramStage
      title="ConfigureProbes — GNU Autoconf Template Transformation"
      sectionRef="16.3"
      steps={PROBE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Autoconf configure transformation">
          {[
            { t: "Makefile.in / config.h.in", s: "Portable Templates", x: 20, hi: step === 0 },
            { t: "./configure", s: "Probes gcc/headers/libs", x: 205, hi: step === 0 },
            { t: "Makefile + config.h", s: "Platform-Specific", x: 390, hi: step === 1 },
            { t: "make && install", s: "--prefix=$HOME/app", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 50)`}>
              <rect width="165" height="94" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="66" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="47" x2="185" y2="47" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const PATCH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. patch -p0",
    tag: "NO STRIP",
    tagTone: "accent",
    heading: "--- src/file.c → src ပါသော Parent Directory မှ patch -p0 < fix.patch",
    bodyMy: "Diff header တွင် leading version folder မပါဘဲ `src/file.c` ဖြစ်နေပါက `src` directory ကို မြင်ရသော parent folder မှ `patch -p0` run ရသည်။",
    kpis: [{ label: "Header", value: "--- src/file.c" }, { label: "Command", value: "patch -p0 < fix.patch", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "`File to patch:` မေးလာလျှင် working directory မှားနေခြင်း သို့ version မကိုက်ခြင်း ဖြစ်သည်" }],
  },
  {
    shortLabel: "2. patch -p1",
    tag: "STRIP 1 DIR",
    tagTone: "ok",
    heading: "--- package-3.42/src/file.c → patch -p1 က package-3.42/ ကို ဖြုတ်ပေးသည်",
    bodyMy: "Version folder အမည် ကွဲနေလျှင် `-p1` ဖြင့် ပထမ path component (`package-3.42/`) ကို strip လုပ်၍ `src/file.c` ပေါ်သို့ တိုက်ရိုက် apply လုပ်နိုင်သည်။",
    kpis: [{ label: "Header", value: "--- pkg-3.42/src/file.c" }, { label: "Command", value: "patch -p1 < fix.patch", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Git diff patches အများစုသည် a/ နှင့် b/ ပါ၍ patch -p1 ကို သုံးရသည်" }],
  },
];

export function PatchApply() {
  return (
    <DiagramStage
      title="PatchApply — Unified Diff Headers & -p0 vs -p1 Path Stripping"
      sectionRef="16.5"
      steps={PATCH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="patch -p0 versus -p1 path stripping">
          <g transform="translate(30, 34)">
            <rect width="700" height="122" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="350" y="42" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">
              {step === 0 ? "--- src/file.c.orig   |   +++ src/file.c" : "--- package-3.42/src/file.c   |   -p1 strips 'package-3.42/'"}
            </text>
            <text x="350" y="88" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fill="var(--accent)">
              {step === 0 ? "$ patch -p0 < patch_file  →  patches ./src/file.c" : "$ patch -p1 < patch_file  →  patches ./src/file.c"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const PKG_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. .pc Lookup",
    tag: "METADATA",
    tagTone: "ok",
    heading: "pkg-config သည် .pc Files မှ --cflags (-I) နှင့် --libs (-L -l) ထုတ်ပေးသည်",
    bodyMy: "`pkg-config --libs zlib` → `-lz`, `pkg-config --list-all` ဖြင့် system ရှိ `-devel` packages များ၏ `.pc` ဖိုင်များကို ကြည့်နိုင်သည်။",
    kpis: [{ label: "Query", value: "pkg-config --libs zlib" }, { label: "Output", value: "-lz", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Rocky Linux တွင် .pc ဖိုင်များ ရရန် -devel package (ဥပမာ openssl-devel) သွင်းရသည်" }],
  },
  {
    shortLabel: "2. Nonstandard .pc",
    tag: "CUSTOM PATH",
    tagTone: "accent",
    heading: "/opt/openssl/lib/pkgconfig အတွက် Symlink သို့ PKG_CONFIG_PATH သုံးပါ",
    bodyMy: "Stock `pkg-config` သည် မိမိ prefix ပြင်ပရှိ `.pc` ဖိုင်များကို မမြင်သဖြင့် central `pkgconfig` dir ထဲ symlink ချိတ်ခြင်း သို့ `PKG_CONFIG_PATH` သတ်မှတ်ခြင်း ပြုလုပ်ရသည်။",
    kpis: [{ label: "Env Var", value: "PKG_CONFIG_PATH" }, { label: "Edit .pc", value: "Add -Wl,-rpath=${libdir}", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: ".pc file ထဲတွင် Libs:, Cflags:, Requires: fields များ ပါဝင်သည်" }],
  },
];

export function PkgConfigLookup() {
  return (
    <DiagramStage
      title="PkgConfigLookup — How pkg-config Reads .pc Files"
      sectionRef="16.3.7"
      steps={PKG_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="pkg-config .pc metadata lookup">
          {[
            { t: "pkg-config", s: "--cflags --libs openssl", x: 24, hi: true },
            { t: "openssl.pc", s: step === 0 ? "/usr/lib64/pkgconfig/" : "$PKG_CONFIG_PATH", x: 274, hi: step === 1 },
            { t: "Compiler Flags", s: "-I/usr/include -lssl -lcrypto", x: 524, hi: step === 0 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 46)`}>
              <rect width="212" height="98" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 2 ? <line x1="212" y1="49" x2="250" y2="49" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const TRIAGE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Recursive make[N]",
    tag: "FIND ROOT",
    tagTone: "danger",
    heading: "Recursive make[3]..make[1] Stack တွင် ပထမဆုံး Compiler Error ကိုသာ ဖတ်ပါ",
    bodyMy: "`make[1]: *** [all-recursive] Error 1` သည် အကျိုးဆက်သာဖြစ်သည်။ တကယ့် root cause သည် အပေါ်ဆုံး `make[3]: *** [file.o] Error 1` ၏ ချက်ချင်းအပေါ်မှ compiler error ဖြစ်ပြီး `(ignored)` errors များကို ကျော်နိုင်သည်။",
    kpis: [{ label: "Ignore", value: "Error 1 (ignored)" }, { label: "Read First", value: "Topmost Compiler Error", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "make[3]: Leaving directory '/src/pkg/src' ဖြင့် error ဖြစ်ရာ directory ကို ချက်ချင်းသိနိုင်သည်" }],
  },
  {
    shortLabel: "2. 4 Common Fixes",
    tag: "PLAYBOOK",
    tagTone: "ok",
    heading: "Missing .h → dnf provides */pkg.h | Undeclared → man 2/3 | Cmd not found → ./prog",
    bodyMy: "Missing header အတွက် Rocky Linux တွင် `dnf provides */pkg.h` ဖြင့် `-devel` package ရှာပြီး၊ undeclared type (`time_t`) အတွက် `man 2 time` ဖြင့် `#include <time.h>` ရှာရသည်။",
    kpis: [{ label: "Rocky Search", value: "dnf provides */pkg.h", tone: "ok" }, { label: "Undeclared", value: "man 2 / man 3" }],
    diffs: [{ kind: "add", symbol: "+", text: "Conflicting types -> erroneous redeclaration line ကို ဖယ်ရှားပါ" }],
  },
];

export function MakeErrorTriage() {
  return (
    <DiagramStage
      title="MakeErrorTriage — Recursive make[N] Stack & Specific Error Fixes"
      sectionRef="16.6"
      steps={TRIAGE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="Triaging recursive make build errors">
          <g transform="translate(30, 26)">
            <rect width="700" height="148" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "#dc2626" : "var(--accent)"} strokeWidth="2" />
            <text x="350" y="38" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="#dc2626">
              {step === 0 ? "★ src.c:4: fatal error: pkg.h: No such file or directory  <-- READ THIS FIRST" : "Fix 1: dnf provides */pkg.h  |  CPPFLAGS=-I/custom/include"}
            </text>
            <text x="350" y="76" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg)">
              {step === 0 ? "make[3]: *** [file.o] Error 1  (Leaving directory '/home/src/pkg/src')" : "Fix 2: 'time_t' undeclared -> man 2 time -> #include <time.h>"}
            </text>
            <text x="350" y="114" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">
              {step === 0 ? "make[2] -> make[1] -> make: *** [all] Error 2  (cascading noise)" : "Fix 3: make: prog: Command not found -> install gcc or use ./prog"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const LOG_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Jump to End (G)",
    tag: "config.log",
    tagTone: "accent",
    heading: "less config.log → G (End) → ? 'for more details' Reverse Search",
    bodyMy: "`config.log` သည် အလွန်ရှည်ပြီး အဆုံးပိုင်းတွင် cache/env variable dump များ ပြည့်နေသဖြင့် အဆုံး (`G`) သွားပြီး `?` ဖြင့် အပေါ်သို့ reverse search လုပ်မှ တကယ့် failed `gcc conftest.c` command ကို ချက်ချင်းတွေ့မည်။",
    kpis: [{ label: "Open", value: "less config.log" }, { label: "Jump", value: "G then ?pattern", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "ဥပမာ CPPFLAGS=Iinclude_dir (- မေ့ကျန်) ကို conftest.c line တွင် ချက်ချင်းမိသည်" }],
  },
];

export function ConfigLogSearch() {
  return (
    <DiagramStage
      title="ConfigLogSearch — Debugging Failed ./configure with config.log"
      sectionRef="16.3.6"
      steps={LOG_STEPS}
      renderDiagram={() => (
        <svg viewBox="0 0 760 185" role="img" aria-label="Searching config.log backwards with less">
          <g transform="translate(30, 30)">
            <rect width="700" height="126" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="350" y="38" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">
              configure:5059: gcc Iinclude_dir conftest.c &gt;&amp;5
            </text>
            <text x="350" y="72" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="#dc2626">
              gcc: error: Iinclude_dir: No such file or directory  ($? = 1)
            </text>
            <text x="350" y="106" textAnchor="middle" fontSize="12" fill="var(--accent)">
              Tip: less config.log → press G (end) → type ?for more details (reverse search)
            </text>
          </g>
        </svg>
      )}
    />
  );
}

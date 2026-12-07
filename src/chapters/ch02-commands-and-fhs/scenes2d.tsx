import { useState } from "react";
import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const SHELL_EXPANSION_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Raw Line",
    tag: "INPUT",
    heading: "1. Raw Command Typed in Shell",
    bodyMy: "User သည် terminal တွင် `echo *.txt` ဟု ရိုက်လိုက်သည်။ `echo` command ကို မ run ရသေးပါ။",
    kpis: [
      { label: "Stage", value: "input", tone: "accent" },
      { label: "argv", value: "not built" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Raw string: echo *.txt" }],
  },
  {
    shortLabel: "2 Glob Match",
    tag: "SHELL PARSE",
    heading: "2. Shell Expands Wildcard (*)",
    bodyMy: "Bourne shell သည် လက်ရှိ directory ကို ဖတ်ပြီး `*.txt` နှင့် ကိုက်သော `a.txt`, `b.txt` များကို အစားထိုးသည်။ (Windows လို `*.*` မသုံးဘဲ Unix တွင် ဖိုင်အားလုံးအတွက် `*` ကိုသာ သုံးရသည်။)",
    kpis: [
      { label: "Stage", value: "globbing", tone: "accent" },
      { label: "Matches", value: "a.txt, b.txt", tone: "ok" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "*.txt -> a.txt b.txt" },
      { kind: "mod", symbol: "~", text: "Single quotes '*.txt' would block this" },
    ],
  },
  {
    shortLabel: "3 execve()",
    tag: "EXEC",
    tagTone: "ok",
    heading: "3. Command Receives Expanded argv[]",
    bodyMy: "`echo` program သည် `*` ကို လုံးဝမမြင်ရဘဲ `[\"echo\", \"a.txt\", \"b.txt\"]` ကိုသာ လက်ခံရရှိသည်။",
    kpis: [
      { label: "Stage", value: "execve(2)", tone: "ok" },
      { label: "argv[1..2]", value: "a.txt, b.txt", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Output: a.txt b.txt" }],
    callout: {
      tone: "watch-out",
      label: "Watch Out · §2.4.4",
      textMy: "`find . -name '*.txt'` တွင် quote မပါပါက shell က အရင် expand လုပ်ပြီး find error တက်မည်။",
    },
  },
];

export function ShellExpansion() {
  return (
    <div data-testid="scene-shell-expansion">
      <DiagramStage
        title="Shell Expansion & Quoting"
        sectionRef="2.4"
        steps={SHELL_EXPANSION_STEPS}
        legend={["● Blue: shell parser active", "● Green: expanded argv[] passed to execve"]}
        renderDiagram={(stepIdx) => {
          const expanded = stepIdx >= 1;
          const execed = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Shell globbing architectural block diagram">
              <rect x="24" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="175" height="122" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.6" />
              <text x="32" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Terminal Input</text>
              <text x="32" y="88" fill="var(--accent)" fontFamily="var(--mono)" fontSize="12">$ echo *.txt</text>
              <text x="32" y="114" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">files: a.txt, b.txt</text>

              <line x1="193" y1="89" x2="240" y2="89" stroke={expanded ? "var(--accent)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

              <rect x="246" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="240" y="28" width="175" height="122" rx="10" fill={expanded ? "var(--accent-soft)" : "var(--bg)"} stroke={expanded ? "var(--accent)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="254" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Shell Parser</text>
              <text x="254" y="84" fill={expanded ? "var(--accent)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {expanded ? "glob: *.txt ->" : "waiting..."}
              </text>
              <text x="254" y="108" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11">
                {expanded ? "a.txt  b.txt" : ""}
              </text>

              <line x1="415" y1="89" x2="462" y2="89" stroke={execed ? "var(--ok)" : "var(--line)"} strokeWidth="2.2" strokeDasharray="5 4" />

              <rect x="468" y="34" width="175" height="122" rx="10" fill="var(--bg-3)" />
              <rect x="462" y="28" width="175" height="122" rx="10" fill={execed ? "var(--ok-soft)" : "var(--bg)"} stroke={execed ? "var(--ok)" : "var(--fg)"} strokeWidth="1.6" />
              <text x="476" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">execve(echo)</text>
              <text x="476" y="84" fill={execed ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {execed ? 'argv = ["echo",' : "not started"}
              </text>
              <text x="476" y="106" fill={execed ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {execed ? '"a.txt", "b.txt"]' : ""}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const PATH_LOOKUP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 /usr/local/bin",
    tag: "MISS",
    heading: "1. Check First `$PATH` Entry: `/usr/local/bin/ls`",
    bodyMy:
      "User က `ls` ဟု ရိုက်လိုက်သောအခါ shell သည် `$PATH` environment variable ထဲရှိ directory များကို ဘယ်မှညာ အစဉ်လိုက် စစ်ဆေးသည်။ ပထမဆုံး `/usr/local/bin/ls` ကို ရှာရာ မတွေ့ (`ENOENT`) ပါ။",
    kpis: [
      { label: "Probe", value: "/usr/local/bin/ls" },
      { label: "Result", value: "ENOENT", tone: "danger" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "stat(/usr/local/bin/ls) -> not found" }],
  },
  {
    shortLabel: "2 /usr/bin",
    tag: "HIT",
    tagTone: "ok",
    heading: "2. Found Executable in `/usr/bin/ls`",
    bodyMy:
      "ဒုတိယ directory ဖြစ်သော `/usr/bin/ls` တွင် executable binary ကို တွေ့ရှိသည်။ Shell သည် `fork()` + `execve(\"/usr/bin/ls\", ...)` ဖြင့် ချက်ချင်း run သည်။",
    kpis: [
      { label: "Probe", value: "/usr/bin/ls", tone: "ok" },
      { label: "Result", value: "EXEC", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "execve('/usr/bin/ls') succeeds" }],
  },
  {
    shortLabel: "3 Stop Search",
    tag: "FIRST MATCH",
    tagTone: "ok",
    heading: "3. Search Stops — `/bin/ls` Is Never Reached",
    bodyMy:
      "ပထမဆုံးတွေ့သော directory မှ program ကိုသာ run ပြီး ကျန် `$PATH` entries များကို ဆက်မရှာတော့ပါ။ ထို့ကြောင့် `$PATH` ထဲတွင် directory အစဉ်အလိုက် (order) သည် အလွန်အရေးကြီးသည်။",
    kpis: [
      { label: "Winner", value: "/usr/bin/ls", tone: "ok" },
      { label: "Skipped", value: "/bin" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Remaining $PATH dirs skipped (first match wins)" }],
    callout: {
      tone: "good-to-know",
      label: "Builtin vs $PATH",
      textMy: "`cd` ကဲ့သို့ shell built-in commands များသည် `$PATH` ကို မရှာဘဲ shell ကိုယ်တိုင် တိုက်ရိုက်လုပ်ဆောင်သည်။ (`type cd` ဖြင့် စစ်နိုင်သည်။)",
    },
  },
];

export function PathLookup() {
  return (
    <div data-testid="scene-path-lookup">
      <DiagramStage
        title="$PATH Left-to-Right Lookup Order"
        sectionRef="2.9"
        steps={PATH_LOOKUP_STEPS}
        legend={["● Red: ENOENT miss", "● Green: first executable match wins"]}
        renderDiagram={(stepIdx) => {
          const hit = stepIdx >= 1;
          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="PATH environment variable lookup order block diagram">
              {/* Dir 1 */}
              <rect x="24" y="42" width="182" height="106" rx="10" fill="var(--bg-3)" />
              <rect
                x="18"
                y="36"
                width="182"
                height="106"
                rx="10"
                fill={stepIdx === 0 ? "var(--danger-soft)" : "var(--bg)"}
                stroke={stepIdx === 0 ? "var(--danger)" : "var(--line)"}
                strokeWidth="1.6"
              />
              <text x="34" y="64" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">1ST IN $PATH</text>
              <text x="34" y="90" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">/usr/local/bin</text>
              <text x="34" y="118" fill="var(--danger)" fontFamily="var(--mono)" fontSize="11">ls → ENOENT</text>

              <line x1="200" y1="89" x2="240" y2="89" stroke="var(--accent)" strokeWidth="2" />
              <polygon points="233,84 233,94 240,89" fill="var(--accent)" />

              {/* Dir 2 */}
              <rect x="246" y="42" width="182" height="106" rx="10" fill="var(--bg-3)" />
              <rect
                x="240"
                y="36"
                width="182"
                height="106"
                rx="10"
                fill={hit ? "var(--ok-soft)" : "var(--bg)"}
                stroke={hit ? "var(--ok)" : "var(--fg)"}
                strokeWidth={hit ? 2 : 1.4}
              />
              <text x="256" y="64" fill={hit ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">2ND IN $PATH</text>
              <text x="256" y="90" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">/usr/bin</text>
              <text x="256" y="118" fill={hit ? "var(--ok)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="11">
                {hit ? "ls -> FOUND!" : "pending..."}
              </text>

              <line x1="422" y1="89" x2="462" y2="89" stroke="var(--line)" strokeWidth="1.5" strokeDasharray="5 5" />

              {/* Dir 3 */}
              <rect x="468" y="42" width="174" height="106" rx="10" fill="var(--bg-3)" />
              <rect x="462" y="36" width="174" height="106" rx="10" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.3" />
              <text x="478" y="64" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10.5">3RD IN $PATH</text>
              <text x="478" y="90" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600">/bin</text>
              <text x="478" y="118" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">
                {stepIdx === 2 ? "skipped" : "not checked"}
              </text>
            </svg>
          );
        }}
      />
    </div>
  );
}

const FD_PLUMBING_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Default TTY",
    tag: "DEFAULT",
    heading: "1. Default fd 0, 1, 2 -> Terminal",
    bodyMy: "Redirection မပါလျှင် stdin (0), stdout (1), stderr (2) အားလုံးသည် terminal window နှင့် ချိတ်နေသည်။",
    kpis: [
      { label: "fd 1 (stdout)", value: "/dev/pts/0" },
      { label: "fd 2 (stderr)", value: "/dev/pts/0" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Normal output & errors print to screen" }],
  },
  {
    shortLabel: "2 > out 2> err",
    tag: "SPLIT",
    heading: "2. Separate stdout and stderr",
    bodyMy: "`ls /nope > out 2> err` တွင် fd 1 ကို `out` ဖိုင်၊ fd 2 ကို `err` ဖိုင်သို့ သီးခြား ချိတ်ဆက်သည်။",
    kpis: [
      { label: "fd 1 (stdout)", value: "out", tone: "ok" },
      { label: "fd 2 (stderr)", value: "err", tone: "danger" },
    ],
    diffs: [
      { kind: "add", symbol: "+", text: "dup2(out_fd, 1)" },
      { kind: "add", symbol: "+", text: "dup2(err_fd, 2)" },
    ],
  },
  {
    shortLabel: "3 > out 2>&1",
    tag: "COMBINED",
    tagTone: "ok",
    heading: "3. Merge stderr into stdout (> out 2>&1)",
    bodyMy: "fd 1 ကို `out` ဖိုင်သို့ အရင်လွှဲပြီးမှ `2>&1` ဖြင့် fd 2 ကို fd 1 ညွှန်းနေသော `out` ဆီသို့ ပေါင်းချိတ်သည်။",
    kpis: [
      { label: "fd 1 (stdout)", value: "out", tone: "ok" },
      { label: "fd 2 (stderr)", value: "-> fd 1 (out)", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "Both stdout & stderr go to out" }],
    callout: {
      tone: "watch-out",
      label: "Order Matters",
      textMy: "`2>&1 > out` ဟု ပြောင်းပြန်ရေးပါက stderr သည် terminal ပေါ်သို့သာ ထွက်သွားမည်။",
    },
  },
];

export function FdPlumbing() {
  return (
    <div data-testid="scene-fd-plumbing">
      <DiagramStage
        title="File Descriptor Plumbing (fd 0 / 1 / 2)"
        sectionRef="2.14"
        steps={FD_PLUMBING_STEPS}
        legend={["● Green: stdout (fd 1)", "● Red: stderr (fd 2)"]}
        renderDiagram={(stepIdx) => {
          const split = stepIdx === 1;
          const merged = stepIdx === 2;
          return (
            <svg viewBox="0 0 660 200" role="img" aria-label="File descriptor redirection block diagram">
              <rect x="24" y="34" width="190" height="132" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="28" width="190" height="132" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.6" />
              <text x="34" y="54" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Process (ls)</text>
              <rect x="32" y="68" width="160" height="24" rx="5" fill="var(--bg-2)" stroke="var(--line)" />
              <text x="42" y="84" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">fd 0: stdin</text>
              <rect x="32" y="98" width="160" height="24" rx="5" fill="var(--ok-soft)" stroke="var(--ok)" />
              <text x="42" y="114" fill="var(--ok)" fontFamily="var(--mono)" fontSize="11">fd 1: stdout</text>
              <rect x="32" y="128" width="160" height="24" rx="5" fill="var(--danger-soft)" stroke="var(--danger)" />
              <text x="42" y="144" fill="var(--danger)" fontFamily="var(--mono)" fontSize="11">fd 2: stderr</text>

              <line x1="208" y1="110" x2="395" y2={split || merged ? 72 : 100} stroke="var(--ok)" strokeWidth="2.2" />
              <line x1="208" y1="140" x2="395" y2={split ? 140 : merged ? 78 : 110} stroke="var(--danger)" strokeWidth="2.2" />

              {stepIdx === 0 ? (
                <g>
                  <rect x="401" y="54" width="225" height="96" rx="10" fill="var(--bg-3)" />
                  <rect x="395" y="48" width="225" height="96" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.6" />
                  <text x="412" y="82" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Terminal (/dev/pts/0)</text>
                  <text x="412" y="108" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="11">stdout + stderr here</text>
                </g>
              ) : (
                <g>
                  <rect x="401" y="40" width="225" height="60" rx="10" fill="var(--bg-3)" />
                  <rect x="395" y="34" width="225" height="60" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" strokeWidth="1.6" />
                  <text x="412" y="60" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">File: /tmp/out</text>
                  <text x="412" y="80" fill="var(--ok)" fontFamily="var(--mono)" fontSize="10.5">
                    {merged ? "fd 1 + fd 2 (merged)" : "fd 1 (stdout only)"}
                  </text>

                  <rect x="401" y="114" width="225" height="56" rx="10" fill="var(--bg-3)" />
                  <rect x="395" y="108" width="225" height="56" rx="10" fill={split ? "var(--danger-soft)" : "var(--bg)"} stroke={split ? "var(--danger)" : "var(--line)"} strokeWidth="1.4" />
                  <text x="412" y="134" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">
                    {split ? "File: /tmp/err" : "Terminal (unused)"}
                  </text>
                  <text x="412" y="152" fill={split ? "var(--danger)" : "var(--fg-2)"} fontFamily="var(--mono)" fontSize="10.5">
                    {split ? "fd 2 (stderr only)" : "redirected away"}
                  </text>
                </g>
              )}
            </svg>
          );
        }}
      />
    </div>
  );
}

const SIGNAL_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1 Background",
    tag: "RUNNING",
    tagTone: "ok",
    heading: "1. Background Process Created (`sleep 30 &`)",
    bodyMy:
      "`&` ဖြင့် command ကို background တွင် run လိုက်သောအခါ shell က PID အသစ်ကို ပြပြီး prompt ချက်ချင်း ပြန်ပေးသည်။ Process သည် `S` (sleeping/running) state တွင် ရှိနေသည်။",
    kpis: [
      { label: "State", value: "S (Sleeping)", tone: "ok" },
      { label: "Signal", value: "none" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "PID 4210 spawned in background" }],
  },
  {
    shortLabel: "2 SIGSTOP",
    tag: "SUSPENDED",
    tagTone: "accent",
    heading: "2. Freeze Process (`kill -STOP` / `CTRL-Z`)",
    bodyMy:
      "`kill -STOP $PID` (သို့မဟုတ် foreground တွင် `CTRL-Z`) ပို့လိုက်လျှင် kernel က ထို process ကို ခဏရပ် (`T` stopped state) ထားလိုက်သည်။ Process သည် memory ထဲတွင် ကျန်နေဆဲဖြစ်သည်။",
    kpis: [
      { label: "State", value: "T (Stopped)", tone: "accent" },
      { label: "Signal", value: "SIGSTOP", tone: "accent" },
    ],
    diffs: [{ kind: "mod", symbol: "~", text: "Kernel suspends scheduling for PID 4210" }],
  },
  {
    shortLabel: "3 SIGCONT",
    tag: "RESUMED",
    tagTone: "ok",
    heading: "3. Resume Process (`kill -CONT` / `fg` / `bg`)",
    bodyMy:
      "`kill -CONT $PID` (သို့မဟုတ် `fg` / `bg`) ဖြင့် ရပ်ထားသော process ကို ပြန်လည်လည်ပတ်စေသည်။",
    kpis: [
      { label: "State", value: "S (Resumed)", tone: "ok" },
      { label: "Signal", value: "SIGCONT", tone: "ok" },
    ],
    diffs: [{ kind: "add", symbol: "+", text: "PID 4210 returns to active scheduling" }],
  },
  {
    shortLabel: "4 SIGTERM",
    tag: "GRACEFUL",
    tagTone: "danger",
    heading: "4. Graceful Stop (`kill $PID` = `SIGTERM`)",
    bodyMy:
      "Default `kill $PID` သည် `SIGTERM` ပို့ပြီး process ကို ဖိုင်များသိမ်း/cleanup လုပ်ကာ ယဉ်ကျေးစွာ ရပ်ခိုင်းသည်။ Process လုံးဝမတုံ့ပြန်မှသာ နောက်ဆုံးနည်းအဖြစ် `kill -9` (`SIGKILL`) ကို သုံးရမည်။",
    kpis: [
      { label: "State", value: "Terminated", tone: "danger" },
      { label: "Signal", value: "SIGTERM (15)", tone: "danger" },
    ],
    diffs: [{ kind: "err", symbol: "!", text: "Prefer SIGTERM before resorting to SIGKILL (-9)" }],
  },
];

export function SignalDelivery() {
  return (
    <div data-testid="scene-signal-delivery">
      <DiagramStage
        title="Process Signal Lifecycle (STOP / CONT / TERM)"
        sectionRef="2.16"
        steps={SIGNAL_STEPS}
        legend={["● Green: active/resumed", "● Blue: suspended (T)", "● Red: terminated"]}
        renderDiagram={(stepIdx) => {
          const stateText =
            stepIdx === 0 ? "S (running/sleep)" : stepIdx === 1 ? "T (stopped)" : stepIdx === 2 ? "S (resumed)" : "EXITED";
          const stroke =
            stepIdx === 0 || stepIdx === 2 ? "var(--ok)" : stepIdx === 1 ? "var(--accent)" : "var(--danger)";
          const fill =
            stepIdx === 0 || stepIdx === 2 ? "var(--ok-soft)" : stepIdx === 1 ? "var(--accent-soft)" : "var(--danger-soft)";
          const sig =
            stepIdx === 0 ? "spawn (&)" : stepIdx === 1 ? "SIGSTOP" : stepIdx === 2 ? "SIGCONT" : "SIGTERM (15)";

          return (
            <svg viewBox="0 0 660 190" role="img" aria-label="Signal delivery from shell through kernel to target process">
              {/* Shell */}
              <rect x="24" y="46" width="166" height="98" rx="10" fill="var(--bg-3)" />
              <rect x="18" y="40" width="166" height="98" rx="10" fill="var(--bg)" stroke="var(--fg)" strokeWidth="1.5" />
              <text x="34" y="68" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">User Shell</text>
              <text x="34" y="94" fill="var(--accent)" fontFamily="var(--mono)" fontSize="11">
                {stepIdx === 0 ? "sleep 30 &" : stepIdx === 1 ? "kill -STOP 4210" : stepIdx === 2 ? "kill -CONT 4210" : "kill 4210"}
              </text>
              <text x="34" y="118" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">syscall: kill(2)</text>

              <line x1="184" y1="89" x2="244" y2="89" stroke={stroke} strokeWidth="2.2" />
              <polygon points="237,84 237,94 244,89" fill={stroke} />

              {/* Kernel Signal Dispatcher */}
              <rect x="250" y="46" width="168" height="98" rx="10" fill="var(--bg-3)" />
              <rect x="244" y="40" width="168" height="98" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" />
              <text x="260" y="68" fill="var(--accent)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">Linux Kernel</text>
              <text x="260" y="94" fill="var(--fg)" fontFamily="var(--mono)" fontSize="11.5">{sig}</text>
              <text x="260" y="118" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">checks UID ownership</text>

              <line x1="412" y1="89" x2="472" y2="89" stroke={stroke} strokeWidth="2.2" />
              <polygon points="465,84 465,94 472,89" fill={stroke} />

              {/* Target Process */}
              <rect x="478" y="46" width="164" height="98" rx="10" fill="var(--bg-3)" />
              <rect x="472" y="40" width="164" height="98" rx="10" fill={fill} stroke={stroke} strokeWidth="1.8" />
              <text x="488" y="68" fill="var(--fg)" fontFamily="var(--mono)" fontSize="12" fontWeight="600">PID 4210 (sleep)</text>
              <text x="488" y="96" fill={stroke} fontFamily="var(--mono)" fontSize="12" fontWeight="600">{stateText}</text>
              <text x="488" y="118" fill="var(--fg-2)" fontFamily="var(--mono)" fontSize="10">visible in `ps x`</text>
            </svg>
          );
        }}
      />
    </div>
  );
}

export function PermBits() {
  const [bits, setBits] = useState([true, true, false, true, false, false, true, false, false]);
  const labels = ["u:r", "u:w", "u:x", "g:r", "g:w", "g:x", "o:r", "o:w", "o:x"];
  const octal = [0, 3, 6]
    .map((s) => (bits[s] ? 4 : 0) + (bits[s + 1] ? 2 : 0) + (bits[s + 2] ? 1 : 0))
    .join("");
  const sym = bits.map((on, i) => (on ? labels[i][2] : "-")).join("");

  return (
    <div className="card" data-testid="scene-perm-bits" style={{ margin: "1.4rem 0" }}>
      <h3 style={{ marginTop: 0 }}>Permission Bits Calculator (rwx ↔ Octal · §2.17)</h3>
      <p className="scene-desc" style={{ marginBottom: 12 }}>
        User (`u`), Group (`g`), Other (`o`) bits များကို နှိပ်၍ octal (`chmod`) နှင့် symbolic (`ls -l`) ပုံစံ ပြောင်းလဲပုံကို စမ်းကြည့်ပါ။
      </p>
      <div className="pill-row">
        {labels.map((lbl, i) => (
          <button
            key={lbl}
            type="button"
            className={`btn btn-ghost${bits[i] ? " active-toggle" : ""}`}
            onClick={() => setBits((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
          >
            {lbl}
          </button>
        ))}
      </div>
      <div className="trace-panel" style={{ fontFamily: "var(--mono)" }}>
        chmod {octal} file  →  -{sym}
      </div>
    </div>
  );
}

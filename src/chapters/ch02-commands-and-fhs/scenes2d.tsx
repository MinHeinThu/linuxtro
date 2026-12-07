import { useState } from "react";
import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";
import { StepPlayer } from "../../engine/StepPlayer";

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
    bodyMy: "Bourne shell သည် လက်ရှိ directory ကို ဖတ်ပြီး `*.txt` နှင့် ကိုက်သော `a.txt`, `b.txt` များကို အစားထိုးသည်။",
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

export function PathLookup() {
  const dirs = ["/usr/local/bin", "/usr/bin", "/bin"];
  const steps = [
    "1. Check /usr/local/bin/ls -> ENOENT (not found)",
    "2. Check /usr/bin/ls -> FOUND (executable) -> execve(/usr/bin/ls)!",
    "3. Stop searching — /bin/ls is not reached (first match wins).",
  ];
  return (
    <div className="card" data-testid="scene-path-lookup" style={{ margin: "1.2rem 0" }}>
      <h3 style={{ marginTop: 0 }}>$PATH Lookup Order (§2.9)</h3>
      <div className="pill-row">
        {dirs.map((d, i) => (
          <span key={d} className={`pill${i === 1 ? " ok" : ""}`}>
            {i + 1}. {d}
          </span>
        ))}
      </div>
      <StepPlayer totalSteps={steps.length} label="PATH lookup">
        {({ currentStep }) => <div className="trace-panel">{steps[currentStep]}</div>}
      </StepPlayer>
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
    <div className="card" data-testid="scene-perm-bits" style={{ margin: "1.2rem 0" }}>
      <h3 style={{ marginTop: 0 }}>Permission Bits Calculator (rwx ↔ Octal · §2.17)</h3>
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

export function SignalDelivery() {
  const steps = [
    "sleep 30 & -> background PID created (state: S sleeping)",
    "kill -STOP $PID -> Kernel suspends process (state: T stopped)",
    "kill -CONT $PID -> Kernel resumes process",
    "kill $PID (SIGTERM) -> Graceful termination requested (prefer over -9)",
  ];
  return (
    <div className="card" data-testid="scene-signal-delivery" style={{ margin: "1.2rem 0" }}>
      <h3 style={{ marginTop: 0 }}>Signal Delivery Lifecycle (§2.16)</h3>
      <StepPlayer totalSteps={steps.length} label="Signal delivery">
        {({ currentStep }) => <div className="trace-panel">{steps[currentStep]}</div>}
      </StepPlayer>
    </div>
  );
}

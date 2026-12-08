import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const QUOTING_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Unquoted",
    tag: "SPLIT",
    tagTone: "danger",
    heading: "Unquoted: $VAR ချဲ့ပြီး Spaces နှင့် * Glob ပါ ကွဲထွက်သွားသည်",
    bodyMy: "A=\"hello world\" ကို quote မလုပ်ဘဲ echo $A ရေးပါက word splitting ဖြစ်ပြီး 'hello' နှင့် 'world' ဟူ၍ arguments ၂ ခု ကွဲသွားသည်။",
    kpis: [{ label: "Input", value: "cmd $A" }, { label: "Args", value: "2 (Split!)", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Unquoted $1 တွင် space ပါလျှင် သို့ ဗလာဖြစ်လျှင် script bug ဖြစ်တတ်သည်" }],
  },
  {
    shortLabel: "2. Double Quotes",
    tag: "EXPAND SAFE",
    tagTone: "ok",
    heading: "Double Quotes (\"$A\"): Variable ချဲ့ပြီး Single Parameter အဖြစ် ထိန်းထားသည်",
    bodyMy: "\"$A\" သည် $A နှင့် $(cmd) ကို ချဲ့ပေးသော်လည်း spaces နှင့် * globbing မဖြစ်အောင် ကာကွယ်၍ single argument \"hello world\" အဖြစ် ပို့ပေးသည်။",
    kpis: [{ label: "Input", value: "cmd \"$A\"" }, { label: "Args", value: "1 (Safe)", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Shell scripts များတွင် variable 99% ကို \"$VAR\" ဖြင့် quote လုပ်ရမည်" }],
  },
  {
    shortLabel: "3. Single Quotes",
    tag: "LITERAL",
    tagTone: "accent",
    heading: "Single Quotes ('$A'): ဘာမှမချဲ့ဘဲ Literal အတိုင်း ထားသည်",
    bodyMy: "'$A *' သည် $A ကို variable အဖြစ် မချဲ့ဘဲ စာလုံး $A * အတိုင်း အတိအကျ ထားသည်။ Single quote ကိုယ်တိုင် ထည့်လိုလျှင် \\' ဖြင့် escape လုပ်ရသည်။",
    kpis: [{ label: "Input", value: "cmd '$A'" }, { label: "Output", value: "$A (Literal)", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "awk '{print $1}' တွင် shell က $1 မချဲ့မိစေရန် single quotes သုံးသည်" }],
  },
];

export function QuotingPlayground() {
  return (
    <DiagramStage
      title="QuotingPlayground — Unquoted vs Double vs Single Quotes"
      sectionRef="11.2"
      steps={QUOTING_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Shell quoting rules comparison">
          <g transform="translate(24, 34)">
            <rect width="712" height="50" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="356" y="30" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fill="var(--fg)">
              A=&quot;hello world&quot;   ·   Command:{" "}
              {step === 0 ? "mycmd $A" : step === 1 ? 'mycmd "$A"' : "mycmd '$A'"}
            </text>
          </g>
          {[
            { title: "Variable $A", val: step === 2 ? "NOT expanded" : "Expanded", x: 24, hi: step === 1 },
            { title: "Word Splitting", val: step === 0 ? "YES (2 args!)" : "NO (1 arg)", x: 274, hi: step === 0 },
            { title: "argv[1] Result", val: step === 0 ? '["hello","world"]' : step === 1 ? '["hello world"]' : '["$A"]', x: 524, hi: step === 2 },
          ].map((b) => (
            <g key={b.title} transform={`translate(${b.x}, 108)`}>
              <rect width="212" height="82" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="106" y="30" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.title}</text>
              <text x="106" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.val}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const TEST_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Exit Code 0",
    tag: "TRUE (0)",
    tagTone: "ok",
    heading: "if သည် Command ၏ Exit Code ($?) 0 ဖြစ်လျှင် then Branch ကို Run သည်",
    bodyMy: "[ -d /etc ] (သို့ if grep -q root /etc/passwd) သည် exit code 0 ပြန်သဖြင့် then block သို့ ဝင်သည်။ && သည်လည်း ရှေ့ command exit 0 ဖြစ်မှ နောက် command run သည်။",
    kpis: [{ label: "Exit $?", value: "0 (Success/True)", tone: "ok" }, { label: "Short-Circuit", value: "cmd1 && cmd2" }],
    diffs: [{ kind: "add", symbol: "+", text: "File tests (-f, -d, -r, -x), String (=, !=, -z), Numeric (-eq, -lt, -gt)" }],
  },
  {
    shortLabel: "2. Non-Zero & Guard",
    tag: "FALSE (!=0)",
    tagTone: "danger",
    heading: "Non-Zero Exit → else/elif Branch & Empty \"$1\" Guard",
    bodyMy: "Unquoted [ $1 = hi ] သည် $1 ဗလာဖြစ်လျှင် syntax error တက်သည်။ [ \"$1\" = hi ] (သို့ [ \"x$1\" = xhi ]) ဟု အမြဲ quote လုပ်ရပြီး patterns များလျှင် case ... esac ကို သုံးရသည်။",
    kpis: [{ label: "Exit $?", value: "1..255 (False)", tone: "danger" }, { label: "Safe Guard", value: '[ "$1" = "hi" ]' }],
    diffs: [{ kind: "err", symbol: "!", text: "cmd1 || cmd2 သည် cmd1 fail (!=0) ဖြစ်မှသာ cmd2 ကို run သည်" }],
  },
];

export function TestCommandFlow() {
  return (
    <DiagramStage
      title="TestCommandFlow — Exit Codes ($?), [ ] / test, && / || & case"
      sectionRef="11.5"
      steps={TEST_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Shell if/test exit code conditional flow">
          <g transform="translate(24, 60)">
            <rect width="236" height="96" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="118" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Condition Command</text>
            <text x="118" y="62" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--accent)">
              {step === 0 ? '[ -d /etc ]  →  $? = 0' : '[ "$1" = "hi" ]  →  $? = 1'}
            </text>
          </g>
          <path d="M264 88 L354 58" stroke={step === 0 ? "var(--ok)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch11-arr)" />
          <path d="M264 126 L354 156" stroke={step === 1 ? "var(--danger)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch11-arr)" />
          <g transform="translate(360, 22)">
            <rect width="376" height="74" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="188" y="30" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--ok)">then / && Branch ($? == 0)</text>
            <text x="188" y="54" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">Runs when command succeeds</text>
          </g>
          <g transform="translate(360, 122)">
            <rect width="376" height="74" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--danger)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="188" y="30" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--danger)">else / || Branch ($? != 0)</text>
            <text x="188" y="54" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">Runs on failure · Use case for many choices</text>
          </g>
          <defs>
            <marker id="ch11-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const STEPPER_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Special Vars",
    tag: "ARGS",
    tagTone: "accent",
    heading: "Special Variables: $0 (name), $1..$n (args), $# (count), \"$@\" (all), $$ (PID)",
    bodyMy: "Script ကို ./deploy.sh web \"my app\" ဟု run လျှင် $0=./deploy.sh, $1=web, $2=my app, $#=2 ဖြစ်ပြီး \"$@\" က spaces မကွဲစေဘဲ arguments အားလုံးကို ပြန်ပေးသည်။",
    kpis: [{ label: "$# (Count)", value: "2", tone: "accent" }, { label: "All Safe", value: '"$@"' }],
    diffs: [{ kind: "add", symbol: "+", text: "shift ခေါ်လျှင် $2 သည် $1 နေရာသို့ ရွှေ့သွားသည်" }],
  },
  {
    shortLabel: "2. Loops & $(...)",
    tag: "LOOP",
    tagTone: "ok",
    heading: "for / while Loops နှင့် Command Substitution $(...)",
    bodyMy: "for f in \"$@\"; do ... done ဖြင့် arguments တစ်ခုချင်း ပတ်လုပ်နိုင်ပြီး NAME=$(basename \"$f\" .txt) ဖြင့် command stdout ကို variable ထဲ ဖမ်းထည့်နိုင်သည်။",
    kpis: [{ label: "Subst", value: "$(command)", tone: "ok" }, { label: "Math", value: "$((a + b))" }],
    diffs: [{ kind: "add", symbol: "+", text: "while IFS= read -r line ဖြင့် ဖိုင်တစ်ကြောင်းချင်း ဘေးကင်းစွာ ဖတ်နိုင်သည်" }],
  },
];

export function ScriptStepper() {
  return (
    <DiagramStage
      title="ScriptStepper — Special Variables, Loops & Command Substitution"
      sectionRef="11.3"
      steps={STEPPER_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Shell script special variables and loop execution">
          {[
            { k: "$0", v: "./deploy.sh", x: 20 },
            { k: "$1", v: "web", x: 166 },
            { k: "$2", v: '"my app"', x: 312 },
            { k: "$#", v: "2", x: 458 },
            { k: "$?", v: "0 (OK)", x: 604 },
          ].map((item) => (
            <g key={item.k} transform={`translate(${item.x}, 40)`}>
              <rect width="136" height="76" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 1.8 : 1} />
              <text x="68" y="30" textAnchor="middle" fontFamily="var(--mono)" fontSize="14" fontWeight="700" fill="var(--accent)">{item.k}</text>
              <text x="68" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg)">{item.v}</text>
            </g>
          ))}
          <g transform="translate(20, 138)">
            <rect width="720" height="54" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="360" y="32" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">
              {step === 0
                ? 'Invocation: ./deploy.sh web "my app"  ·  $$ = current script PID'
                : 'for arg in "$@"; do echo "$(basename "$arg")"; done   ·   $((1 + 2)) = 3'}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const TRAP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. mktemp",
    tag: "SAFE TMP",
    tagTone: "ok",
    heading: "Predictable /tmp/foo.$$ အစား mktemp ဖြင့် ဖန်တီးပါ",
    bodyMy: "TMP=$(mktemp) သည် 0600 permissions ဖြင့် race-condition ကင်းသော unique temporary file ကို ဖန်တီးပေးသည်။",
    kpis: [{ label: "Create", value: "TMP=$(mktemp)", tone: "ok" }, { label: "Mode", value: "0600 (Owner Only)" }],
    diffs: [{ kind: "add", symbol: "+", text: "Symlink race-condition attack ကို ကာကွယ်ပေးသည်" }],
  },
  {
    shortLabel: "2. trap Cleanup",
    tag: "SIGNAL",
    tagTone: "accent",
    heading: "trap 'rm -f \"$TMP\"' INT TERM EXIT ဖြင့် အမြဲသန့်ရှင်းပါ",
    bodyMy: "Script သည် ပုံမှန်ပြီးဆုံးသည်ဖြစ်စေ (EXIT), user က Ctrl+C နှိပ်သည်ဖြစ်စေ (INT), kill ခံရသည်ဖြစ်စေ (TERM) trap handler က temp file ကို အလိုအလျောက် ဖျက်ပေးသည်။",
    kpis: [{ label: "Signals", value: "INT · TERM · EXIT", tone: "accent" }, { label: "Result", value: "Zero Leftover Files" }],
    diffs: [{ kind: "add", symbol: "+", text: "/tmp ထဲ အမှိုက်ဖိုင်များ မကျန်ခဲ့စေရန် production standard ဖြစ်သည်" }],
  },
];

export function TrapCleanup() {
  return (
    <DiagramStage
      title="TrapCleanup — Safe mktemp & Signal-Driven trap Cleanup"
      sectionRef="11.8"
      steps={TRAP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="mktemp and trap cleanup lifecycle">
          {[
            { title: "1. TMP=$(mktemp)", sub: "/tmp/tmp.X9a2k (0600)", x: 24, hi: step === 0 },
            { title: "2. Register trap", sub: "INT · TERM · EXIT", x: 274, hi: step === 1 },
            { title: "3. Auto Cleanup", sub: 'rm -f "$TMP" ✓', x: 524, hi: step === 1 },
          ].map((c, idx) => (
            <g key={c.title}>
              <g transform={`translate(${c.x}, 58)`}>
                <rect width="212" height="100" rx="8" fill="var(--bg-2)" stroke={c.hi ? "var(--ok)" : "var(--line)"} strokeWidth={c.hi ? 2 : 1} />
                <text x="106" y="38" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fontWeight="700" fill="var(--fg)">{c.title}</text>
                <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={c.hi ? "var(--ok)" : "var(--fg-2)"}>{c.sub}</text>
              </g>
              {idx < 2 ? (
                <path d={`M${c.x + 215} 108 L${c.x + 245} 108`} stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch11-arr2)" />
              ) : null}
            </g>
          ))}
          <defs>
            <marker id="ch11-arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const PIPE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. find -print0 | xargs -0",
    tag: "NULL-SAFE",
    tagTone: "ok",
    heading: "Space ပါသော Filenames များအတွက် find -print0 | xargs -0",
    bodyMy: "ရိုးရိုး find | xargs သည် filename ထဲ space ပါလျှင် ၂ ပိုင်းကွဲသွားသည်။ -print0 နှင့် xargs -0 တွဲသုံးခြင်းဖြင့် NULL byte (\\0) ဖြင့် ဘေးကင်းစွာ batch process လုပ်နိုင်သည်။",
    kpis: [{ label: "Delimiter", value: "NULL (\\0)", tone: "ok" }, { label: "Tools", value: "awk · sed · basename" }],
    diffs: [{ kind: "add", symbol: "+", text: "awk '{print $1}', sed 's/old/new/g', basename path .ext တို့နှင့် တွဲသုံးနိုင်သည်" }],
  },
  {
    shortLabel: "2. Subshell vs source vs exec",
    tag: "PROCESS",
    tagTone: "accent",
    heading: "(Subshell) vs . source vs exec ကွာခြားချက်",
    bodyMy: "(cd target && tar xf -) သည် subshell ဖွင့်၍ parent directory ကို မပြောင်းပါ။ . config.sh (source) သည် လက်ရှိ shell ထဲ တိုက်ရိုက် run သည်။ exec cmd သည် လက်ရှိ shell PID ကို အပြီးအစားထိုးလိုက်သည်။",
    kpis: [{ label: "( ... )", value: "Isolated Subshell" }, { label: ". file / exec", value: "Same Shell PID", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Subshell copy မ run မီ [ -d orig -a -d target ] အမြဲစစ်ပါ" }],
  },
];

export function PipelineXargs() {
  return (
    <DiagramStage
      title="PipelineXargs — Null-Safe xargs -0 & Subshell vs source vs exec"
      sectionRef="11.10.4"
      steps={PIPE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Null-safe xargs pipeline and subshell vs source vs exec">
          {step === 0 ? (
            <>
              {[
                { title: "find . -print0", sub: "my file.txt\\0a.txt\\0", x: 24 },
                { title: "xargs -0", sub: "Safe batch args", x: 274 },
                { title: "awk / sed / basename", sub: "Stream transform", x: 524 },
              ].map((c, idx) => (
                <g key={c.title}>
                  <g transform={`translate(${c.x}, 58)`}>
                    <rect width="212" height="100" rx="8" fill="var(--bg-2)" stroke="var(--ok)" strokeWidth="1.6" />
                    <text x="106" y="38" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--fg)">{c.title}</text>
                    <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">{c.sub}</text>
                  </g>
                  {idx < 2 ? (
                    <path d={`M${c.x + 215} 108 L${c.x + 245} 108`} stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch11-arr3)" />
                  ) : null}
                </g>
              ))}
            </>
          ) : (
            <>
              {[
                { title: "( cd dir && cmd )", sub: "Subshell · Parent untouched", x: 24, c: "var(--accent)" },
                { title: ". ./config.sh", sub: "Source · Modifies current env", x: 274, c: "var(--ok)" },
                { title: "exec /usr/bin/app", sub: "Replaces current shell PID", x: 524, c: "var(--danger)" },
              ].map((b) => (
                <g key={b.title} transform={`translate(${b.x}, 58)`}>
                  <rect width="212" height="100" rx="8" fill="var(--bg-2)" stroke={b.c} strokeWidth="1.8" />
                  <text x="106" y="38" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--fg)">{b.title}</text>
                  <text x="106" y="68" textAnchor="middle" fontSize="11" fill="var(--fg-2)">{b.sub}</text>
                </g>
              ))}
            </>
          )}
          <defs>
            <marker id="ch11-arr3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

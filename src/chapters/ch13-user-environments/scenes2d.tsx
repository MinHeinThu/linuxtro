import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const DECISION_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Login Shell",
    tag: "SSH / CONSOLE",
    tagTone: "accent",
    heading: "Login Shell (echo $0 အစ -): /etc/profile → ~/.bash_profile",
    bodyMy: "SSH သို့ `/bin/login` ဖြင့် ဝင်လာသော login shell သည် `/etc/profile` ကို အရင်ဖတ်ပြီး `~/.bash_profile`, `~/.bash_login`, `~/.profile` ထဲမှ ပထမဆုံးတွေ့သော ဖိုင်တစ်ခုတည်းကိုသာ run သည် (`~/.bashrc` ကို အလိုအလျောက် မဖတ်ပါ)။",
    kpis: [{ label: "Check", value: "echo $0 -> -bash" }, { label: "Reads", value: ".bash_profile", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "~/.bash_profile ထဲတွင် `. $HOME/.bashrc` ထည့်ထားခြင်းဖြင့် နှစ်မျိုးလုံး တူညီစေသည်" }],
  },
  {
    shortLabel: "2. Non-Login Shell",
    tag: "GUI TERMINAL",
    tagTone: "ok",
    heading: "Non-Login Interactive Shell (GNOME Terminal / xterm): ~/.bashrc",
    bodyMy: "Desktop terminal ဖွင့်လိုက်သော non-login interactive shell သည် `/etc/bashrc` (သို့ `/etc/bash.bashrc`) ပြီးနောက် `~/.bashrc` ကို ဖတ်သည်။",
    kpis: [{ label: "Check", value: "$- contains 'i'" }, { label: "Reads", value: "~/.bashrc", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Environment variables (PATH, EDITOR, PAGER) ကို .bashrc ထဲ ထားပြီး .bash_profile က source လုပ်ပါ" }],
  },
  {
    shortLabel: "3. Non-Interactive",
    tag: "SCRIPTS / SCP",
    tagTone: "danger",
    heading: "Non-Interactive Shell (Scripts / scp): Startup Files မဖတ်ပါ — Stdout မထုတ်ရ!",
    bodyMy: "Shell scripts များနှင့် `scp`/`rsync` non-interactive sessions များသည် startup files မဖတ်သလို၊ `.bashrc` ထဲတွင် `echo` (stdout) ပါနေပါက `scp`/`rsync` protocol stream ပျက်သွားတတ်သည်။",
    kpis: [{ label: "Check", value: "case $- in *i*)" }, { label: "Rule", value: "Zero Stdout!", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Startup file ထဲတွင် stdout print, DISPLAY, နှင့် LD_LIBRARY_PATH လုံးဝ မထည့်ပါနှင့်" }],
  },
];

export function StartupDecisionTree() {
  return (
    <DiagramStage
      title="StartupDecisionTree — Bash Login vs Non-Login vs Non-Interactive"
      sectionRef="13.4.1"
      steps={DECISION_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 215" role="img" aria-label="Bash startup file decision tree">
          {[
            { t: "Login Shell", s: "SSH / Console (-bash)", f: "/etc/profile -> .bash_profile", x: 24, active: step === 0 },
            { t: "Non-Login Interactive", s: "Terminal Window (bash)", f: "/etc/bashrc -> ~/.bashrc", x: 274, active: step === 1 },
            { t: "Non-Interactive", s: "Scripts / scp / rsync", f: "Skips dotfiles (No stdout!)", x: 524, active: step === 2 },
          ].map((b) => (
            <g key={b.t} transform={`translate(${b.x}, 42)`}>
              <rect width="212" height="126" rx="8" fill="var(--bg-2)" stroke={b.active ? (step === 2 ? "#dc2626" : "var(--accent)") : "var(--line)"} strokeWidth={b.active ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">{b.s}</text>
              <text x="106" y="100" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={b.active ? "var(--accent)" : "var(--fg)"}>{b.f}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const PATH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Safe Precedence",
    tag: "RECOMMENDED",
    tagTone: "ok",
    heading: "Safe PATH Order: $HOME/.local/bin : /usr/local/bin : /usr/bin : /bin",
    bodyMy: "User ကိုယ်ပိုင် scripts (`$HOME/bin` သို့ `$HOME/.local/bin`) နှင့် site-specific overrides (`/usr/local/bin`) ကို `/usr/bin` ရှေ့တွင် ထားခြင်းဖြင့် စနစ်တကျ override လုပ်နိုင်သည်။",
    kpis: [{ label: "Priority 1", value: "$HOME/bin" }, { label: "Priority 2", value: "/usr/local/bin", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "App အသစ်တိုင်း PATH ထဲ မထည့်ဘဲ /usr/local/bin ထဲ symlink ထားပါ" }],
  },
  {
    shortLabel: "2. Dot (.) Danger",
    tag: "TROJAN RISK",
    tagTone: "danger",
    heading: "PATH ထဲ . (Dot) လုံးဝ မထည့်ပါနှင့် — ရှေ့ရော နောက်ပါ အန္တရာယ်ရှိ!",
    bodyMy: "`. ` ကို ရှေ့ဆုံးထားလျှင် untrusted folder ထဲက `ls` Trojan ကို run မိနိုင်ပြီး၊ နောက်ဆုံးထားလျှင်လည်း `sl` သို့ `ks` လို typo ကို ချောင်းထားသော malware run မိနိုင်သည်။",
    kpis: [{ label: "Bad PATH", value: ".:/usr/bin or /usr/bin:.", tone: "danger" }, { label: "Safe Run", value: "./myscript.sh" }],
    diffs: [{ kind: "err", symbol: "!", text: "လက်ရှိ directory မှ binary run လိုလျှင် အမြဲ ./program ဟု အတိအကျ ရိုက်ပါ" }],
  },
];

export function PathBuilder() {
  return (
    <DiagramStage
      title="PathBuilder — $PATH Search Precedence & Why Never Dot (.)"
      sectionRef="13.3.1"
      steps={PATH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 200" role="img" aria-label="PATH search precedence">
          {(step === 0
            ? ["$HOME/.local/bin", "/usr/local/bin", "/usr/bin", "/bin"]
            : [". (TROJAN!)", "/usr/local/bin", "/usr/bin", ". (TYPO RISK!)"]
          ).map((dir, i) => (
            <g key={dir} transform={`translate(${24 + i * 182}, 58)`}>
              <rect width="166" height="80" rx="8" fill="var(--bg-2)" stroke={dir.includes(".") && step === 1 ? "#dc2626" : "var(--accent)"} strokeWidth={dir.includes(".") && step === 1 ? 2 : 1.5} />
              <text x="83" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg-2)">Step {i + 1}</text>
              <text x="83" y="60" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={dir.includes(".") && step === 1 ? "#dc2626" : "var(--fg)"}>{dir}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const PS1_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Clean Prompt",
    tag: "CLEAN",
    tagTone: "ok",
    heading: "PS1='\\u@\\h:\\W\\$ ' — ရှင်းလင်းပြီး Root (#) vs User ($) ခွဲပြသည်",
    bodyMy: "`\\u` (username), `\\h` (short host), `\\W` (current dir basename), နှင့် `\\$` (normal user တွင် `$`, root တွင် `#`) တို့ဖြင့် တိုတိုရှင်းရှင်း ထားသင့်သည်။",
    kpis: [{ label: "PS1", value: "'\\u@\\h:\\W\\$ '" }, { label: "Rendered", value: "kio@rocky:docs$ ", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Single quotes ဖြင့် ရေးမှ prompt ပေါ်တိုင်း dynamically evaluate ဖြစ်သည်" }],
  },
  {
    shortLabel: "2. Special Char Trap",
    tag: "AVOID >",
    tagTone: "danger",
    heading: "Prompt ထဲ { } = & < > (အထူးသဖြင့် >) လုံးဝ မထည့်ပါနှင့်!",
    bodyMy: "Prompt တွင် `>` ထည့်ထားပါက terminal output ကို မတော်တဆ copy-paste လုပ်မိချိန် `>` သည် stdout redirection ဖြစ်သွားပြီး လက်ရှိ folder ထဲ ဖိုင်ဗလာများ ဆောက်မိ/overwrite ဖြစ်နိုင်သည်။",
    kpis: [{ label: "Dangerous", value: "kio> ls", tone: "danger" }, { label: "Bug", value: "Creates file 'ls'!" }],
    diffs: [{ kind: "err", symbol: "!", text: "Prompt အဆုံးတွင် အမြဲ $ (သို့ #) ကိုသာ သုံးပါ" }],
  },
];

export function Ps1Builder() {
  return (
    <DiagramStage
      title="Ps1Builder — Clean PS1 Prompt Escapes & Copy-Paste '>' Trap"
      sectionRef="13.3.3"
      steps={PS1_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="PS1 prompt escapes and pitfalls">
          <g transform="translate(36, 36)">
            <rect width="688" height="118" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "#dc2626" : "var(--accent)"} strokeWidth="2" />
            <text x="344" y="42" textAnchor="middle" fontFamily="var(--mono)" fontSize="14" fontWeight="700" fill="var(--fg)">
              {step === 0 ? "PS1='\\u@\\h:\\W\\$ '  →  kio@rocky:linuxtro$ " : "BAD PS1='\\u> '  →  pasted 'kio> app.conf' truncates app.conf!"}
            </text>
            <text x="344" y="84" textAnchor="middle" fontSize="12" fill={step === 1 ? "#dc2626" : "var(--fg-2)"}>
              {step === 0 ? "\\u=user · \\h=host · \\w=full path · \\W=basename · \\!=history · \\$=$ or #" : "Never put { } = & < > in PS1 prompt strings"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const UMASK_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. umask 022",
    tag: "DEFAULT / SHARED",
    tagTone: "ok",
    heading: "umask 022 → Files 644 (rw-r--r--) · Dirs 755 (rwxr-xr-x)",
    bodyMy: "Group နှင့် Other မှ write bit (`2`) ကိုသာ ဖြုတ်ချပြီး read access ပေးထားသည်။ Single-user စက်များနှင့် pseudo-user daemons များ ဖတ်ရန်လိုသော ဖိုင်များအတွက် သင့်တော်သည်။",
    kpis: [{ label: "New File", value: "666 & ~022 = 644", tone: "ok" }, { label: "New Dir", value: "777 & ~022 = 755" }],
    diffs: [{ kind: "add", symbol: "+", text: "Owner=rw, Group=r, Other=r (ဖိုင်အသစ်တွင် execute bit default မပါ)" }],
  },
  {
    shortLabel: "2. umask 077",
    tag: "PRIVATE / STRICT",
    tagTone: "accent",
    heading: "umask 077 → Files 600 (rw-------) · Dirs 700 (rwx------)",
    bodyMy: "Group နှင့် Other ၏ rwx (`7`) အားလုံးကို ဖြုတ်ချ၍ owner တစ်ဦးတည်းသာ ဝင်ကြည့်ခွင့်ပေးသည်။ Multi-user servers နှင့် mail/SSH key files များအတွက် အလွန်လုံခြုံသည်။",
    kpis: [{ label: "New File", value: "666 & ~077 = 600", tone: "accent" }, { label: "New Dir", value: "777 & ~077 = 700" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Mail apps နှင့် ssh-keygen များက umask 077 ကို အလိုအလျောက် override လုပ်လေ့ရှိသည်" }],
  },
];

export function UmaskCalculator() {
  return (
    <DiagramStage
      title="UmaskCalculator — Default Creation Permissions (022 vs 077)"
      sectionRef="13.3.5"
      steps={UMASK_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="umask permission calculation">
          {[
            { label: "Base File (666)", val: step === 0 ? "666 - 022 = 644 (rw-r--r--)" : "666 - 077 = 600 (rw-------)", x: 36 },
            { label: "Base Dir (777)", val: step === 0 ? "777 - 022 = 755 (rwxr-xr-x)" : "777 - 077 = 700 (rwx------)", x: 396 },
          ].map((c) => (
            <g key={c.label} transform={`translate(${c.x}, 42)`}>
              <rect width="328" height="106" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
              <text x="164" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{c.label}</text>
              <text x="164" y="76" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fill="var(--accent)">{c.val}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

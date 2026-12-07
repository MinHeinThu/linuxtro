import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const JOURNAL_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Collect",
    tag: "COLLECT",
    tagTone: "accent",
    heading: "systemd-journald က Logs အားလုံးကို စုဆောင်းသည်",
    bodyMy: "Kernel ring buffer, systemd unit stdout/stderr, နှင့် /dev/log syslog messages များကို systemd-journald က ဖမ်းယူပြီး /var/log/journal တွင် binary index ဖြင့် သိမ်းသည်။",
    kpis: [{ label: "Store", value: "/var/log/journal", tone: "accent" }, { label: "Trusted", value: "_PID · _UNIT" }],
    diffs: [{ kind: "add", symbol: "+", text: "Structured binary journal entries များ အလိုအလျောက် index ဖြစ်သည်" }],
    callout: { tone: "good-to-know", label: "Trusted Fields", textMy: "Underscore (_) ဖြင့်စသော fields (_PID, _SYSTEMD_UNIT) များကို client program က အတုမလုပ်နိုင်ပါ။" },
  },
  {
    shortLabel: "2. Filter (-S/-u/-b)",
    tag: "FILTER",
    tagTone: "accent",
    heading: "Time (-S), Unit (-u) နှင့် Boot (-b) ဖြင့် စစ်ထုတ်ခြင်း",
    bodyMy: "journalctl -u sshd -S -4h -b ဟု ပေါင်းစပ်စစ်ထုတ်ခြင်းဖြင့် ယခု boot ၏ နောက်ဆုံး ၄ နာရီအတွင်း sshd messages သီးသန့်ကို ချက်ချင်း ရှာနိုင်သည်။",
    kpis: [{ label: "Time", value: "-S -4h", tone: "accent" }, { label: "Boot", value: "-b / -b -1" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Fire-hose log များမှ သက်ဆိုင်ရာ unit + time slice သာ ကျန်ခဲ့သည်" }],
  },
  {
    shortLabel: "3. Severity & -f",
    tag: "LIVE",
    tagTone: "ok",
    heading: "Severity (0:emerg..7:debug) နှင့် Real-Time Follow (-f)",
    bodyMy: "journalctl -p 3 ဖြင့် emerg(0), alert(1), crit(2), err(3) အဆင့်မြင့် အမှားများသာ ကြည့်နိုင်ပြီး journalctl -f ဖြင့် အသစ်ဝင်လာသော logs များကို live စောင့်ကြည့်နိုင်သည်။",
    kpis: [{ label: "Range", value: "0 (emerg) → 7 (debug)" }, { label: "Live", value: "journalctl -f", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "tail -f အစား binary journal အတွက် journalctl -f ကို သုံးသည်" }],
  },
];

export function JournalFilterPipeline() {
  return (
    <DiagramStage
      title="JournalFilterPipeline — journald & journalctl Filtering"
      sectionRef="7.1.2"
      steps={JOURNAL_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="journald collection and journalctl filtering pipeline">
          <g transform="translate(18, 56)">
            <rect width="175" height="96" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="87" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Log Sources</text>
            <text x="87" y="50" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Kernel · /dev/log</text>
            <text x="87" y="68" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Unit stdout/stderr</text>
            <text x="87" y="85" textAnchor="middle" fontSize="10" fill="var(--accent)">_PID · _UID · _UNIT</text>
          </g>
          <path d="M196 104 L240 104" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch07-arr)" />
          <g transform="translate(244, 46)">
            <rect width="205" height="116" rx="8" fill="var(--bg-2)" stroke={step <= 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="102" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">systemd-journald</text>
            <text x="102" y="48" textAnchor="middle" fontSize="11" fill="var(--fg-2)">/var/log/journal</text>
            <text x="102" y="68" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Indexed Binary Store</text>
            <rect x="20" y="80" width="165" height="24" rx="4" fill="var(--bg)" stroke="var(--line)" />
            <text x="102" y="96" textAnchor="middle" fontSize="10.5" fill="var(--fg)">Optional → rsyslogd</text>
          </g>
          <path d="M452 104 L496 104" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch07-arr)" />
          <g transform="translate(500, 40)">
            <rect width="242" height="128" rx="8" fill="var(--bg-2)" stroke={step >= 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step >= 1 ? 2 : 1} />
            <text x="121" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">journalctl Filters</text>
            <text x="121" y="50" textAnchor="middle" fontSize="11" fill={step === 1 ? "var(--accent)" : "var(--fg-2)"}>-S -4h  ·  -u sshd  ·  -b -1</text>
            <text x="121" y="72" textAnchor="middle" fontSize="11" fill={step === 2 ? "var(--accent)" : "var(--fg-2)"}>-p 0..3 (emerg..err)</text>
            <text x="121" y="94" textAnchor="middle" fontSize="11" fill={step === 2 ? "var(--accent)" : "var(--fg-2)"}>-k (kernel)  ·  -f (follow)</text>
            <text x="121" y="114" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">-g regex  ·  -N fields</text>
          </g>
          <defs>
            <marker id="ch07-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const ROTATE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Active Logs",
    tag: "ACTIVE",
    tagTone: "accent",
    heading: "Rotation မတိုင်မီ Logfile များ",
    bodyMy: "auth.log သည် လက်ရှိအသစ်ဆုံး messages များ ရေးနေသော ဖိုင်ဖြစ်ပြီး auth.log.1, .2, .3 တို့သည် တဖြည်းဖြည်း ဟောင်းသော အပိုင်းများဖြစ်သည်။",
    kpis: [{ label: "Current", value: "auth.log (#410)", tone: "accent" }, { label: "Oldest", value: "auth.log.3" }],
    diffs: [{ kind: "mod", symbol: "~", text: "rsyslogd သည် inode #410 (auth.log) ကို ဖွင့်ရေးနေသည်" }],
  },
  {
    shortLabel: "2. Delete & Rename",
    tag: "ROTATE",
    tagTone: "danger",
    heading: "logrotate က အဟောင်းဆုံးကို ဖျက်၍ ဂဏန်းရွှေ့ rename လုပ်သည်",
    bodyMy: "auth.log.3 ကို ဖျက်ပြီး auth.log.2 → .3, auth.log.1 → .2, auth.log → auth.log.1 ဟု အစဉ်လိုက် rename လုပ်သည် (အချို့ distro တွင် .2.gz ချုံ့သည်)။",
    kpis: [{ label: "Deleted", value: "auth.log.3", tone: "danger" }, { label: "Renamed", value: "auth.log → .1" }],
    diffs: [{ kind: "err", symbol: "!", text: "auth.log.3 ဖျက်ပြီး ကျန်ဖိုင်များ ၁ ဆင့်စီ ရွှေ့သည်" }],
  },
  {
    shortLabel: "3. Open FD vs New",
    tag: "INODE",
    tagTone: "ok",
    heading: "Open File Descriptor က Renamed Inode ထဲ ဆက်ရေးသည်",
    bodyMy: "Linux တွင် ဖိုင်ကို ဖွင့်ထားပြီးသားဆိုလျှင် rename ဖြစ်သွားလည်း open fd သည် မူရင်း inode (#410 = ယခု auth.log.1) ထဲ ဆက်ရေးမည်။ အသစ် open() ခေါ်မှ auth.log အသစ် ဖန်တီးသည်။",
    kpis: [{ label: "Old FD", value: "writes → .1", tone: "accent" }, { label: "New open()", value: "creates auth.log", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "SIGHUP / reopen ပို့မှ daemon က auth.log အသစ်ထဲ ပြောင်းရေးသည်" }],
    callout: { tone: "watch-out", label: "Inode Mental Model", textMy: "Linux I/O သည် filename ကိုမကြည့်ဘဲ open file descriptor ညွှန်သော inode ကိုသာ ကြည့်သည်။" },
  },
];

export function LogRotationRename() {
  return (
    <DiagramStage
      title="LogRotationRename — logrotate & Open File Descriptors"
      sectionRef="7.1.3"
      steps={ROTATE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="logrotate file rename sequence and open fd inode behavior">
          {[
            { name: step === 0 ? "auth.log" : "auth.log (new)", sub: step === 0 ? "inode #410" : "inode #512", x: 30, active: step === 2 },
            { name: "auth.log.1", sub: step === 0 ? "inode #399" : "inode #410", x: 215, active: step === 1 },
            { name: "auth.log.2", sub: step === 0 ? "inode #380" : "inode #399 (.gz)", x: 400, active: false },
            { name: "auth.log.3", sub: step === 0 ? "oldest" : step === 1 ? "deleted → #380" : "inode #380", x: 585, active: false },
          ].map((box, i) => (
            <g key={i} transform={`translate(${box.x}, 48)`}>
              <rect
                width="150"
                height="86"
                rx="8"
                fill="var(--bg-2)"
                stroke={box.active ? "var(--accent)" : "var(--line)"}
                strokeWidth={box.active ? 2 : 1}
              />
              <text x="75" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{box.name}</text>
              <text x="75" y="58" textAnchor="middle" fontSize="11" fill="var(--fg-2)">{box.sub}</text>
            </g>
          ))}
          <g transform="translate(30, 156)">
            <rect width="705" height="44" rx="6" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="352" y="27" textAnchor="middle" fontSize="12" fill="var(--fg)">
              {step === 0
                ? "rsyslogd open fd → inode #410 (auth.log)"
                : step === 1
                ? "logrotate: rm .3 → mv .2 .3 → mv .1 .2 → mv auth.log auth.log.1"
                : "Already-open fd still writes to inode #410 (auth.log.1) until reopened → new auth.log (#512)"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const CRON_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. User Crontab",
    tag: "5 FIELDS",
    tagTone: "accent",
    heading: "User Crontab Format: 15 09 5,14 * * /home/juser/bin/spmake",
    bodyMy: "Minute (0–59), Hour (0–23), Day of Month (1–31), Month (1–12), Day of Week (0–7, 0 နှင့် 7 နှစ်ခုလုံး Sunday) ဟူ၍ time fields ၅ ခုနောက်တွင် command ရေးသည်။",
    kpis: [{ label: "Schedule", value: "5th & 14th 09:15", tone: "accent" }, { label: "Edit Tool", value: "crontab -e" }],
    diffs: [{ kind: "add", symbol: "+", text: "5,14 ကဲ့သို့ comma ဖြင့် နေ့ရက်များစွာ ရွေးနိုင်သည်" }],
  },
  {
    shortLabel: "2. /etc/crontab",
    tag: "+USER",
    tagTone: "danger",
    heading: "System Crontab တွင် Extra Username Field ပါဝင်သည်",
    bodyMy: "/etc/crontab နှင့် /etc/cron.d/* တွင် time fields ၅ ခုနောက်၌ command မတိုင်မီ ဘယ် user အနေဖြင့် run မလဲ (ဥပမာ root) ဟူသော field အပိုတစ်ခု ပါဝင်သည်။",
    kpis: [{ label: "Location", value: "/etc/crontab" }, { label: "Extra Field", value: "username (root)", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "User crontab တွင် username မထည့်ရ; /etc/crontab တွင် မဖြစ်မနေ ထည့်ရသည်" }],
  },
  {
    shortLabel: "3. systemd Timer",
    tag: "TIMER",
    tagTone: "ok",
    heading: "Modern Alternative: .timer + Type=oneshot .service",
    bodyMy: "OnCalendar=*-*-* *:00/20 ဖြင့် ၂၀ မိနစ်တစ်ခါ .service unit ကို activate လုပ်နိုင်ပြီး cgroups tracking, journald logs, နှင့် dependencies အားသာချက် ရရှိသည်။",
    kpis: [{ label: "Directive", value: "OnCalendar=", tone: "ok" }, { label: "Ad-hoc", value: "systemd-run" }],
    diffs: [{ kind: "add", symbol: "+", text: "Regular user timers logout ပြီး ဆက် run ရန် loginctl enable-linger လိုသည်" }],
  },
];

export function CronFieldMatcher() {
  const fields = [
    { val: "15", name: "Minute", range: "0–59" },
    { val: "09", name: "Hour", range: "0–23" },
    { val: "5,14", name: "Day (Mo)", range: "1–31" },
    { val: "*", name: "Month", range: "1–12" },
    { val: "*", name: "Weekday", range: "0–7 (Sun)" },
  ];
  return (
    <DiagramStage
      title="CronFieldMatcher — cron vs /etc/crontab vs systemd.timer"
      sectionRef="7.6"
      steps={CRON_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Cron 5-field matcher, /etc/crontab user field, and systemd OnCalendar timer">
          {step < 2 ? (
            <>
              {fields.map((f, idx) => (
                <g key={f.name} transform={`translate(${18 + idx * 106}, 52)`}>
                  <rect width="96" height="92" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 1.8 : 1} />
                  <text x="48" y="34" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--accent)">{f.val}</text>
                  <text x="48" y="58" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--fg)">{f.name}</text>
                  <text x="48" y="76" textAnchor="middle" fontSize="10" fill="var(--fg-2)">{f.range}</text>
                </g>
              ))}
              {step === 1 ? (
                <g transform="translate(550, 52)">
                  <rect width="84" height="92" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
                  <text x="42" y="34" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--accent)">root</text>
                  <text x="42" y="58" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--fg)">User</text>
                  <text x="42" y="76" textAnchor="middle" fontSize="10" fill="var(--fg-2)">/etc/crontab</text>
                </g>
              ) : null}
              <g transform={`translate(${step === 1 ? 644 : 552}, 52)`}>
                <rect width={step === 1 ? 102 : 192} height="92" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
                <text x={step === 1 ? 51 : 96} y="42" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">Command</text>
                <text x={step === 1 ? 51 : 96} y="64" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">{step === 1 ? "cleansys" : "/home/juser/spmake"}</text>
              </g>
            </>
          ) : (
            <>
              <g transform="translate(46, 52)">
                <rect width="290" height="108" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
                <text x="145" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">loggertest.timer</text>
                <text x="145" y="54" textAnchor="middle" fontSize="11.5" fill="var(--accent)">OnCalendar=*-*-* *:00/20</text>
                <text x="145" y="76" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Unit=loggertest.service</text>
                <text x="145" y="94" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">WantedBy=timers.target</text>
              </g>
              <path d="M342 106 L414 106" stroke="var(--accent)" strokeWidth="2" markerEnd="url(#ch07-arr2)" />
              <g transform="translate(420, 52)">
                <rect width="290" height="108" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
                <text x="145" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">loggertest.service</text>
                <text x="145" y="54" textAnchor="middle" fontSize="11.5" fill="var(--accent)">Type=oneshot</text>
                <text x="145" y="76" textAnchor="middle" fontSize="11" fill="var(--fg-2)">ExecStart=/usr/bin/logger ...</text>
                <text x="145" y="94" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">Tracked in cgroups + journald</text>
              </g>
              <defs>
                <marker id="ch07-arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent)" />
                </marker>
              </defs>
            </>
          )}
        </svg>
      )}
    />
  );
}

const UID_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Normal Process",
    tag: "NORMAL",
    tagTone: "accent",
    heading: "ပုံမှန် Process တွင် ruid == euid == saved UID",
    bodyMy: "Regular user (UID 1000) က ပုံမှန် command run သည့်အခါ Real UID (owner) နှင့် Effective UID (actor/permissions) နှစ်ခုလုံး 1000 ဖြစ်သည်။",
    kpis: [{ label: "ruid", value: "1000" }, { label: "euid", value: "1000" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Normal user process သည် setuid() ဖြင့် root မပြောင်းနိုင်ပါ" }],
  },
  {
    shortLabel: "2. setuid-root",
    tag: "SETUID",
    tagTone: "ok",
    heading: "setuid-root Binary (passwd / sudo) Run ချိန်",
    bodyMy: "setuid-root binary ကို run လိုက်သည်နှင့် kernel က euid ကို 0 (root) သို့ ပြောင်းပေးပြီး ruid ကို 1000 (မူလ user) အတိုင်း ဆက်ထားပေးသည်။",
    kpis: [{ label: "ruid (owner)", value: "1000" }, { label: "euid (actor)", value: "0 (root)", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "euid=0 ဖြစ်သွား၍ /etc/shadow ပြင်ခြင်း သို့ setuid() ခေါ်ခြင်း လုပ်နိုင်သည်" }],
  },
  {
    shortLabel: "3. setuid() Call",
    tag: "SUDO",
    tagTone: "danger",
    heading: "sudo က ruid နှင့် euid နှစ်ခုလုံးကို Target User သို့ ပြောင်းသည်",
    bodyMy: "sudo သည် euid=0 ရပြီးနောက် setuid() syscall ဖြင့် ruid နှင့် euid နှစ်ခုလုံးကို target user (ဥပမာ root 0) သို့ ပြောင်းလိုက်သဖြင့် မူလ regular user က ထို process ကို ပြန် kill မရတော့ပါ။",
    kpis: [{ label: "ruid", value: "0 (root)", tone: "danger" }, { label: "euid", value: "0 (root)", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "setuid-root bug ရှိလျှင် local privilege escalation ဖြစ်နိုင်၍ အထူးသတိထားရမည်" }],
  },
];

export function UidSwitching() {
  const ruid = (stepVal: number) => (stepVal < 2 ? "1000 (juser)" : "0 (root)");
  const euid = (stepVal: number) => (stepVal === 0 ? "1000 (juser)" : "0 (root)");
  const suid = (stepVal: number) => (stepVal === 0 ? "1000" : "0 (saved)");

  return (
    <DiagramStage
      title="UidSwitching — Real UID vs Effective UID vs Saved UID"
      sectionRef="7.9.2"
      steps={UID_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Process Real UID, Effective UID, and Saved UID switching">
          {[
            { title: "Real UID (ruid)", role: "Process Owner (signals/kill)", val: ruid(step), x: 32, hi: step === 2 },
            { title: "Effective UID (euid)", role: "Actor (file access rights)", val: euid(step), x: 274, hi: step >= 1 },
            { title: "Saved UID", role: "Toggle backup for setuid()", val: suid(step), x: 516, hi: false },
          ].map((c) => (
            <g key={c.title} transform={`translate(${c.x}, 48)`}>
              <rect width="212" height="114" rx="8" fill="var(--bg-2)" stroke={c.hi ? "var(--accent)" : "var(--line)"} strokeWidth={c.hi ? 2 : 1} />
              <text x="106" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{c.title}</text>
              <text x="106" y="50" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">{c.role}</text>
              <rect x="24" y="66" width="164" height="32" rx="6" fill="var(--bg)" stroke="var(--line)" />
              <text x="106" y="87" textAnchor="middle" fontSize="13" fontWeight="700" fill={c.hi ? "var(--accent)" : "var(--fg)"}>{c.val}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

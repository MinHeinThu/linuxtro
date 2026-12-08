import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const SLASH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. No Slash (dir)",
    tag: "CREATE DIR",
    tagTone: "accent",
    heading: "rsync -a dir dest_dir → dest_dir/dir/{a,b} ဖန်တီးသည်",
    bodyMy: "Source တွင် trailing slash (/) မပါပါက `dir` directory ကိုယ်တိုင်ကို `dest_dir` အတွင်း ထည့်ကူးပေးသဖြင့် `dest_dir/dir/a` နှင့် `dest_dir/dir/b` ဖြစ်လာသည်။",
    kpis: [{ label: "Command", value: "rsync -a dir dest_dir" }, { label: "Result", value: "dest_dir/dir/{a,b}", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "dest_dir အတွင်း dir subdirectory အသစ် ဖန်တီးပေးသည်" }],
  },
  {
    shortLabel: "2. Trailing Slash (dir/)",
    tag: "CONTENTS ONLY",
    tagTone: "ok",
    heading: "rsync -a dir/ dest_dir → dest_dir/{a,b} တိုက်ရိုက်ထည့်သည်",
    bodyMy: "Source နောက်တွင် `/` ထည့်လိုက်ပါက `dir` ကိုယ်တိုင် မဖန်တီးဘဲ ၎င်းအတွင်းရှိ `a` နှင့် `b` ကို `dest_dir` ထဲ တိုက်ရိုက်ကူးထည့်ပေးသည် (`cp dir/* dest_dir` နှင့် ဆင်တူသည်)။",
    kpis: [{ label: "Command", value: "rsync -a dir/ dest_dir" }, { label: "Result", value: "dest_dir/{a,b}", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "dest_dir/dir မဆောက်ဘဲ contents များကိုသာ တိုက်ရိုက်ထည့်သည်" }],
  },
  {
    shortLabel: "3. --delete + TAB Trap",
    tag: "DANGER",
    tagTone: "danger",
    heading: "Trailing Slash + --delete တွဲမိလျှင် အခြားဖိုင်များ ဖျက်ခံရနိုင်!",
    bodyMy: "Shell TAB completion က `dir/` ဟု `/` အလိုအလျောက် ထည့်ပေးပြီး `--delete` နှင့် တွဲ run မိပါက `dest_dir` ထဲရှိ အခြားမဆိုင်သော ဖိုင်များကိုပါ ဖျက်ပစ်နိုင်သည်။ အမြဲ `-nv` dry-run အရင်စစ်ပါ။",
    kpis: [{ label: "Safe Check", value: "rsync -nva --delete", tone: "danger" }, { label: "Rule", value: "Dry-run First" }],
    diffs: [{ kind: "err", symbol: "!", text: "TAB completion ကြောင့် trailing / မတော်တဆ မပါစေရန် အမြဲ -nv ဖြင့် ကြိုစစ်ပါ" }],
    callout: { tone: "watch-out", label: "Book Warning §12.2.3", textMy: "--delete နှင့် trailing slash ကို တွဲမသုံးမီ rsync -nva ဖြင့် ဖျက်မည့်စာရင်းကို အရင်စစ်ပါ။" },
  },
];

export function RsyncTrailingSlash() {
  return (
    <DiagramStage
      title="RsyncTrailingSlash — dir vs dir/ နှင့် --delete Trap"
      sectionRef="12.2.3"
      steps={SLASH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="rsync trailing slash behavior">
          <g transform="translate(24, 34)">
            <rect width="200" height="150" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="100" y="28" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">Source: {step === 0 ? "dir" : "dir/"}</text>
            <rect x="24" y="48" width="152" height="34" rx="6" fill="var(--bg)" stroke="var(--line)" />
            <text x="100" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">dir/a</text>
            <rect x="24" y="96" width="152" height="34" rx="6" fill="var(--bg)" stroke="var(--line)" />
            <text x="100" y="118" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">dir/b</text>
          </g>
          <line x1="234" y1="109" x2="366" y2="109" stroke={step === 2 ? "#dc2626" : "var(--accent)"} strokeWidth="2.5" />
          <text x="300" y="94" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fontWeight="700" fill={step === 2 ? "#dc2626" : "var(--accent)"}>
            {step === 0 ? "rsync -a dir" : step === 1 ? "rsync -a dir/" : "rsync -a --delete dir/"}
          </text>
          <g transform="translate(380, 24)">
            <rect width="356" height="172" rx="8" fill="var(--bg-2)" stroke={step === 2 ? "#dc2626" : "var(--accent)"} strokeWidth="2" />
            <text x="178" y="28" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">Destination: dest_dir</text>
            {step === 0 ? (
              <g transform="translate(26, 44)">
                <rect width="304" height="108" rx="6" fill="var(--bg)" stroke="var(--accent)" />
                <text x="152" y="26" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--accent)">dest_dir/dir/</text>
                <text x="152" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">a  ·  b</text>
                <text x="152" y="88" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Subdirectory dir ဖန်တီးထည့်ပေးသည်</text>
              </g>
            ) : (
              <g transform="translate(26, 44)">
                <rect width="304" height="50" rx="6" fill="var(--bg)" stroke="var(--line)" />
                <text x="152" y="30" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill="var(--fg)">dest_dir/a  ·  dest_dir/b</text>
                <rect y="62" width="304" height="46" rx="6" fill="var(--bg)" stroke={step === 2 ? "#dc2626" : "var(--line)"} />
                <text x="152" y="90" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={step === 2 ? "#dc2626" : "var(--fg-2)"}>
                  {step === 2 ? "dest_dir/other_file -> DELETED!" : "dir/ ကိုယ်တိုင် မဖန်တီးပါ"}
                </text>
              </g>
            )}
          </g>
        </svg>
      )}
    />
  );
}

const QUICK_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Quick Check",
    tag: "FAST DEFAULT",
    tagTone: "ok",
    heading: "Default Quick Check: Size + mtime တူလျှင် Skip လုပ်သည်",
    bodyMy: "rsync သည် `stat()` ဖြင့် file size နှင့် modification timestamp (`mtime`) တူနေသော ဖိုင်များကို မပြောင်းလဲဟု ယူဆ၍ မကူးဘဲ ကျော်သွားသဖြင့် ဒုတိယအကြိမ် sync သည် အလွန်မြန်သည်။",
    kpis: [{ label: "Check", value: "size + mtime" }, { label: "I/O Cost", value: "Very Low", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "rsync -av --stats ဖြင့် skipped vs transferred stats ကြည့်နိုင်သည်" }],
  },
  {
    shortLabel: "2. --checksum (-c)",
    tag: "DEEP VERIFY",
    tagTone: "accent",
    heading: "-c (--checksum): Size တူသော်လည်း Content ကို Hash စစ်သည်",
    bodyMy: "Fixed-size database/binary ဖိုင်များ သို့မဟုတ် sensitive data များအတွက် `-c` (`--checksum`) သုံးပါက နှစ်ဖက်လုံးရှိ ဖိုင် content ကို checksum တွက်စစ်ပေးသည်။",
    kpis: [{ label: "Flag", value: "-c / --checksum" }, { label: "Cost", value: "Higher Disk + CPU", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Safeguards: --ignore-existing, -b (--backup + --suffix), -u (--update)" }],
  },
  {
    shortLabel: "3. -z & --bwlimit",
    tag: "NETWORK TUNE",
    tagTone: "accent",
    heading: "WAN တွင် -z နှင့် --bwlimit သုံးပြီး Fast LAN တွင် -z မလိုပါ",
    bodyMy: "နှေးသော WAN uplink တွင် `-z` (compression) နှင့် `--bwlimit=10000` (KB/s limit) က uplink မပိတ်ဆို့အောင် ကူညီသော်လည်း fast 1Gbps/10Gbps LAN တွင် `-z` သည် CPU bottleneck ဖြစ်စေနိုင်သည်။",
    kpis: [{ label: "WAN", value: "-az --bwlimit=..." }, { label: "Fast LAN", value: "-a (No -z)" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Interactive SSH/HTTP packets မနှေးစေရန် --bwlimit ဖြင့် uplink ချန်ထားပါ" }],
  },
];

export function RsyncQuickCheck() {
  return (
    <DiagramStage
      title="RsyncQuickCheck — Quick Check, Checksum (-c), Safeguards & Bandwidth"
      sectionRef="12.2.5"
      steps={QUICK_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 210" role="img" aria-label="rsync quick check and tuning options">
          {[
            { t: "1. Quick Check", s: "size + mtime", d: "Default fast skip", x: 24, active: step === 0 },
            { t: "2. Safeguards", s: "-c | -b | -u", d: "Checksum / Backup / Update", x: 274, active: step === 1 },
            { t: "3. Wire Tuning", s: "-z | --bwlimit", d: "WAN compress & rate limit", x: 524, active: step === 2 },
          ].map((box) => (
            <g key={box.t} transform={`translate(${box.x}, 48)`}>
              <rect width="212" height="114" rx="8" fill="var(--bg-2)" stroke={box.active ? "var(--accent)" : "var(--line)"} strokeWidth={box.active ? 2 : 1} />
              <text x="106" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{box.t}</text>
              <text x="106" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fill={box.active ? "var(--accent)" : "var(--fg-2)"}>{box.s}</text>
              <text x="106" y="94" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">{box.d}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const FUSE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. App -> Kernel VFS",
    tag: "SYSCALL",
    tagTone: "accent",
    heading: "App က /mnt/remote/file ကို ပုံမှန် Local File လို open()/read() ခေါ်သည်",
    bodyMy: "User program (`cat`, `ls`, editor) သည် remote protocol ကို သိစရာမလိုဘဲ mountpoint ပေါ်ရှိ ဖိုင်ကို standard VFS syscall ဖြင့် ဖွင့်ဖတ်သည်။",
    kpis: [{ label: "Boundary", value: "User -> Kernel VFS" }, { label: "Mount", value: "/mnt/remote" }],
    diffs: [{ kind: "add", symbol: "+", text: "VFS က FUSE mountpoint ဖြစ်ကြောင်း သိပြီး /dev/fuse queue ထဲ ပို့သည်" }],
  },
  {
    shortLabel: "2. /dev/fuse -> Daemon",
    tag: "USER SPACE",
    tagTone: "ok",
    heading: "User-Space FUSE Daemon (sshfs / S3 client) က Auth & Encryption ကိုင်တွယ်သည်",
    bodyMy: "NFS ကဲ့သို့ kernel code ထဲ auth ထည့်စရာမလိုဘဲ user-space daemon က SSH/SFTP သို့မဟုတ် TLS (HTTPS) ဖြင့် remote server/cloud storage ထံမှ data ဆွဲယူပေးသည်။",
    kpis: [{ label: "Device", value: "/dev/fuse" }, { label: "Security", value: "SSH / TLS in User Space", tone: "ok" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Unmount လုပ်ရန် normal user သည် fusermount -u mountpoint ကို သုံးရသည်" }],
  },
];

export function FuseRequestFlow() {
  return (
    <DiagramStage
      title="FuseRequestFlow — SSHFS နှင့် Cloud Storage FUSE Architecture"
      sectionRef="12.7"
      steps={FUSE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 210" role="img" aria-label="FUSE request flow between kernel VFS and user-space daemon">
          {[
            { t: "User App", s: "read(/mnt/remote/a)", x: 20, hi: step === 0 },
            { t: "Kernel VFS", s: "FUSE driver (/dev/fuse)", x: 205, hi: step === 0 },
            { t: "FUSE Daemon", s: "sshfs / s3fs (User Space)", x: 390, hi: step === 1 },
            { t: "Remote / Cloud", s: "SFTP (SSH) or S3 (TLS)", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 54)`}>
              <rect width="165" height="96" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="36" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="48" x2="185" y2="48" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const LATENCY_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Sequential Stream",
    tag: "SMOOTH",
    tagTone: "ok",
    heading: "Sequential Streaming (Video/Audio): Prefetch & Buffer ကြောင့် အဆင်ပြေသည်",
    bodyMy: "ဖိုင်ကြီးတစ်ခုကို အစဉ်လိုက် ဖတ်သည့်အခါ server နှင့် client က နောက်လာမည့် blocks များကို ကြိုတင် prefetch/buffer လုပ်နိုင်သဖြင့် network throughput ကို အပြည့်အဝ သုံးနိုင်သည်။",
    kpis: [{ label: "Pattern", value: "Sequential Read" }, { label: "Network Fit", value: "Good (Buffered)", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Media streaming နှင့် large archive backups များသည် NAS/NFS ပေါ်တွင် ကောင်းစွာအလုပ်လုပ်သည်" }],
  },
  {
    shortLabel: "2. Random Small Files",
    tag: "LATENCY BOUND",
    tagTone: "danger",
    heading: "Random Small-File I/O (Compile / Git / Edit): Network Latency ကြောင့် နှေးကွေးသည်",
    bodyMy: "ဖိုင်သေးထောင်ပေါင်းများစွာကို random ဖွင့်ဖတ်တိုင်း server က request decode → disk lookup → reply ပြန်ပို့ရသဖြင့် CPU သည် network round-trip latency ကို ထိုင်စောင့်နေရသည်။",
    kpis: [{ label: "Pattern", value: "Random Small I/O" }, { label: "Best Storage", value: "Local SSD/NVMe", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Software development, git repos, နှင့် video editing များကို local disk ပေါ်တွင်သာ ထားပါ" }],
  },
];

export function LatencyVsThroughput() {
  return (
    <DiagramStage
      title="LatencyVsThroughput — Sequential Streaming vs Random Small-File Access"
      sectionRef="12.3.1"
      steps={LATENCY_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 210" role="img" aria-label="Network file sharing latency versus throughput">
          <g transform="translate(24, 34)">
            <rect width="340" height="140" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Sequential Stream (NAS OK)</text>
            <rect x="28" y="58" width="284" height="28" rx="6" fill="var(--accent)" opacity="0.22" stroke="var(--accent)" />
            <text x="170" y="77" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg)">[Prefetch Buffer ==========&gt;]</text>
            <text x="170" y="118" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">Predictable read · Low RTT stalls</text>
          </g>
          <g transform="translate(396, 34)">
            <rect width="340" height="140" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "#dc2626" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="170" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Random Small Files (Local Disk!)</text>
            <text x="170" y="76" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={step === 1 ? "#dc2626" : "var(--fg-2)"}>stat() -&gt; wait RTT -&gt; open() -&gt; wait RTT</text>
            <text x="170" y="118" textAnchor="middle" fontSize="11.5" fill="var(--fg-2)">CPU stalls waiting on network latency</text>
          </g>
        </svg>
      )}
    />
  );
}

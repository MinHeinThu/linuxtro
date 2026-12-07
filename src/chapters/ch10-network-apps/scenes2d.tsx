import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const HTTP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. TCP Connect",
    tag: "CONNECT",
    tagTone: "accent",
    heading: "Client က Server TCP Port 80/443 သို့ Byte Stream ဖွင့်သည်",
    bodyMy: "HTTP သည် TCP bidirectional byte stream ပေါ်တွင် အလုပ်လုပ်သည်။ Client (curl / browser) က ephemeral port မှ server port 80/443 ထံ ချိတ်ဆက်သည်။",
    kpis: [{ label: "Transport", value: "TCP Stream", tone: "accent" }, { label: "Tool", value: "curl --trace-ascii" }],
    diffs: [{ kind: "add", symbol: "+", text: "TCP 3-way handshake ပြီး၍ bidirectional byte stream အသင့်ဖြစ်သည်" }],
  },
  {
    shortLabel: "2. GET Request",
    tag: "REQUEST",
    tagTone: "accent",
    heading: "Plaintext Request: GET / HTTP/1.1 + Host Header + Blank Line",
    bodyMy: "HTTP/1.1 တွင် server တစ်လုံးတည်း၌ domain များစွာ host နိုင်ရန် Host: header မဖြစ်မနေ လိုအပ်ပြီး blank line (Enter ၂ ချက်) ဖြင့် request ပြီးဆုံးကြောင်း အချက်ပြသည်။",
    kpis: [{ label: "Method", value: "GET / HTTP/1.1" }, { label: "Required", value: "Host: header", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "HTTP/2 နှင့် HTTP/3 (QUIC) တို့သည် ခေတ်မီ binary/multiplexed protocols များဖြစ်သည်" }],
  },
  {
    shortLabel: "3. 200 OK",
    tag: "RESPONSE",
    tagTone: "ok",
    heading: "Server က Status Code (200 OK), Headers နှင့် Body ပြန်ပို့သည်",
    bodyMy: "Web server က HTTP/1.1 200 OK, Content-Type, Content-Length headers နှင့် HTML body ကို တူညီသော TCP stream ပေါ်မှ ပြန်ပို့ပေးသည်။",
    kpis: [{ label: "Status", value: "200 OK", tone: "ok" }, { label: "Inspect", value: "curl -I <url>" }],
    diffs: [{ kind: "add", symbol: "+", text: "curl -I ဖြင့် body မယူဘဲ response headers သီးသန့် စစ်နိုင်သည်" }],
  },
];

export function HttpBytestream() {
  return (
    <DiagramStage
      title="HttpBytestream — HTTP/1.1 Request & Response Over TCP"
      sectionRef="10.1"
      steps={HTTP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="HTTP request and response over TCP byte stream">
          <g transform="translate(24, 52)">
            <rect width="184" height="110" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="92" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Client (curl)</text>
            <text x="92" y="60" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">ephemeral:54312</text>
            <text x="92" y="84" textAnchor="middle" fontSize="10.5" fill="var(--accent)">SOCK_STREAM</text>
          </g>
          <path d="M214 86 L544 86" stroke={step <= 1 ? "var(--accent)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch10-arr)" />
          <text x="380" y="74" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={step <= 1 ? "var(--accent)" : "var(--fg-2)"}>
            {step === 0 ? "TCP SYN / SYN-ACK / ACK" : "GET / HTTP/1.1 · Host: example.com"}
          </text>
          <path d="M544 132 L214 132" stroke={step === 2 ? "var(--ok)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch10-arr2)" />
          <text x="380" y="152" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={step === 2 ? "var(--ok)" : "var(--fg-2)"}>
            HTTP/1.1 200 OK · Content-Type: text/html
          </text>
          <g transform="translate(552, 52)">
            <rect width="184" height="110" rx="8" fill="var(--bg-2)" stroke={step === 2 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 2 ? 2 : 1} />
            <text x="92" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Web Server</text>
            <text x="92" y="60" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">port 80 / 443</text>
            <text x="92" y="84" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">nginx / httpd</text>
          </g>
          <defs>
            <marker id="ch10-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent)" />
            </marker>
            <marker id="ch10-arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--ok)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const ACCEPT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Listener Socket",
    tag: "LISTEN",
    tagTone: "accent",
    heading: "Master Server Process သည် Listener Socket ဖြင့် စောင့်နားထောင်သည်",
    bodyMy: "sshd သို့ httpd master process သည် port 22/80 တွင် listening socket တစ်ခုတည်းဖြင့် incoming connections များကို စောင့်နေသည်။",
    kpis: [{ label: "Master FD", value: "Listener Socket", tone: "accent" }, { label: "State", value: "LISTEN" }],
    diffs: [{ kind: "add", symbol: "+", text: "Master process သည် client data ကိုယ်တိုင် မဖတ်ဘဲ connection အသစ်သာ စောင့်သည်" }],
  },
  {
    shortLabel: "2. accept()",
    tag: "ACCEPT",
    tagTone: "ok",
    heading: "Connection ဝင်လာလျှင် accept() က Dedicated Read/Write Socket အသစ်ဖန်တီးသည်",
    bodyMy: "accept() system call သည် ထို client တစ်ဦးတည်းအတွက် သီးသန့် connected read/write socket FD အသစ်ကို ပြန်ပေးပြီး မူလ listener socket က ဆက်နားထောင်နေနိုင်သည်။",
    kpis: [{ label: "Syscall", value: "accept()", tone: "ok" }, { label: "New FD", value: "Connected R/W" }],
    diffs: [{ kind: "add", symbol: "+", text: "Listener socket နှင့် per-client read/write socket ၂ မျိုး ကွဲသွားသည်" }],
  },
  {
    shortLabel: "3. fork() Child",
    tag: "FORK",
    tagTone: "ok",
    heading: "fork() ဖြင့် Child Process အသစ်ဖွင့်၍ Client ကို တာဝန်လွှဲပေးသည်",
    bodyMy: "Master process က fork() ဖြင့် child process အသစ်ကို ဖန်တီးကာ connected socket ဖြင့် recv()/send() လုပ်ခိုင်းပြီး၊ master က နောက်ထပ် clients များကို ဆက်လက် accept() လုပ်နိုင်သည်။",
    kpis: [{ label: "Handler", value: "Child Process", tone: "ok" }, { label: "Master", value: "Back to LISTEN" }],
    diffs: [{ kind: "add", symbol: "+", text: "Concurrent clients များစွာကို တစ်ပြိုင်နက် ဝန်ဆောင်မှုပေးနိုင်သည်" }],
  },
];

export function AcceptForkFlow() {
  return (
    <DiagramStage
      title="AcceptForkFlow — Listener Socket → accept() → fork() Child Handler"
      sectionRef="10.9"
      steps={ACCEPT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Network server listener socket accept and fork child flow">
          <g transform="translate(24, 56)">
            <rect width="204" height="106" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="2" />
            <text x="102" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Master Process</text>
            <text x="102" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">Listener Socket (:22)</text>
            <text x="102" y="84" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">Always stays in LISTEN</text>
          </g>
          <path d="M232 109 L286 109" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch10-arr3)" />
          <g transform="translate(292, 56)">
            <rect width="176" height="106" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="88" y="34" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fontWeight="700" fill="var(--fg)">accept()</text>
            <text x="88" y="60" textAnchor="middle" fontSize="11" fill="var(--fg-2)">New R/W Socket</text>
            <text x="88" y="84" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">+ fork()</text>
          </g>
          <path d="M472 109 L524 109" stroke={step === 2 ? "var(--ok)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch10-arr3)" />
          <g transform="translate(530, 56)">
            <rect width="206" height="106" rx="8" fill="var(--bg-2)" stroke={step === 2 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 2 ? 2 : 1} />
            <text x="103" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Child Process</text>
            <text x="103" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={step === 2 ? "var(--ok)" : "var(--fg-2)"}>Dedicated R/W FD</text>
            <text x="103" y="84" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">recv() / send() client</text>
          </g>
          <defs>
            <marker id="ch10-arr3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const SSH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Host Key Check",
    tag: "HOST KEY",
    tagTone: "accent",
    heading: "Server က /etc/ssh/ssh_host_*_key.pub ဖြင့် မိမိဘယ်သူလဲ သက်သေပြသည်",
    bodyMy: "SSH client ချိတ်ဆက်သည်နှင့် server ၏ public host key ကို ~/.ssh/known_hosts နှင့် တိုက်စစ်ပြီး encrypted session key ကို ဖလှယ်သည်။",
    kpis: [{ label: "Server Keys", value: "/etc/ssh/ssh_host_*" }, { label: "Client Cache", value: "~/.ssh/known_hosts" }],
    diffs: [{ kind: "add", symbol: "+", text: "Cleartext sniffing မရနိုင်အောင် traffic တစ်ခုလုံး encrypt ဖြစ်သွားသည်" }],
  },
  {
    shortLabel: "2. User Key Auth",
    tag: "PUBKEY",
    tagTone: "ok",
    heading: "Public Key Auth: Server authorized_keys vs Client Private Key (600)",
    bodyMy: "Server သည် ~/.ssh/authorized_keys ထဲရှိ user public key ဖြင့် challenge ပေးပြီး client က မိမိ၏ private key (chmod 600 — ဘယ်သူ့ကိုမှ မပြရ!) ဖြင့် sign ပြန်ပေးကာ password မလိုဘဲ ဝင်သည်။",
    kpis: [{ label: "Private Key", value: "chmod 600 (Secret!)", tone: "danger" }, { label: "Public Key", value: "authorized_keys", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Private key သည် ဘယ်တော့မှ network ပေါ်သို့ မထွက်ပါ" }],
  },
];

export function SshKeyHandshake() {
  return (
    <DiagramStage
      title="SshKeyHandshake — Host Key Verification & Public-Key Authentication"
      sectionRef="10.3.1"
      steps={SSH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="SSH host key check and public-key authentication handshake">
          <g transform="translate(28, 46)">
            <rect width="220" height="124" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="110" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">SSH Client</text>
            <text x="110" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">~/.ssh/known_hosts</text>
            <rect x="20" y="72" width="180" height="34" rx="5" fill="var(--bg)" stroke={step === 1 ? "var(--danger)" : "var(--line)"} />
            <text x="110" y="93" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--danger)">id_ed25519 (600)</text>
          </g>
          <path d="M254 108 L504 108" stroke={step === 1 ? "var(--ok)" : "var(--accent)"} strokeWidth="2.5" strokeDasharray="6 4" />
          <text x="380" y="92" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">
            {step === 0 ? "1. Host Key + Encrypted Tunnel" : "2. Signed Challenge (No Private Key Sent)"}
          </text>
          <g transform="translate(512, 46)">
            <rect width="220" height="124" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="110" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">sshd Server (:22)</text>
            <text x="110" y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">/etc/ssh/ssh_host_*</text>
            <rect x="20" y="72" width="180" height="34" rx="5" fill="var(--bg)" stroke={step === 1 ? "var(--ok)" : "var(--line)"} />
            <text x="110" y="93" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">~/.ssh/authorized_keys</text>
          </g>
        </svg>
      )}
    />
  );
}

const KNOWN_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Fingerprint Match",
    tag: "OK",
    tagTone: "ok",
    heading: "ပုံမှန်အခြေအနေ: Server Host Key သည် known_hosts နှင့် တူညီသည်",
    bodyMy: "ယခင်သိမ်းထားသော ~/.ssh/known_hosts fingerprint နှင့် server ပို့သော host key ကိုက်ညီသဖြင့် SSH connection ကို ယုံကြည်စွာ ဆက်လက်လုပ်ဆောင်သည်။",
    kpis: [{ label: "Status", value: "Verified", tone: "ok" }, { label: "File", value: "~/.ssh/known_hosts" }],
    diffs: [{ kind: "add", symbol: "+", text: "Host identity မှန်ကန်ကြောင်း အတည်ပြုပြီး" }],
  },
  {
    shortLabel: "2. Mismatch Alert!",
    tag: "MITM RISK",
    tagTone: "danger",
    heading: "REMOTE HOST IDENTIFICATION HAS CHANGED! — မဖျက်ခင် အရင်စစ်ပါ",
    bodyMy: "Host key မတူတော့လျှင် SSH က ချက်ချင်းရပ်တန့်သတိပေးသည်။ Server OS reinstall လုပ်ထား၍လား သို့မဟုတ် Man-in-the-Middle (MITM) attack လား သေချာစစ်ပြီးမှသာ ssh-keygen -R <host> ဖြင့် ဟောင်းကိုဖယ်ရှားရမည်။",
    kpis: [{ label: "Action", value: "STOP & Verify!", tone: "danger" }, { label: "Fix (if legit)", value: "ssh-keygen -R host" }],
    diffs: [{ kind: "err", symbol: "!", text: "မစစ်ဆေးဘဲ StrictHostKeyChecking=no မသုံးပါနှင့်" }],
  },
];

export function KnownHostsMismatch() {
  return (
    <DiagramStage
      title="KnownHostsMismatch — Detecting Host Key Changes & MITM"
      sectionRef="10.3.4"
      steps={KNOWN_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="SSH known_hosts fingerprint verification and mismatch warning">
          <g transform="translate(28, 46)">
            <rect width="320" height="124" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="160" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Saved in ~/.ssh/known_hosts</text>
            <text x="160" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">10.0.0.5 ssh-ed25519</text>
            <text x="160" y="92" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill="var(--accent)">SHA256:9fA2...kL81</text>
          </g>
          <g transform="translate(412, 46)">
            <rect width="320" height="124" rx="8" fill="var(--bg-2)" stroke={step === 0 ? "var(--ok)" : "var(--danger)"} strokeWidth="2" />
            <text x="160" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Received from 10.0.0.5</text>
            <text x="160" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill="var(--fg-2)">10.0.0.5 ssh-ed25519</text>
            <text x="160" y="92" textAnchor="middle" fontFamily="var(--mono)" fontSize="12" fontWeight="700" fill={step === 0 ? "var(--ok)" : "var(--danger)"}>
              {step === 0 ? "SHA256:9fA2...kL81 (MATCH ✓)" : "SHA256:Xx99...ZZ00 (MISMATCH!)"}
            </text>
          </g>
        </svg>
      )}
    />
  );
}

const TCPDUMP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. BPF Filter",
    tag: "FILTER",
    tagTone: "accent",
    heading: "BPF Primitives: tcp, udp, ip, ip6, port, host, net + Operators (and/or/!)",
    bodyMy: "tcpdump သည် NIC ကို promiscuous mode ဖွင့်၍ packet များကို ဖမ်းယူပြီး kernel BPF filter (ဥပမာ tcpdump -nn 'udp or port 80 or port 443') ဖြင့် လိုချင်သော traffic သီးသန့် စစ်ထုတ်သည်။",
    kpis: [{ label: "No DNS", value: "-nn (Numeric)", tone: "accent" }, { label: "Operators", value: "and · or · !" }],
    diffs: [{ kind: "add", symbol: "+", text: "ခွင့်ပြုချက်ရှိသော ကိုယ်ပိုင် network / VM တွင်သာ packet capture လုပ်ရမည်" }],
  },
  {
    shortLabel: "2. Decode Flags",
    tag: "TCP FLAGS",
    tagTone: "ok",
    heading: "TCP Packet Line ဖတ်ရှုခြင်း: S (SYN), . (ACK), P (PSH)",
    bodyMy: "client.48455 > server.80: S (SYN connection start) → server.80 > client.48455: S ack (SYN-ACK) → . ack (ACK) → P 1:427(426) (Push payload data) ဟု 3-way handshake နှင့် data flow ကို အတိအကျ မြင်နိုင်သည်။",
    kpis: [{ label: "S / . / P", value: "SYN · ACK · PSH", tone: "ok" }, { label: "GUI Alt", value: "Wireshark" }],
    diffs: [{ kind: "add", symbol: "+", text: "SYN ပို့ပြီး reply မပြန်လျှင် firewall DROP ဖြစ်နေကြောင်း ချက်ချင်းသိနိုင်သည်" }],
  },
];

export function TcpdumpDecode() {
  return (
    <DiagramStage
      title="TcpdumpDecode — BPF Filter Primitives & TCP Flag Line Anatomy"
      sectionRef="10.5.2"
      steps={TCPDUMP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="tcpdump BPF filter and packet line decode">
          <g transform="translate(24, 34)">
            <rect width="712" height="54" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.5" />
            <text x="356" y="33" textAnchor="middle" fontFamily="var(--mono)" fontSize="12.5" fontWeight="600" fill="var(--fg)">
              {step === 0
                ? "sudo tcpdump -i lo -nn 'tcp and (port 80 or port 443)'"
                : "20:36:25.774 10.0.0.5.48455 > 10.0.0.10.80: Flags [S], seq 3200063165, win 5840"}
            </text>
          </g>
          {[
            { title: step === 0 ? "Interface & Numeric" : "Source → Dest", val: step === 0 ? "-i lo -nn" : ".5:48455 → .10:80", x: 24, w: 224 },
            { title: step === 0 ? "Primitives" : "TCP Flags", val: step === 0 ? "tcp · udp · port · host" : "[S] SYN · [.] ACK · [P] PSH", x: 268, w: 224 },
            { title: step === 0 ? "Boolean Ops" : "Diagnostics", val: step === 0 ? "and · or · !" : "No reply → Firewall DROP?", x: 512, w: 224 },
          ].map((b) => (
            <g key={b.title} transform={`translate(${b.x}, 112)`}>
              <rect width={b.w} height="78" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
              <text x={b.w / 2} y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">{b.title}</text>
              <text x={b.w / 2} y="56" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">{b.val}</text>
            </g>
          ))}
        </svg>
      )}
    />
  );
}

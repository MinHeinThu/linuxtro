import { DiagramStage, type DiagramStageStep } from "../../engine/scenes2d/DiagramStage";

const ENCAP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. App Data",
    tag: "APP",
    tagTone: "accent",
    heading: "Application Layer က Payload Data ကို ဖန်တီးသည်",
    bodyMy: "Browser သို့ SSH client က HTTP GET / SSH data (payload) ကို ဖန်တီးပြီး kernel socket မှတစ်ဆင့် Transport layer သို့ ပေးပို့သည်။",
    kpis: [{ label: "Layer", value: "Application", tone: "accent" }, { label: "Payload", value: "HTTP / SSH" }],
    diffs: [{ kind: "add", symbol: "+", text: "Raw application message စတင်ဖန်တီးသည်" }],
  },
  {
    shortLabel: "2. +TCP/UDP",
    tag: "TRANSPORT",
    tagTone: "accent",
    heading: "Transport Layer က Source/Dest Port Header ထပ်ပေါင်းသည်",
    bodyMy: "TCP (reliable stream) သို့ UDP (connectionless datagram) header တွင် client ephemeral port (ဥပမာ 54321) နှင့် destination service port (ဥပမာ 443) ကို ထည့်သည်။",
    kpis: [{ label: "Src Port", value: "54321 (Ephemeral)" }, { label: "Dst Port", value: "443 (HTTPS)", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "TCP/UDP header ဖြင့် process-to-process port routing သတ်မှတ်သည်" }],
  },
  {
    shortLabel: "3. +IP Header",
    tag: "INTERNET",
    tagTone: "ok",
    heading: "Internet Layer က Source/Dest IPv4 (သို့ IPv6) Header ထပ်ပေါင်းသည်",
    bodyMy: "Kernel Internet layer က source IP (192.168.1.10) နှင့် destination IP (93.184.216.34) ကို ထည့်ပြီး routing table ဖြင့် outgoing interface ကို ရွေးသည်။",
    kpis: [{ label: "Src IP", value: "192.168.1.10" }, { label: "Dst IP", value: "93.184.216.34", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "End-to-end IP packet အဖြစ် router များဖြတ်သန်းနိုင်အောင် ထုပ်ပိုးသည်" }],
  },
  {
    shortLabel: "4. +Ethernet",
    tag: "PHYSICAL",
    tagTone: "ok",
    heading: "Physical/Link Layer က Local MAC Address Ethernet Frame ထပ်ပေါင်းသည်",
    bodyMy: "Local subnet အတွင်း next-hop (router gateway) ၏ 48-bit MAC address ကို ARP/NDP ဖြင့် ရှာပြီး Ethernet frame အဖြစ် wire/Wi-Fi ပေါ်သို့ ပို့လွှတ်သည်။",
    kpis: [{ label: "Dst MAC", value: "Gateway MAC", tone: "ok" }, { label: "Medium", value: "Ethernet / Wi-Fi" }],
    diffs: [{ kind: "add", symbol: "+", text: "Router တစ်ခုဖြတ်တိုင်း Ethernet MAC header အသစ်လဲပြီး IP header က မပြောင်းပါ (NAT မပါလျှင်)" }],
  },
];

export function PacketEncapsulation() {
  return (
    <DiagramStage
      title="PacketEncapsulation — Wrapping Headers Down the TCP/IP Stack"
      sectionRef="9.3"
      steps={ENCAP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="TCP/IP packet header encapsulation">
          <g transform="translate(24, 58)">
            <rect width="712" height="96" rx="10" fill="var(--bg-2)" stroke="var(--line)" />
            {step >= 3 ? (
              <g transform="translate(14, 16)">
                <rect width="142" height="64" rx="6" fill="var(--bg)" stroke="var(--ok)" strokeWidth="2" />
                <text x="71" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--ok)">Ethernet Hdr</text>
                <text x="71" y="48" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">Src/Dst MAC</text>
              </g>
            ) : null}
            {step >= 2 ? (
              <g transform="translate(166, 16)">
                <rect width="152" height="64" rx="6" fill="var(--bg)" stroke={step === 2 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 2 ? 2 : 1} />
                <text x="76" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">IP Header</text>
                <text x="76" y="48" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">Src/Dst IP</text>
              </g>
            ) : null}
            {step >= 1 ? (
              <g transform="translate(328, 16)">
                <rect width="152" height="64" rx="6" fill="var(--bg)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
                <text x="76" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">TCP/UDP Hdr</text>
                <text x="76" y="48" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">54321 → 443</text>
              </g>
            ) : null}
            <g transform="translate(490, 16)">
              <rect width="208" height="64" rx="6" fill="var(--bg)" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
              <text x="104" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--fg)">App Payload</text>
              <text x="104" y="48" textAnchor="middle" fontFamily="var(--mono)" fontSize="10" fill="var(--fg-2)">GET /index.html</text>
            </g>
          </g>
        </svg>
      )}
    />
  );
}

const ROUTE_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Local Subnet",
    tag: "DIRECT",
    tagTone: "ok",
    heading: "Destination 192.168.1.50 → Local Subnet /24 Direct Match",
    bodyMy: "192.168.1.50 သည် 192.168.1.0/24 (dev enp0s3) နှင့် တိုက်ရိုက် match ဖြစ်သဖြင့် router မလိုဘဲ enp0s3 မှတစ်ဆင့် LAN ပေါ် တိုက်ရိုက်ပို့သည်။",
    kpis: [{ label: "Dest", value: "192.168.1.50" }, { label: "Match", value: "192.168.1.0/24", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "Direct LAN delivery (no gateway needed)" }],
  },
  {
    shortLabel: "2. Default GW",
    tag: "GATEWAY",
    tagTone: "accent",
    heading: "Destination 8.8.8.8 → Specific Route မရှိ၍ Default Gateway သို့ ပို့",
    bodyMy: "8.8.8.8 သည် local subnet ထဲမပါသဖြင့် kernel သည် default route (0.0.0.0/0 via 192.168.1.1 dev enp0s3) ကို ရွေးပြီး router gateway ထံ လွှဲပေးသည်။",
    kpis: [{ label: "Dest", value: "8.8.8.8" }, { label: "Next Hop", value: "via 192.168.1.1", tone: "accent" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Longest-prefix match မတွေ့လျှင် 0.0.0.0/0 (default) ကို သုံးသည်" }],
  },
];

export function RoutingTableLookup() {
  return (
    <DiagramStage
      title="RoutingTableLookup — ip route Longest-Prefix Match"
      sectionRef="9.5"
      steps={ROUTE_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Kernel routing table longest-prefix lookup">
          <g transform="translate(24, 54)">
            <rect width="188" height="104" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="94" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Outgoing Packet</text>
            <text x="94" y="62" textAnchor="middle" fontFamily="var(--mono)" fontSize="13" fill="var(--accent)">
              {step === 0 ? "dst: 192.168.1.50" : "dst: 8.8.8.8"}
            </text>
            <text x="94" y="86" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">Lookup ip route</text>
          </g>
          <path d="M216 106 L264 106" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch09-arr)" />
          <g transform="translate(268, 30)">
            <rect width="468" height="154" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="234" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Kernel Routing Table (ip route)</text>
            <rect x="18" y="44" width="432" height="42" rx="6" fill="var(--bg)" stroke={step === 0 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 0 ? 2 : 1} />
            <text x="234" y="70" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={step === 0 ? "var(--ok)" : "var(--fg-2)"}>
              192.168.1.0/24 dev enp0s3 proto kernel scope link
            </text>
            <rect x="18" y="98" width="432" height="42" rx="6" fill="var(--bg)" stroke={step === 1 ? "var(--accent)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="234" y="124" textAnchor="middle" fontFamily="var(--mono)" fontSize="11.5" fill={step === 1 ? "var(--accent)" : "var(--fg-2)"}>
              default via 192.168.1.1 dev enp0s3 (0.0.0.0/0)
            </text>
          </g>
          <defs>
            <marker id="ch09-arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const ARP_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. ARP Broadcast",
    tag: "REQUEST",
    tagTone: "accent",
    heading: "Host A က Local LAN တစ်ခုလုံးထံ ARP Request Broadcast ပို့သည်",
    bodyMy: "IPv4 packet ကို Ethernet ပေါ်ပို့ရန် 48-bit MAC address လိုအပ်သည်။ Host A က \"Who has 192.168.1.1? Tell 192.168.1.10\" ဟု LAN broadcast (ff:ff:ff:ff:ff:ff) ပို့မေးသည်။",
    kpis: [{ label: "Protocol", value: "ARP (IPv4) / NDP (v6)" }, { label: "Scope", value: "Local Subnet Only", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "ARP သည် local subnet အတွင်းသာ အလုပ်လုပ်သည်" }],
  },
  {
    shortLabel: "2. Reply & Cache",
    tag: "CACHED",
    tagTone: "ok",
    heading: "Target/Router က Unicast MAC Reply ပြန်ပြီး ip neigh Cache ထဲ သိမ်းသည်",
    bodyMy: "192.168.1.1 က မိမိ၏ MAC (aa:bb:cc:11:22:33) ကို ပြန်ဖြေပြီး Host A က kernel neighbor table (ip neigh show) ထဲတွင် ယာယီ cache သိမ်းထားသည်။",
    kpis: [{ label: "Cache Tool", value: "ip neigh show", tone: "ok" }, { label: "Remote IP?", value: "Uses Router MAC" }],
    diffs: [{ kind: "add", symbol: "+", text: "Remote internet IP သို့ ပို့လျှင်လည်း local router gateway MAC ကိုသာ ARP ရှာသည်" }],
  },
];

export function ArpDiscovery() {
  return (
    <DiagramStage
      title="ArpDiscovery — IPv4 ARP & IPv6 NDP Local MAC Resolution"
      sectionRef="9.26"
      steps={ARP_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="ARP broadcast request and unicast MAC reply">
          <g transform="translate(36, 56)">
            <rect width="200" height="104" rx="8" fill="var(--bg-2)" stroke="var(--accent)" strokeWidth="1.8" />
            <text x="100" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Host A (192.168.1.10)</text>
            <text x="100" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">MAC: 10:20:30:40:50:60</text>
            <text x="100" y="84" textAnchor="middle" fontSize="11" fill={step === 1 ? "var(--ok)" : "var(--accent)"}>
              {step === 0 ? "Needs MAC of .1" : "Cached .1 → aa:bb:cc..."}
            </text>
          </g>
          <path d="M242 88 L516 88" stroke={step === 0 ? "var(--accent)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch09-arr2)" />
          <text x="380" y="76" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={step === 0 ? "var(--accent)" : "var(--fg-2)"}>
            ARP Request (Broadcast): Who has 192.168.1.1?
          </text>
          <path d="M516 130 L242 130" stroke={step === 1 ? "var(--ok)" : "var(--line)"} strokeWidth="2" markerEnd="url(#ch09-arr3)" />
          <text x="380" y="150" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={step === 1 ? "var(--ok)" : "var(--fg-2)"}>
            ARP Reply (Unicast): 192.168.1.1 is at aa:bb:cc:11:22:33
          </text>
          <g transform="translate(524, 56)">
            <rect width="200" height="104" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--ok)" : "var(--line)"} strokeWidth={step === 1 ? 2 : 1} />
            <text x="100" y="32" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Router (192.168.1.1)</text>
            <text x="100" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">MAC: aa:bb:cc:11:22:33</text>
            <text x="100" y="84" textAnchor="middle" fontSize="11" fill="var(--fg-2)">Default Gateway</text>
          </g>
          <defs>
            <marker id="ch09-arr2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--accent)" />
            </marker>
            <marker id="ch09-arr3" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--ok)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const DNS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. nsswitch.conf",
    tag: "ORDER",
    tagTone: "accent",
    heading: "/etc/nsswitch.conf (hosts: files dns) က ရှာမည့်အစီအစဉ် ဆုံးဖြတ်သည်",
    bodyMy: "Program က hostname (ဥပမာ example.com) ကို IP ပြောင်းလိုသည့်အခါ glibc resolver သည် /etc/nsswitch.conf ရှိ hosts: လိုင်းအတိုင်း files (/etc/hosts) ကို အရင်စစ်သည်။",
    kpis: [{ label: "Config", value: "/etc/nsswitch.conf", tone: "accent" }, { label: "Order", value: "files → dns" }],
    diffs: [{ kind: "add", symbol: "+", text: "Local /etc/hosts entries များက DNS ထက် ဦးစားပေးမြင့်သည်" }],
  },
  {
    shortLabel: "2. resolv.conf → DNS",
    tag: "DNS QUERY",
    tagTone: "ok",
    heading: "/etc/hosts တွင် မတွေ့ပါက /etc/resolv.conf Nameserver သို့ မေးသည်",
    bodyMy: "/etc/resolv.conf ထဲရှိ nameserver (ဥပမာ 127.0.0.53 local systemd-resolved cache သို့ ISP/corporate DNS) ထံ UDP port 53 ဖြင့် A (IPv4) / AAAA (IPv6) record မေးမြန်းသည်။",
    kpis: [{ label: "Port", value: "UDP 53" }, { label: "Tool", value: "host example.com", tone: "ok" }],
    diffs: [{ kind: "add", symbol: "+", text: "search directive ပါလျှင် short hostname ကို domain suffix အလိုအလျောက် ကပ်ပေးသည်" }],
  },
];

export function DnsResolution() {
  return (
    <DiagramStage
      title="DnsResolution — /etc/nsswitch.conf → /etc/hosts → /etc/resolv.conf"
      sectionRef="9.15"
      steps={DNS_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Linux hostname resolution pipeline">
          {[
            { title: "1. /etc/nsswitch.conf", sub: "hosts: files dns", x: 24, hi: step === 0 },
            { title: "2. /etc/hosts", sub: "127.0.0.1 localhost", x: 274, hi: step === 0 },
            { title: "3. /etc/resolv.conf", sub: "nameserver → DNS (53)", x: 524, hi: step === 1 },
          ].map((c, idx) => (
            <g key={c.title}>
              <g transform={`translate(${c.x}, 58)`}>
                <rect width="212" height="100" rx="8" fill="var(--bg-2)" stroke={c.hi ? "var(--accent)" : "var(--line)"} strokeWidth={c.hi ? 2 : 1} />
                <text x="106" y="38" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">{c.title}</text>
                <text x="106" y="68" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill={c.hi ? "var(--accent)" : "var(--fg-2)"}>{c.sub}</text>
              </g>
              {idx < 2 ? (
                <path d={`M${c.x + 215} 108 L${c.x + 245} 108`} stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch09-arr4)" />
              ) : null}
            </g>
          ))}
          <defs>
            <marker id="ch09-arr4" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

const NETNS_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Private LAN + NAT",
    tag: "ROUTER/NAT",
    tagTone: "accent",
    heading: "Private LAN (192.168.1.0/24) → Linux Router (ip_forward=1) + NAT",
    bodyMy: "Private IPv4 (10/8, 172.16/12, 192.168/16) hosts များသည် public internet သို့ တိုက်ရိုက် route မရပါ။ Linux router က net.ipv4.ip_forward=1 နှင့် NAT (IP masquerading) ဖြင့် public IP တစ်ခုတည်းကို မျှဝေပေးသည်။",
    kpis: [{ label: "Forward", value: "ip_forward = 1", tone: "accent" }, { label: "NAT", value: "Masquerade" }],
    diffs: [{ kind: "add", symbol: "+", text: "NAT table က outgoing source port ကို မှတ်ထားပြီး reply ကို LAN host ထံ ပြန်ပို့သည်" }],
  },
  {
    shortLabel: "2. Firewall Chains",
    tag: "NETFILTER",
    tagTone: "danger",
    heading: "Linux Netfilter Chains: INPUT · FORWARD · OUTPUT (nftables / firewalld)",
    bodyMy: "ဒီစက်ထဲဝင်သော traffic သည် INPUT, router အဖြစ် ဖြတ်သန်းသွားသော traffic သည် FORWARD, နှင့် ဒီစက်မှထွက်သော traffic သည် OUTPUT chain ကို ဖြတ်ရသည်။ Remote server တွင် SSH + ESTABLISHED,RELATED ကို အရင် allow လုပ်ပြီးမှ default DROP ချရမည်။",
    kpis: [{ label: "Rocky Tool", value: "firewalld (nftables)", tone: "accent" }, { label: "Safety", value: "Allow SSH First!", tone: "danger" }],
    diffs: [{ kind: "err", symbol: "!", text: "Remote SSH တွင် default DROP ကို တန်းချမိလျှင် ချက်ချင်း lockout ဖြစ်မည်" }],
  },
];

export function NetnsTopology() {
  return (
    <DiagramStage
      title="NetnsTopology — Linux Router, NAT Masquerading & Firewall Chains"
      sectionRef="9.23"
      steps={NETNS_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 220" role="img" aria-label="Linux router NAT masquerading and netfilter INPUT FORWARD OUTPUT chains">
          <g transform="translate(22, 54)">
            <rect width="176" height="106" rx="8" fill="var(--bg-2)" stroke="var(--line)" />
            <text x="88" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Private LAN</text>
            <text x="88" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg-2)">192.168.1.10</text>
            <text x="88" y="82" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">RFC 1918 Private</text>
          </g>
          <path d="M202 107 L244 107" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch09-arr5)" />
          <g transform="translate(248, 28)">
            <rect width="264" height="158" rx="8" fill="var(--bg-2)" stroke={step === 1 ? "var(--danger)" : "var(--accent)"} strokeWidth="2" />
            <text x="132" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Linux Router / Netfilter</text>
            <rect x="18" y="40" width="228" height="30" rx="5" fill="var(--bg)" stroke={step === 1 ? "var(--danger)" : "var(--line)"} />
            <text x="132" y="59" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg)">INPUT (to local host)</text>
            <rect x="18" y="78" width="228" height="30" rx="5" fill="var(--bg)" stroke={step === 0 ? "var(--accent)" : "var(--danger)"} />
            <text x="132" y="97" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--accent)">FORWARD + NAT Masquerade</text>
            <rect x="18" y="116" width="228" height="30" rx="5" fill="var(--bg)" stroke="var(--line)" />
            <text x="132" y="135" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--fg)">OUTPUT (from local host)</text>
          </g>
          <path d="M516 107 L558 107" stroke="var(--fg-2)" strokeWidth="2" markerEnd="url(#ch09-arr5)" />
          <g transform="translate(562, 54)">
            <rect width="176" height="106" rx="8" fill="var(--bg-2)" stroke="var(--ok)" strokeWidth="1.5" />
            <text x="88" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--fg)">Public Internet</text>
            <text x="88" y="58" textAnchor="middle" fontFamily="var(--mono)" fontSize="11" fill="var(--ok)">Public WAN IP</text>
            <text x="88" y="82" textAnchor="middle" fontSize="10.5" fill="var(--fg-2)">Port-mapped NAT</text>
          </g>
          <defs>
            <marker id="ch09-arr5" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="var(--fg-2)" />
            </marker>
          </defs>
        </svg>
      )}
    />
  );
}

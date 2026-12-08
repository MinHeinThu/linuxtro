export interface GlossaryEntry {
  term: string;
  meaningMy: string;
  sectionRef: string;
}

/**
 * Technical glossary for Courses 02–05 (Git/GitHub, Docker/Podman, CI/CD, AWS).
 * Used by CourseRichText to render interactive <TermTooltip> definitions inline
 * and in each chapter's Key Terms bar.
 */
export const COURSE_GLOSSARY: GlossaryEntry[] = [
  // ── 02. Git & GitHub ──
  {
    term: "Repository",
    meaningMy: "Project ၏ source code ဖိုင်များနှင့် commit history အားလုံးကို စုစည်းသိမ်းဆည်းထားသော folder (`.git` ပါဝင်သည်)။ Local (သင့်စက်) နှင့် Remote (GitHub) နှစ်မျိုးရှိသည်။",
    sectionRef: "G.0",
  },
  {
    term: "Pull Request",
    meaningMy: "GitHub တွင် feature branch တစ်ခုမှ code ပြင်ဆင်ချက်များကို `main` branch သို့ မပေါင်းမီ teammate များ review လုပ်၊ CI tests စစ်ဆေးရန် တင်သွင်းသော တောင်းဆိုချက် (PR)။",
    sectionRef: "G.0",
  },
  {
    term: "Fork",
    meaningMy: "အခြားသူ/အဖွဲ့အစည်း၏ GitHub repository ကို မိမိ GitHub account အောက်သို့ သီးခြားကော်ပီပွားယူခြင်း (open-source contribute လုပ်ရာတွင် အဓိကသုံးသည်)။",
    sectionRef: "G.0",
  },
  {
    term: "Staging Index",
    meaningMy: "Working directory နှင့် commit history ကြားရှိ ကြားခံဧရိယာ (`.git/index`)။ `git add` လုပ်ထားသော ပြင်ဆင်ချက်များသာ နောက် commit ထဲ ပါဝင်မည်။",
    sectionRef: "G.2",
  },
  {
    term: "Working Directory",
    meaningMy: "သင်လက်ရှိ ဖိုင်များ ဖွင့်ပြင်နေသော project folder (working tree)။",
    sectionRef: "G.2",
  },
  {
    term: "Blob",
    meaningMy: "Git database ထဲတွင် ဖိုင်တစ်ခု၏ raw content သက်သက်ကို zlib compress လုပ်သိမ်းထားသော object (filename မပါဝင်ပါ)။",
    sectionRef: "G.1",
  },
  {
    term: "Commit",
    meaningMy: "Project တစ်ခုလုံး၏ snapshot တစ်ခု (root tree hash, parent commit hash, author, timestamp, message) ကို immutable SHA hash ဖြင့် သိမ်းထားသော မှတ်တမ်း။",
    sectionRef: "G.1",
  },
  {
    term: "Branch",
    meaningMy: "`.git/refs/heads/` ထဲရှိ 41-byte commit SHA pointer သက်သက်ဖြစ်ပြီး၊ feature အသစ်များကို `main` မထိခိုက်ဘဲ သီးခြားစမ်းသပ်နိုင်စေသည်။",
    sectionRef: "G.1",
  },
  {
    term: "HEAD",
    meaningMy: "သင်လက်ရှိ ရောက်နေသော branch သို့ commit ကို ညွှန်ပြသည့် pointer (`.git/HEAD`)။",
    sectionRef: "G.1",
  },
  {
    term: "DAG",
    meaningMy: "Directed Acyclic Graph — Commit တိုင်းက မိမိ၏ parent commit(s) ကို ပြန်ညွှန်ထားပြီး loop မဖြစ်နိုင်သော Git history ဖွဲ့စည်းပုံ။",
    sectionRef: "G.1",
  },
  {
    term: "Rebase",
    meaningMy: "Branch တစ်ခု၏ commits များကို အခြား base branch အပေါ်သို့ commit SHA အသစ်များဖြင့် တစ်ခုချင်း ပြန်တင်၍ linear history ဖန်တီးခြင်း။",
    sectionRef: "G.3",
  },
  {
    term: "Cherry-Pick",
    meaningMy: "အခြား branch မှ commit တစ်ခုတည်း (ဥပမာ production hotfix) ကိုသာ လက်ရှိ branch ပေါ်သို့ ရွေးချယ်ကူးယူခြင်း။",
    sectionRef: "G.3",
  },
  {
    term: "Reflog",
    meaningMy: "Local စက်ပေါ်တွင် `HEAD` ရွေ့လျားမှုတိုင်းကို မှတ်တမ်းတင်ထားသော safety log။ `git reset --hard` မှားလုပ်မိလျှင် ပြန်ကယ်နိုင်သည်။",
    sectionRef: "G.3",
  },
  {
    term: "Worktree",
    meaningMy: "Git repository တစ်ခုတည်းမှ branch ၂ ခုကျော်ကို သီးခြား directories များတွင် တစ်ပြိုင်နက် ဖွင့်အလုပ်လုပ်နိုင်သော feature (`git worktree`)။",
    sectionRef: "G.5",
  },
  {
    term: "CODEOWNERS",
    meaningMy: "Repository အတွင်း သတ်မှတ်ထားသော directories (ဥပမာ `.github/workflows/`, `terraform/`) ကို ပြင်တိုင်း သက်ဆိုင်ရာ senior/team review အလိုအလျောက် တောင်းခံစေသော GitHub ဖိုင်။",
    sectionRef: "G.6",
  },
  {
    term: "Branch Protection",
    meaningMy: "`main` ကဲ့သို့ အရေးကြီး branch များသို့ direct push, force-push, နှင့် CI မအောင်ဘဲ merge လုပ်ခြင်းတို့ကို ပိတ်ဆို့သော GitHub security စည်းကမ်း။",
    sectionRef: "G.6",
  },

  // ── 03. Docker & Podman ──
  {
    term: "Container",
    meaningMy: "Host Linux kernel ကို မျှဝေသုံးပြီး Namespaces နှင့် Cgroups ဖြင့် သီးခြားခွဲထုတ် (isolate) ထားသော lightweight running process။",
    sectionRef: "D.0",
  },
  {
    term: "OCI",
    meaningMy: "Open Container Initiative — Docker, Podman, containerd, နှင့် Kubernetes တို့အကြား container image နှင့် runtime format တူညီစေသော open standard။",
    sectionRef: "D.1",
  },
  {
    term: "Dockerfile",
    meaningMy: "Container image တစ်ခုကို အလိုအလျောက် build လုပ်ရန် `FROM`, `COPY`, `RUN`, `USER`, `CMD` instructions များ ရေးသားထားသော blueprint ဖိုင်။",
    sectionRef: "D.0",
  },
  {
    term: "Multi-Stage Build",
    meaningMy: "Dockerfile တစ်ခုတည်းတွင် `AS builder` stage ဖြင့် compile လုပ်ပြီး final runtime stage သို့ compiled binary တစ်ခုတည်းသာ ကူးယူ၍ image size နှင့် CVE လျှော့ချနည်း။",
    sectionRef: "D.1",
  },
  {
    term: "Named Volume",
    meaningMy: "Container ဖျက်ပစ်လျှင်ပင် database/app data မပျောက်စေရန် Docker/Podman က host ပေါ်တွင် စီမံသိမ်းဆည်းပေးသော persistent storage။",
    sectionRef: "D.2",
  },
  {
    term: "Bind Mount",
    meaningMy: "Host စက်ပေါ်ရှိ သီးခြား directory/file တစ်ခုကို container အတွင်းသို့ တိုက်ရိုက်ချိတ်ဆက် (mount) အသုံးပြုခြင်း။",
    sectionRef: "D.2",
  },
  {
    term: "SELinux",
    meaningMy: "Rocky Linux/RHEL တွင် ပါဝင်သော Mandatory Access Control (MAC) kernel security စနစ်။ Bind mount တွင် `:Z` ထည့်၍ container label သတ်မှတ်ရသည်။",
    sectionRef: "D.2",
  },
  {
    term: "Seccomp",
    meaningMy: "Secure Computing Mode — Container process ခေါ်ခွင့်ရှိသော Linux kernel syscalls များကို ကန့်သတ်ပေးသော security profile။",
    sectionRef: "D.6",
  },
  {
    term: "Rootless",
    meaningMy: "Container engine (ဥပမာ Podman) နှင့် container processes များကို host root (`UID 0`) မလိုဘဲ သာမန် user privilege ဖြင့် run ခြင်း။",
    sectionRef: "D.6",
  },
  {
    term: "OOMKilled",
    meaningMy: "Container သည် သတ်မှတ်ထားသော memory limit ကျော်သွား၍ Linux kernel OOM killer က `SIGKILL` (Exit Code 137) ဖြင့် ရပ်တန့်လိုက်ခြင်း။",
    sectionRef: "D.5",
  },
  {
    term: "SIGTERM",
    meaningMy: "Process ကို open connections နှင့် files များ စနစ်တကျ ပိတ်ပြီးမှ ရပ်တန့်စေရန် ပို့သော graceful shutdown signal (Signal 15)။",
    sectionRef: "D.4",
  },
  {
    term: "SIGKILL",
    meaningMy: "Process ကို ချက်ချင်း အတင်းရပ်တန့်ပစ်သော signal (Signal 9 — ဖမ်း၍ မတားနိုင်ပါ; Exit code 137)။",
    sectionRef: "D.4",
  },
  {
    term: "SBOM",
    meaningMy: "Software Bill of Materials — Container image/app ထဲတွင် ပါဝင်သော OS packages နှင့် libraries အားလုံး၏ version စာရင်းအပြည့်အစုံ။",
    sectionRef: "D.6",
  },
  {
    term: "Cosign",
    meaningMy: "Sigstore ၏ container image နှင့် artifacts များကို cryptographic sign/verify လုပ်ပေးသော supply-chain security tool။",
    sectionRef: "D.6",
  },
  {
    term: "Trivy",
    meaningMy: "Container images, filesystems, နှင့် IaC configs များထဲရှိ CVE vulnerabilities နှင့် secrets များကို scan စစ်ပေးသော open-source security scanner။",
    sectionRef: "D.3",
  },

  // ── 04. CI/CD Pipelines ──
  {
    term: "Continuous Integration",
    meaningMy: "Code push/PR တိုင်းတွင် automated build, lint, unit tests, နှင့် security scans များ အလိုအလျောက် run ၍ bug များကို စောစီးစွာ ဖမ်းခြင်း (CI)။",
    sectionRef: "CI.0",
  },
  {
    term: "Continuous Delivery",
    meaningMy: "CI အောင်မြင်သော build ကို staging အထိ အလိုအလျောက် ပို့ထားပြီး human approval တစ်ချက်ဖြင့် production deploy လုပ်နိုင်အောင် အမြဲအသင့်ထားခြင်း။",
    sectionRef: "CI.1",
  },
  {
    term: "Continuous Deployment",
    meaningMy: "Automated tests နှင့် security gates အားလုံး pass ဖြစ်ပါက manual approval မလိုဘဲ production သို့ အလိုအလျောက် deploy လုပ်ခြင်း။",
    sectionRef: "CI.1",
  },
  {
    term: "Artifact",
    meaningMy: "CI pipeline မှ build ထုတ်လိုက်သော immutable output (ဥပမာ compiled binary, container image digest, `.tar.gz` package)။",
    sectionRef: "CI.1",
  },
  {
    term: "Runner",
    meaningMy: "GitHub Actions workflow jobs များကို တကယ် run ပေးသော ephemeral virtual machine (သို့ container)။",
    sectionRef: "CI.2",
  },
  {
    term: "OIDC",
    meaningMy: "OpenID Connect — Static cloud access keys မသိမ်းဘဲ CI runner မှ signed JWT token ဖြင့် AWS/GCP STS temporary credentials ယူသော secure authentication စနစ်။",
    sectionRef: "CI.3",
  },
  {
    term: "SAST",
    meaningMy: "Static Application Security Testing — Code ကို မ run ဘဲ source code အတွင်း security flaws (SQLi, XSS, command injection) ရှာဖွေခြင်း (ဥပမာ CodeQL, Semgrep)။",
    sectionRef: "CI.6",
  },
  {
    term: "SLSA",
    meaningMy: "Supply-chain Levels for Software Artifacts — Artifact သည် ဘယ် source commit နှင့် ဘယ် trusted CI build မှ ထွက်လာကြောင်း cryptographic provenance သက်သေပြသော framework။",
    sectionRef: "CI.6",
  },
  {
    term: "Blue-Green",
    meaningMy: "Production environment ၂ စုံ (Blue v1 & Green v2) ထားပြီး v2 ready ဖြစ်မှ Load Balancer traffic ကို 100% ချက်ချင်းပြောင်းလွှဲသော zero-downtime deploy နည်း။",
    sectionRef: "CI.4",
  },
  {
    term: "Canary",
    meaningMy: "Production traffic 5% ကိုသာ version အသစ်သို့ အရင်ပို့၍ 5xx/latency ပုံမှန်ဖြစ်မှ 25% → 100% ဖြည်းဖြည်းတိုးသွားသော progressive rollout နည်း။",
    sectionRef: "CI.4",
  },
  {
    term: "Semantic Versioning",
    meaningMy: "`MAJOR.MINOR.PATCH` (ဥပမာ `v1.4.2`) ဖြင့် breaking changes, features, နှင့် bugfixes များကို စနစ်တကျ နံပါတ်တပ်ခြင်း (SemVer)။",
    sectionRef: "CI.5",
  },

  // ── 05. AWS Cloud ──
  {
    term: "Region",
    meaningMy: "ကမ္ဘာတစ်ဝှမ်းရှိ AWS data center အစုအဝေးတည်နေရာ (ဥပမာ `ap-southeast-1` Singapore, `us-east-1` N. Virginia)။",
    sectionRef: "A.0",
  },
  {
    term: "Availability Zone",
    meaningMy: "Region တစ်ခုအတွင်း သီးခြား power, cooling, နှင့် network ရှိသော isolated data center (AZ)။ High Availability အတွက် AZ ၂ ခုကျော် ဖြန့်ထားရသည်။",
    sectionRef: "A.0",
  },
  {
    term: "Shared Responsibility",
    meaningMy: "AWS သည် Cloud ၏ physical hardware/hypervisor လုံခြုံရေးကို တာဝန်ယူပြီး၊ Customer သည် Cloud အတွင်းရှိ IAM, OS patching, S3 permissions, နှင့် data encryption ကို တာဝန်ယူရသော မူဝါဒ။",
    sectionRef: "A.0",
  },
  {
    term: "IAM",
    meaningMy: "Identity and Access Management — AWS resources များကို ဘယ် user/role က ဘယ် action ခွင့်ပြု/ပိတ်ပင်မလဲ ထိန်းချုပ်သော core security service။",
    sectionRef: "A.1",
  },
  {
    term: "STS",
    meaningMy: "Security Token Service — IAM Roles နှင့် OIDC များအတွက် သက်တမ်းတို (15m–1h) temporary AWS credentials ထုတ်ပေးသော service။",
    sectionRef: "A.1",
  },
  {
    term: "SCP",
    meaningMy: "Service Control Policy — AWS Organizations တွင် member accounts အားလုံးအတွက် အမြင့်ဆုံး permission guardrails (Explicit Deny) သတ်မှတ်သော policy။",
    sectionRef: "A.6",
  },
  {
    term: "ARN",
    meaningMy: "Amazon Resource Name — AWS resource တစ်ခုချင်းစီကို တိကျစွာ ညွှန်ပြသော unique identifier (ဥပမာ `arn:aws:s3:::my-bucket/*`)။",
    sectionRef: "A.1",
  },
  {
    term: "VPC",
    meaningMy: "Virtual Private Cloud — AWS အတွင်း သင့်ကိုယ်ပိုင် IP range (CIDR), subnets, route tables, နှင့် firewalls များဖြင့် သီးခြားတည်ဆောက်ထားသော virtual network။",
    sectionRef: "A.2",
  },
  {
    term: "CIDR",
    meaningMy: "Classless Inter-Domain Routing — IP address range နှင့် subnet mask ကို ဖော်ပြသော notation (ဥပမာ `10.0.0.0/16` = 65,536 IPs, `/24` = 256 IPs)။",
    sectionRef: "A.2",
  },
  {
    term: "NAT Gateway",
    meaningMy: "Private Subnet ထဲရှိ servers များကို internet မှ inbound ဝင်ခွင့်မပေးဘဲ outbound OS updates/APIs ထွက်ခွင့်ပေးသော managed AWS service။",
    sectionRef: "A.2",
  },
  {
    term: "Security Group",
    meaningMy: "EC2/ENI အဆင့်တွင် အလုပ်လုပ်သော **stateful** virtual firewall (Allow rules သာ ရှိပြီး return traffic အလိုအလျောက် ခွင့်ပြုသည်)။",
    sectionRef: "A.2",
  },
  {
    term: "NACL",
    meaningMy: "Network Access Control List — Subnet အဆင့်တွင် အလုပ်လုပ်သော **stateless** firewall (Allow နှင့် Explicit Deny နှစ်မျိုးလုံး ပါဝင်သည်)။",
    sectionRef: "A.2",
  },
  {
    term: "ALB",
    meaningMy: "Application Load Balancer — Layer 7 (HTTP/HTTPS) traffic ကို path/host rules ဖြင့် Multi-AZ targets များဆီ ခွဲဝေပေးသော load balancer။",
    sectionRef: "A.3",
  },
  {
    term: "NLB",
    meaningMy: "Network Load Balancer — Layer 4 (TCP/UDP) ultra-low latency နှင့် static IP ပေးသော high-throughput load balancer။",
    sectionRef: "A.3",
  },
  {
    term: "EBS",
    meaningMy: "Elastic Block Store — EC2 instance တစ်ခုတွင် တပ်ဆင်သုံးရသော Single-AZ persistent block storage volume (virtual hard disk)။",
    sectionRef: "A.3",
  },
  {
    term: "EFS",
    meaningMy: "Elastic File System — EC2 instances များစွာက AZ များစွာမှ တစ်ပြိုင်နက် mount သုံးနိုင်သော managed Multi-AZ Linux NFS storage။",
    sectionRef: "A.3",
  },
  {
    term: "S3",
    meaningMy: "Simple Storage Service — 99.999999999% (11 nines) durability ရှိသော regional object storage။",
    sectionRef: "A.3",
  },
  {
    term: "Multi-AZ",
    meaningMy: "Availability Zone ၂ ခုကျော်တွင် synchronous standby/replicas ထား၍ data center တစ်ခု ပျက်လျှင်ပင် downtime မရှိအောင် auto-failover လုပ်သော architecture။",
    sectionRef: "A.3",
  },
  {
    term: "CloudTrail",
    meaningMy: "AWS account အတွင်း ဘယ် user/role က ဘယ်အချိန် ဘာ API call ခေါ်ခဲ့သလဲ မှတ်တမ်းတင်သော security audit service။",
    sectionRef: "A.4",
  },
  {
    term: "CloudWatch",
    meaningMy: "AWS resources များ၏ metrics (CPU, 5xx), application logs, နှင့် threshold alarms များ စောင့်ကြည့်သော observability service။",
    sectionRef: "A.4",
  },
  {
    term: "KMS",
    meaningMy: "Key Management Service — EBS, RDS, S3 data များကို encryption at rest လုပ်ရန် cryptographic keys များ စီမံခန့်ခွဲပေးသော service။",
    sectionRef: "A.4",
  },
  {
    term: "FinOps",
    meaningMy: "Cloud Financial Operations — Cloud ကုန်ကျစရိတ်ကို visibility, lifecycle policies, rightsizing, နှင့် billing budgets ဖြင့် စနစ်တကျ ထိန်းချုပ်ခြင်း။",
    sectionRef: "A.4",
  },
  {
    term: "RTO",
    meaningMy: "Recovery Time Objective — Outage ဖြစ်ပြီးနောက် system ကို အများဆုံး ဘယ်လောက်အချိန်အတွင်း ပြန်လည်အလုပ်လုပ်အောင် ပြင်ရမလဲ သတ်မှတ်ချက်။",
    sectionRef: "A.5",
  },
  {
    term: "RPO",
    meaningMy: "Recovery Point Objective — Disaster ဖြစ်ချိန် အများဆုံး ဘယ်လောက်အချိန်စာ data ဆုံးရှုံးခံနိုင်သလဲ (backup frequency target)။",
    sectionRef: "A.5",
  },
  {
    term: "IMDSv2",
    meaningMy: "Instance Metadata Service Version 2 — Session token (PUT request) လိုအပ်သဖြင့် SSRF attack ဖြင့် EC2 IAM role credentials ခိုးယူခြင်းကို ကာကွယ်ပေးသော metadata protocol။",
    sectionRef: "A.6",
  },
  {
    term: "SSRF",
    meaningMy: "Server-Side Request Forgery — Web app ကို လှည့်ဖြား၍ internal metadata IP (`169.254.169.254`) သို့ request ပို့စေပြီး cloud credentials ခိုးယူသော attack။",
    sectionRef: "A.6",
  },
  {
    term: "GuardDuty",
    meaningMy: "CloudTrail, VPC Flow Logs, နှင့် DNS logs များကို ML ဖြင့် စစ်ဆေး၍ compromised keys/crypto-mining များကို အလိုအလျောက် ဖမ်းပေးသော AWS threat detection service။",
    sectionRef: "A.10",
  },
  // ── Extended 2026 Curriculum Terms ──
  {
    term: "Conventional Commits",
    meaningMy: "`feat:`, `fix:`, `chore:`, `docs:`, `refactor:` prefix များဖြင့် commit messages များကို machine-readable ဖြစ်အောင် စနစ်တကျ ရေးသားသော specification။",
    sectionRef: "G.4",
  },
  {
    term: "Packfile",
    meaningMy: "`git gc` က loose `.git/objects` များကို delta-compression ဖြင့် `.pack` + `.idx` ဖိုင်များအဖြစ် ချုံ့သိမ်းထားသော Git storage format။",
    sectionRef: "G.7",
  },
  {
    term: "Git LFS",
    meaningMy: "Large File Storage — Binary/media ဖိုင်ကြီးများကို Git repo ထဲ တိုက်ရိုက်မသိမ်းဘဲ pointer file သာ သိမ်း၍ repo size ပေါ့ပါးစေသော extension။",
    sectionRef: "G.6",
  },
  {
    term: "BuildKit",
    meaningMy: "Modern Docker build engine — parallel stage builds, cache mounts (`--mount=type=cache`), နှင့် layer ထဲ မကျန်သော secret mounts (`--mount=type=secret`) ပေးသည်။",
    sectionRef: "D.2",
  },
  {
    term: "containerd",
    meaningMy: "Docker daemon (`dockerd`) အောက်တွင် image pull/push နှင့် container lifecycle ကို စီမံပြီး `runc` ကို ခေါ်ပေးသော CNCF graduated container runtime daemon။",
    sectionRef: "D.1",
  },
  {
    term: "runc",
    meaningMy: "Linux kernel Namespaces နှင့် Cgroups များကို တိုက်ရိုက်ဖန်တီး၍ container process ကို spawn လုပ်ပေးသော low-level OCI runtime binary။",
    sectionRef: "D.1",
  },
  {
    term: "Hadolint",
    meaningMy: "Dockerfile best practices (pinned base tags, non-root USER, ShellCheck on RUN commands) ကို CI တွင် အလိုအလျောက် စစ်ပေးသော linter။",
    sectionRef: "D.7",
  },
  {
    term: "DORA",
    meaningMy: "DevOps Research & Assessment — Deployment Frequency, Lead Time for Changes, Change Failure Rate (CFR), နှင့် MTTR ဟူသော Engineering performance metrics ၄ ခု။",
    sectionRef: "CI.1",
  },
  {
    term: "Feature Flag",
    meaningMy: "Code ကို production သို့ deploy လုပ်ပြီးသားဖြစ်သော်လည်း config toggle ဖြင့် users များထံ ဖွင့်/ပိတ် (release) ကို ခွဲထုတ်ထိန်းချုပ်နိုင်သော technique။",
    sectionRef: "CI.5",
  },
  {
    term: "OpenTelemetry",
    meaningMy: "Traces, Metrics, နှင့် Logs တို့ကို vendor-neutral standard တစ်ခုတည်းဖြင့် စုဆောင်းပို့ဆောင်ပေးသော CNCF observability framework (OTel)။",
    sectionRef: "CI.6",
  },
  {
    term: "ECR",
    meaningMy: "Amazon Elastic Container Registry — IAM integration, image push scanning, immutable tags, နှင့် lifecycle policies ပါသော AWS managed OCI registry။",
    sectionRef: "A.7",
  },
  {
    term: "Route 53",
    meaningMy: "AWS managed authoritative DNS service — Public/Private Hosted Zones, Health Checks, Failover/Weighted/Latency routing, နှင့် DNSSEC ပံ့ပိုးသည်။",
    sectionRef: "A.7",
  },
  {
    term: "IRSA",
    meaningMy: "IAM Roles for Service Accounts — EKS Kubernetes pods တစ်ခုချင်းစီကို node-wide permissions မပေးဘဲ pod-level least-privilege AWS IAM Role ပေးနည်း။",
    sectionRef: "A.7",
  },
  {
    term: "Permission Boundary",
    meaningMy: "IAM user သို့ role တစ်ခု ရရှိနိုင်သည့် **အမြင့်ဆုံး** permissions မျက်နှာကြက် (ceiling) ကို ကန့်သတ်၍ privilege escalation ကာကွယ်သော AWS guardrail။",
    sectionRef: "A.8",
  },
  {
    term: "ACM",
    meaningMy: "AWS Certificate Manager — ALB နှင့် CloudFront အတွက် public/private TLS/SSL certificates များကို အခမဲ့ ထုတ်ပေးပြီး auto-renew လုပ်ပေးသော service။",
    sectionRef: "A.9",
  },
  {
    term: "DynamoDB",
    meaningMy: "Single-digit millisecond latency ရှိသော AWS serverless NoSQL key-value/document database (Partition Key + Optional Sort Key)။",
    sectionRef: "A.5",
  },
];

const GLOSSARY_MAP = new Map<string, GlossaryEntry>(
  COURSE_GLOSSARY.map((entry) => [entry.term.toLowerCase(), entry])
);

// Longest terms first so "Multi-Stage Build" matches before "Build", "Security Group" before "Security", etc.
const SORTED_TERMS = [...COURSE_GLOSSARY]
  .map((e) => e.term)
  .sort((a, b) => b.length - a.length);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const GLOSSARY_REGEX = new RegExp(
  `(?<![A-Za-z0-9_-])(${SORTED_TERMS.map(escapeRegex).join("|")})(?![A-Za-z0-9_-])`,
  "g"
);

export function lookupGlossaryTerm(term: string): GlossaryEntry | undefined {
  return GLOSSARY_MAP.get(term.toLowerCase());
}

/**
 * Extract unique glossary terms appearing in a list of text blocks.
 */
export function extractModuleTerms(texts: string[]): GlossaryEntry[] {
  const seen = new Set<string>();
  const found: GlossaryEntry[] = [];
  const combined = texts.join(" ");
  // Strip inline code spans so we focus on prose terms
  const stripped = combined.replace(/`[^`]+`/g, " ");
  let m: RegExpExecArray | null;
  const re = new RegExp(GLOSSARY_REGEX.source, "g");
  while ((m = re.exec(stripped)) !== null) {
    const entry = lookupGlossaryTerm(m[1]);
    if (entry && !seen.has(entry.term)) {
      seen.add(entry.term);
      found.push(entry);
    }
  }
  return found;
}

import { DiagramStage, type DiagramStageStep } from "../engine/scenes2d/DiagramStage";
import type { CourseTrack } from "./types";

const K8S_ARCH_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Control Plane",
    tag: "API + ETCD",
    tagTone: "accent",
    heading: "Control Plane: kube-apiserver → etcd (State) → Scheduler → Controller Manager",
    bodyMy: "`kubectl` command တိုင်းသည် `kube-apiserver` (AuthN → RBAC AuthZ → Admission Control) ကို ဖြတ်၍ **etcd** ထဲ desired state သိမ်းပြီး Controllers များက Worker Nodes ပေါ် Pods များကို reconcile လုပ်သည်။",
    kpis: [{ label: "Source of Truth", value: "etcd (Encrypted)" }, { label: "AuthZ", value: "Least-Privilege RBAC", tone: "accent" }],
    diffs: [{ kind: "add", symbol: "+", text: "Pod Security Admission (Restricted) ဖြင့် non-root + drop ALL caps ကို cluster-wide enforce လုပ်ပါ" }],
  },
  {
    shortLabel: "2. Worker & GitOps",
    tag: "ARGOCD PULL",
    tagTone: "ok",
    heading: "Worker Nodes (kubelet + containerd + NetworkPolicy) + ArgoCD GitOps Reconciler",
    bodyMy: "Worker Nodes ပေါ်တွင် `kubelet` က hardened Pods များ run ပြီး **NetworkPolicy** ဖြင့် lateral movement ပိတ်ထားကာ **ArgoCD** က Git repo မှ desired state ကို pull-reconcile လုပ်သည်။",
    kpis: [{ label: "Isolation", value: "Default-Deny NetPol", tone: "ok" }, { label: "Delivery", value: "ArgoCD Pull GitOps" }],
    diffs: [{ kind: "mod", symbol: "~", text: "Live cluster drift ဖြစ်လျှင် ArgoCD က ချက်ချင်း detect လုပ်၍ Git state အတိုင်း ပြန်ညှိပေးသည်" }],
  },
];

function K8sArchDiagram() {
  return (
    <DiagramStage
      title="K8sArchDiagram — Kubernetes Control Plane, Hardened Pods & ArgoCD GitOps"
      sectionRef="K.1"
      steps={K8S_ARCH_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 195" role="img" aria-label="Kubernetes control plane worker nodes and ArgoCD">
          {[
            { t: "Git Repo (Helm)", s: "Declarative YAML", x: 20, hi: step === 1 },
            { t: "kube-apiserver", s: "RBAC + PSA + etcd", x: 205, hi: step === 0 },
            { t: "Worker Node", s: "kubelet + containerd", x: 390, hi: step === 1 },
            { t: "Hardened Pod", s: "Non-Root + NetPol", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="92" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="64" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="46" x2="185" y2="46" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

const K8S_TROUBLESHOOT_STEPS: DiagramStageStep[] = [
  {
    shortLabel: "1. Pod Crash & Probes",
    tag: "DIAGNOSE",
    tagTone: "danger",
    heading: "Pending (Scheduler/PVC) vs CrashLoopBackOff (Exit 1 / OOM 137) vs Unready (Endpoints=0)",
    bodyMy: "`kubectl describe pod` ၏ Events/Last State (`Exit Code 137 = OOMKilled`) နှင့် `kubectl logs --previous` ကို စစ်ဆေးခြင်းဖြင့် scheduler, image pull, probe, နှင့် app crash ကို ချက်ချင်း ခွဲခြားနိုင်သည်။",
    kpis: [{ label: "OOM Exit", value: "137 (SIGKILL)", tone: "danger" }, { label: "Logs", value: "--previous" }],
    diffs: [{ kind: "err", symbol: "!", text: "readinessProbe fail လျှင် Pod Running ပြနေသော်လည်း Service Endpoints empty ဖြစ်၍ 503 တက်သည်" }],
  },
  {
    shortLabel: "2. NetPol & RBAC Verify",
    tag: "ZERO-TRUST",
    tagTone: "ok",
    heading: "Default-Deny NetworkPolicy (+ UDP/53 DNS Egress) & kubectl auth can-i --as=...",
    bodyMy: "Default-Deny NetworkPolicy ချပြီးနောက် UDP/TCP 53 CoreDNS egress မဖွင့်ပေးပါက Service name resolution fail ဖြစ်မည်။ RBAC ကို `kubectl auth can-i` ဖြင့် positive + negative test နှစ်မျိုးလုံး စစ်ပါ။",
    kpis: [{ label: "DNS Port", value: "UDP/TCP 53", tone: "ok" }, { label: "RBAC Check", value: "auth can-i" }],
    diffs: [{ kind: "add", symbol: "+", text: "Deny path ပါ စမ်းသပ်မှ Zero-Trust isolation တကယ်အလုပ်လုပ်ကြောင်း သေချာသည်" }],
  },
];

function K8sTroubleshootFlowDiagram() {
  return (
    <DiagramStage
      title="K8sTroubleshootFlowDiagram — Pod Triage (Describe/Logs), PVC/Service & NetPol/RBAC"
      sectionRef="K.7"
      steps={K8S_TROUBLESHOOT_STEPS}
      renderDiagram={(step) => (
        <svg viewBox="0 0 760 190" role="img" aria-label="Kubernetes troubleshooting pipeline from pod status to network policy and RBAC">
          {[
            { t: "1. Describe/Events", s: "Pending · PVC · Image", x: 20, hi: step === 0 },
            { t: "2. Logs --previous", s: "Exit 1 vs OOM 137", x: 205, hi: step === 0 },
            { t: "3. Svc & CoreDNS", s: "Endpoints + UDP/53", x: 390, hi: step === 1 },
            { t: "4. RBAC & NetPol", s: "auth can-i + Deny", x: 575, hi: step === 1 },
          ].map((b, i) => (
            <g key={b.t} transform={`translate(${b.x}, 48)`}>
              <rect width="165" height="90" rx="8" fill="var(--bg-2)" stroke={b.hi ? "var(--accent)" : "var(--line)"} strokeWidth={b.hi ? 2 : 1} />
              <text x="82" y="34" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--fg)">{b.t}</text>
              <text x="82" y="62" textAnchor="middle" fontFamily="var(--mono)" fontSize="10.5" fill={b.hi ? "var(--accent)" : "var(--fg-2)"}>{b.s}</text>
              {i < 3 ? <line x1="165" y1="45" x2="185" y2="45" stroke="var(--accent)" strokeWidth="2" /> : null}
            </g>
          ))}
        </svg>
      )}
    />
  );
}

export const K8S_COURSE: CourseTrack = {
  id: "k8s",
  number: "07",
  slug: "k8s",
  titleEn: "Kubernetes & ArgoCD GitOps (Beginner to Advanced)",
  titleMy: "Kubernetes Foundation (Tracks A–I): Cluster Architecture, Networking/NetPol, Storage, Restricted Security, RBAC, Helm/Kustomize & ArgoCD GitOps",
  referenceBook: "Kubernetes Official Docs · CIS K8s Benchmark · NSA/CISA K8s Hardening · ArgoCD Docs · 2026 Curriculum (Tracks A–I)",
  subtitleMy: "Control Plane နှင့် Pods/Deployments အခြေခံမှစ၍ Probes, NetworkPolicies, PV/PVC, Restricted Pod Security Standards, Least-Privilege RBAC, etcd Backup, Helm/Kustomize နှင့် ArgoCD GitOps အထိ Tracks A–I အပြည့်အစုံ။",
  modules: [
    {
      id: "k8s-m1",
      code: "K.1",
      level: "Beginner",
      titleEn: "Track A: Cluster Basics & Core Workloads",
      titleMy: "Control Plane vs Worker Nodes, Pods, ReplicaSets, Deployments, Services, Namespaces & `kubectl` CLI",
      summaryMy: "Kubernetes သည် containers များကို multi-node cluster ပေါ်တွင် self-healing, scaling, နှင့် declarative rollout လုပ်ပေးသော platform ဖြစ်သည်။",
      diagram: () => <K8sArchDiagram />,
      deepDiveMy: [
        "**Control Plane, mTLS & Reconciliation Loop (*K8s Hard Way* Ch 4–8):** Control Plane (`kube-apiserver`, **etcd**, `kube-scheduler`, `kube-controller-manager`) နှင့် Worker Nodes (`kubelet`, `kube-proxy`, **containerd**) တို့သည် CA-signed mTLS ဖြင့် ဆက်သွယ်ပြီး **`kube-apiserver` တစ်ခုတည်းသာ `etcd` ကို တိုက်ရိုက်ဖတ်/ရေးသည်**။ Controller တိုင်းသည် `Observed State → Desired State` reconciliation loop ဖြင့် self-healing လုပ်သည်။",
        "**All Core Workload Controllers (*K8s Up & Running* Ch 4, 8–11):** **Pod** (shared `localhost` netns + volumes; `initContainers` သည် app container မတက်မီ အရင် run) ← **ReplicaSet** ← **Deployment** (stateless rolling update/rollback), **StatefulSet** (stable DNS `db-0`, `db-1` + per-pod PVC), **DaemonSet** (node တိုင်းတွင် 1 pod — log/metric agents), **Job / CronJob** (run-to-completion batch tasks)။",
        "**Local Practice & Essential CLI:** Local lab အတွက် `k3d`/`k3s` သို့ `minikube` သုံးပြီး `kubectl get`, `describe`, `logs`, `exec -it`, `delete` တို့ကို ကျွမ်းကျင်အောင် လေ့ကျင့်ပါ။",
      ],
      commands: [
        { cmd: "kubectl get pods,svc,deploy -n default -o wide", noteMy: "Running Pods, Services နှင့် Deployments များ၏ IP/Node အခြေအနေ စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Never deploy bare Pods in production — always wrap them in a Deployment.",
        "Use Namespaces to organize teams, environments, and security policies.",
      ],
    },
    {
      id: "k8s-m2",
      code: "K.2",
      level: "Beginner",
      titleEn: "Track B: Configuration, Resource Limits & Health Probes",
      titleMy: "ConfigMaps vs Secrets, Labels/Selectors, CPU/Memory Requests & Limits, Liveness/Readiness/Startup Probes",
      summaryMy: "App config ကို image မှ ခွဲထုတ်ခြင်း (**ConfigMap**), noisy-neighbor OOM ကာကွယ်ရန် `requests`/`limits` သတ်မှတ်ခြင်း, နှင့် zero-downtime probes ချိတ်ဆက်ခြင်း။",
      deepDiveMy: [
        "**Labels vs Annotations & ConfigMaps/Secrets (*K8s Up & Running* Ch 5 & *Hard Way* Ch 6):** **Labels** သည် Services, Deployments, နှင့် NetworkPolicies များက select လုပ်သော indexed key-values ဖြစ်ပြီး **Annotations** သည် non-queryable metadata (ingress rules, build SHA) ဖြစ်သည်။ K8s `Secret` သည် **base64-encoded သာဖြစ်၍ encryption မဟုတ်ပါ** — `kube-apiserver` တွင် `EncryptionConfiguration` (etcd encryption at rest) + external vault (ESO / AWS Secrets Manager) တွဲသုံးပါ။",
        "**Requests, Limits & QoS Classes:** `requests` = scheduler က node ရွေးရန် guarantee လုပ်သော CPU/RAM; `limits` = cgroup hard ceiling (memory ကျော်လျှင် **OOMKilled** Exit 137; CPU ကျော်လျှင် throttled)။ `requests == limits` ဖြစ်လျှင် **Guaranteed** QoS (memory pressure တွင် နောက်ဆုံးမှ evict), `requests < limits` = **Burstable**, မသတ်မှတ်လျှင် **BestEffort** (ပထမဆုံး evict ခံရ)။",
        "**3 Health Probes:** `readinessProbe` (traffic လက်ခံနိုင်ပြီလား — fail လျှင် Service endpoints မှ ဖြုတ်), `livenessProbe` (deadlock ဖြစ်နေလား — fail လျှင် container restart), `startupProbe` (slow-starting apps အတွက် liveness ကို ခေတ္တစောင့်ပေး)။",
      ],
      warningMy: "Kubernetes Secrets are ONLY base64-encoded by default, NOT encrypted — never commit plain Secret YAML to Git!",
      keyPointsMy: [
        "Always define `requests`, `limits`, `readinessProbe`, and `livenessProbe` on production pods.",
        "Treat K8s Secrets as runtime-only config backed by etcd encryption and an external vault.",
      ],
    },
    {
      id: "k8s-m3",
      code: "K.3",
      level: "Intermediate",
      titleEn: "Track C: Networking, DNS, Ingress & Default-Deny NetworkPolicies",
      titleMy: "ClusterIP/NodePort/LoadBalancer/Ingress, CoreDNS Service Discovery & Default-Deny NetworkPolicies",
      summaryMy: "Default Kubernetes cluster တွင် Pod တိုင်းက အခြား Pod တိုင်းကို လှမ်းဆက်သွယ်နိုင် (flat network) ၍ **NetworkPolicy** default-deny ဖြင့် lateral movement ကို ပိတ်ဆို့ရမည်။",
      deepDiveMy: [
        "**Service Types, EndpointSlice, Ingress & Gateway API (*K8s Up & Running* Ch 6–7):** Service သည် Label selector ဖြင့် ready Pods များကို **`EndpointSlice`** ထဲ စုထားပြီး `kube-proxy` (iptables/IPVS) သို့ eBPF CNI (Cilium) က traffic route ပေးသည်။ `ClusterIP` (internal-only default), `NodePort` (30000–32767), `LoadBalancer` (cloud ALB/NLB), **Ingress / Gateway API** (L7 HTTP/HTTPS routing + TLS termination)။",
        "**CoreDNS Service Discovery:** Pod များသည် `<service>.<namespace>.svc.cluster.local` DNS ဖြင့် အချင်းချင်း ရှာတွေ့နိုင်သည်။",
        "**Default-Deny NetworkPolicy (Security):** Namespace တိုင်းတွင် `podSelector: {}` + `policyTypes: [Ingress, Egress]` default-deny policy ချထားပြီးမှ API → DB port `5432` နှင့် DNS UDP `53` ကိုသာ explicit allow ဖွင့်ပေးပါ။",
      ],
      keyPointsMy: [
        "Apply default-deny Ingress/Egress NetworkPolicies per namespace, then allow only required tiers.",
        "Use ClusterIP + Ingress (TLS) instead of exposing backend services with NodePort.",
      ],
    },
    {
      id: "k8s-m4",
      code: "K.4",
      level: "Intermediate",
      titleEn: "Track D: Persistent Storage (PV, PVC & StorageClasses)",
      titleMy: "PersistentVolumes, PersistentVolumeClaims, Dynamic StorageClasses & Access Modes (RWO/RWX)",
      summaryMy: "Stateful workloads များအတွက် Pod restart/reschedule ဖြစ်လျှင်ပင် data မပျောက်စေရန် PV/PVC နှင့် dynamic **StorageClass** provisioning ကို စနစ်တကျ သုံးရမည်။",
      deepDiveMy: [
        "**PV vs PVC vs StorageClass & StatefulSet (*K8s Up & Running* Ch 12):** `PVC` သည် app က တောင်းဆိုသော storage claim ဖြစ်ပြီး `StorageClass` (AWS EBS `gp3` CSI driver) က `PV` ကို dynamic ဖန်တီးချိတ်ဆက်ပေးသည်။ Deployment သည် PVC တစ်ခုတည်းကို replica အားလုံး share သုံးသော်လည်း **StatefulSet `volumeClaimTemplates`** သည် replica တစ်ခုချင်းစီ (`db-0`, `db-1`) အတွက် သီးခြား PVC ဖန်တီးပေးသည်။",
        "**Access Modes & Reclaim Policy:** `ReadWriteOnce (RWO)` = single node block disk (EBS); `ReadWriteMany (RWX)` = multi-node shared NFS (EFS)။ Production DB volumes တွင် `reclaimPolicy: Retain` ထားမှ PVC မှားဖျက်မိလျှင် data မပျောက်မည်။",
      ],
      keyPointsMy: [
        "Use StorageClasses for dynamic provisioning and `reclaimPolicy: Retain` for critical databases.",
        "Match access modes: RWO for block storage (EBS), RWX for shared filesystems (EFS).",
      ],
    },
    {
      id: "k8s-m5",
      code: "K.5",
      level: "Advanced",
      titleEn: "Track E: Workload Security & Restricted Pod Security Standards",
      titleMy: "`securityContext` (Non-Root, ReadOnlyRootFS, Drop ALL Caps), Pod Security Standards (Restricted), ServiceAccounts & PDB",
      summaryMy: "NSA/CISA နှင့် CIS Kubernetes Benchmark အရ workload တိုင်းတွင် **Pod Security Standards** (`Restricted`) security context နှင့် dedicated **ServiceAccount** သတ်မှတ်ရမည်။",
      deepDiveMy: [
        "**Restricted `securityContext`:** `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: [\"ALL\"] }`, နှင့် `seccompProfile: { type: RuntimeDefault }`။",
        "**Admission Control Pipeline & Policy Engines (*K8s Up & Running* Ch 14–15):** API request တိုင်းသည် `AuthN → AuthZ (RBAC) → Mutating Admission → Validating Admission (PSS / Kyverno / OPA Gatekeeper) → etcd` အဆင့်ဆင့် ဖြတ်သန်းသည်။ **Pod Security Standards (PSS):** `Privileged` (avoid!), `Baseline` (blocks hostPath/privileged), `Restricted` (production target — `pod-security.kubernetes.io/enforce: restricted`)။",
        "**ServiceAccounts & Availability:** Default `ServiceAccount` မသုံးဘဲ workload တိုင်းအတွက် dedicated SA ဖန်တီး၍ API access မလိုလျှင် `automountServiceAccountToken: false` ပိတ်ထားပါ။ `PodDisruptionBudget (PDB)` နှင့် `podAntiAffinity` ဖြင့် node maintenance ချိန် downtime မဖြစ်အောင် ထိန်းပါ။",
      ],
      warningMy: "Never deploy `:latest` images or `privileged: true` pods — enforce `Pod Security Standards: restricted` at the namespace level!",
      keyPointsMy: [
        "Enforce `runAsNonRoot`, `readOnlyRootFilesystem`, `allowPrivilegeEscalation: false`, and `drop: [ALL]`.",
        "Use dedicated ServiceAccounts with `automountServiceAccountToken: false` unless API access is required.",
      ],
    },
    {
      id: "k8s-m6",
      code: "K.6",
      level: "Advanced",
      titleEn: "Track F: RBAC & Least-Privilege Authorization",
      titleMy: "`Role` vs `ClusterRole`, `RoleBinding` vs `ClusterRoleBinding`, `kubectl auth can-i` & Zero Wildcards",
      summaryMy: "**RBAC** သည် Kubernetes API server ၏ authorization gate ဖြစ်ပြီး compromised pod တစ်ခုမှ cluster-admin takeover မဖြစ်စေရန် least-privilege rules ရေးသားရမည်။",
      deepDiveMy: [
        "**Scoped vs Cluster-Wide:** `Role` + `RoleBinding` သည် namespace တစ်ခုအတွင်းသာ သက်ရောက်သည်။ `ClusterRole` + `ClusterRoleBinding` သည် cluster တစ်ခုလုံး သက်ရောက်၍ အထူးသတိထားရမည်။",
        "**Zero Wildcards & Negative Verification:** Production RBAC တွင် `verbs: [\"*\"]`, `resources: [\"*\"]`, သို့ `secrets` broad read access ဘယ်တော့မှ မပေးရ။ `kubectl auth can-i get secrets --as=system:serviceaccount:app:web-sa -n app` ဖြင့် allowed နှင့် denied paths နှစ်ခုလုံးကို negative test စစ်ဆေးပါ။",
      ],
      commands: [
        { cmd: "kubectl auth can-i list pods --as=system:serviceaccount:default:app-sa && kubectl auth can-i delete secrets --as=system:serviceaccount:default:app-sa", noteMy: "ServiceAccount တစ်ခု၏ RBAC allowed/denied permissions ကို တိုက်ရိုက်စစ်ဆေးခြင်း" },
      ],
      keyPointsMy: [
        "Never grant wildcard `*` verbs/resources or `cluster-admin` to application ServiceAccounts.",
        "Always prove least privilege using `kubectl auth can-i --as=...` negative tests.",
      ],
    },
    {
      id: "k8s-m7",
      code: "K.7",
      level: "Advanced",
      titleEn: "Track G: Operations, Troubleshooting & etcd Backup/Restore",
      titleMy: "`describe`/`logs`/`events`, CrashLoopBackOff & ImagePullBackOff Triage, Ephemeral Debug Containers & etcd Snapshots",
      summaryMy: "Production Kubernetes incident များကို စနစ်တကျ debug လုပ်နည်းနှင့် cluster state အားလုံးသိမ်းထားသော **etcd** backup/restore fundamentals ဖြစ်သည်။",
      diagram: () => <K8sTroubleshootFlowDiagram />,
      deepDiveMy: [
        "**Systematic Pod Triage:** (1) `kubectl get events --sort-by=.lastTimestamp`, (2) `kubectl describe pod <name>` (Pending scheduling, ImagePullBackOff, OOMKilled), (3) `kubectl logs <pod> --previous` (crash ဖြစ်သွားသော container ၏ logs), (4) `kubectl debug -it <pod> --image=busybox` (distroless pods အတွက် ephemeral debug container)။",
        "**etcd Backup & Restore:** `ETCDCTL_API=3 etcdctl snapshot save /backup/etcd.db` ဖြင့် encrypted snapshot ပုံမှန်သိမ်းပြီး disaster ဖြစ်လျှင် `etcdctl snapshot restore` ဖြင့် ပြန်တင်နိုင်ရမည်။",
        "**Audit Logging & Upgrades:** Control plane API audit logs ဖွင့်ထားပြီး upgrades ကို control plane → one worker node at a time (`kubectl drain` → upgrade → `uncordon`) လုပ်ရမည်။",
      ],
      keyPointsMy: [
        "Always check `kubectl describe`, `logs --previous`, and cluster `events` during crash triage.",
        "Back up etcd snapshots regularly and practice restore drills.",
      ],
    },
    {
      id: "k8s-m8",
      code: "K.8",
      level: "Intermediate",
      titleEn: "Track H: Packaging & Deployment Patterns (Helm vs Kustomize)",
      titleMy: "Helm Charts (`values.yaml`, `template`, `upgrade/rollback`) vs Kustomize Overlays & Secret Hygiene",
      summaryMy: "Raw YAML များ dev/staging/prod အတွက် copy-paste မလုပ်ဘဲ **Helm** သို့ **Kustomize** ဖြင့် clean, repeatable releases များ စီမံခန့်ခွဲနည်း။",
      deepDiveMy: [
        "**Helm:** Third-party apps (Prometheus, ArgoCD, Ingress) နှင့် versioned app charts များအတွက် အကောင်းဆုံး (`helm template` ဖြင့် render စစ်, `helm upgrade --install --atomic`, `helm rollback`)။",
        "**Kustomize (`kubectl apply -k`):** Template syntax မလိုဘဲ `base/` YAML ပေါ်တွင် `overlays/dev` နှင့် `overlays/prod` patches တင်၍ customize လုပ်နိုင်သည်။",
        "**Secret Hygiene:** Plaintext secrets များကို `values.yaml` သို့ Kustomize overlays ထဲ ဘယ်တော့မှ commit မလုပ်ဘဲ External Secrets Operator (AWS Secrets Manager) သို့ SOPS/Sealed Secrets သုံးပါ။",
      ],
      keyPointsMy: [
        "Use Helm for packaged/versioned apps and Kustomize for clean env overlays.",
        "Always inspect rendered manifests (`helm template` / `kubectl kustomize`) before applying.",
      ],
    },
    {
      id: "k8s-m9",
      code: "K.9",
      level: "Advanced",
      titleEn: "Track I: GitOps & ArgoCD (Pull-Based Reconciliation)",
      titleMy: "ArgoCD Application, GitOps Pull Model, Drift Detection/Self-Heal, Rollback & Project RBAC",
      summaryMy: "**ArgoCD** သည် Git repository ကို single source of truth အဖြစ် စောင့်ကြည့်၍ cluster state ကို အလိုအလျောက် pull-reconcile လုပ်ပေးသော **GitOps** controller ဖြစ်သည်။",
      deepDiveMy: [
        "**Pull GitOps Security Advantage:** Push CI/CD တွင် GitHub Actions ထံ cluster admin credentials ပေးရသော်လည်း Pull **GitOps** တွင် **ArgoCD** သည် cluster အတွင်းမှ Git repo ကို read-only pull ယူ၍ reconcile လုပ်သဖြင့် cluster credentials အပြင်မထွက်ပါ။",
        "**Drift Detection & Self-Heal:** တစ်ယောက်ယောက်က `kubectl edit` ဖြင့် live replica count ကို လက်ဖြင့် ပြောင်းလိုက်ပါက ArgoCD က `OutOfSync` ချက်ချင်းပြပြီး `selfHeal: true` ဖွင့်ထားလျှင် Git state အတိုင်း အလိုအလျောက် ပြန်ညှိပေးသည်။",
        "**Rollback & AppProject RBAC:** ArgoCD rollback (သို့ `git revert` on GitOps repo) ဖြင့် စက္ကန့်ပိုင်းအတွင်း ပြန်ဆုတ်နိုင်ပြီး `AppProject` ဖြင့် team တစ်ခုချင်းစီ၏ allowed Git repos, target namespaces, နှင့် RBAC ကို သီးခြားကန့်သတ်ထားပါ။",
      ],
      keyPointsMy: [
        "ArgoCD reconciles live cluster state continuously against Git (detecting and healing drift).",
        "Isolate teams with ArgoCD `AppProject` restrictions and least-privilege RBAC.",
      ],
    },
  ],
  traces: [
    {
      id: "trace.k8s.audit",
      command: "grep -nE 'runAsNonRoot|readOnlyRootFilesystem|allowPrivilegeEscalation' deployment.yaml",
      sectionRef: "K.5",
      steps: [
        {
          layer: "user",
          whatMy: "Kubernetes Deployment YAML တွင် Restricted Pod Security Standards (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`) နှင့် pinned image digest ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          whyMy: "Cluster သို့ apply မလုပ်မီ workload privilege escalation risks များကို ဖမ်းနိုင်ရန်။",
          verifyWith: "grep -n 'runAsNonRoot' deployment.yaml",
          beyondBook: false,
        },
      ],
    },
  ],
  labs: [
    {
      id: "LK.1",
      titleMy: "Harden Kubernetes Deployment YAML to Restricted Pod Security Standards",
      sectionRefs: ["K.2", "K.5"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LK.1.1",
          titleMy: "Privileged `:latest` Deployment ကို Restricted SecurityContext + Resource Limits + Probes သို့ Hardening ပြင်ဆင်ပါ",
          setup: "rm -rf /tmp/lt_k8s_1 && mkdir -p /tmp/lt_k8s_1 && printf 'image: nginx:latest\\nprivileged: true\\n' > /tmp/lt_k8s_1/deploy.yaml",
          command: "cat <<'EOF' > /tmp/lt_k8s_1/deploy.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  template:\n    spec:\n      automountServiceAccountToken: false\n      containers:\n        - name: web\n          image: nginx:1.27-alpine\n          securityContext:\n            runAsNonRoot: true\n            readOnlyRootFilesystem: true\n            allowPrivilegeEscalation: false\n            capabilities:\n              drop: [\"ALL\"]\n          resources:\n            requests: { cpu: \"100m\", memory: \"128Mi\" }\n            limits: { cpu: \"250m\", memory: \"256Mi\" }\nEOF\ngrep -q 'runAsNonRoot: true' /tmp/lt_k8s_1/deploy.yaml && grep -q 'readOnlyRootFilesystem: true' /tmp/lt_k8s_1/deploy.yaml && ! grep -q ':latest' /tmp/lt_k8s_1/deploy.yaml && echo 'K8S_RESTRICTED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Deployment YAML သည် Restricted PSS (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`) နှင့် pinned tag ဖြစ်ကြောင်း `K8S_RESTRICTED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "K8S_RESTRICTED_OK", hintMy: "Restricted securityContext နှင့် pinned image ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:K8S_RESTRICTED_OK",
            failHintMy: "Restricted securityContext နှင့် pinned image ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Kubernetes Deployment YAML တွင် Restricted Pod Security Standards (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`) နှင့် pinned image digest ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.k8s.audit",
          animation: { scene: "K8sReconcileLoop2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_k8s_1"],
          capturedOn: "Rocky Linux 9/10",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LK.2",
      titleMy: "CrashLoopBackOff (OOMKilled), Broken Readiness Probe & Pending PVC Triage Lab",
      sectionRefs: ["K.1", "K.2", "K.4", "K.7"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LK.2.1",
          titleMy: "OOMKilled (limit 32Mi), မမှန်သော readinessProbe port (`9999` vs `8080`), နှင့် typos ပါ StorageClass (`gp3-typo`) manifests များကို ပြင်ဆင်အတည်ပြုပါ",
          setup: "rm -rf /var/tmp/lt_k8s_2 && mkdir -p /var/tmp/lt_k8s_2 && cat <<'EOF' > /var/tmp/lt_k8s_2/broken-app.yaml\ncontainerPort: 8080\nreadinessProbe_port: 9999\nmemory_limit: 32Mi\nstorageClassName: gp3-typo\nEOF",
          command: "cat <<'EOF' > /var/tmp/lt_k8s_2/fixed-app.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: orders-api\nspec:\n  template:\n    spec:\n      containers:\n        - name: api\n          ports:\n            - containerPort: 8080\n          readinessProbe:\n            httpGet: { path: /healthz, port: 8080 }\n          livenessProbe:\n            httpGet: { path: /livez, port: 8080 }\n          resources:\n            requests: { memory: \"128Mi\", cpu: \"100m\" }\n            limits: { memory: \"256Mi\", cpu: \"500m\" }\n---\napiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: orders-data\nspec:\n  storageClassName: gp3\n  accessModes: [\"ReadWriteOnce\"]\n  resources:\n    requests: { storage: \"10Gi\" }\nEOF\ngrep -q 'path: /healthz, port: 8080' /var/tmp/lt_k8s_2/fixed-app.yaml && grep -q 'memory: \"256Mi\"' /var/tmp/lt_k8s_2/fixed-app.yaml && grep -q 'storageClassName: gp3$' /var/tmp/lt_k8s_2/fixed-app.yaml && echo 'K8S_TRIAGE_FIXED_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Probe port (`8080`), memory limit (`256Mi`), နှင့် valid `storageClassName: gp3` အားလုံး ကိုက်ညီပြီး `K8S_TRIAGE_FIXED_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "K8S_TRIAGE_FIXED_OK", hintMy: "Probe port, memory limit နှင့် StorageClass ၃ ခုလုံး ပြင်ပြီးဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:K8S_TRIAGE_FIXED_OK",
            failHintMy: "Probe port, memory limit နှင့် StorageClass ၃ ခုလုံး ပြင်ပြီးဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Kubernetes Deployment YAML တွင် Restricted Pod Security Standards (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`) နှင့် pinned image digest ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.k8s.audit",
          animation: { scene: "K8sReconcileLoop2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_k8s_2"],
          capturedOn: "Rocky Linux 9/10 (offline manifest triage)",
          beyondBook: false,
        },
      ],
    },
    {
      id: "LK.3",
      titleMy: "Service Selector/DNS Repair, Default-Deny NetworkPolicy (with DNS Egress) & RBAC Lab",
      sectionRefs: ["K.3", "K.6"],
      tier: "A",
      requires: [],
      simulatedFallback: false,
      steps: [
        {
          id: "LK.3.1",
          titleMy: "Mismatched Service selector ကို ညှိပြီး Default-Deny NetworkPolicy (UDP/53 CoreDNS egress ပါဝင်) နှင့် least-privilege Role YAML ကို စစ်ဆေးပါ",
          setup: "rm -rf /var/tmp/lt_k8s_3 && mkdir -p /var/tmp/lt_k8s_3 && printf 'selector: app=wrong\\nverbs: [\"*\"]\\n' > /var/tmp/lt_k8s_3/net-rbac.yaml",
          command: "cat <<'EOF' > /var/tmp/lt_k8s_3/net-rbac.yaml\napiVersion: v1\nkind: Service\nmetadata:\n  name: orders-svc\nspec:\n  selector: { app: orders-api }\n  ports: [{ port: 80, targetPort: 8080 }]\n---\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: default-deny-allow-dns\nspec:\n  podSelector: {}\n  policyTypes: [\"Ingress\", \"Egress\"]\n  egress:\n    - ports:\n        - { protocol: UDP, port: 53 }\n        - { protocol: TCP, port: 53 }\n---\napiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: config-reader\nrules:\n  - apiGroups: [\"\"]\n    resources: [\"configmaps\"]\n    verbs: [\"get\", \"list\"]\nEOF\ngrep -q 'app: orders-api' /var/tmp/lt_k8s_3/net-rbac.yaml && grep -q 'protocol: UDP, port: 53' /var/tmp/lt_k8s_3/net-rbac.yaml && ! grep -q '\"\\*\"' /var/tmp/lt_k8s_3/net-rbac.yaml && echo 'K8S_NET_RBAC_OK'",
          runAs: "user",
          risk: "modifies-files",
          needsNetwork: false,
          predictPromptMy: "Service selector, Default-Deny + DNS port 53 egress, နှင့် wildcard မပါသော least-privilege Role အားလုံး `K8S_NET_RBAC_OK` ထွက်မည်လား။",
          expect: [{ kind: "contains", value: "K8S_NET_RBAC_OK", hintMy: "Service selector, UDP/53 DNS egress နှင့် no-wildcard Role ဖြစ်ရမည်။" }],
          gate: {
            validator: "contains:K8S_NET_RBAC_OK",
            failHintMy: "Service selector, UDP/53 DNS egress နှင့် no-wildcard Role ဖြစ်ရမည်။",
            passTraceMy: "Gate pass — Kubernetes Deployment YAML တွင် Restricted Pod Security Standards (`runAsNonRoot`, `readOnlyRootFilesystem`, `drop: [ALL]`) နှင့် pinned image digest ပါဝင်ကြောင်း စစ်ဆေးသည်။",
          },
          traceId: "trace.k8s.audit",
          animation: { scene: "K8sReconcileLoop2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /var/tmp/lt_k8s_3"],
          capturedOn: "Rocky Linux 9/10 (offline policy audit)",
          beyondBook: false,
        },
      ],
    },
  ],
  quizzes: [
    {
      id: "QK.1",
      type: "mcq",
      conceptIds: ["k8s.probes.readiness-liveness"],
      sectionRef: "K.2",
      promptMy: "Kubernetes `readinessProbe` နှင့် `livenessProbe` တို့ fail ဖြစ်ချိန် Kubernetes ၏ တုံ့ပြန်မှု ကွာခြားချက်မှာ အဘယ်နည်း။",
      options: [
        "readinessProbe fail = Pod ကို Service endpoints မှ ခေတ္တဖြုတ်၍ traffic မပို့တော့ (restart မလုပ်) | livenessProbe fail = Container ကို kubelet က restart လုပ်သည်",
        "readinessProbe fail = Node တစ်ခုလုံး reboot လုပ်သည်",
        "နှစ်ခုလုံး အတူတူပင်ဖြစ်သည်",
        "livenessProbe fail = Secret ဖျက်ပစ်သည်"
      ],
      answer: "readinessProbe fail = Pod ကို Service endpoints မှ ခေတ္တဖြုတ်၍ traffic မပို့တော့ (restart မလုပ်) | livenessProbe fail = Container ကို kubelet က restart လုပ်သည်",
      explainMy: "Readiness သည် traffic routing gate ဖြစ်ပြီး Liveness သည် deadlocked container ကို restart လုပ်သော health check ဖြစ်သည်။",
      distractorWhyMy: {
        "readinessProbe fail = Node တစ်ခုလုံး reboot လုပ်သည်": "Node ကို reboot မလုပ်ပါ။",
        "နှစ်ခုလုံး အတူတူပင်ဖြစ်သည်": "Action လုံးဝကွဲပြားသည်။",
        "livenessProbe fail = Secret ဖျက်ပစ်သည်": "Secret နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QK.2",
      type: "mcq",
      conceptIds: ["k8s.security.pss-restricted"],
      sectionRef: "K.5",
      promptMy: "Kubernetes **Pod Security Standards (Restricted)** နှင့် ကိုက်ညီရန် container `securityContext` တွင် မဖြစ်မနေ ပါဝင်ရမည့် settings များမှာ အဘယ်နည်း။",
      options: [
        "`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: [\"ALL\"] }`, နှင့် `seccompProfile: RuntimeDefault`",
        "`privileged: true` နှင့် `runAsUser: 0`",
        "`hostNetwork: true` နှင့် `hostPID: true`",
        "`image: app:latest` သာ"
      ],
      answer: "`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: [\"ALL\"] }`, နှင့် `seccompProfile: RuntimeDefault`",
      explainMy: "Restricted PSS profile သည် non-root execution, no privilege escalation, drop ALL capabilities, နှင့် seccomp ကို enforce လုပ်သည်။",
      distractorWhyMy: {
        "`privileged: true` နှင့် `runAsUser: 0`": "Privileged root pod ဖြစ်၍ Restricted profile က ချက်ချင်း reject လုပ်မည်။",
        "`hostNetwork: true` နှင့် `hostPID: true`": "Host namespace sharing သည် Baseline/Restricted နှစ်ခုလုံးတွင် ပိတ်ပင်ထားသည်။",
        "`image: app:latest` သာ": "Mutable `:latest` tag သည် production anti-pattern ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QK.3",
      type: "mcq",
      conceptIds: ["k8s.rbac.auth-can-i"],
      sectionRef: "K.6",
      promptMy: "Kubernetes ServiceAccount `app-sa` သည် `prod` namespace ထဲရှိ `secrets` ကို ဖတ်ခွင့်ရှိ/မရှိ RBAC negative test စစ်ဆေးရန် မည်သည့် command သုံးရမည်နည်း။",
      options: [
        "`kubectl auth can-i get secrets --as=system:serviceaccount:prod:app-sa -n prod`",
        "`kubectl delete namespace prod`",
        "`docker inspect app-sa`",
        "`git blame rbac.yaml`"
      ],
      answer: "`kubectl auth can-i get secrets --as=system:serviceaccount:prod:app-sa -n prod`",
      explainMy: "`kubectl auth can-i --as=...` သည် RBAC effective permissions ကို ချက်ချင်း yes/no စစ်ဆေးပေးသည်။",
      distractorWhyMy: {
        "`kubectl delete namespace prod`": "Production namespace တစ်ခုလုံး ဖျက်ပစ်မည်!",
        "`docker inspect app-sa`": "Docker CLI သည် K8s RBAC မစစ်နိုင်ပါ။",
        "`git blame rbac.yaml`": "Live cluster RBAC state ကို မစစ်နိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QK.4",
      type: "mcq",
      conceptIds: ["k8s.gitops.argocd-pull"],
      sectionRef: "K.9",
      promptMy: "**ArgoCD** GitOps pull model သည် push-based CI/CD ထက် cluster security ပိုကောင်းရခြင်း၏ အဓိကအကြောင်းရင်းမှာ အဘယ်နည်း။",
      options: [
        "ArgoCD သည် cluster အတွင်းမှ Git repo ကို pull-reconcile လုပ်သဖြင့် external CI runner ထံ cluster admin credentials ပေးစရာမလိုဘဲ live drift ကိုပါ auto-detect/heal လုပ်နိုင်သောကြောင့်",
        "ArgoCD သည် RBAC မလိုတော့သောကြောင့်",
        "ArgoCD သည် Docker images မလိုဘဲ app run နိုင်သောကြောင့်",
        "ArgoCD သည် etcd ကို ဖျက်ပစ်သောကြောင့်"
      ],
      answer: "ArgoCD သည် cluster အတွင်းမှ Git repo ကို pull-reconcile လုပ်သဖြင့် external CI runner ထံ cluster admin credentials ပေးစရာမလိုဘဲ live drift ကိုပါ auto-detect/heal လုပ်နိုင်သောကြောင့်",
      explainMy: "Pull-based GitOps သည် cluster credentials ကို cluster အတွင်းမှာပဲ ထိန်းထားပြီး Git နှင့် live state ကွဲလွဲမှု (drift) ကို အမြဲစောင့်ကြည့်ညှိပေးသည်။",
      distractorWhyMy: {
        "ArgoCD သည် RBAC မလိုတော့သောကြောင့်": "ArgoCD တွင် AppProject + RBAC မဖြစ်မနေ configure လုပ်ရသည်။",
        "ArgoCD သည် Docker images မလိုဘဲ app run နိုင်သောကြောင့်": "Container images များကို ပုံမှန်အတိုင်း deploy လုပ်သည်။",
        "ArgoCD သည် etcd ကို ဖျက်ပစ်သောကြောင့်": "Kubernetes API/etcd အပေါ်တွင် အလုပ်လုပ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QK.5",
      type: "mcq",
      conceptIds: ["k8s.network.default-deny"],
      sectionRef: "K.3",
      promptMy: "Kubernetes namespace တစ်ခုတွင် `NetworkPolicy` တစ်ခုမှ မသတ်မှတ်ထားပါက Pod-to-Pod traffic ၏ default behavior မှာ အဘယ်နည်း၊ နှင့် Zero-Trust east-west segmentation အတွက် ဘာအရင်ထည့်ရမည်နည်း။",
      options: [
        "Default တွင် Pods အားလုံး အချင်းချင်း ingress/egress ချိတ်ဆက်ခွင့် (allow-all) ရှိသည် — ထို့ကြောင့် `podSelector: {}` ဖြင့် Default-Deny policy အရင်ချပြီးမှ လိုအပ်သော flows ကိုသာ explicit allow လုပ်ရသည်",
        "Default တွင် traffic အားလုံး ပိတ်ထားပြီး CNI မပါဘဲ ပိတ်ဆို့ပေးသည်",
        "ServiceAccount ဖန်တီးလိုက်ရုံဖြင့် Pod networking အလိုအလျောက် isolate ဖြစ်သွားသည်",
        "Ingress Controller ထည့်လိုက်လျှင် east-west Pod traffic အားလုံး ပိတ်သွားသည်"
      ],
      answer: "Default တွင် Pods အားလုံး အချင်းချင်း ingress/egress ချိတ်ဆက်ခွင့် (allow-all) ရှိသည် — ထို့ကြောင့် `podSelector: {}` ဖြင့် Default-Deny policy အရင်ချပြီးမှ လိုအပ်သော flows ကိုသာ explicit allow လုပ်ရသည်",
      explainMy: "Compromised frontend pod မှ database pod သို့ lateral movement မလုပ်နိုင်စေရန် NetworkPolicy-capable CNI (Calico/Cilium) ပေါ်တွင် default-deny ingress/egress baseline အရင်ချပြီး DNS + required tier ports ကိုသာ explicit allow လုပ်ရသည်။",
      distractorWhyMy: {
        "Default တွင် traffic အားလုံး ပိတ်ထားပြီး CNI မပါဘဲ ပိတ်ဆို့ပေးသည်": "Kubernetes default သည် allow-all ဖြစ်ပြီး NetworkPolicy enforce လုပ်ရန် CNI plugin လိုအပ်သည်။",
        "ServiceAccount ဖန်တီးလိုက်ရုံဖြင့် Pod networking အလိုအလျောက် isolate ဖြစ်သွားသည်": "ServiceAccount သည် API RBAC identity အတွက်ဖြစ်ပြီး L3/L4 packet filtering မလုပ်ပါ။",
        "Ingress Controller ထည့်လိုက်လျှင် east-west Pod traffic အားလုံး ပိတ်သွားသည်": "Ingress သည် north-south HTTP routing အတွက်သာ ဖြစ်သည်။"
      },
      difficulty: "core",
    },
    {
      id: "QK.6",
      type: "mcq",
      conceptIds: ["k8s.ops.etcd-backup"],
      sectionRef: "K.7",
      promptMy: "Self-managed Kubernetes cluster တစ်ခု၏ control plane တွင် object definitions, RBAC, နှင့် cluster state အားလုံးကို Disaster Recovery အတွက် မည်သည့် component မှ backup ယူရမည်နည်း။",
      options: [
        "`etcd` — `ETCDCTL_API=3 etcdctl snapshot save` ဖြင့် TLS certs/keys ပေး၍ snapshot ယူပြီး off-cluster encrypted storage တွင် သိမ်းရသည်",
        "Worker node ပေါ်ရှိ `kube-proxy` logs များကို backup ယူရသည်",
        "Pod stdout logs များကိုသာ backup ယူလျှင် cluster state အားလုံး ပြန်ရသည်",
        "`kube-scheduler` binary ကို copy ကူးထားရသည်"
      ],
      answer: "`etcd` — `ETCDCTL_API=3 etcdctl snapshot save` ဖြင့် TLS certs/keys ပေး၍ snapshot ယူပြီး off-cluster encrypted storage တွင် သိမ်းရသည်",
      explainMy: "Kubernetes API object state အားလုံး၏ single source of truth သည် `etcd` ဖြစ်၍ 정기 etcd snapshot + restore drill သည် cluster DR အတွက် မဖြစ်မနေ လိုအပ်သည်။",
      distractorWhyMy: {
        "Worker node ပေါ်ရှိ `kube-proxy` logs များကို backup ယူရသည်": "`kube-proxy` သည် iptables/IPVS rules ကို API state မှ sync လုပ်ရုံသာ ဖြစ်သည်။",
        "Pod stdout logs များကိုသာ backup ယူလျှင် cluster state အားလုံး ပြန်ရသည်": "Container logs ထဲတွင် K8s Secrets/Deployments/RBAC state မပါဝင်ပါ။",
        "`kube-scheduler` binary ကို copy ကူးထားရသည်": "Scheduler သည် stateless binary ဖြစ်သည်။"
      },
      difficulty: "deep",
    },
    {
      id: "QK.7",
      type: "output-interpret",
      conceptIds: ["k8s.troubleshoot.crashloop-oom"],
      sectionRef: "K.1",
      promptMy: "`kubectl describe pod api-7f8b` တွင် `State: Waiting (Reason: CrashLoopBackOff)` နှင့် `Last State: Terminated · Reason: OOMKilled · Exit Code: 137` ဟု ပြနေပါက root cause နှင့် အရင်စစ်ရမည့် အချက်မှာ အဘယ်နည်း။",
      options: [
        "Container သည် memory limit ကျော်လွန်သွား၍ Linux kernel OOM killer က SIGKILL (128+9=137) ပို့သတ်လိုက်ခြင်းဖြစ်သည် — memory leak စစ်ပြီး `resources.limits.memory` ကို တကယ့် usage နှင့် ညှိရမည်",
        "Container image pull credential မှားနေခြင်းဖြစ်သည်",
        "DNS server ကျနေခြင်းဖြစ်သည်",
        "Service selector label မကိုက်ခြင်းဖြစ်သည်"
      ],
      answer: "Container သည် memory limit ကျော်လွန်သွား၍ Linux kernel OOM killer က SIGKILL (128+9=137) ပို့သတ်လိုက်ခြင်းဖြစ်သည် — memory leak စစ်ပြီး `resources.limits.memory` ကို တကယ့် usage နှင့် ညှိရမည်",
      explainMy: "`OOMKilled` + Exit Code `137` သည် cgroup memory limit breach ကို ညွှန်ပြပြီး `kubectl logs --previous` နှင့် memory profiling ဖြင့် leak vs under-sized limit ကို ခွဲခြားရသည်။",
      distractorWhyMy: {
        "Container image pull credential မှားနေခြင်းဖြစ်သည်": "Image pull failure သည် `ImagePullBackOff` / `ErrImagePull` ပြသည်။",
        "DNS server ကျနေခြင်းဖြစ်သည်": "DNS failure သည် `OOMKilled` Exit 137 မဖြစ်စေပါ။",
        "Service selector label မကိုက်ခြင်းဖြစ်သည်": "Selector mismatch သည် Endpoints empty ဖြစ်စေသော်လည်း container ကို OOM kill မလုပ်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QK.8",
      type: "spot-the-bug",
      conceptIds: ["k8s.network.service-dns"],
      sectionRef: "K.3",
      promptMy: "Namespace တစ်ခုတွင် `policyTypes: [Ingress, Egress]` ပါ Default-Deny `NetworkPolicy` ချပြီးနောက် API pod အတွက် Postgres port 5432 egress ကိုသာ ဖွင့်ပေးလိုက်ရာ `dial tcp: lookup postgres-svc: i/o timeout` တက်နေသည်။ ဘယ် rule ကျန်ခဲ့သနည်း။",
      options: [
        "`kube-dns` / CoreDNS သို့ UDP/TCP port 53 egress rule ဖွင့်ပေးရန် ကျန်ခဲ့သဖြင့် pod သည် `postgres-svc` hostname ကို IP သို့ resolve မလုပ်နိုင်တော့ခြင်း",
        "Pod ကို `privileged: true` မဖွင့်ပေးခဲ့ခြင်း",
        "`hostNetwork: true` မဖွင့်ပေးခဲ့ခြင်း",
        "Deployment replicas ကို 10 မတိုးခဲ့ခြင်း"
      ],
      answer: "`kube-dns` / CoreDNS သို့ UDP/TCP port 53 egress rule ဖွင့်ပေးရန် ကျန်ခဲ့သဖြင့် pod သည် `postgres-svc` hostname ကို IP သို့ resolve မလုပ်နိုင်တော့ခြင်း",
      explainMy: "Default-Deny Egress သည် DNS UDP/TCP 53 ကိုပါ ပိတ်ပစ်သဖြင့် `kube-system` CoreDNS pods သို့ port 53 egress rule မဖြစ်မနေ တွဲဖွင့်ပေးရသည်။",
      distractorWhyMy: {
        "Pod ကို `privileged: true` မဖွင့်ပေးခဲ့ခြင်း": "DNS resolution အတွက် privileged mode မလိုပါ။",
        "`hostNetwork: true` မဖွင့်ပေးခဲ့ခြင်း": "Cluster networking isolation ကို ချိုးဖောက်ပြီး မလိုအပ်ပါ။",
        "Deployment replicas ကို 10 မတိုးခဲ့ခြင်း": "Replica count သည် DNS egress block ကို မဖြေရှင်းပါ။"
      },
      difficulty: "deep",
    },
    {
      id: "QK.9",
      type: "command-fill",
      conceptIds: ["k8s.troubleshoot.crashloop-oom"],
      sectionRef: "K.7",
      promptMy: "CrashLoopBackOff ဖြစ်ပြီး restart ကျသွားသော pod `api-1` ၏ ယခင် crash ဖြစ်ခဲ့သည့် container instance မှ logs ကို ကြည့်ရန် `kubectl logs api-1 ______` flag ကို ဖြည့်ပါ။",
      answer: "--previous",
      acceptableAnswers: ["-p", "kubectl logs api-1 --previous", "kubectl logs -p api-1"],
      explainMy: "`kubectl logs --previous` (သို့ `-p`) သည် လက်ရှိ restart အသစ်မဟုတ်ဘဲ ယခင် crash ဖြစ်သွားသော container ၏ stderr/panic stack trace ကို ပြသပေးသည်။",
      difficulty: "core",
    },
    {
      id: "QK.10",
      type: "mcq",
      conceptIds: ["k8s.storage.pvc-binding"],
      sectionRef: "K.4",
      promptMy: "AWS EBS (`ReadWriteOnce`) PVC တစ်ခုကို Deployment `replicas: 3` (worker nodes 3 ခုပေါ် ဖြန့်ထား) တွင် mount လုပ်လိုက်ပါက အဘယ်ကြောင့် pods 2 ခု `ContainerCreating` / `Multi-Attach error` တွင် တစ်နေသနည်း။",
      options: [
        "`ReadWriteOnce` (RWO) block volume သည် တစ်ချိန်တည်းတွင် worker node တစ်ခုတည်းပေါ်၌သာ read-write attach လုပ်နိုင်သောကြောင့် — multi-node shared access အတွက် EFS (`ReadWriteMany`) သို့ per-pod StatefulSet `volumeClaimTemplates` သုံးရသည်",
        "EBS volumes များသည် Kubernetes တွင် လုံးဝ အလုပ်မလုပ်သောကြောင့်",
        "PVC size 10Gi ထက် ငယ်နေသောကြောင့်",
        "CoreDNS ကျနေသောကြောင့်"
      ],
      answer: "`ReadWriteOnce` (RWO) block volume သည် တစ်ချိန်တည်းတွင် worker node တစ်ခုတည်းပေါ်၌သာ read-write attach လုပ်နိုင်သောကြောင့် — multi-node shared access အတွက် EFS (`ReadWriteMany`) သို့ per-pod StatefulSet `volumeClaimTemplates` သုံးရသည်",
      explainMy: "Block storage (EBS) သည် RWO ဖြစ်၍ node တစ်ခုတည်းသာ mount ခွင့်ရှိသည်။ Multi-node shared files အတွက် RWX (EFS/NFS) သို့ per-replica PVC (StatefulSet) ကို ရွေးရသည်။",
      distractorWhyMy: {
        "EBS volumes များသည် Kubernetes တွင် လုံးဝ အလုပ်မလုပ်သောကြောင့်": "AWS EBS CSI driver ဖြင့် single-node / StatefulSet pods တွင် အသုံးများသည်။",
        "PVC size 10Gi ထက် ငယ်နေသောကြောင့်": "Multi-Attach error သည် volume size ကြောင့်မဟုတ်ဘဲ RWO accessMode ကြောင့်ဖြစ်သည်။",
        "CoreDNS ကျနေသောကြောင့်": "Volume attachment controller နှင့် မဆိုင်ပါ။"
      },
      difficulty: "core",
    },
    {
      id: "QK.11",
      type: "mcq",
      conceptIds: ["k8s.packaging.helm-kustomize"],
      sectionRef: "K.8",
      promptMy: "Third-party observability stack (Prometheus/Grafana) install လုပ်ခြင်းနှင့် ကိုယ်ပိုင် app YAML ကို dev/staging/prod environment အလိုက် patch လုပ်ခြင်းအတွက် Helm နှင့် Kustomize ကို မည်သို့ ရွေးချယ်သင့်သနည်း။",
      options: [
        "Versioned third-party packaged apps အတွက် Helm (`helm template` စစ်ပြီး `helm upgrade --install --atomic`) နှင့် ကိုယ်ပိုင် template-free env overlays အတွက် Kustomize (`kubectl apply -k`) ကို ရွေးချယ်သင့်သည်",
        "Plaintext DB passwords များကို Helm `values.yaml` ထဲ commit လုပ်ပြီး Kustomize ကို လုံးဝ မသုံးသင့်ပါ",
        "Helm သည် Kubernetes 1.30 တွင် ဖျက်သိမ်းလိုက်ပြီ ဖြစ်သည်",
        "Kustomize သည် Docker Compose ဖိုင်များကိုသာ run နိုင်သည်"
      ],
      answer: "Versioned third-party packaged apps အတွက် Helm (`helm template` စစ်ပြီး `helm upgrade --install --atomic`) နှင့် ကိုယ်ပိုင် template-free env overlays အတွက် Kustomize (`kubectl apply -k`) ကို ရွေးချယ်သင့်သည်",
      explainMy: "Helm သည် versioned release packaging/rollback တွင် အားကောင်းပြီး Kustomize သည် Go template complexity မပါဘဲ clean base/overlay patches ဖန်တီးရာတွင် အားကောင်းသည်။",
      distractorWhyMy: {
        "Plaintext DB passwords များကို Helm `values.yaml` ထဲ commit လုပ်ပြီး Kustomize ကို လုံးဝ မသုံးသင့်ပါ": "Plaintext secrets ကို Git ထဲ ဘယ်တော့မှ commit မလုပ်ရပါ။",
        "Helm သည် Kubernetes 1.30 တွင် ဖျက်သိမ်းလိုက်ပြီ ဖြစ်သည်": "CNCF graduated standard package manager အဖြစ် ဆက်လက်အသုံးပြုနေသည်။",
        "Kustomize သည် Docker Compose ဖိုင်များကိုသာ run နိုင်သည်": "`kubectl` ထဲတွင် built-in ပါဝင်သော Kubernetes manifest customizer ဖြစ်သည်။"
      },
      difficulty: "core",
    },
  ],
  mockExam: {
    id: "exam-k8s-1",
    code: "K8S-01",
    title: "Kubernetes & GitOps Mock Exam — Restricted PSS, Default-Deny NetPol & Least-Privilege RBAC",
    durationMinutes: 60,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Offline K8s Manifest Security & Policy Verification)",
    overviewEn:
      "Blind performance-based Kubernetes Security & Operations exam. Harden a Deployment to Restricted Pod Security Standards, author a default-deny NetworkPolicy, and remediate a wildcard RBAC Role to least privilege.",
    tasks: [
      {
        id: "EK-T1",
        title: "Harden Deployment to Restricted Pod Security Standards",
        points: 35,
        domain: "Workload Security (K.5)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/k8s_exam_1/deploy.yaml: replace `nginx:latest` with `nginx:1.27-alpine`, remove `privileged: true`, and add `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, and `drop: [\"ALL\"]`.",
        requirementsEn: [
          "Zero ':latest' and zero 'privileged: true'",
          "Includes runAsNonRoot: true, readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, and drop ALL",
        ],
        setupCmd:
          "rm -rf /var/tmp/k8s_exam_1 && mkdir -p /var/tmp/k8s_exam_1 && printf 'image: nginx:latest\\nprivileged: true\\n' > /var/tmp/k8s_exam_1/deploy.yaml",
        gradeCmd:
          "F=/var/tmp/k8s_exam_1/deploy.yaml; ! grep -q ':latest' \"$F\" && ! grep -q 'privileged: *true' \"$F\" && grep -q 'runAsNonRoot: *true' \"$F\" && grep -q 'readOnlyRootFilesystem: *true' \"$F\" && grep -q 'allowPrivilegeEscalation: *false' \"$F\" && grep -q 'ALL' \"$F\" && echo 'PASS: EK-T1 (35/35)' || echo 'FAIL: EK-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/k8s_exam_1/deploy.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  template:\n    spec:\n      containers:\n        - name: web\n          image: nginx:1.27-alpine\n          securityContext:\n            runAsNonRoot: true\n            readOnlyRootFilesystem: true\n            allowPrivilegeEscalation: false\n            capabilities:\n              drop: [\"ALL\"]\nEOF",
        cleanCmd: "rm -rf /var/tmp/k8s_exam_1",
      },
      {
        id: "EK-T2",
        title: "Author Default-Deny Ingress & Egress NetworkPolicy",
        points: 30,
        domain: "Cluster Networking (K.3)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create /var/tmp/k8s_exam_2/default-deny.yaml defining a `NetworkPolicy` with `podSelector: {}` and `policyTypes` containing both `Ingress` and `Egress`.",
        requirementsEn: [
          "kind: NetworkPolicy with podSelector: {}",
          "policyTypes includes Ingress and Egress",
        ],
        setupCmd: "rm -rf /var/tmp/k8s_exam_2 && mkdir -p /var/tmp/k8s_exam_2",
        gradeCmd:
          "F=/var/tmp/k8s_exam_2/default-deny.yaml; grep -q 'kind: *NetworkPolicy' \"$F\" && grep -q 'podSelector: *{}' \"$F\" && grep -q 'Ingress' \"$F\" && grep -q 'Egress' \"$F\" && echo 'PASS: EK-T2 (30/30)' || echo 'FAIL: EK-T2'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/k8s_exam_2/default-deny.yaml\napiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: default-deny-all\nspec:\n  podSelector: {}\n  policyTypes:\n    - Ingress\n    - Egress\nEOF",
        cleanCmd: "rm -rf /var/tmp/k8s_exam_2",
      },
      {
        id: "EK-T3",
        title: "Remediate Wildcard RBAC Role to Least-Privilege Read-Only Pods",
        points: 35,
        domain: "RBAC Security (K.6)",
        risk: "modifies-files",
        ticketPromptEn:
          "Fix /var/tmp/k8s_exam_3/role.yaml by removing all `\"*\"` wildcards in `resources` and `verbs`, granting ONLY `resources: [\"pods\"]` with `verbs: [\"get\", \"list\"]`.",
        requirementsEn: [
          "Zero '\"*\"' wildcards in role.yaml",
          "resources limited to pods and verbs limited to get, list",
        ],
        setupCmd:
          "rm -rf /var/tmp/k8s_exam_3 && mkdir -p /var/tmp/k8s_exam_3 && printf 'kind: Role\\nrules:\\n  - apiGroups: [\"*\"]\\n    resources: [\"*\"]\\n    verbs: [\"*\"]\\n' > /var/tmp/k8s_exam_3/role.yaml",
        gradeCmd:
          "F=/var/tmp/k8s_exam_3/role.yaml; ! grep -q '\"\\*\"' \"$F\" && grep -q 'pods' \"$F\" && grep -q 'get' \"$F\" && grep -q 'list' \"$F\" && echo 'PASS: EK-T3 (35/35)' || echo 'FAIL: EK-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/k8s_exam_3/role.yaml\napiVersion: rbac.authorization.k8s.io/v1\nkind: Role\nmetadata:\n  name: pod-reader\nrules:\n  - apiGroups: [\"\"]\n    resources: [\"pods\"]\n    verbs: [\"get\", \"list\"]\nEOF",
        cleanCmd: "rm -rf /var/tmp/k8s_exam_3",
      },
    ],
  },
};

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
        "**Control Plane vs Worker Nodes:** Control Plane (`kube-apiserver`, **etcd**, `kube-scheduler`, `kube-controller-manager`) က cluster brain ဖြစ်ပြီး Worker Nodes (`kubelet`, `kube-proxy`, **containerd**) က **Pod** များကို run ပေးသည်။",
        "**Core Objects:** **Pod** (smallest deployable unit) ← **ReplicaSet** (keeps N pods alive) ← **Deployment** (declarative rolling updates & rollback) + **Service** (stable IP/DNS) + **Namespace** (logical boundary)။",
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
        "**ConfigMaps vs Secrets:** Non-sensitive config အတွက် **ConfigMap** သုံးပါ။ K8s `Secret` သည် **base64-encoded သာဖြစ်၍ encryption မဟုတ်ပါ** — etcd encryption at rest + external secret manager (AWS Secrets Manager / ESO / Vault) တွဲသုံးရမည်။",
        "**Requests vs Limits:** `requests` = scheduler က node ရွေးရန် guarantee လုပ်သော CPU/RAM; `limits` = cgroup hard ceiling (memory limit ကျော်လျှင် **OOMKilled** Exit 137; CPU limit ကျော်လျှင် throttled)။",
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
        "**Service Types & Ingress:** `ClusterIP` (internal-only default), `NodePort` (30000–32767 on every node), `LoadBalancer` (cloud ALB/NLB), **Ingress** (L7 HTTP/HTTPS host/path routing + TLS termination)။",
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
        "**PV vs PVC vs StorageClass:** `PVC` သည် app က တောင်းဆိုသော storage claim ဖြစ်ပြီး `StorageClass` (ဥပမာ AWS EBS `gp3` CSI driver) က `PV` ကို dynamic ဖန်တီးချိတ်ဆက်ပေးသည်။",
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
        "**Pod Security Standards (PSS):** `Privileged` (unrestricted — avoid!), `Baseline` (blocks hostPath/privileged), `Restricted` (production target — enforces non-root, drop ALL, seccomp)။ Namespace label `pod-security.kubernetes.io/enforce: restricted` ဖြင့် enforce လုပ်ပါ။",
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
          traceId: "trace.k8s.audit",
          animation: { scene: "K8sReconcileLoop2D", phases: ["shell-parse", "state-diff", "evidence"] },
          cleanup: ["rm -rf /tmp/lt_k8s_1"],
          capturedOn: "Rocky Linux 9/10",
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

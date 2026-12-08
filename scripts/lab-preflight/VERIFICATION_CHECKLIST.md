# Linuxtro — Repeatable Real-Environment Verification Checklist

> **Zero-Fabrication Policy:** Never mark a lab or mock exam as verified or replace `pending owner VM verification` / `Simulated` in `capturedOn` until commands have been executed in a real disposable environment and actual OS/tool versions recorded.

---

## 1. Disposable Rocky Linux 9.x VM Preflight (Linux Labs & Mock Exams)

```bash
cat /etc/os-release | grep -E '^(NAME|VERSION)='
uname -r
bash scripts/lab-preflight/check.sh
```

- [ ] Confirm non-production disposable VM snapshot exists before running `needs-root` or `loop-device-only` tasks.
- [ ] Run Chapter 04 labs (`L4.1`–`L4.14`) in order (`setup` → `command` → capture output → `cleanup`).
- [ ] Post-cleanup zero-residue verification:
  ```bash
  losetup -a | grep lt_ || echo "OK: no leftover loop devices"
  findmnt | grep lt_ || echo "OK: no leftover mounts"
  sudo vgs 2>/dev/null | grep vg_lt || echo "OK: no leftover VGs"
  ls /run/systemd/system/lt-* 2>/dev/null || echo "OK: no leftover runtime units"
  ls /var/tmp/lt_* 2>/dev/null || echo "OK: no leftover temp dirs"
  ```
- [ ] Record exact OS minor version + kernel in `capturedOn` only for executed steps; preserve `Simulated` for Tier C hardware/GRUB labs.

---

## 2. Linux Mock Exams (`MOCK-01`, `MOCK-02`, `MOCK-03`)

- [ ] Capture baseline checksum before running `MOCK-02` (`E2-T6`):
  ```bash
  sha256sum /etc/hosts > /var/tmp/hosts.pre_exam.sha256
  ```
- [ ] For each task (`E1-T1`..`E3-T6`):
  1. Run `setupCmd`
  2. Run `gradeCmd` → confirm deterministic `FAIL: <ID> — <reason>`
  3. Run `solutionCmd`
  4. Run `gradeCmd` → confirm `PASS: <ID>`
  5. Run `cleanCmd`
- [ ] Confirm exact host restoration after `MOCK-02`:
  ```bash
  sha256sum -c /var/tmp/hosts.pre_exam.sha256 && rm -f /var/tmp/hosts.pre_exam.sha256
  ```

---

## 3. Terraform / IaC Labs (`LTF.1`–`LTF.3` & `TF-01`)

- [ ] Verify toolchain: `terraform version` (and optional `checkov --version` / `trivy --version`).
- [ ] Execute offline HCL/state labs (`LTF.1`, `LTF.2`, `LTF.3`) in `/var/tmp/lt_tf_*`.
- [ ] Optional live local-provider check (`local_file` / `terraform_data` — zero cloud cost):
  - `terraform init` → `terraform plan -out=tfplan` → `terraform apply tfplan`
  - Refactor address via `moved {}` → confirm `0 to add, 0 to change, 0 to destroy`
  - Modify local target out-of-band → confirm `terraform plan -detailed-exitcode` exits `2`
  - `terraform destroy -auto-approve` and remove temp dir.

---

## 4. Kubernetes Labs (`LK.1`–`LK.3` & `K8S-01`)

- [ ] Provision disposable local cluster (`kind`, `k3s`, or `minikube` with Calico/Cilium CNI so `NetworkPolicy` is enforced).
- [ ] Verify `kubectl version --client`, Restricted PSA enforcement (`pod-security.kubernetes.io/enforce=restricted`), `CrashLoopBackOff` + `kubectl logs --previous`, `kubectl auth can-i --as=...`, and positive/negative `NetworkPolicy` connectivity (including UDP/53 CoreDNS egress).
- [ ] Delete isolated lab namespace (`kubectl delete ns lt-k8s-lab --ignore-not-found`).

---

## 5. Docker & Rootless Podman Labs (`LD.1`–`LD.4` & `DOCKER-01`)

- [ ] On Rocky Linux 9.x confirm `getenforce` returns `Enforcing` and `podman --version` (or `docker --version`).
- [ ] Test BuildKit secret mount (`--secret id=npmrc,src=...`) and verify `history` + image inspection contain zero secret bytes.
- [ ] Reproduce SELinux bind-mount `Permission denied` without `:Z`, then verify clean access with `:ro,Z` without disabling SELinux.
- [ ] Remove test images/containers/volumes and temp dirs (`/var/tmp/lt_doc_*`).

---

## 6. Go Labs (`LGO.1`–`LGO.5` & `GO-01`)

- [ ] Confirm `go version` (`>= 1.24`).
- [ ] Execute `LGO.3` (Ch 19 refactor), `LGO.4` (bounded worker pool + `ctx` cancel + `-race` + benchmark), and `LGO.5` (`Recover` middleware `httptest` + `$1` SQL) verifying `gofmt -l .`, `go vet ./...`, and `go test -race -v ./...`.

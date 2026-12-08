export interface ExamTask {
  id: string;
  title: string;
  points: number;
  domain: string;
  risk: "safe" | "modifies-files" | "needs-root" | "loop-device-only";
  ticketPromptEn: string;
  requirementsEn: string[];
  setupCmd: string;
  gradeCmd: string;
  solutionCmd: string;
  cleanCmd: string;
}

export interface MockExam {
  id: string;
  code: string;
  title: string;
  durationMinutes: number;
  passPercent: number;
  targetDistro: string;
  overviewEn: string;
  tasks: ExamTask[];
}

export const MOCK_EXAMS: MockExam[] = [
  {
    id: "exam-1",
    code: "MOCK-01",
    title: "Mock Exam 1 — Core Admin, Storage, LVM, Permissions & systemd",
    durationMinutes: 120,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Root + /dev/loop* Safe)",
    overviewEn:
      "RHCSA/LFCS-style performance-based exam covering loop-backed LVM provisioning, filesystem expansion, collaborative directory permissions (SGID + sticky bit), archive safety, cron/timer scheduling, and broken systemd unit recovery. All storage tasks operate exclusively on isolated /dev/loop* backing files.",
    tasks: [
      {
        id: "E1-T1",
        title: "Provision Loop-Backed LVM Volume & Mount with XFS",
        points: 20,
        domain: "Storage & LVM (Ch 04)",
        risk: "loop-device-only",
        ticketPromptEn:
          "A 300 MiB backing image has been staged at /var/tmp/exam1_disk.img. Attach it as a loop device, initialize it as an LVM Physical Volume, create Volume Group 'vg_exam1' with a 16 MiB Physical Extent size, create a Logical Volume 'lv_data' of 160 MiB, format it as XFS, and mount it at /mnt/exam1_data.",
        requirementsEn: [
          "VG name: vg_exam1 (PE size = 16 MiB)",
          "LV name: lv_data (size >= 160 MiB)",
          "Filesystem: XFS mounted at /mnt/exam1_data",
          "Must be writable and contain a verification file /mnt/exam1_data/ready.txt",
        ],
        setupCmd:
          "sudo dd if=/dev/zero of=/var/tmp/exam1_disk.img bs=1M count=300 status=none && sudo mkdir -p /mnt/exam1_data",
        gradeCmd:
          "findmnt -no FSTYPE /mnt/exam1_data | grep -qx xfs && sudo vgs --noheadings -o vg_extent_size --units m vg_exam1 | grep -q '16.00m' && [ -f /mnt/exam1_data/ready.txt ] && echo 'PASS: E1-T1 (20/20)' || echo 'FAIL: E1-T1'",
        solutionCmd:
          "LOOP=$(sudo losetup --find --show /var/tmp/exam1_disk.img)\nsudo pvcreate \"$LOOP\"\nsudo vgcreate -s 16M vg_exam1 \"$LOOP\"\nsudo lvcreate -L 160M -n lv_data vg_exam1\nsudo mkfs.xfs /dev/vg_exam1/lv_data\nsudo mount /dev/vg_exam1/lv_data /mnt/exam1_data\necho 'ok' | sudo tee /mnt/exam1_data/ready.txt >/dev/null",
        cleanCmd:
          "sudo umount /mnt/exam1_data 2>/dev/null || true\nsudo lvremove -y /dev/vg_exam1/lv_data 2>/dev/null || true\nsudo vgremove -y vg_exam1 2>/dev/null || true\nfor l in $(losetup -j /var/tmp/exam1_disk.img | cut -d: -f1); do sudo pvremove -y \"$l\" 2>/dev/null || true; sudo losetup -d \"$l\"; done\nsudo rm -rf /var/tmp/exam1_disk.img /mnt/exam1_data",
      },
      {
        id: "E1-T2",
        title: "Collaborative Team Directory (SGID + Sticky Bit)",
        points: 15,
        domain: "Users & Permissions (Ch 02 / Ch 07)",
        risk: "needs-root",
        ticketPromptEn:
          "Configure a shared directory at /srv/exam1_collab owned by group 'examops' such that: (1) all new files created inside automatically inherit group 'examops', (2) group members have full rwx access while others have zero access, and (3) users can only delete files they own inside the directory.",
        requirementsEn: [
          "Group 'examops' exists",
          "Directory /srv/exam1_collab has group ownership 'examops'",
          "Exact octal permissions: 3770 (SGID + Sticky Bit + rwxrwx---)",
        ],
        setupCmd:
          "sudo groupadd -f examops && sudo mkdir -p /srv/exam1_collab && sudo chmod 0755 /srv/exam1_collab",
        gradeCmd:
          "stat -c '%G:%a' /srv/exam1_collab | grep -qx 'examops:3770' && echo 'PASS: E1-T2 (15/15)' || echo 'FAIL: E1-T2'",
        solutionCmd:
          "sudo chgrp examops /srv/exam1_collab\nsudo chmod 3770 /srv/exam1_collab",
        cleanCmd:
          "sudo rm -rf /srv/exam1_collab && sudo groupdel examops 2>/dev/null || true",
      },
      {
        id: "E1-T3",
        title: "Repair Broken systemd Service Unit (ExecStart & Reload)",
        points: 20,
        domain: "systemd & User Space (Ch 06)",
        risk: "needs-root",
        ticketPromptEn:
          "A custom service 'exam1-worker.service' in /etc/systemd/system/ is failing to start. Diagnose the root cause using systemctl and journalctl, fix the unit file, reload systemd, and ensure the service is active and enabled.",
        requirementsEn: [
          "Fix the broken ExecStart path inside /etc/systemd/system/exam1-worker.service",
          "Service state is 'active'",
          "Service is 'enabled'",
        ],
        setupCmd:
          "cat <<'EOF' | sudo tee /etc/systemd/system/exam1-worker.service >/dev/null\n[Unit]\nDescription=Exam1 Worker Service\n[Service]\nType=simple\nExecStart=/usr/bin/nonexistent_sleep 3600\nRestart=on-failure\n[Install]\nWantedBy=multi-user.target\nEOF\nsudo systemctl daemon-reload && sudo systemctl start exam1-worker.service 2>/dev/null || true",
        gradeCmd:
          "systemctl is-active -q exam1-worker.service && systemctl is-enabled -q exam1-worker.service && echo 'PASS: E1-T3 (20/20)' || echo 'FAIL: E1-T3'",
        solutionCmd:
          "sudo sed -i 's|/usr/bin/nonexistent_sleep|/usr/bin/sleep|' /etc/systemd/system/exam1-worker.service\nsudo systemctl daemon-reload\nsudo systemctl enable --now exam1-worker.service",
        cleanCmd:
          "sudo systemctl disable --now exam1-worker.service 2>/dev/null || true\nsudo rm -f /etc/systemd/system/exam1-worker.service\nsudo systemctl daemon-reload",
      },
      {
        id: "E1-T4",
        title: "Find & Archive Files Matching Size and Owner Criteria",
        points: 15,
        domain: "Commands, find & tar (Ch 02)",
        risk: "modifies-files",
        ticketPromptEn:
          "Locate all regular files inside /var/tmp/exam1_src that are larger than 2 KiB and end with '.log', then archive them compressed with gzip into /var/tmp/exam1_logs.tar.gz without including smaller or non-.log files.",
        requirementsEn: [
          "Archive path: /var/tmp/exam1_logs.tar.gz (valid gzip tar)",
          "Contains app_big.log (> 2 KiB)",
          "Excludes app_small.log (<= 2 KiB) and notes.txt",
        ],
        setupCmd:
          "rm -rf /var/tmp/exam1_src /var/tmp/exam1_logs.tar.gz && mkdir -p /var/tmp/exam1_src && dd if=/dev/zero of=/var/tmp/exam1_src/app_big.log bs=1024 count=4 status=none && echo small > /var/tmp/exam1_src/app_small.log && dd if=/dev/zero of=/var/tmp/exam1_src/notes.txt bs=1024 count=4 status=none",
        gradeCmd:
          "tar -tzf /var/tmp/exam1_logs.tar.gz | grep -q 'app_big.log' && ! tar -tzf /var/tmp/exam1_logs.tar.gz | grep -qE 'app_small.log|notes.txt' && echo 'PASS: E1-T4 (15/15)' || echo 'FAIL: E1-T4'",
        solutionCmd:
          "find /var/tmp/exam1_src -type f -name '*.log' -size +2k -print0 | xargs -0 tar -czf /var/tmp/exam1_logs.tar.gz",
        cleanCmd: "rm -rf /var/tmp/exam1_src /var/tmp/exam1_logs.tar.gz",
      },
      {
        id: "E1-T5",
        title: "Create a Persistent systemd Timer (Replacing Legacy Cron)",
        points: 15,
        domain: "System Configuration & Timers (Ch 07)",
        risk: "needs-root",
        ticketPromptEn:
          "Create a systemd oneshot service 'exam1-heartbeat.service' that appends the current ISO date to /var/tmp/exam1_heartbeat.log, and pair it with 'exam1-heartbeat.timer' scheduled every 5 minutes (OnCalendar=*:0/5). Enable and start the timer.",
        requirementsEn: [
          "exam1-heartbeat.service executes cleanly on demand",
          "exam1-heartbeat.timer is active and enabled",
          "/var/tmp/exam1_heartbeat.log is created when the service runs",
        ],
        setupCmd: "sudo rm -f /var/tmp/exam1_heartbeat.log",
        gradeCmd:
          "systemctl is-active -q exam1-heartbeat.timer && systemctl is-enabled -q exam1-heartbeat.timer && sudo systemctl start exam1-heartbeat.service && [ -s /var/tmp/exam1_heartbeat.log ] && echo 'PASS: E1-T5 (15/15)' || echo 'FAIL: E1-T5'",
        solutionCmd:
          "cat <<'EOF' | sudo tee /etc/systemd/system/exam1-heartbeat.service >/dev/null\n[Unit]\nDescription=Exam1 Heartbeat\n[Service]\nType=oneshot\nExecStart=/bin/sh -c 'date -Iseconds >> /var/tmp/exam1_heartbeat.log'\nEOF\ncat <<'EOF' | sudo tee /etc/systemd/system/exam1-heartbeat.timer >/dev/null\n[Unit]\nDescription=Run Exam1 Heartbeat every 5 min\n[Timer]\nOnCalendar=*:0/5\nPersistent=true\n[Install]\nWantedBy=timers.target\nEOF\nsudo systemctl daemon-reload && sudo systemctl enable --now exam1-heartbeat.timer",
        cleanCmd:
          "sudo systemctl disable --now exam1-heartbeat.timer 2>/dev/null || true\nsudo rm -f /etc/systemd/system/exam1-heartbeat.{service,timer} /var/tmp/exam1_heartbeat.log\nsudo systemctl daemon-reload",
      },
      {
        id: "E1-T6",
        title: "Audit & Validate Staged fstab Entry Without Breaking Boot",
        points: 15,
        domain: "Boot & fstab Safety (Ch 04 / Ch 05)",
        risk: "modifies-files",
        ticketPromptEn:
          "A junior admin prepared a staged fstab file at /var/tmp/exam1_fstab with a syntax typo and an unsafe /dev/sdb1 device path. Replace /dev/sdb1 with the provided UUID=1111-2222-3333-4444, fix the typo 'defualts' to 'defaults,nofail', and verify the file has 6 valid columns on every active line.",
        requirementsEn: [
          "Uses UUID=1111-2222-3333-4444 instead of unstable /dev/sdb1",
          "Mount options fixed to 'defaults,nofail'",
          "Every non-comment line has 6 whitespace-separated columns",
        ],
        setupCmd:
          "cat <<'EOF' > /var/tmp/exam1_fstab\n# Staged fstab for exam1\n/dev/sdb1  /mnt/archive  xfs  defualts  0 0\nEOF",
        gradeCmd:
          "grep -q '^UUID=1111-2222-3333-4444' /var/tmp/exam1_fstab && grep -q 'defaults,nofail' /var/tmp/exam1_fstab && ! grep -q '/dev/sdb1' /var/tmp/exam1_fstab && awk '!/^#/ && NF>0 { if (NF!=6) exit 1 }' /var/tmp/exam1_fstab && echo 'PASS: E1-T6 (15/15)' || echo 'FAIL: E1-T6'",
        solutionCmd:
          "sed -i -e 's|/dev/sdb1|UUID=1111-2222-3333-4444|' -e 's|defualts|defaults,nofail|' /var/tmp/exam1_fstab",
        cleanCmd: "rm -f /var/tmp/exam1_fstab",
      },
    ],
  },
  {
    id: "exam-2",
    code: "MOCK-02",
    title: "Mock Exam 2 — Networking, Firewall, SSH, SELinux & Services",
    durationMinutes: 120,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (Isolated netns + Safe Drop-ins)",
    overviewEn:
      "Real-world SRE/RHCSA networking and security troubleshooting exam. Configure isolated network namespaces with veth routing, diagnose a misbound listening socket using ss, harden SSH drop-in configs without locking yourself out, validate firewalld/SELinux policies, and inspect HTTP/DNS resolution.",
    tasks: [
      {
        id: "E2-T1",
        title: "Build Isolated Two-Namespace veth Link (ip netns)",
        points: 20,
        domain: "Linux Networking (Ch 09)",
        risk: "needs-root",
        ticketPromptEn:
          "Create two isolated network namespaces 'exam_ns1' and 'exam_ns2' connected via a veth pair (veth1 <-> veth2). Assign 10.200.1.1/24 to veth1 inside exam_ns1 and 10.200.1.2/24 to veth2 inside exam_ns2, bring both interfaces and loopbacks UP, and verify ICMP reachability.",
        requirementsEn: [
          "Namespaces exam_ns1 and exam_ns2 exist",
          "10.200.1.1/24 in exam_ns1 can ping 10.200.1.2 in exam_ns2",
        ],
        setupCmd:
          "sudo ip netns del exam_ns1 2>/dev/null || true; sudo ip netns del exam_ns2 2>/dev/null || true",
        gradeCmd:
          "sudo ip netns exec exam_ns1 ping -c1 -W1 10.200.1.2 >/dev/null 2>&1 && echo 'PASS: E2-T1 (20/20)' || echo 'FAIL: E2-T1'",
        solutionCmd:
          "sudo ip netns add exam_ns1 && sudo ip netns add exam_ns2\nsudo ip link add veth1 type veth peer name veth2\nsudo ip link set veth1 netns exam_ns1 && sudo ip link set veth2 netns exam_ns2\nsudo ip netns exec exam_ns1 ip addr add 10.200.1.1/24 dev veth1\nsudo ip netns exec exam_ns2 ip addr add 10.200.1.2/24 dev veth2\nsudo ip netns exec exam_ns1 ip link set lo up && sudo ip netns exec exam_ns1 ip link set veth1 up\nsudo ip netns exec exam_ns2 ip link set lo up && sudo ip netns exec exam_ns2 ip link set veth2 up",
        cleanCmd:
          "sudo ip netns del exam_ns1 2>/dev/null || true; sudo ip netns del exam_ns2 2>/dev/null || true",
      },
      {
        id: "E2-T2",
        title: "Diagnose & Fix Misconfigured Listening Socket (ss + HTTP)",
        points: 15,
        domain: "Network Applications & Sockets (Ch 10)",
        risk: "modifies-files",
        ticketPromptEn:
          "A local health-check script expects an HTTP endpoint on 127.0.0.1:18082 serving /health with body 'HEALTHY'. Currently the staged daemon config at /var/tmp/exam2_svc.env binds to the wrong port (18099). Fix the config, restart the background Python HTTP server, verify with ss and curl.",
        requirementsEn: [
          "/var/tmp/exam2_svc.env sets PORT=18082",
          "TCP socket 127.0.0.1:18082 is LISTENing",
          "curl -fsS http://127.0.0.1:18082/health returns 'HEALTHY'",
        ],
        setupCmd:
          "mkdir -p /var/tmp/exam2_web && printf 'HEALTHY\\n' > /var/tmp/exam2_web/health && printf 'PORT=18099\\n' > /var/tmp/exam2_svc.env",
        gradeCmd:
          "grep -qx 'PORT=18082' /var/tmp/exam2_svc.env && ss -tln | grep -q '127.0.0.1:18082' && curl -fsS http://127.0.0.1:18082/health | grep -qx 'HEALTHY' && echo 'PASS: E2-T2 (15/15)' || echo 'FAIL: E2-T2'",
        solutionCmd:
          "sed -i 's/PORT=18099/PORT=18082/' /var/tmp/exam2_svc.env\n. /var/tmp/exam2_svc.env\nnohup python3 -m http.server \"$PORT\" --bind 127.0.0.1 --directory /var/tmp/exam2_web >/dev/null 2>&1 &\necho $! > /var/tmp/exam2_web.pid\nsleep 1",
        cleanCmd:
          "kill \"$(cat /var/tmp/exam2_web.pid 2>/dev/null)\" 2>/dev/null || true\nrm -rf /var/tmp/exam2_web /var/tmp/exam2_svc.env /var/tmp/exam2_web.pid",
      },
      {
        id: "E2-T3",
        title: "Harden SSH Drop-In Config & Validate with sshd -t",
        points: 20,
        domain: "SSH Security (Ch 10)",
        risk: "needs-root",
        ticketPromptEn:
          "Create a hardened SSH configuration file at /var/tmp/exam2_sshd_hardened.conf that disables root login (PermitRootLogin no), disables password authentication (PasswordAuthentication no), disables X11 forwarding (X11Forwarding no), and passes syntax validation with 'sudo sshd -t -f'.",
        requirementsEn: [
          "PermitRootLogin no",
          "PasswordAuthentication no",
          "X11Forwarding no",
          "Passes `sudo sshd -t -f /var/tmp/exam2_sshd_hardened.conf` with exit code 0",
        ],
        setupCmd:
          "cat <<'EOF' > /var/tmp/exam2_sshd_hardened.conf\nPort 2222\nPermitRootLogin yes\nPasswordAuthentication yes\nX11Forwarding yes\nEOF",
        gradeCmd:
          "grep -qx 'PermitRootLogin no' /var/tmp/exam2_sshd_hardened.conf && grep -qx 'PasswordAuthentication no' /var/tmp/exam2_sshd_hardened.conf && grep -qx 'X11Forwarding no' /var/tmp/exam2_sshd_hardened.conf && sudo sshd -t -f /var/tmp/exam2_sshd_hardened.conf && echo 'PASS: E2-T3 (20/20)' || echo 'FAIL: E2-T3'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/exam2_sshd_hardened.conf\nPort 2222\nPermitRootLogin no\nPasswordAuthentication no\nX11Forwarding no\nEOF\nsudo sshd -t -f /var/tmp/exam2_sshd_hardened.conf",
        cleanCmd: "rm -f /var/tmp/exam2_sshd_hardened.conf",
      },
      {
        id: "E2-T4",
        title: "Configure firewalld Port Rule (Permanent + Runtime)",
        points: 15,
        domain: "Firewall / nftables (Ch 09)",
        risk: "needs-root",
        ticketPromptEn:
          "If firewalld is running on your Rocky Linux VM, allow TCP port 8443/tcp in both the runtime and permanent default zone configuration, then verify it appears in 'firewall-cmd --list-ports'.",
        requirementsEn: [
          "TCP port 8443/tcp open in runtime config",
          "TCP port 8443/tcp saved in permanent config (--permanent)",
        ],
        setupCmd:
          "sudo firewall-cmd --remove-port=8443/tcp 2>/dev/null || true; sudo firewall-cmd --permanent --remove-port=8443/tcp 2>/dev/null || true",
        gradeCmd:
          "sudo firewall-cmd --query-port=8443/tcp && sudo firewall-cmd --permanent --query-port=8443/tcp && echo 'PASS: E2-T4 (15/15)' || echo 'FAIL: E2-T4 (or firewalld inactive)'",
        solutionCmd:
          "sudo firewall-cmd --permanent --add-port=8443/tcp\nsudo firewall-cmd --reload",
        cleanCmd:
          "sudo firewall-cmd --permanent --remove-port=8443/tcp 2>/dev/null || true\nsudo firewall-cmd --reload 2>/dev/null || true",
      },
      {
        id: "E2-T5",
        title: "Repair SELinux File Context on Custom Web Content",
        points: 15,
        domain: "SELinux & Security (Ch 07 / Ch 10)",
        risk: "needs-root",
        ticketPromptEn:
          "A file moved from /tmp into /var/www/html/exam2_index.html retained the wrong SELinux type (user_tmp_t instead of httpd_sys_content_t). Restore the proper SELinux context on /var/www/html/exam2_index.html so httpd can read it.",
        requirementsEn: [
          "/var/www/html/exam2_index.html exists",
          "SELinux type is httpd_sys_content_t (verified via ls -Z)",
        ],
        setupCmd:
          "sudo mkdir -p /var/www/html && printf '<h1>Exam2</h1>\\n' > /tmp/exam2_index.html && sudo mv /tmp/exam2_index.html /var/www/html/exam2_index.html",
        gradeCmd:
          "ls -Z /var/www/html/exam2_index.html | grep -q 'httpd_sys_content_t' && echo 'PASS: E2-T5 (15/15)' || echo 'FAIL: E2-T5'",
        solutionCmd: "sudo restorecon -v /var/www/html/exam2_index.html",
        cleanCmd: "sudo rm -f /var/www/html/exam2_index.html",
      },
      {
        id: "E2-T6",
        title: "Verify Local Name Resolution (/etc/hosts & getent)",
        points: 15,
        domain: "DNS & Name Resolution (Ch 09)",
        risk: "needs-root",
        ticketPromptEn:
          "Add a temporary host mapping in /etc/hosts so that 'app.exam2.local' resolves to 127.0.0.10, and verify resolution using 'getent hosts app.exam2.local'.",
        requirementsEn: [
          "getent hosts app.exam2.local returns 127.0.0.10",
          "Existing /etc/hosts entries remain intact",
        ],
        setupCmd: "sudo cp /etc/hosts /var/tmp/exam2_hosts.bak",
        gradeCmd:
          "getent hosts app.exam2.local | grep -q '^127\\.0\\.0\\.10' && echo 'PASS: E2-T6 (15/15)' || echo 'FAIL: E2-T6'",
        solutionCmd:
          "echo '127.0.0.10 app.exam2.local' | sudo tee -a /etc/hosts >/dev/null",
        cleanCmd:
          "sudo sed -i '/app\\.exam2\\.local/d' /etc/hosts && sudo rm -f /var/tmp/exam2_hosts.bak",
      },
    ],
  },
  {
    id: "exam-3",
    code: "MOCK-03",
    title: "Mock Exam 3 — Shell Scripting, rsync, Containers, cgroups & Build Triage",
    durationMinutes: 120,
    passPercent: 70,
    targetDistro: "Rocky Linux 9/10 (SRE Automation & Containers)",
    overviewEn:
      "Advanced Linux SRE performance-based exam covering bug-free POSIX shell scripting (quoting, trap, mktemp), exact rsync mirroring with excludes, rootless PID namespace / container isolation, OverlayFS copy-up, Python venv isolation, and Makefile/shared-library troubleshooting.",
    tasks: [
      {
        id: "E3-T1",
        title: "Fix Broken Quoting, Empty-Arg Guard & Temp Cleanup in Backup Script",
        points: 20,
        domain: "Shell Scripting (Ch 11)",
        risk: "modifies-files",
        ticketPromptEn:
          "The script /var/tmp/exam3_script.sh fails when called with no arguments (unquoted [ $1 = run ]) and fails on filenames containing spaces, while also leaking /tmp/exam3_leaked.tmp. Repair it to quote \"$1\" and \"$2\", use mktemp + trap cleanup, and print 'PROCESSED: <filename>' cleanly.",
        requirementsEn: [
          "Running with no args exits 0 with 'USAGE_SAFE' (no syntax error)",
          "Running with `run '/var/tmp/exam3_dir/my file.txt'` prints 'PROCESSED: my file.txt'",
          "Leaves zero temporary files behind in /var/tmp/exam3_tmp/",
        ],
        setupCmd:
          "mkdir -p /var/tmp/exam3_dir /var/tmp/exam3_tmp && touch '/var/tmp/exam3_dir/my file.txt' && cat <<'EOF' > /var/tmp/exam3_script.sh\n#!/bin/sh\nif [ $1 = run ]; then\n  TMP=/var/tmp/exam3_tmp/leak.tmp\n  ls $2 > $TMP\n  echo \"PROCESSED: $(basename $2)\"\nelse\n  echo \"USAGE_SAFE\"\nfi\nEOF\nchmod +x /var/tmp/exam3_script.sh",
        gradeCmd:
          "/var/tmp/exam3_script.sh | grep -qx 'USAGE_SAFE' && /var/tmp/exam3_script.sh run '/var/tmp/exam3_dir/my file.txt' | grep -qx 'PROCESSED: my file.txt' && [ -z \"$(ls -A /var/tmp/exam3_tmp)\" ] && echo 'PASS: E3-T1 (20/20)' || echo 'FAIL: E3-T1'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/exam3_script.sh\n#!/bin/sh\nif [ \"$1\" = \"run\" ]; then\n  TMP=\"$(mktemp /var/tmp/exam3_tmp/work.XXXXXX)\" || exit 1\n  trap 'rm -f \"$TMP\"' INT TERM EXIT\n  ls \"$2\" > \"$TMP\"\n  echo \"PROCESSED: $(basename \"$2\")\"\nelse\n  echo \"USAGE_SAFE\"\nfi\nEOF\nchmod +x /var/tmp/exam3_script.sh",
        cleanCmd:
          "rm -rf /var/tmp/exam3_dir /var/tmp/exam3_tmp /var/tmp/exam3_script.sh",
      },
      {
        id: "E3-T2",
        title: "Exact rsync Mirroring with Trailing Slash & Exclusions",
        points: 15,
        domain: "File Transfer & rsync (Ch 12)",
        risk: "modifies-files",
        ticketPromptEn:
          "Synchronize the contents of /var/tmp/exam3_src/ directly into /var/tmp/exam3_dst/ so that: (1) stale destination file old.tmp is removed, (2) .git and *.bak files are excluded, and (3) release.bin is present directly inside /var/tmp/exam3_dst/ (not nested inside exam3_src/).",
        requirementsEn: [
          "/var/tmp/exam3_dst/release.bin exists",
          "/var/tmp/exam3_dst/old.tmp is deleted",
          "/var/tmp/exam3_dst/.git and *.bak do not exist",
        ],
        setupCmd:
          "rm -rf /var/tmp/exam3_src /var/tmp/exam3_dst && mkdir -p /var/tmp/exam3_src/.git /var/tmp/exam3_dst && touch /var/tmp/exam3_src/release.bin /var/tmp/exam3_src/debug.bak /var/tmp/exam3_src/.git/HEAD /var/tmp/exam3_dst/old.tmp",
        gradeCmd:
          "[ -f /var/tmp/exam3_dst/release.bin ] && [ ! -e /var/tmp/exam3_dst/old.tmp ] && [ ! -e /var/tmp/exam3_dst/.git ] && [ ! -e /var/tmp/exam3_dst/debug.bak ] && [ ! -d /var/tmp/exam3_dst/exam3_src ] && echo 'PASS: E3-T2 (15/15)' || echo 'FAIL: E3-T2'",
        solutionCmd:
          "rsync -a --delete --exclude=.git --exclude='*.bak' /var/tmp/exam3_src/ /var/tmp/exam3_dst/",
        cleanCmd: "rm -rf /var/tmp/exam3_src /var/tmp/exam3_dst",
      },
      {
        id: "E3-T3",
        title: "Enforce cgroups v2 Memory Limit via systemd-run",
        points: 15,
        domain: "Processes & cgroups v2 (Ch 08)",
        risk: "needs-root",
        ticketPromptEn:
          "Launch a transient systemd service named 'exam3-capped' running '/usr/bin/sleep 300' with a hard cgroups v2 MemoryMax limit of 64M, and verify the MemoryMax property via systemctl show.",
        requirementsEn: [
          "Unit exam3-capped.service is active",
          "MemoryMax equals 67108864 bytes (64 MiB)",
        ],
        setupCmd: "sudo systemctl stop exam3-capped.service 2>/dev/null || true",
        gradeCmd:
          "systemctl is-active -q exam3-capped.service && systemctl show -p MemoryMax --value exam3-capped.service | grep -qx '67108864' && echo 'PASS: E3-T3 (15/15)' || echo 'FAIL: E3-T3'",
        solutionCmd:
          "sudo systemd-run --unit=exam3-capped -p MemoryMax=64M /usr/bin/sleep 300",
        cleanCmd: "sudo systemctl stop exam3-capped.service 2>/dev/null || true",
      },
      {
        id: "E3-T4",
        title: "Sanitize Broken User Dotfile (.bashrc Pitfalls)",
        points: 15,
        domain: "User Environments (Ch 13)",
        risk: "modifies-files",
        ticketPromptEn:
          "An onboarding dotfile at /var/tmp/exam3_bashrc breaks scp transfers and system libraries because it prints to stdout, exports LD_LIBRARY_PATH, puts '.' in PATH, and uses '>' in PS1. Clean all 4 pitfalls and set umask 027.",
        requirementsEn: [
          "No unguarded echo/stdout output",
          "No LD_LIBRARY_PATH, no '.' in PATH, no '>' in PS1",
          "Sets umask 027",
        ],
        setupCmd:
          "cat <<'EOF' > /var/tmp/exam3_bashrc\necho \"Welcome!\"\nexport PATH=\".:/usr/bin:/bin\"\nexport LD_LIBRARY_PATH=/opt/bad/lib\nPS1='\\u> '\numask 000\nEOF",
        gradeCmd:
          "! grep -qE 'echo |LD_LIBRARY_PATH|PATH=\"\\.:|>' /var/tmp/exam3_bashrc && grep -q 'umask 027' /var/tmp/exam3_bashrc && echo 'PASS: E3-T4 (15/15)' || echo 'FAIL: E3-T4'",
        solutionCmd:
          "cat <<'EOF' > /var/tmp/exam3_bashrc\nexport PATH=\"$HOME/.local/bin:/usr/local/bin:/usr/bin:/bin\"\nPS1='\\u@\\h:\\W\\$ '\numask 027\nEOF",
        cleanCmd: "rm -f /var/tmp/exam3_bashrc",
      },
      {
        id: "E3-T5",
        title: "OverlayFS Layer Copy-Up & Container Rootless Isolation",
        points: 20,
        domain: "Virtualization & Containers (Ch 17)",
        risk: "needs-root",
        ticketPromptEn:
          "Mount an OverlayFS at /var/tmp/exam3_ovl/merged using /var/tmp/exam3_ovl/lower (read-only base containing config.ini='v1'), /var/tmp/exam3_ovl/upper, and /var/tmp/exam3_ovl/work. Update config.ini to 'v2' through the merged mountpoint and verify that lower/config.ini remains 'v1' while upper/config.ini contains 'v2'.",
        requirementsEn: [
          "OverlayFS mounted at /var/tmp/exam3_ovl/merged",
          "lower/config.ini unchanged ('v1')",
          "upper/config.ini contains 'v2'",
        ],
        setupCmd:
          "sudo umount /var/tmp/exam3_ovl/merged 2>/dev/null || true; rm -rf /var/tmp/exam3_ovl && mkdir -p /var/tmp/exam3_ovl/{lower,upper,work,merged} && printf 'v1\\n' > /var/tmp/exam3_ovl/lower/config.ini",
        gradeCmd:
          "findmnt -no FSTYPE /var/tmp/exam3_ovl/merged | grep -qx overlay && grep -qx 'v1' /var/tmp/exam3_ovl/lower/config.ini && grep -qx 'v2' /var/tmp/exam3_ovl/upper/config.ini && echo 'PASS: E3-T5 (20/20)' || echo 'FAIL: E3-T5'",
        solutionCmd:
          "sudo mount -t overlay overlay -o lowerdir=/var/tmp/exam3_ovl/lower,upperdir=/var/tmp/exam3_ovl/upper,workdir=/var/tmp/exam3_ovl/work /var/tmp/exam3_ovl/merged\nprintf 'v2\\n' | sudo tee /var/tmp/exam3_ovl/merged/config.ini >/dev/null",
        cleanCmd:
          "sudo umount /var/tmp/exam3_ovl/merged 2>/dev/null || true && sudo rm -rf /var/tmp/exam3_ovl",
      },
      {
        id: "E3-T6",
        title: "Create Isolated Python venv & Fix Broken Makefile TAB",
        points: 15,
        domain: "Dev Tools & Runtime Virtualization (Ch 15 / Ch 17)",
        risk: "modifies-files",
        ticketPromptEn:
          "Create a Python virtual environment at /var/tmp/exam3_venv and repair the broken Makefile at /var/tmp/exam3_mk/Makefile (which uses spaces instead of a literal TAB) so that its target produces /var/tmp/exam3_mk/done.flag.",
        requirementsEn: [
          "Valid Python venv at /var/tmp/exam3_venv/bin/activate",
          "Makefile uses literal TAB and builds /var/tmp/exam3_mk/done.flag (if make installed, or TAB verified)",
        ],
        setupCmd:
          "rm -rf /var/tmp/exam3_venv /var/tmp/exam3_mk && mkdir -p /var/tmp/exam3_mk && printf 'all: done.flag\\ndone.flag:\\n    touch done.flag\\n' > /var/tmp/exam3_mk/Makefile",
        gradeCmd:
          "[ -f /var/tmp/exam3_venv/bin/activate ] && grep -q $'^\\ttouch done.flag' /var/tmp/exam3_mk/Makefile && echo 'PASS: E3-T6 (15/15)' || echo 'FAIL: E3-T6'",
        solutionCmd:
          "python3 -m venv /var/tmp/exam3_venv\nsed -i 's/^    /\\t/' /var/tmp/exam3_mk/Makefile\ncommand -v make >/dev/null 2>&1 && make -C /var/tmp/exam3_mk || true",
        cleanCmd: "rm -rf /var/tmp/exam3_venv /var/tmp/exam3_mk",
      },
    ],
  },
];

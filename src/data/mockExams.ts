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
          "mkdir -p /var/tmp/lt_exam1_t1\nif sudo vgs vg_exam1 >/dev/null 2>&1; then echo 'ERROR: vg_exam1 already exists; aborting to protect existing VG' >&2; exit 1; fi\n[ ! -d /mnt/exam1_data ] && touch /var/tmp/lt_exam1_t1/created_mnt\nsudo dd if=/dev/zero of=/var/tmp/exam1_disk.img bs=1M count=300 status=none && sudo mkdir -p /mnt/exam1_data",
        gradeCmd:
          "E1T1_ERR=''\nPE=$(sudo vgs --noheadings -o vg_extent_size --units m vg_exam1 2>/dev/null | tr -d ' ')\n[ \"$PE\" = '16.00m' ] || E1T1_ERR=\"${E1T1_ERR} VG vg_exam1 missing or PE!=16m (got '${PE:-none}');\"\nLV_MB=$(sudo lvs --noheadings -o lv_size --units m --nosuffix vg_exam1/lv_data 2>/dev/null | tr -d ' ')\nawk -v v=\"${LV_MB:-0}\" 'BEGIN{exit !(v+0 >= 160)}' || E1T1_ERR=\"${E1T1_ERR} LV vg_exam1/lv_data missing or <160MiB (got '${LV_MB:-none}');\"\nFST=$(findmnt -no FSTYPE /mnt/exam1_data 2>/dev/null)\n[ \"$FST\" = 'xfs' ] || E1T1_ERR=\"${E1T1_ERR} /mnt/exam1_data not mounted as xfs (got '${FST:-unmounted}');\"\nSRC=$(findmnt -no SOURCE /mnt/exam1_data 2>/dev/null)\nSRC_REAL=$(readlink -f \"$SRC\" 2>/dev/null); LV_REAL=$(readlink -f /dev/vg_exam1/lv_data 2>/dev/null)\n[ -n \"$SRC_REAL\" ] && [ \"$SRC_REAL\" = \"$LV_REAL\" ] || E1T1_ERR=\"${E1T1_ERR} mounted source '${SRC:-none}' is not vg_exam1/lv_data;\"\nfindmnt -no OPTIONS /mnt/exam1_data 2>/dev/null | grep -qw rw || E1T1_ERR=\"${E1T1_ERR} /mnt/exam1_data is not mounted rw;\"\n[ -f /mnt/exam1_data/ready.txt ] || E1T1_ERR=\"${E1T1_ERR} /mnt/exam1_data/ready.txt missing;\"\n[ -z \"$E1T1_ERR\" ] && echo 'PASS: E1-T1 (20/20)' || echo \"FAIL: E1-T1 —${E1T1_ERR}\"",
        solutionCmd:
          "LOOP=$(sudo losetup --find --show /var/tmp/exam1_disk.img)\nsudo pvcreate \"$LOOP\"\nsudo vgcreate -s 16M vg_exam1 \"$LOOP\"\nsudo lvcreate -L 160M -n lv_data vg_exam1\nsudo mkfs.xfs /dev/vg_exam1/lv_data\nsudo mount /dev/vg_exam1/lv_data /mnt/exam1_data\necho 'ok' | sudo tee /mnt/exam1_data/ready.txt >/dev/null",
        cleanCmd:
          "sudo umount /mnt/exam1_data 2>/dev/null || true\nsudo lvremove -y /dev/vg_exam1/lv_data 2>/dev/null || true\nsudo vgremove -y vg_exam1 2>/dev/null || true\nfor l in $(losetup -j /var/tmp/exam1_disk.img 2>/dev/null | cut -d: -f1); do sudo pvremove -y \"$l\" 2>/dev/null || true; sudo losetup -d \"$l\"; done\nsudo rm -f /var/tmp/exam1_disk.img\n[ -f /var/tmp/lt_exam1_t1/created_mnt ] && sudo rmdir /mnt/exam1_data 2>/dev/null || true\nrm -rf /var/tmp/lt_exam1_t1",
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
          "mkdir -p /var/tmp/lt_exam1_t2\nif ! getent group examops >/dev/null 2>&1; then sudo groupadd examops && touch /var/tmp/lt_exam1_t2/created_group; fi\nif [ ! -d /srv/exam1_collab ]; then sudo mkdir -p /srv/exam1_collab && touch /var/tmp/lt_exam1_t2/created_dir; else stat -c '%g:%a' /srv/exam1_collab > /var/tmp/lt_exam1_t2/orig_meta; fi\nsudo chmod 0755 /srv/exam1_collab",
        gradeCmd:
          "E1T2_ERR=''\ngetent group examops >/dev/null 2>&1 || E1T2_ERR=\"${E1T2_ERR} group examops missing;\"\nMETA=$(stat -c '%G:%a' /srv/exam1_collab 2>/dev/null)\n[ \"$META\" = 'examops:3770' ] || E1T2_ERR=\"${E1T2_ERR} expected /srv/exam1_collab=examops:3770 (got '${META:-missing}');\"\n[ -z \"$E1T2_ERR\" ] && echo 'PASS: E1-T2 (15/15)' || echo \"FAIL: E1-T2 —${E1T2_ERR}\"",
        solutionCmd:
          "sudo chgrp examops /srv/exam1_collab\nsudo chmod 3770 /srv/exam1_collab",
        cleanCmd:
          "if [ -f /var/tmp/lt_exam1_t2/created_dir ]; then sudo rm -rf /srv/exam1_collab; elif [ -f /var/tmp/lt_exam1_t2/orig_meta ]; then IFS=: read -r OG OM < /var/tmp/lt_exam1_t2/orig_meta; sudo chgrp \"$OG\" /srv/exam1_collab 2>/dev/null || true; sudo chmod \"$OM\" /srv/exam1_collab 2>/dev/null || true; fi\n[ -f /var/tmp/lt_exam1_t2/created_group ] && sudo groupdel examops 2>/dev/null || true\nrm -rf /var/tmp/lt_exam1_t2",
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
          "mkdir -p /var/tmp/lt_exam1_t3\nif [ -f /etc/systemd/system/exam1-worker.service ] && [ ! -f /var/tmp/lt_exam1_t3/orig.service ]; then sudo cp -p /etc/systemd/system/exam1-worker.service /var/tmp/lt_exam1_t3/orig.service; elif [ ! -f /etc/systemd/system/exam1-worker.service ]; then touch /var/tmp/lt_exam1_t3/created_unit; fi\ncat <<'EOF' | sudo tee /etc/systemd/system/exam1-worker.service >/dev/null\n[Unit]\nDescription=Exam1 Worker Service\n[Service]\nType=simple\nExecStart=/usr/bin/nonexistent_sleep 3600\nRestart=on-failure\n[Install]\nWantedBy=multi-user.target\nEOF\nsudo systemctl daemon-reload && sudo systemctl start exam1-worker.service 2>/dev/null || true",
        gradeCmd:
          "E1T3_ERR=''\n[ -f /etc/systemd/system/exam1-worker.service ] || E1T3_ERR=\"${E1T3_ERR} unit file missing;\"\n! grep -q 'nonexistent_sleep' /etc/systemd/system/exam1-worker.service 2>/dev/null || E1T3_ERR=\"${E1T3_ERR} broken ExecStart still present;\"\nsystemctl is-active -q exam1-worker.service || E1T3_ERR=\"${E1T3_ERR} service not active;\"\nsystemctl is-enabled -q exam1-worker.service || E1T3_ERR=\"${E1T3_ERR} service not enabled;\"\n[ -z \"$E1T3_ERR\" ] && echo 'PASS: E1-T3 (20/20)' || echo \"FAIL: E1-T3 —${E1T3_ERR}\"",
        solutionCmd:
          "sudo sed -i 's|/usr/bin/nonexistent_sleep|/usr/bin/sleep|' /etc/systemd/system/exam1-worker.service\nsudo systemctl daemon-reload\nsudo systemctl enable --now exam1-worker.service",
        cleanCmd:
          "sudo systemctl disable --now exam1-worker.service 2>/dev/null || true\nif [ -f /var/tmp/lt_exam1_t3/orig.service ]; then sudo cp -p /var/tmp/lt_exam1_t3/orig.service /etc/systemd/system/exam1-worker.service; elif [ -f /var/tmp/lt_exam1_t3/created_unit ]; then sudo rm -f /etc/systemd/system/exam1-worker.service; fi\nsudo systemctl daemon-reload\nrm -rf /var/tmp/lt_exam1_t3",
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
          "E1T4_ERR=''\n[ -f /var/tmp/exam1_logs.tar.gz ] || E1T4_ERR=\"${E1T4_ERR} archive missing;\"\ntar -tzf /var/tmp/exam1_logs.tar.gz 2>/dev/null | grep -q 'app_big.log' || E1T4_ERR=\"${E1T4_ERR} app_big.log not found in gzip archive;\"\n! tar -tzf /var/tmp/exam1_logs.tar.gz 2>/dev/null | grep -qE 'app_small.log|notes.txt' || E1T4_ERR=\"${E1T4_ERR} excluded files (app_small.log or notes.txt) present in archive;\"\n[ -z \"$E1T4_ERR\" ] && echo 'PASS: E1-T4 (15/15)' || echo \"FAIL: E1-T4 —${E1T4_ERR}\"",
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
        setupCmd:
          "mkdir -p /var/tmp/lt_exam1_t5\nfor ext in service timer; do f=/etc/systemd/system/exam1-heartbeat.$ext; if [ -f \"$f\" ] && [ ! -f \"/var/tmp/lt_exam1_t5/orig.$ext\" ]; then sudo cp -p \"$f\" \"/var/tmp/lt_exam1_t5/orig.$ext\"; elif [ ! -f \"$f\" ]; then touch \"/var/tmp/lt_exam1_t5/created.$ext\"; fi; done\nsudo rm -f /var/tmp/exam1_heartbeat.log",
        gradeCmd:
          "E1T5_ERR=''\nsystemctl is-active -q exam1-heartbeat.timer || E1T5_ERR=\"${E1T5_ERR} timer not active;\"\nsystemctl is-enabled -q exam1-heartbeat.timer || E1T5_ERR=\"${E1T5_ERR} timer not enabled;\"\ngrep -q 'OnCalendar=\\*:0/5' /etc/systemd/system/exam1-heartbeat.timer 2>/dev/null || E1T5_ERR=\"${E1T5_ERR} OnCalendar=*:0/5 missing in timer;\"\nsudo systemctl start exam1-heartbeat.service 2>/dev/null || E1T5_ERR=\"${E1T5_ERR} heartbeat service failed to run;\"\n[ -s /var/tmp/exam1_heartbeat.log ] || E1T5_ERR=\"${E1T5_ERR} /var/tmp/exam1_heartbeat.log missing or empty;\"\n[ -z \"$E1T5_ERR\" ] && echo 'PASS: E1-T5 (15/15)' || echo \"FAIL: E1-T5 —${E1T5_ERR}\"",
        solutionCmd:
          "cat <<'EOF' | sudo tee /etc/systemd/system/exam1-heartbeat.service >/dev/null\n[Unit]\nDescription=Exam1 Heartbeat\n[Service]\nType=oneshot\nExecStart=/bin/sh -c 'date -Iseconds >> /var/tmp/exam1_heartbeat.log'\nEOF\ncat <<'EOF' | sudo tee /etc/systemd/system/exam1-heartbeat.timer >/dev/null\n[Unit]\nDescription=Run Exam1 Heartbeat every 5 min\n[Timer]\nOnCalendar=*:0/5\nPersistent=true\n[Install]\nWantedBy=timers.target\nEOF\nsudo systemctl daemon-reload && sudo systemctl enable --now exam1-heartbeat.timer",
        cleanCmd:
          "sudo systemctl disable --now exam1-heartbeat.timer 2>/dev/null || true\nfor ext in service timer; do f=/etc/systemd/system/exam1-heartbeat.$ext; if [ -f \"/var/tmp/lt_exam1_t5/orig.$ext\" ]; then sudo cp -p \"/var/tmp/lt_exam1_t5/orig.$ext\" \"$f\"; elif [ -f \"/var/tmp/lt_exam1_t5/created.$ext\" ]; then sudo rm -f \"$f\"; fi; done\nsudo rm -f /var/tmp/exam1_heartbeat.log\nsudo systemctl daemon-reload\nrm -rf /var/tmp/lt_exam1_t5",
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
          "E1T6_ERR=''\ngrep -q '^UUID=1111-2222-3333-4444' /var/tmp/exam1_fstab 2>/dev/null || E1T6_ERR=\"${E1T6_ERR} UUID=1111-2222-3333-4444 missing;\"\ngrep -q 'defaults,nofail' /var/tmp/exam1_fstab 2>/dev/null || E1T6_ERR=\"${E1T6_ERR} defaults,nofail option missing;\"\n! grep -q '/dev/sdb1' /var/tmp/exam1_fstab 2>/dev/null || E1T6_ERR=\"${E1T6_ERR} /dev/sdb1 still present;\"\nawk '!/^#/ && NF>0 { if (NF!=6) exit 1 }' /var/tmp/exam1_fstab 2>/dev/null || E1T6_ERR=\"${E1T6_ERR} active line does not have 6 columns;\"\n[ -z \"$E1T6_ERR\" ] && echo 'PASS: E1-T6 (15/15)' || echo \"FAIL: E1-T6 —${E1T6_ERR}\"",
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
          "E2T1_ERR=''\nip netns list | grep -qw exam_ns1 || E2T1_ERR=\"${E2T1_ERR} exam_ns1 missing;\"\nip netns list | grep -qw exam_ns2 || E2T1_ERR=\"${E2T1_ERR} exam_ns2 missing;\"\nsudo ip netns exec exam_ns1 ping -c1 -W1 10.200.1.2 >/dev/null 2>&1 || E2T1_ERR=\"${E2T1_ERR} ping 10.200.1.2 from exam_ns1 failed;\"\n[ -z \"$E2T1_ERR\" ] && echo 'PASS: E2-T1 (20/20)' || echo \"FAIL: E2-T1 —${E2T1_ERR}\"",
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
          "E2T2_ERR=''\ngrep -qx 'PORT=18082' /var/tmp/exam2_svc.env 2>/dev/null || E2T2_ERR=\"${E2T2_ERR} PORT=18082 missing in env;\"\nss -tln | grep -q '127.0.0.1:18082' || E2T2_ERR=\"${E2T2_ERR} 127.0.0.1:18082 not listening;\"\ncurl -fsS http://127.0.0.1:18082/health 2>/dev/null | grep -qx 'HEALTHY' || E2T2_ERR=\"${E2T2_ERR} /health did not return HEALTHY;\"\n[ -z \"$E2T2_ERR\" ] && echo 'PASS: E2-T2 (15/15)' || echo \"FAIL: E2-T2 —${E2T2_ERR}\"",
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
          "E2T3_ERR=''\ngrep -qx 'PermitRootLogin no' /var/tmp/exam2_sshd_hardened.conf 2>/dev/null || E2T3_ERR=\"${E2T3_ERR} PermitRootLogin not set to no;\"\ngrep -qx 'PasswordAuthentication no' /var/tmp/exam2_sshd_hardened.conf 2>/dev/null || E2T3_ERR=\"${E2T3_ERR} PasswordAuthentication not set to no;\"\ngrep -qx 'X11Forwarding no' /var/tmp/exam2_sshd_hardened.conf 2>/dev/null || E2T3_ERR=\"${E2T3_ERR} X11Forwarding not set to no;\"\nsudo sshd -t -f /var/tmp/exam2_sshd_hardened.conf >/dev/null 2>&1 || E2T3_ERR=\"${E2T3_ERR} sshd -t syntax validation failed;\"\n[ -z \"$E2T3_ERR\" ] && echo 'PASS: E2-T3 (20/20)' || echo \"FAIL: E2-T3 —${E2T3_ERR}\"",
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
          "mkdir -p /var/tmp/lt_exam2_t4\nif systemctl is-active -q firewalld; then sudo firewall-cmd --query-port=8443/tcp >/dev/null 2>&1 && touch /var/tmp/lt_exam2_t4/had_runtime || true; sudo firewall-cmd --permanent --query-port=8443/tcp >/dev/null 2>&1 && touch /var/tmp/lt_exam2_t4/had_perm || true; sudo firewall-cmd --remove-port=8443/tcp 2>/dev/null || true; sudo firewall-cmd --permanent --remove-port=8443/tcp 2>/dev/null || true; fi",
        gradeCmd:
          "E2T4_ERR=''\nsystemctl is-active -q firewalld || E2T4_ERR=\"${E2T4_ERR} firewalld inactive;\"\nsudo firewall-cmd --query-port=8443/tcp >/dev/null 2>&1 || E2T4_ERR=\"${E2T4_ERR} 8443/tcp not open in runtime;\"\nsudo firewall-cmd --permanent --query-port=8443/tcp >/dev/null 2>&1 || E2T4_ERR=\"${E2T4_ERR} 8443/tcp not saved in permanent config;\"\n[ -z \"$E2T4_ERR\" ] && echo 'PASS: E2-T4 (15/15)' || echo \"FAIL: E2-T4 —${E2T4_ERR}\"",
        solutionCmd:
          "sudo firewall-cmd --permanent --add-port=8443/tcp\nsudo firewall-cmd --reload",
        cleanCmd:
          "if systemctl is-active -q firewalld; then [ ! -f /var/tmp/lt_exam2_t4/had_perm ] && sudo firewall-cmd --permanent --remove-port=8443/tcp 2>/dev/null || true; [ -f /var/tmp/lt_exam2_t4/had_perm ] && sudo firewall-cmd --permanent --add-port=8443/tcp 2>/dev/null || true; sudo firewall-cmd --reload 2>/dev/null || true; [ -f /var/tmp/lt_exam2_t4/had_runtime ] && sudo firewall-cmd --add-port=8443/tcp 2>/dev/null || true; fi\nrm -rf /var/tmp/lt_exam2_t4",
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
          "mkdir -p /var/tmp/lt_exam2_t5\n[ ! -d /var/www/html ] && touch /var/tmp/lt_exam2_t5/created_dir || true\nsudo mkdir -p /var/www/html && printf '<h1>Exam2</h1>\\n' > /tmp/exam2_index.html && sudo mv /tmp/exam2_index.html /var/www/html/exam2_index.html",
        gradeCmd:
          "E2T5_ERR=''\n[ -f /var/www/html/exam2_index.html ] || E2T5_ERR=\"${E2T5_ERR} /var/www/html/exam2_index.html missing;\"\nls -Z /var/www/html/exam2_index.html 2>/dev/null | grep -q 'httpd_sys_content_t' || E2T5_ERR=\"${E2T5_ERR} SELinux type is not httpd_sys_content_t;\"\n[ -z \"$E2T5_ERR\" ] && echo 'PASS: E2-T5 (15/15)' || echo \"FAIL: E2-T5 —${E2T5_ERR}\"",
        solutionCmd: "sudo restorecon -v /var/www/html/exam2_index.html",
        cleanCmd:
          "sudo rm -f /var/www/html/exam2_index.html\n[ -f /var/tmp/lt_exam2_t5/created_dir ] && sudo rmdir /var/www/html 2>/dev/null || true\nrm -rf /var/tmp/lt_exam2_t5",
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
        setupCmd:
          "mkdir -p /var/tmp/lt_exam2_t6 && [ ! -f /var/tmp/lt_exam2_t6/hosts.orig ] && sudo cp -p /etc/hosts /var/tmp/lt_exam2_t6/hosts.orig || true",
        gradeCmd:
          "E2T6_ERR=''\ngetent hosts app.exam2.local | grep -q '^127\\.0\\.0\\.10' || E2T6_ERR=\"${E2T6_ERR} app.exam2.local does not resolve to 127.0.0.10;\"\ngetent hosts localhost >/dev/null 2>&1 || E2T6_ERR=\"${E2T6_ERR} existing localhost entry broken;\"\n[ -z \"$E2T6_ERR\" ] && echo 'PASS: E2-T6 (15/15)' || echo \"FAIL: E2-T6 —${E2T6_ERR}\"",
        solutionCmd:
          "echo '127.0.0.10 app.exam2.local' | sudo tee -a /etc/hosts >/dev/null",
        cleanCmd:
          "if [ -f /var/tmp/lt_exam2_t6/hosts.orig ]; then sudo cp -p /var/tmp/lt_exam2_t6/hosts.orig /etc/hosts; fi\nrm -rf /var/tmp/lt_exam2_t6",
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
          "E3T1_ERR=''\n/var/tmp/exam3_script.sh 2>/dev/null | grep -qx 'USAGE_SAFE' || E3T1_ERR=\"${E3T1_ERR} no-arg call did not print USAGE_SAFE;\"\n/var/tmp/exam3_script.sh run '/var/tmp/exam3_dir/my file.txt' 2>/dev/null | grep -qx 'PROCESSED: my file.txt' || E3T1_ERR=\"${E3T1_ERR} spaced filename handling failed;\"\n[ -z \"$(ls -A /var/tmp/exam3_tmp 2>/dev/null)\" ] || E3T1_ERR=\"${E3T1_ERR} temporary file leaked in /var/tmp/exam3_tmp;\"\n[ -z \"$E3T1_ERR\" ] && echo 'PASS: E3-T1 (20/20)' || echo \"FAIL: E3-T1 —${E3T1_ERR}\"",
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
          "E3T2_ERR=''\n[ -f /var/tmp/exam3_dst/release.bin ] || E3T2_ERR=\"${E3T2_ERR} release.bin missing in dst;\"\n[ ! -e /var/tmp/exam3_dst/old.tmp ] || E3T2_ERR=\"${E3T2_ERR} stale old.tmp was not deleted;\"\n[ ! -e /var/tmp/exam3_dst/.git ] && [ ! -e /var/tmp/exam3_dst/debug.bak ] || E3T2_ERR=\"${E3T2_ERR} .git or *.bak not excluded;\"\n[ ! -d /var/tmp/exam3_dst/exam3_src ] || E3T2_ERR=\"${E3T2_ERR} trailing slash missing (nested exam3_src created);\"\n[ -z \"$E3T2_ERR\" ] && echo 'PASS: E3-T2 (15/15)' || echo \"FAIL: E3-T2 —${E3T2_ERR}\"",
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
          "E3T3_ERR=''\nsystemctl is-active -q exam3-capped.service || E3T3_ERR=\"${E3T3_ERR} exam3-capped.service not active;\"\nMEM=$(systemctl show -p MemoryMax --value exam3-capped.service 2>/dev/null)\n[ \"$MEM\" = '67108864' ] || E3T3_ERR=\"${E3T3_ERR} MemoryMax expected 67108864 (got '${MEM:-none}');\"\n[ -z \"$E3T3_ERR\" ] && echo 'PASS: E3-T3 (15/15)' || echo \"FAIL: E3-T3 —${E3T3_ERR}\"",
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
          "E3T4_ERR=''\n! grep -qE 'echo |LD_LIBRARY_PATH|PATH=\"\\.:|>' /var/tmp/exam3_bashrc 2>/dev/null || E3T4_ERR=\"${E3T4_ERR} forbidden dotfile pitfall still present;\"\ngrep -q 'umask 027' /var/tmp/exam3_bashrc 2>/dev/null || E3T4_ERR=\"${E3T4_ERR} umask 027 missing;\"\n[ -z \"$E3T4_ERR\" ] && echo 'PASS: E3-T4 (15/15)' || echo \"FAIL: E3-T4 —${E3T4_ERR}\"",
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
          "E3T5_ERR=''\nfindmnt -no FSTYPE /var/tmp/exam3_ovl/merged 2>/dev/null | grep -qx overlay || E3T5_ERR=\"${E3T5_ERR} overlay not mounted at /var/tmp/exam3_ovl/merged;\"\ngrep -qx 'v1' /var/tmp/exam3_ovl/lower/config.ini 2>/dev/null || E3T5_ERR=\"${E3T5_ERR} lower/config.ini modified (expected v1);\"\ngrep -qx 'v2' /var/tmp/exam3_ovl/upper/config.ini 2>/dev/null || E3T5_ERR=\"${E3T5_ERR} upper/config.ini does not contain v2;\"\n[ -z \"$E3T5_ERR\" ] && echo 'PASS: E3-T5 (20/20)' || echo \"FAIL: E3-T5 —${E3T5_ERR}\"",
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
          "E3T6_ERR=''\n[ -f /var/tmp/exam3_venv/bin/activate ] || E3T6_ERR=\"${E3T6_ERR} Python venv /var/tmp/exam3_venv/bin/activate missing;\"\ngrep -q $'^\\ttouch done.flag' /var/tmp/exam3_mk/Makefile 2>/dev/null || E3T6_ERR=\"${E3T6_ERR} Makefile recipe does not start with literal TAB;\"\nif command -v make >/dev/null 2>&1; then [ -f /var/tmp/exam3_mk/done.flag ] || E3T6_ERR=\"${E3T6_ERR} done.flag not built by make;\"\nfi\n[ -z \"$E3T6_ERR\" ] && echo 'PASS: E3-T6 (15/15)' || echo \"FAIL: E3-T6 —${E3T6_ERR}\"",
        solutionCmd:
          "python3 -m venv /var/tmp/exam3_venv\nsed -i 's/^    /\\t/' /var/tmp/exam3_mk/Makefile\ncommand -v make >/dev/null 2>&1 && make -C /var/tmp/exam3_mk || true",
        cleanCmd: "rm -rf /var/tmp/exam3_venv /var/tmp/exam3_mk",
      },
    ],
  },
];

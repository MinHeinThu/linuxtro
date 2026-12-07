export type ThreeDTier = "hero" | "hero-lite" | "reuse" | "none";

export interface ChapterSummary {
  chapter: number;
  slug: string;
  titleEn: string;
  subtitleMy: string;
  threeDTier: ThreeDTier;
  status: "planned" | "gold-standard-next";
}

export const CHAPTERS_INDEX: ChapterSummary[] = [
  {
    chapter: 0,
    slug: "ch00-preface",
    titleEn: "Preface",
    subtitleMy: "စာအုပ်ဖတ်နည်း၊ prompt စည်းကမ်းနှင့် Rocky Linux lab preflight",
    threeDTier: "none",
    status: "planned",
  },
  {
    chapter: 1,
    slug: "ch01-big-picture",
    titleEn: "The Big Picture",
    subtitleMy: "Kernel တာဝန် ၄ ရပ်၊ context switch၊ MMU နှင့် fork()/exec()",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 2,
    slug: "ch02-commands-and-fhs",
    titleEn: "Basic Commands and Directory Hierarchy",
    subtitleMy: "Shell, redirection, permissions, links နှင့် FHS directory tree",
    threeDTier: "hero-lite",
    status: "planned",
  },
  {
    chapter: 3,
    slug: "ch03-devices",
    titleEn: "Devices",
    subtitleMy: "Device files, sysfs, dd, udev နှင့် SCSI/libata subsystem",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 4,
    slug: "ch04-disks-and-filesystems",
    titleEn: "Disks and Filesystems",
    subtitleMy: "Partitions, VFS, mount, UUID, fstab, fsck, LVM နှင့် inodes",
    threeDTier: "hero",
    status: "gold-standard-next",
  },
  {
    chapter: 5,
    slug: "ch05-boot",
    titleEn: "How the Linux Kernel Boots",
    subtitleMy: "BIOS/UEFI, GRUB, kernel parameters နှင့် boot အဆင့် ၇ ဆင့်",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 6,
    slug: "ch06-user-space-starts",
    titleEn: "How User Space Starts",
    subtitleMy: "systemd units, dependency graph, socket activation နှင့် SysV",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 7,
    slug: "ch07-system-config",
    titleEn: "System Configuration",
    subtitleMy: "journald/syslog, /etc, users, NTP/chrony, cron/timers နှင့် PAM",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 8,
    slug: "ch08-processes-and-resources",
    titleEn: "A Closer Look at Processes and Resource Utilization",
    subtitleMy: "top, lsof, strace, page faults, vmstat နှင့် cgroups v2",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 9,
    slug: "ch09-networking",
    titleEn: "Understanding Your Network and Its Configuration",
    subtitleMy: "Network layers, routing, IPv4/IPv6, netns, DNS နှင့် firewall",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 10,
    slug: "ch10-network-apps",
    titleEn: "Network Applications and Services",
    subtitleMy: "TCP stream, HTTP, SSH, tcpdump, nmap နှင့် sockets",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 11,
    slug: "ch11-shell-scripts",
    titleEn: "Introduction to Shell Scripts",
    subtitleMy: "Quoting, special variables, test, loops, xargs နှင့် subshells",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 12,
    slug: "ch12-file-transfer",
    titleEn: "Network File Transfer and Sharing",
    subtitleMy: "python3 http.server, rsync, Samba, SSHFS နှင့် NFS",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 13,
    slug: "ch13-user-environments",
    titleEn: "User Environments",
    subtitleMy: "Shell startup order, PS1, PATH, aliases နှင့် pitfalls",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 14,
    slug: "ch14-desktop-printing",
    titleEn: "A Brief Survey of the Linux Desktop and Printing",
    subtitleMy: "X Window System, Wayland, libinput, D-Bus နှင့် CUPS",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 15,
    slug: "ch15-dev-tools",
    titleEn: "Development Tools",
    subtitleMy: "gcc, object files, static/shared libraries, ld.so နှင့် make",
    threeDTier: "hero",
    status: "planned",
  },
  {
    chapter: 16,
    slug: "ch16-compiling-c",
    titleEn: "Introduction to Compiling Software from C Source Code",
    subtitleMy: "Safe unpack, GNU autoconf, pkg-config, patch နှင့် troubleshooting",
    threeDTier: "reuse",
    status: "planned",
  },
  {
    chapter: 17,
    slug: "ch17-virtualization",
    titleEn: "Virtualization",
    subtitleMy: "Hypervisors, containers, namespaces, OverlayFS, Podman/Docker နှင့် venv",
    threeDTier: "hero",
    status: "planned",
  },
];

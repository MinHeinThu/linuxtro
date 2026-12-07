import { useMemo, useState } from "react";
import { BeyondBookBadge } from "../../components/BeyondBook";
import { buildTraceFromStrace, parseStraceOutput } from "./StraceImporter";
import { TraceReplay } from "./TraceReplay";

export interface StraceImporterProps {
  defaultCommand?: string;
}

/**
 * Client-side Level 2 trace importer for `strace -f -tt` output (§7.4).
 */
export function StraceImporter({
  defaultCommand = "mount /dev/loop0p1 /mnt",
}: StraceImporterProps) {
  const [rawText, setRawText] = useState("");
  const parsed = useMemo(() => parseStraceOutput(rawText), [rawText]);
  const unrecognized = useMemo(
    () => parsed.filter((p) => p.kind === "unrecognized"),
    [parsed]
  );
  const trace = useMemo(
    () => buildTraceFromStrace(parsed, defaultCommand),
    [defaultCommand, parsed]
  );

  return (
    <section className="card" aria-label="Strace Importer">
      <div className="pill-row">
        <span className="pill accent">Level 2: StraceImporter</span>
        <BeyondBookBadge />
      </div>
      <h3 style={{ marginTop: 0 }}>Real VM Trace Replay (strace -f -tt)</h3>
      <p style={{ color: "var(--fg-2)", fontSize: "0.9rem", marginTop: 0 }}>
        VM ထဲတွင် <code>strace -f -tt -o /tmp/trace.txt {defaultCommand}</code>{" "}
        run ပြီး ရလာသော text ကို paste လုပ်ပါ။ Parse မရသော line များကို
        မဖျောက်ဘဲ <code>unrecognized</code> အဖြစ် ပြသပေးပါမည်။
        (Rocky Linux တွင် <code>strace</code> မပါသေးလျှင်{" "}
        <code>sudo dnf install -y strace</code> ဖြင့် အရင် install လုပ်ပါ။)
      </p>

      <textarea
        className="terminal-input"
        aria-label="Paste strace output"
        placeholder='13:01:02.100000 mount("/dev/loop0p1", "/mnt", "ext4", 0, NULL) = 0'
        value={rawText}
        onChange={(e) => setRawText(e.target.value)}
      />

      {unrecognized.length > 0 ? (
        <div className="callout" style={{ marginTop: 12 }}>
          <div className="callout-title">
            Unrecognized Lines ({unrecognized.length})
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontFamily: "var(--mono)", fontSize: "0.8rem" }}>
            {unrecognized.map((u) => (
              <li key={u.lineNumber}>
                Line {u.lineNumber}: {u.raw}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {trace ? (
        <div style={{ marginTop: 14 }}>
          <TraceReplay trace={trace} />
        </div>
      ) : null}
    </section>
  );
}

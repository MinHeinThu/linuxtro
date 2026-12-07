import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildTraceFromStrace, parseStraceOutput } from "../StraceImporter";
import { StraceImporter } from "../StraceImporter.tsx";

afterEach(() => {
  cleanup();
});

const SAMPLE_STRACE = [
  '13:01:02.100000 execve("/usr/bin/mount", ["mount", "/dev/loop0p1", "/mnt"], 0x7fff) = 0',
  '13:01:02.105000 mount("/dev/loop0p1", "/mnt", "ext4", 0, NULL) = 0',
  "+++ exited with 0 +++",
].join("\n");

describe("StraceImporter", () => {
  it("maps syscalls to layers and preserves unrecognized lines", () => {
    const parsed = parseStraceOutput(SAMPLE_STRACE);
    expect(parsed).toHaveLength(3);
    expect(parsed[0]).toMatchObject({ kind: "syscall", syscall: "execve", layer: "syscall" });
    expect(parsed[1]).toMatchObject({ kind: "syscall", syscall: "mount", layer: "vfs" });
    expect(parsed[2]).toMatchObject({
      kind: "unrecognized",
      raw: "+++ exited with 0 +++",
    });

    const trace = buildTraceFromStrace(parsed, "mount /dev/loop0p1 /mnt");
    expect(trace?.steps).toHaveLength(2);
  });

  it("renders unrecognized lines and TraceReplay when pasted into UI", () => {
    render(<StraceImporter />);

    const textarea = screen.getByLabelText("Paste strace output");
    fireEvent.change(textarea, { target: { value: SAMPLE_STRACE } });

    expect(screen.getByText(/Unrecognized Lines \(1\)/)).toBeInTheDocument();
    expect(
      screen.getByText(/Line 3: \+\+\+ exited with 0 \+\+\+/)
    ).toBeInTheDocument();
    expect(screen.getByTestId("trace-replay")).toBeInTheDocument();
  });
});

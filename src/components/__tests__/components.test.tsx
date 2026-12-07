import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BeyondBook, SectionRef, TermTooltip, Warning } from "../index";

afterEach(() => {
  cleanup();
});

describe("Shared study UI components", () => {
  it("renders Warning with title, sectionRef, and body (R5)", () => {
    render(
      <Warning title="fsck Safety" sectionRef="4.2.10">
        Mounted filesystem တွင် fsck မrun ရပါ။
      </Warning>
    );

    expect(screen.getByRole("note", { name: "fsck Safety" })).toBeInTheDocument();
    expect(screen.getByText("§4.2.10")).toBeInTheDocument();
    expect(
      screen.getByText("Mounted filesystem တွင် fsck မrun ရပါ။")
    ).toBeInTheDocument();
  });

  it("always renders the visible Beyond book badge (R3)", () => {
    render(
      <BeyondBook title="Rocky Linux Note">
        Use loop devices for disk labs.
      </BeyondBook>
    );

    expect(screen.getByTestId("beyond-book-badge")).toHaveTextContent(
      "Beyond book"
    );
    expect(screen.getByText("Use loop devices for disk labs.")).toBeInTheDocument();
  });

  it("renders inline BeyondBook badge without children", () => {
    render(<BeyondBook inline />);
    expect(screen.getByTestId("beyond-book-badge")).toHaveTextContent(
      "Beyond book"
    );
  });

  it("formats SectionRef with § and no page numbers (§0)", () => {
    render(<SectionRef section="4.2.3" />);
    expect(screen.getByText("§4.2.3")).toBeInTheDocument();
  });

  it("opens TermTooltip on click and closes on Escape", () => {
    render(
      <TermTooltip
        term="mount point"
        meaningMy="Filesystem ချိတ်ဆက်ရာ directory"
        sectionRef="4.2.3"
        beyondBook
      />
    );

    const trigger = screen.getByRole("button", { name: "mount point" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Filesystem ချိတ်ဆက်ရာ directory");
    expect(tooltip).toHaveTextContent("§4.2.3");
    expect(tooltip).toHaveTextContent("Beyond book");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});

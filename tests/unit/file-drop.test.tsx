import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FileDrop, validateEvidence } from "@/components/ui/file-drop";

const file = (name: string, type: string, size = 1000) => new File([new Uint8Array(size)], name, { type });

describe("validateEvidence", () => {
  it("accepts PDF and images under 10 MB", () => {
    expect(validateEvidence(file("a.pdf", "application/pdf"))).toBeNull();
    expect(validateEvidence(file("a.webp", "image/webp"))).toBeNull();
  });
  it("rejects other types and oversize files", () => {
    expect(validateEvidence(file("a.exe", "application/x-msdownload"))).toMatch(/Unsupported/);
    expect(validateEvidence(file("big.pdf", "application/pdf", 10 * 1024 * 1024 + 1))).toMatch(/10 MB/);
  });
});

describe("FileDrop", () => {
  it("shows limits up front and passes a dropped file", () => {
    const onPick = vi.fn();
    render(<FileDrop file={null} onPick={onPick} onClear={() => {}} />);
    const zone = screen.getByRole("button", { name: /evidence file/i });
    expect(screen.getByText(/up to 10 MB/)).toBeInTheDocument();
    fireEvent.drop(zone, { dataTransfer: { files: [file("a.pdf", "application/pdf")] } });
    expect(onPick).toHaveBeenCalledTimes(1);
  });
  it("lets the user remove a chosen file", () => {
    const onClear = vi.fn();
    render(<FileDrop file={{ name: "a.pdf", size: 2048 }} onPick={() => {}} onClear={onClear} />);
    fireEvent.click(screen.getByRole("button", { name: /remove a\.pdf/i }));
    expect(onClear).toHaveBeenCalled();
  });
});

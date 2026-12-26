import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

const save = vi.fn();
vi.mock("@/lib/download", () => ({ downloadText: (...a: unknown[]) => save(...a) }));

import { ExportCsv } from "@/components/ui/export-csv";

beforeEach(() => save.mockReset());

describe("ExportCsv", () => {
  it("saves a dated UTF-8 file with a byte order mark so Excel reads it correctly", () => {
    render(<ExportCsv name="pipeline" header={["A", "B"]} rows={[["x", 1]]} />);
    fireEvent.click(screen.getByRole("button", { name: /Export CSV/ }));
    const [file, text, type] = save.mock.calls[0]!;
    expect(file).toMatch(/^pipeline-\d{4}-\d{2}-\d{2}\.csv$/);
    expect(text.startsWith("﻿")).toBe(true);
    expect(text).toContain('"A","B"');
    expect(type).toBe("text/csv;charset=utf-8");
  });

  it("is disabled, and saves nothing, when there are no rows", () => {
    render(<ExportCsv name="empty" header={["A"]} rows={[]} />);
    const button = screen.getByRole("button", { name: /Export CSV/ });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(save).not.toHaveBeenCalled();
  });

  it("neutralises spreadsheet formulas in the saved text", () => {
    render(<ExportCsv name="f" header={["A"]} rows={[["=SUM(A1)"]]} />);
    fireEvent.click(screen.getByRole("button", { name: /Export CSV/ }));
    expect(save.mock.calls[0]![1]).toContain("'=SUM(A1)");
  });
});

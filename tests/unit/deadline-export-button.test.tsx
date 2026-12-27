import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ExportCalendar } from "@/components/deadlines/export-button";
import * as download from "@/lib/download";
const item = { id: "m1", title: "Field test", due_on: "2026-12-30", project_id: "p1", project_title: "AeroMesh" };

describe("ExportCalendar", () => {
  it("is disabled with nothing to export", () => {
    render(<ExportCalendar items={[]} />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
  it("downloads a calendar of the given items", () => {
    const save = vi.spyOn(download, "downloadText").mockImplementation(() => {});
    render(<ExportCalendar items={[item]} />);
    fireEvent.click(screen.getByRole("button"));
    expect(save).toHaveBeenCalledWith("deadlines.ics", expect.stringContaining("SUMMARY:Field test"), "text/calendar;charset=utf-8");
  });
});

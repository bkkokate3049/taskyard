import { describe, expect, it } from "vitest";
import { formatDueDate, parseDueDate, toDateInputValue } from "./due-date";

describe("parseDueDate", () => {
  it("parses a valid calendar date at midnight UTC", () => {
    expect(parseDueDate("2026-12-01")?.toISOString()).toBe("2026-12-01T00:00:00.000Z");
  });

  it("rejects dates that do not exist", () => {
    expect(parseDueDate("2026-02-30")).toBeNull();
    expect(parseDueDate("2026-13-01")).toBeNull();
  });

  it("rejects text that is not a date", () => {
    expect(parseDueDate("tomorrow")).toBeNull();
    expect(parseDueDate("")).toBeNull();
    expect(parseDueDate("2026-1-5")).toBeNull();
  });
});

describe("toDateInputValue", () => {
  it("converts a date to the format a date input uses", () => {
    expect(toDateInputValue(new Date("2026-12-01T00:00:00.000Z"))).toBe("2026-12-01");
    expect(toDateInputValue(null)).toBeNull();
  });
});

describe("formatDueDate", () => {
  it("formats a date for display", () => {
    expect(formatDueDate("2026-12-01")).toBe("1 Dec 2026");
  });

  it("returns the original text when it is not a date", () => {
    expect(formatDueDate("oops")).toBe("oops");
  });
});

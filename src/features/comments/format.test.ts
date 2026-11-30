import { describe, expect, it } from "vitest";
import { formatCommentTime } from "./format";

describe("formatCommentTime", () => {
  it("formats a date and a time", () => {
    const text = formatCommentTime("2026-12-01T14:30:00.000Z", "en-GB", "UTC");
    expect(text).toContain("1 Dec 2026");
    expect(text).toContain("14:30");
  });

  it("returns the original text when it is not a date", () => {
    expect(formatCommentTime("oops")).toBe("oops");
  });
});

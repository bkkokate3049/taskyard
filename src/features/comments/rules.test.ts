import { describe, expect, it } from "vitest";
import { canAddComment, canDeleteComment } from "./rules";

describe("canAddComment", () => {
  it("allows owners and editors", () => {
    expect(canAddComment("OWNER")).toBe(true);
    expect(canAddComment("EDITOR")).toBe(true);
  });

  it("rejects viewers and non-members", () => {
    expect(canAddComment("VIEWER")).toBe(false);
    expect(canAddComment(null)).toBe(false);
  });
});

describe("canDeleteComment", () => {
  it("lets an owner delete any comment", () => {
    expect(canDeleteComment("OWNER", false)).toBe(true);
    expect(canDeleteComment("OWNER", true)).toBe(true);
  });

  it("lets other members delete only their own", () => {
    expect(canDeleteComment("EDITOR", true)).toBe(true);
    expect(canDeleteComment("EDITOR", false)).toBe(false);
    expect(canDeleteComment("VIEWER", false)).toBe(false);
  });

  it("never allows a non-member", () => {
    expect(canDeleteComment(null, true)).toBe(false);
  });
});

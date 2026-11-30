import { describe, expect, it } from "vitest";
import { addCommentSchema, deleteCommentSchema } from "./schemas";

describe("addCommentSchema", () => {
  it("trims the comment", () => {
    expect(addCommentSchema.parse({ cardId: "c1", body: "  Looks good  " }).body).toBe(
      "Looks good",
    );
  });

  it("rejects an empty or whitespace-only comment", () => {
    expect(addCommentSchema.safeParse({ cardId: "c1", body: "   " }).success).toBe(false);
  });

  it("rejects a comment over 1000 characters", () => {
    expect(
      addCommentSchema.safeParse({ cardId: "c1", body: "a".repeat(1001) }).success,
    ).toBe(false);
  });

  it("requires a card id", () => {
    expect(addCommentSchema.safeParse({ cardId: "", body: "Hi" }).success).toBe(false);
  });
});

describe("deleteCommentSchema", () => {
  it("requires a comment id", () => {
    expect(deleteCommentSchema.safeParse({ commentId: "" }).success).toBe(false);
  });
});

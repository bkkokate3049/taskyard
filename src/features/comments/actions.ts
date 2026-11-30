"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { commentSelect, toCommentView } from "@/server/comments";
import { getBoardRole } from "@/server/permissions";
import { canAddComment, canDeleteComment } from "./rules";
import { addCommentSchema, cardIdSchema, deleteCommentSchema } from "./schemas";
import type { AddCommentResult, CommentActionState, ListCommentsResult } from "./types";

const MAX_COMMENTS_PER_CARD = 200;
const CARD_NOT_FOUND = "That card no longer exists.";
const COMMENT_NOT_FOUND = "That comment no longer exists.";
const TRY_AGAIN = "Something went wrong. Please try again.";

export async function listComments(cardId: string): Promise<ListCommentsResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be signed in." };
  const userId = session.user.id;

  const parsed = cardIdSchema.safeParse(cardId);
  if (!parsed.success) return { ok: false, error: CARD_NOT_FOUND };

  const card = await db.card.findUnique({
    where: { id: parsed.data },
    select: { column: { select: { boardId: true } } },
  });
  if (!card) return { ok: false, error: CARD_NOT_FOUND };

  const role = await getBoardRole(card.column.boardId, userId);
  if (role === null) return { ok: false, error: CARD_NOT_FOUND };

  const rows = await db.comment.findMany({
    where: { cardId: parsed.data },
    orderBy: { createdAt: "asc" },
    take: MAX_COMMENTS_PER_CARD,
    select: commentSelect,
  });

  return {
    ok: true,
    canComment: canAddComment(role),
    comments: rows.map((row) => toCommentView(row, userId, role)),
  };
}

export async function addComment(input: {
  cardId: string;
  body: string;
}): Promise<AddCommentResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "You must be signed in." };
  const userId = session.user.id;

  const parsed = addCommentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid comment." };
  }
  const { cardId, body } = parsed.data;

  const card = await db.card.findUnique({
    where: { id: cardId },
    select: { column: { select: { boardId: true } } },
  });
  if (!card) return { ok: false, error: CARD_NOT_FOUND };
  const boardId = card.column.boardId;

  const role = await getBoardRole(boardId, userId);
  if (role === null) return { ok: false, error: CARD_NOT_FOUND };
  if (!canAddComment(role)) {
    return { ok: false, error: "You don't have permission to comment on this board." };
  }

  const count = await db.comment.count({ where: { cardId } });
  if (count >= MAX_COMMENTS_PER_CARD) {
    return {
      ok: false,
      error: `A card can have at most ${MAX_COMMENTS_PER_CARD} comments.`,
    };
  }

  try {
    const created = await db.comment.create({
      data: { cardId, body, authorId: userId },
      select: commentSelect,
    });
    revalidatePath(`/boards/${boardId}`);
    return { ok: true, comment: toCommentView(created, userId, role) };
  } catch {
    return { ok: false, error: TRY_AGAIN };
  }
}

export async function deleteComment(
  _previous: CommentActionState,
  formData: FormData,
): Promise<CommentActionState> {
  const session = await auth();
  if (!session?.user?.id) return { error: "You must be signed in." };
  const userId = session.user.id;

  const parsed = deleteCommentSchema.safeParse({ commentId: formData.get("id") });
  if (!parsed.success) return { error: "Invalid request." };
  const { commentId } = parsed.data;

  const comment = await db.comment.findUnique({
    where: { id: commentId },
    select: {
      authorId: true,
      card: { select: { column: { select: { boardId: true } } } },
    },
  });
  if (!comment) return { error: COMMENT_NOT_FOUND };
  const boardId = comment.card.column.boardId;

  const role = await getBoardRole(boardId, userId);
  if (role === null) return { error: COMMENT_NOT_FOUND };
  if (!canDeleteComment(role, comment.authorId === userId)) {
    return { error: "You can only delete your own comments." };
  }

  await db.comment.deleteMany({ where: { id: commentId } });
  revalidatePath(`/boards/${boardId}`);
  return { ok: true };
}

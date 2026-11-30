import "server-only";
import { canDeleteComment } from "@/features/comments/rules";
import type { CommentView } from "@/features/comments/types";
import type { Role } from "@/generated/prisma/enums";

export const commentSelect = {
  id: true,
  body: true,
  createdAt: true,
  authorId: true,
  author: { select: { name: true, image: true } },
} as const;

type CommentRow = {
  id: string;
  body: string;
  createdAt: Date;
  authorId: string | null;
  author: { name: string | null; image: string | null } | null;
};

export function toCommentView(
  row: CommentRow,
  viewerId: string,
  role: Role,
): CommentView {
  return {
    id: row.id,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
    authorName: row.author ? (row.author.name ?? "Unnamed member") : "Deleted user",
    authorImage: row.author?.image ?? null,
    canDelete: canDeleteComment(role, row.authorId === viewerId),
  };
}

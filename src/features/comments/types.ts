export type CommentView = {
  id: string;
  body: string;
  createdAt: string;
  authorName: string;
  authorImage: string | null;
  canDelete: boolean;
};

export type ListCommentsResult =
  | { ok: true; comments: CommentView[]; canComment: boolean }
  | { ok: false; error: string };

export type AddCommentResult =
  { ok: true; comment: CommentView } | { ok: false; error: string };

export type CommentActionState = { error?: string; ok?: boolean };

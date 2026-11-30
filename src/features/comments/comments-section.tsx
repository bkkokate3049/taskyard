"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { LoadingRegion } from "@/components/ui/loading-region";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDeleteForm } from "@/features/boards/confirm-delete-form";
import { addComment, deleteComment, listComments } from "./actions";
import { formatCommentTime } from "./format";
import type { CommentActionState, CommentView } from "./types";
import styles from "./comments.module.scss";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; comments: CommentView[]; canComment: boolean };

export function CommentsSection({ cardId }: { cardId: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;

    listComments(cardId)
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setState({
            status: "ready",
            comments: result.comments,
            canComment: result.canComment,
          });
        } else {
          setState({ status: "error", message: result.error });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", message: "Couldn't load comments." });
      });

    return () => {
      cancelled = true;
    };
  }, [cardId]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form).get("body");
    setFormError(null);
    setNotice("");

    startTransition(async () => {
      const result = await addComment({
        cardId,
        body: typeof body === "string" ? body : "",
      });
      if (result.ok) {
        form.reset();
        setNotice("Comment added.");
        setState((current) =>
          current.status === "ready"
            ? { ...current, comments: [...current.comments, result.comment] }
            : current,
        );
      } else {
        setFormError(result.error);
      }
    });
  }

  function removeAction(commentId: string) {
    return async (
      previous: CommentActionState,
      formData: FormData,
    ): Promise<CommentActionState> => {
      const result = await deleteComment(previous, formData);
      if (result.ok) {
        setNotice("Comment deleted.");
        setState((current) =>
          current.status === "ready"
            ? {
                ...current,
                comments: current.comments.filter((comment) => comment.id !== commentId),
              }
            : current,
        );
      }
      return result;
    };
  }

  return (
    <section className={styles.section} aria-labelledby={`comments-title-${cardId}`}>
      <h3 id={`comments-title-${cardId}`} className={styles.heading}>
        Comments
      </h3>

      {state.status === "loading" ? (
        <LoadingRegion label="Loading comments">
          <div className={styles.skeletons}>
            <Skeleton height="3rem" />
            <Skeleton height="3rem" />
          </div>
        </LoadingRegion>
      ) : null}

      {state.status === "error" ? (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      ) : null}

      {state.status === "ready" ? (
        <>
          {state.comments.length === 0 ? (
            <p className={styles.empty}>No comments yet.</p>
          ) : (
            <ul className={styles.list} aria-label="Comments">
              {state.comments.map((comment) => (
                <li key={comment.id} className={styles.item}>
                  {comment.authorImage ? (
                    <Image
                      src={comment.authorImage}
                      alt=""
                      width={28}
                      height={28}
                      className={styles.avatar}
                    />
                  ) : (
                    <span className={styles.avatarFallback} aria-hidden="true">
                      {comment.authorName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className={styles.content}>
                    <p className={styles.meta}>
                      <strong>{comment.authorName}</strong>{" "}
                      <time dateTime={comment.createdAt}>
                        {formatCommentTime(comment.createdAt)}
                      </time>
                    </p>
                    <p className={styles.body}>{comment.body}</p>
                    {comment.canDelete ? (
                      <div className={styles.tools}>
                        <ConfirmDeleteForm
                          action={removeAction(comment.id)}
                          id={comment.id}
                          itemName={`comment by ${comment.authorName}`}
                          label={`Delete comment by ${comment.authorName}`}
                        />
                      </div>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {state.canComment ? (
            <form ref={formRef} onSubmit={handleSubmit} className={styles.form}>
              <label htmlFor={`comment-body-${cardId}`} className={styles.label}>
                Add a comment
              </label>
              <textarea
                id={`comment-body-${cardId}`}
                name="body"
                rows={3}
                required
                maxLength={1000}
                className={styles.control}
              />
              {formError ? (
                <p role="alert" className={styles.error}>
                  {formError}
                </p>
              ) : null}
              <div>
                <Button type="submit" loading={pending}>
                  Post comment
                </Button>
              </div>
            </form>
          ) : (
            <p className={styles.empty}>Viewers can read comments but not write them.</p>
          )}

          <p role="status" className="visually-hidden">
            {notice}
          </p>
        </>
      ) : null}
    </section>
  );
}

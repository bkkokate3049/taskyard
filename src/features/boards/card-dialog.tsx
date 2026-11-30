"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { deleteCard, updateCard } from "./actions";
import type { CardData, MemberOption } from "./board-state";
import { ConfirmDeleteForm } from "./confirm-delete-form";
import { formatDueDate } from "./due-date";
import styles from "./card-dialog.module.scss";
import { CommentsSection } from "../comments/comments-section";

type DialogProps = {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
};

function Dialog({ labelledBy, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}

type CardEditorProps = {
  card: CardData;
  members: MemberOption[];
  onClose: () => void;
};

function CardEditor({ card, members, onClose }: CardEditorProps) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(null);

    startTransition(async () => {
      const result = await updateCard({}, formData);
      if (result.ok) {
        onClose();
      } else {
        setError(result.error ?? "Couldn't save the card.");
      }
    });
  }

  return (
    <>
      <h2 id="card-dialog-title" className={styles.heading}>
        Edit card
      </h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input type="hidden" name="cardId" value={card.id} />

        <div className={styles.field}>
          <label htmlFor="card-title" className={styles.label}>
            Title
          </label>
          <input
            id="card-title"
            name="title"
            type="text"
            required
            maxLength={200}
            defaultValue={card.title}
            className={styles.control}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="card-description" className={styles.label}>
            Description
          </label>
          <textarea
            id="card-description"
            name="description"
            rows={5}
            maxLength={2000}
            defaultValue={card.description ?? ""}
            className={styles.control}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="card-due" className={styles.label}>
              Due date
            </label>
            <input
              id="card-due"
              name="dueDate"
              type="date"
              defaultValue={card.dueDate ?? ""}
              className={styles.control}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="card-assignee" className={styles.label}>
              Assignee
            </label>
            <select
              id="card-assignee"
              name="assigneeId"
              defaultValue={card.assigneeId ?? ""}
              className={styles.control}
            >
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}

        <div className={styles.actions}>
          <Button type="submit" loading={pending}>
            Save changes
          </Button>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
      <CommentsSection cardId={card.id} />
      <div className={styles.danger}>
        <ConfirmDeleteForm
          action={deleteCard}
          id={card.id}
          itemName={card.title}
          label={`Delete card ${card.title}`}
        />
      </div>
    </>
  );
}

function CardDetails({ card, onClose }: { card: CardData; onClose: () => void }) {
  return (
    <>
      <h2 id="card-dialog-title" className={styles.heading}>
        {card.title}
      </h2>
      <dl className={styles.details}>
        <dt>Description</dt>
        <dd className={styles.description}>{card.description ?? "No description"}</dd>
        <dt>Due date</dt>
        <dd>{card.dueDate ? formatDueDate(card.dueDate) : "No due date"}</dd>
        <dt>Assignee</dt>
        <dd>{card.assigneeName ?? "Unassigned"}</dd>
      </dl>
      <CommentsSection cardId={card.id} />
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </>
  );
}

type CardDialogProps = {
  card: CardData;
  members: MemberOption[];
  canEdit: boolean;
  onClose: () => void;
};

export function CardDialog({ card, members, canEdit, onClose }: CardDialogProps) {
  return (
    <Dialog labelledBy="card-dialog-title" onClose={onClose}>
      {canEdit ? (
        <CardEditor card={card} members={members} onClose={onClose} />
      ) : (
        <CardDetails card={card} onClose={onClose} />
      )}
    </Dialog>
  );
}

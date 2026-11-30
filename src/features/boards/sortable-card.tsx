"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlignLeft, CalendarDays, MessageSquare } from "lucide-react";
import { memo } from "react";
import type { CardData } from "./board-state";
import { formatDueDate } from "./due-date";
import styles from "./board-view.module.scss";

type SortableCardProps = {
  card: CardData;
  columnId: string;
  canEdit: boolean;
  onOpen: (cardId: string) => void;
};

export const SortableCard = memo(function SortableCard({
  card,
  columnId,
  canEdit,
  onOpen,
}: SortableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id, data: { type: "card", columnId }, disabled: !canEdit });

  const classes = [styles.card, isDragging ? styles.dragging : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={classes}
    >
      <div className={styles.cardHeader}>
        <button
          type="button"
          className={styles.cardButton}
          aria-haspopup="dialog"
          onClick={() => onOpen(card.id)}
        >
          {card.title}
        </button>
        {canEdit ? (
          <button
            type="button"
            ref={setActivatorNodeRef}
            className={styles.handle}
            {...attributes}
            {...listeners}
            aria-label={`Move card ${card.title}`}
          >
            ⠿
          </button>
        ) : null}
      </div>

      <div className={styles.metaRow}>
        <span className={styles.assignee}>{card.assigneeName ?? "Unassigned"}</span>
        {card.dueDate ? (
          <span className={styles.meta}>
            <CalendarDays size={14} aria-hidden="true" />
            <span className="visually-hidden">Due </span>
            {formatDueDate(card.dueDate)}
          </span>
        ) : null}
        {card.description ? (
          <span className={styles.meta} title="Has a description">
            <AlignLeft size={14} aria-hidden="true" />
            <span className="visually-hidden">Has a description</span>
          </span>
        ) : null}
        {card.commentCount ? (
          <span className={styles.meta} title="Comments">
            <MessageSquare size={14} aria-hidden="true" />
            <span className="visually-hidden">Comments: </span>
            {card.commentCount}
          </span>
        ) : null}
      </div>
    </li>
  );
});

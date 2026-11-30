import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { canEditBoard, canManageBoard } from "@/lib/roles";
import { getBoardForUser } from "@/server/boards";
import { BoardColumns } from "./board-columns";
import type { ColumnData, MemberOption } from "./board-state";
import { toDateInputValue } from "./due-date";
import styles from "./board-view.module.scss";

type BoardViewProps = {
  params: Promise<{ boardId: string }>;
};

export async function BoardView({ params }: BoardViewProps) {
  await connection();
  const { boardId } = await params;

  const session = await auth();
  if (!session?.user?.id) redirect("/");
  const userId = session.user.id;

  const board = await getBoardForUser(boardId, userId);
  if (!board) notFound();

  const role = board.members.find((member) => member.userId === userId)?.role;
  const members: MemberOption[] = board.members.map((member) => ({
    id: member.userId,
    name: member.user.name ?? "Unnamed member",
  }));
  const columns: ColumnData[] = board.columns.map((column) => ({
    id: column.id,
    title: column.title,
    cards: column.cards.map((card) => ({
      id: card.id,
      title: card.title,
      description: card.description,
      dueDate: toDateInputValue(card.dueDate),
      assigneeId: card.assigneeId,
      assigneeName: card.assignee?.name ?? null,
      commentCount: card._count.comments,
    })),
  }));

  return (
    <>
      <header className={styles.header}>
        <Link href="/boards">Back to boards</Link>
        <h1 className={styles.title}>{board.title}</h1>
        <span className={styles.badge}>{role}</span>
        <Link href={`/boards/${board.id}/members`}>Members</Link>
      </header>

      <BoardColumns
        boardId={board.id}
        initialColumns={columns}
        members={members}
        canEdit={canEditBoard(role)}
        canManage={canManageBoard(role)}
      />
    </>
  );
}

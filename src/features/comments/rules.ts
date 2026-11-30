import type { Role } from "@/generated/prisma/enums";
import { canEditBoard, canManageBoard } from "@/lib/roles";

export function canAddComment(role: Role | null | undefined): boolean {
  return canEditBoard(role);
}

export function canDeleteComment(
  role: Role | null | undefined,
  isAuthor: boolean,
): boolean {
  if (role === null || role === undefined) return false;
  if (canManageBoard(role)) return true;
  return isAuthor;
}

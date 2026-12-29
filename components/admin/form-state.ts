/**
 * What a panel form hands back to the person who pressed save.
 *
 * It lives in a plain module rather than beside the actions because a
 * "use server" file may only export async functions.
 */
export type ActionResult = { ok: boolean; message: string };

export const IDLE: ActionResult = { ok: true, message: "" };

/** Turn a database error into a sentence the studio owner can act on. */
export function why(message: string, code?: string): string {
  if (code === "23505") {
    return "Something with that address is already saved. Change the address, then save again.";
  }
  if (code === "23514") {
    return `The database refused one of the fields because it is not the right shape. It said: ${message}`;
  }
  if (code === "23503") {
    return "That row points at something which is not there any more. Reload the panel and try again.";
  }
  if (code === "42501" || code === "42P01") {
    return "The database did not allow the write. Sign in again, then save once more.";
  }
  return `The database said: ${message}`;
}

import { cookies } from "next/headers";

/** Jeton Todoist : cookie illisible par le navigateur (httpOnly), propre à cet appareil. */
export const TODOIST_COOKIE = "hk_todoist";
export const TODOIST_STATE = "hk_todoist_state";
export const TODOIST_API = "https://api.todoist.com/api/v1";

export const todoistConfigured = () => !!(process.env.TODOIST_CLIENT_ID && process.env.TODOIST_CLIENT_SECRET);

export async function todoistToken(): Promise<string | null> {
  return (await cookies()).get(TODOIST_COOKIE)?.value ?? null;
}

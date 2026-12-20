import { NextResponse, type NextRequest } from "next/server";
import { TODOIST_COOKIE } from "@/lib/todoist";

export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/gestion-compte#apps", req.url), 303);
  res.cookies.delete(TODOIST_COOKIE);
  return res;
}

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED = [
  "/work/rio-tinto-tasklist-agent",
  "/work/pge-grid-interconnection",
  "/work/google-mixboard",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED.some((p) => pathname.startsWith(p));
  if (!isProtected) return NextResponse.next();

  const auth = req.cookies.get("work-auth")?.value;
  if (auth === "1") return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/work/unlock";
  url.searchParams.set("redirect", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/work/:path*"],
};

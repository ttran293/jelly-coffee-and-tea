import { NextRequest, NextResponse } from "next/server";
import { stamps, pageSize } from "../../stamps";

export const runtime = "nodejs";
const cooldown = "jelly-stamp";
const dev = process.env.NODE_ENV === "development" && process.env.GUESTBOOK_USE_SUPABASE !== "true";
const headers = { "Cache-Control": "no-store" };
function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status, headers });
}

async function store(offset: number, mark?: string) {
  if (dev) {
    const { localGuestbook } = await import("./local");
    return localGuestbook(offset, pageSize, mark);
  }
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw Error("Guestbook not configured");
  const base = url + "/rest/v1/";
  if (mark) {
    const res = await fetch(base + "rpc/leave_guestbook_stamp", {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ mark }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw Error("Stamp insert failed");
    const saved: unknown = await res.json();
    if (typeof saved !== "boolean") throw Error("Invalid guestbook response");
    return saved;
  }
  const res = await fetch(
    base + "guestbook_stamps?select=stamp,created_at&order=id.desc&limit=" + pageSize + "&offset=" + offset,
    {
      headers: { apikey: key, Prefer: "count=exact" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    },
  );
  if (!res.ok) throw Error("Stamp lookup failed");
  const count = res.headers.get("content-range")?.match(/\/(\d+)$/);
  const entries: unknown = await res.json();
  if (!count || !Array.isArray(entries)) throw Error("Invalid guestbook page");
  return { total: Number(count[1]), entries };
}

export async function GET(req: NextRequest) {
  const page = Number(req.nextUrl.searchParams.get("page") ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(page * pageSize))
    return error(400, "Invalid page");
  try {
    return NextResponse.json(await store((page - 1) * pageSize), { headers });
  } catch {
    return error(503, "Guestbook unavailable");
  }
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (
    origin &&
    origin !== req.nextUrl.origin &&
    origin !== req.nextUrl.protocol + "//" + req.headers.get("host")
  )
    return error(403, "Invalid origin");
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return error(415, "Expected JSON");
  if (Number(req.headers.get("content-length")) > 128) return error(413, "Stamp too large");
  const input = await req.json().catch(() => null);
  if (!input || Object.keys(input).length !== 1 || !stamps.some(([symbol]) => symbol === input.stamp))
    return error(400, "Choose a stamp");
  if (req.cookies.has(cooldown)) return error(429, "Please wait a moment before stamping again.");
  try {
    if (!(await store(0, input.stamp))) return error(429, "Lots of stamps! Try again in a minute.");
    const response = NextResponse.json({ saved: true }, { status: 201, headers });
    response.cookies.set(cooldown, "1", {
      maxAge: 10,
      httpOnly: true,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
      path: "/api/guestbook",
    });
    return response;
  } catch {
    return error(503, "Could not confirm your stamp. Refresh the guestbook.");
  }
}

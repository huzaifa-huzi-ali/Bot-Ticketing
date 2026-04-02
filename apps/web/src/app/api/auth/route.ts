import { NextRequest, NextResponse } from "next/server";
import { loginUser, logoutUser, signupUser } from "../../../lib/auth";

function wantsJson(request: NextRequest) {
  return request.headers.get("content-type")?.includes("application/json");
}

function field(payload: FormData | Record<string, unknown>, name: string) {
  if (payload instanceof FormData) {
    return String(payload.get(name) ?? "");
  }
  return String(payload[name] ?? "");
}

export async function GET() {
  return NextResponse.json({ module: "auth", actions: ["login", "signup", "logout"] });
}

export async function POST(request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action") ?? "login";
  const isJson = wantsJson(request);
  const payload: FormData | Record<string, unknown> = isJson
    ? ((await request.json()) as Record<string, unknown>)
    : await request.formData();

  if (action === "logout") {
    await logoutUser();
    return isJson
      ? NextResponse.json({ ok: true, message: "Logged out." })
      : NextResponse.redirect(new URL("/login?message=Logged%20out", request.url));
  }

  if (action === "signup") {
    const result = await signupUser(field(payload, "name"), field(payload, "email"), field(payload, "password"));
    if (isJson) return NextResponse.json(result, { status: result.ok ? 200 : 400 });
    return NextResponse.redirect(new URL(result.ok ? "/events?message=Welcome" : `/signup?message=${encodeURIComponent(result.message)}`, request.url));
  }

  const result = await loginUser(field(payload, "email"), field(payload, "password"));
  if (isJson) return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  return NextResponse.redirect(new URL(result.ok ? "/events?message=Logged%20in" : `/login?message=${encodeURIComponent(result.message)}`, request.url));
}

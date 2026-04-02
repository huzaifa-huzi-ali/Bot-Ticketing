import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/auth";
import { getPendingCaptcha } from "../../../lib/captcha";
import { readState, updateState } from "../../../lib/store";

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
  const user = await getCurrentUser();
  const state = await readState();
  return NextResponse.json({
    challenge: user ? getPendingCaptcha(state, user.id) ?? null : null
  });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Authentication required" }, { status: 401 });
  }

  const isJson = wantsJson(request);
  const payload: FormData | Record<string, unknown> = isJson
    ? ((await request.json()) as Record<string, unknown>)
    : await request.formData();

  const result = await updateState((state) => {
    const challenge = getPendingCaptcha(state, user.id);
    if (!challenge) {
      return { ok: false, message: "No pending captcha challenge." };
    }

    if (field(payload, "answer") === challenge.answer) {
      challenge.status = "PASSED";
      return { ok: true, message: "Captcha solved." };
    }

    challenge.status = "FAILED";
    return { ok: false, message: "Incorrect captcha answer." };
  });

  if (isJson) return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  return NextResponse.redirect(
    new URL(result.ok ? "/events?message=Captcha%20solved" : `/captcha?message=${encodeURIComponent(result.message)}`, request.url)
  );
}

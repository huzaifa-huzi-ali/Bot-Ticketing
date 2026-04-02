import { NextRequest, NextResponse } from "next/server";
import { createTransferService } from "../../../services/transfer.service";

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
  const service = await createTransferService();
  return NextResponse.json({ transfers: await service.listTransfers() });
}

export async function POST(request: NextRequest) {
  const service = await createTransferService();
  const isJson = wantsJson(request);
  const payload: FormData | Record<string, unknown> = isJson
    ? ((await request.json()) as Record<string, unknown>)
    : await request.formData();

  try {
    const transfer = await service.transferTicket(field(payload, "ticketId"), field(payload, "toEmail"));
    if (isJson) return NextResponse.json({ ok: true, transfer });
    return NextResponse.redirect(new URL("/transfers?message=Transfer%20completed", request.url));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Transfer failed";
    return isJson
      ? NextResponse.json({ ok: false, message }, { status: 400 })
      : NextResponse.redirect(new URL(`/transfers?message=${encodeURIComponent(message)}`, request.url));
  }
}

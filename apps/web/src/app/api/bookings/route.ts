import { NextRequest, NextResponse } from "next/server";
import { createBookingService } from "../../../services/booking.service";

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
  const service = await createBookingService();
  return NextResponse.json({ bookings: await service.listBookings() });
}

export async function POST(request: NextRequest) {
  const service = await createBookingService();
  const isJson = wantsJson(request);
  const payload: FormData | Record<string, unknown> = isJson
    ? ((await request.json()) as Record<string, unknown>)
    : await request.formData();

  try {
    const result = await service.enqueueBooking(field(payload, "eventId"), Number(field(payload, "quantity") || "1"));
    if (isJson) return NextResponse.json(result);
    return NextResponse.redirect(
      new URL(
        result.captchaRequired
          ? `/captcha?message=${encodeURIComponent(result.message)}`
          : `/tickets?message=${encodeURIComponent(result.message)}`,
        request.url
      )
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Booking failed";
    return isJson
      ? NextResponse.json({ ok: false, message }, { status: 400 })
      : NextResponse.redirect(new URL(`/events?message=${encodeURIComponent(message)}`, request.url));
  }
}

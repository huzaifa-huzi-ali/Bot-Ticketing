import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/auth";
import { readState } from "../../../lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Authentication required" }, { status: 401 });
  }

  const state = await readState();
  const tickets = state.tickets.filter((ticket) => ticket.ownerUserId === user.id);
  return NextResponse.json({ ok: true, tickets });
}

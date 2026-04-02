import { NextRequest, NextResponse } from "next/server";
import { summarizeMetrics } from "../../../lib/metrics";
import { readState, resetState } from "../../../lib/store";

export async function GET() {
  const state = await readState();
  return NextResponse.json({
    metrics: summarizeMetrics(state),
    alerts: state.adminAlerts.slice(-20).reverse(),
    experiments: state.experimentRuns.slice(-20).reverse()
  });
}

export async function POST(request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action");
  if (action === "reset") {
    const state = await resetState();
    return NextResponse.json({ ok: true, metrics: summarizeMetrics(state) });
  }
  return NextResponse.json({ ok: false, message: "Unsupported admin action." }, { status: 400 });
}

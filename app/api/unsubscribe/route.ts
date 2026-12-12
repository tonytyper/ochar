import { NextResponse, type NextRequest } from "next/server";
import { unsubscribe } from "@/app/club/actions";

// the one-click unsubscribe that mail apps offer (the List-Unsubscribe header
// on every email). they post here, with the token in the address
export async function POST(request: NextRequest) {
  try {
    await unsubscribe(request.nextUrl.searchParams.get("t") ?? "");
  } catch (error) {
    console.error("one-click unsubscribe failed:", error);
    return NextResponse.json({ error: "Not unsubscribed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

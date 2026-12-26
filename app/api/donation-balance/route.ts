import { NextResponse } from "next/server";
import { getDonationBalance } from "@/lib/donation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const manual = new URL(request.url).searchParams.get("refresh") === "1";
  const data = await getDonationBalance();
  return NextResponse.json(data, {
    headers: {
      "cache-control": manual ? "public, max-age=0, s-maxage=10" : "s-maxage=60, stale-while-revalidate=300",
    },
  });
}


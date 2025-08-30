import { NextRequest, NextResponse } from "next/server"
import { creditArtistOnChain } from "@/lib/server/contract-admin"

export async function POST(req: NextRequest) {
  try {
    const apiKey = req.headers.get("x-admin-key")
    if (!apiKey || apiKey !== process.env.ADMIN_API_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { artist, amountWei } = await req.json()
    if (!artist || !amountWei) {
      return NextResponse.json({ error: "artist and amountWei required" }, { status: 400 })
    }
    const tx = await creditArtistOnChain(artist, BigInt(amountWei))
    return NextResponse.json({ tx })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 })
  }
}



import { NextRequest, NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/server/supabaseAdmin"

export async function POST(req: NextRequest) {
  try {
    const { trackId, listenerId, durationSeconds } = await req.json()
    if (!trackId || !durationSeconds) {
      return NextResponse.json({ error: "trackId and durationSeconds required" }, { status: 400 })
    }
    const { data, error } = await supabaseAdmin
      .from("streams")
      .insert({ track_id: trackId, listener_id: listenerId || null, duration_seconds: durationSeconds })
      .select()
      .single()
    if (error) throw error
    // minimal per-stream earning: 0.0000001 ETH per 15 seconds (~1e11 wei)
    const perChunkWei = BigInt(100000000000)
    const chunks = Math.max(1, Math.floor((durationSeconds as number) / 15))
    const creditWei = perChunkWei * BigInt(chunks)
    // Find artist for the track
    const { data: trackRow, error: trackErr } = await supabaseAdmin
      .from("tracks")
      .select("artist_id")
      .eq("id", trackId)
      .single()
    if (!trackErr && trackRow?.artist_id) {
      await supabaseAdmin.from("artist_earnings").insert({ artist_id: trackRow.artist_id, amount_wei: creditWei.toString(), reason: "stream" })
    }
    return NextResponse.json({ stream: data, creditedWei: creditWei.toString() })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Unknown error" }, { status: 500 })
  }
}



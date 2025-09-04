import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const { id } = params

    const { data: title, error } = await supabase
      .from("land_titles")
      .select(`
        *,
        verification_requests (
          id,
          request_type,
          status,
          ai_confidence_score,
          fraud_risk_score,
          requested_at,
          completed_at
        )
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Land title not found" }, { status: 404 })
    }

    return NextResponse.json({ title })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const requestType = searchParams.get("requestType")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    let query = supabase
      .from("verification_requests")
      .select(
        `
        *,
        land_titles (
          title_number,
          property_address,
          current_owner
        ),
        fraud_assessments (
          risk_score,
          risk_level,
          risk_factors
        )
      `,
        { count: "exact" },
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (status) {
      query = query.eq("status", status)
    }

    if (requestType) {
      query = query.eq("request_type", requestType)
    }

    const { data: requests, error, count } = await query

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch verification requests" }, { status: 500 })
    }

    return NextResponse.json({
      requests,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { titleId, requestType, priority, notes } = await request.json()

    if (!titleId || !requestType) {
      return NextResponse.json({ error: "Title ID and request type are required" }, { status: 400 })
    }

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify the land title exists
    const { data: title, error: titleError } = await supabase
      .from("land_titles")
      .select("id")
      .eq("id", titleId)
      .single()

    if (titleError || !title) {
      return NextResponse.json({ error: "Land title not found" }, { status: 404 })
    }

    // Create verification request
    const { data: request, error: requestError } = await supabase
      .from("verification_requests")
      .insert({
        user_id: user.id,
        title_id: titleId,
        request_type: requestType,
        priority: priority || "normal",
        notes,
      })
      .select(`
        *,
        land_titles (
          title_number,
          property_address,
          current_owner
        )
      `)
      .single()

    if (requestError) {
      console.error("Database error:", requestError)
      return NextResponse.json({ error: "Failed to create verification request" }, { status: 500 })
    }

    // Trigger AI verification process (simulate for now)
    setTimeout(async () => {
      await processVerificationRequest(request.id)
    }, 2000)

    return NextResponse.json({ request }, { status: 201 })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Simulate AI verification processing
async function processVerificationRequest(requestId: string) {
  const supabase = createClient()

  try {
    // Update status to in_progress
    await supabase.from("verification_requests").update({ status: "in_progress" }).eq("id", requestId)

    // Simulate processing delay
    await new Promise((resolve) => setTimeout(resolve, 5000))

    // Generate mock verification results
    const aiConfidence = Math.random() * 30 + 70 // 70-100%
    const fraudRisk = Math.random() * 100 // 0-100%
    const riskLevel = fraudRisk > 75 ? "high" : fraudRisk > 50 ? "medium" : "low"

    const verificationResult = {
      ownership_verified: fraudRisk < 80,
      liens_found: Math.random() > 0.8,
      tax_status: fraudRisk < 60 ? "current" : "delinquent",
      fraud_indicators: fraudRisk > 60 ? ["suspicious_activity"] : [],
    }

    const flags = fraudRisk > 75 ? ["high_fraud_risk"] : fraudRisk > 50 ? ["medium_risk"] : []

    // Update verification request
    await supabase
      .from("verification_requests")
      .update({
        status: "completed",
        ai_confidence_score: aiConfidence,
        fraud_risk_score: fraudRisk,
        verification_result: verificationResult,
        flags,
        completed_at: new Date().toISOString(),
      })
      .eq("id", requestId)

    // Create fraud assessment
    await supabase.from("fraud_assessments").insert({
      verification_request_id: requestId,
      risk_score: fraudRisk,
      risk_level: riskLevel,
      risk_factors: fraudRisk > 60 ? ["ownership_dispute", "tax_issues"] : ["none"],
      confidence_level: aiConfidence,
      recommendations: fraudRisk > 75 ? "Manual review required" : "Verification passed",
    })
  } catch (error) {
    console.error("Verification processing error:", error)
    // Update status to failed
    await supabase.from("verification_requests").update({ status: "failed" }).eq("id", requestId)
  }
}

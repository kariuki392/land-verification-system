import { type NextRequest, NextResponse } from "next/server"
import { AIVerificationEngine } from "@/lib/ai-verification/verification-engine"

export async function POST(request: NextRequest) {
  try {
    const { requestId } = await request.json()

    if (!requestId) {
      return NextResponse.json({ error: "Request ID is required" }, { status: 400 })
    }

    const engine = new AIVerificationEngine()
    const result = await engine.processVerificationRequest(requestId)

    return NextResponse.json({ result })
  } catch (error) {
    console.error("AI verification error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Verification failed" }, { status: 500 })
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { BlockchainService } from "@/lib/blockchain/blockchain-service"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const { verificationRequestId, titleId, verificationData } = await request.json()

    if (!verificationRequestId || !titleId || !verificationData) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
    }

    // Check authentication (system-level operation)
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const blockchainService = new BlockchainService()
    const blockchainRecord = await blockchainService.recordVerificationOnBlockchain(
      verificationRequestId,
      titleId,
      verificationData,
    )

    return NextResponse.json({ blockchainRecord })
  } catch (error) {
    console.error("Blockchain recording error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Blockchain recording failed" },
      { status: 500 },
    )
  }
}

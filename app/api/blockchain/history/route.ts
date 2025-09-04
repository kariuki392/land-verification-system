import { type NextRequest, NextResponse } from "next/server"
import { BlockchainService } from "@/lib/blockchain/blockchain-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const titleId = searchParams.get("titleId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")

    const blockchainService = new BlockchainService()
    const history = await blockchainService.getBlockchainHistory(titleId || undefined, limit)
    const stats = await blockchainService.getBlockchainStats()

    return NextResponse.json({ history, stats })
  } catch (error) {
    console.error("Blockchain history error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch blockchain history" },
      { status: 500 },
    )
  }
}

import { type NextRequest, NextResponse } from "next/server"
import { BlockchainService } from "@/lib/blockchain/blockchain-service"

export async function POST(request: NextRequest) {
  try {
    const { blockHash } = await request.json()

    if (!blockHash) {
      return NextResponse.json({ error: "Block hash is required" }, { status: 400 })
    }

    const blockchainService = new BlockchainService()
    const isValid = await blockchainService.verifyBlockchainIntegrity(blockHash)

    return NextResponse.json({ isValid, blockHash })
  } catch (error) {
    console.error("Blockchain verification error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Blockchain verification failed" },
      { status: 500 },
    )
  }
}

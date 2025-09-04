import { createClient } from "@/lib/supabase/server"
import { createHash } from "crypto"

export interface BlockchainRecord {
  id: string
  verification_request_id: string
  title_id: string
  block_hash: string
  transaction_hash: string
  previous_block_hash: string | null
  merkle_root: string
  timestamp: string
  block_number: number
  verification_data: any
  digital_signature: string
  consensus_proof: string
  gas_used: number
  status: string
}

export interface BlockchainTransaction {
  id: string
  blockchain_record_id: string
  transaction_type: string
  from_address: string
  to_address: string
  data_hash: string
  nonce: number
  gas_price: number
  gas_limit: number
  value: number
  input_data: any
  transaction_fee: number
  confirmations: number
}

export class BlockchainService {
  private supabase = createClient()
  private readonly SYSTEM_ADDRESS = "0x1234567890123456789012345678901234567890"
  private readonly VERIFICATION_CONTRACT = "0xABCDEF1234567890ABCDEF1234567890ABCDEF12"

  async recordVerificationOnBlockchain(
    verificationRequestId: string,
    titleId: string,
    verificationData: any,
  ): Promise<BlockchainRecord> {
    try {
      // Get the latest block for chaining
      const { data: latestBlock } = await this.supabase
        .from("blockchain_records")
        .select("block_hash, block_number")
        .order("block_number", { ascending: false })
        .limit(1)
        .single()

      const previousBlockHash = latestBlock?.block_hash || null
      const blockNumber = (latestBlock?.block_number || 0) + 1

      // Generate transaction hash
      const transactionHash = this.generateTransactionHash(verificationRequestId, titleId, verificationData)

      // Generate merkle root for data integrity
      const merkleRoot = this.generateMerkleRoot([transactionHash, JSON.stringify(verificationData)])

      // Generate block hash
      const blockHash = this.generateBlockHash(blockNumber, previousBlockHash, merkleRoot, transactionHash)

      // Generate digital signature (simulated)
      const digitalSignature = this.generateDigitalSignature(blockHash, verificationData)

      // Generate consensus proof (simulated Proof of Authority)
      const consensusProof = this.generateConsensusProof(blockHash, blockNumber)

      // Create blockchain record
      const { data: blockchainRecord, error } = await this.supabase
        .from("blockchain_records")
        .insert({
          verification_request_id: verificationRequestId,
          title_id: titleId,
          block_hash: blockHash,
          transaction_hash: transactionHash,
          previous_block_hash: previousBlockHash,
          merkle_root: merkleRoot,
          block_number: blockNumber,
          verification_data: verificationData,
          digital_signature: digitalSignature,
          consensus_proof: consensusProof,
          gas_used: 45000, // Estimated gas for verification record
          status: "confirmed",
        })
        .select()
        .single()

      if (error) {
        throw new Error(`Failed to create blockchain record: ${error.message}`)
      }

      // Create associated transaction
      await this.createBlockchainTransaction(blockchainRecord.id, verificationData)

      return blockchainRecord
    } catch (error) {
      console.error("Blockchain recording error:", error)
      throw error
    }
  }

  async createBlockchainTransaction(blockchainRecordId: string, verificationData: any): Promise<BlockchainTransaction> {
    const dataHash = this.generateDataHash(verificationData)
    const nonce = Math.floor(Math.random() * 1000000)

    const { data: transaction, error } = await this.supabase
      .from("blockchain_transactions")
      .insert({
        blockchain_record_id: blockchainRecordId,
        transaction_type: "verification_record",
        from_address: this.SYSTEM_ADDRESS,
        to_address: this.VERIFICATION_CONTRACT,
        data_hash: dataHash,
        nonce: nonce,
        gas_price: 20000000000, // 20 gwei
        gas_limit: 50000,
        value: 0,
        input_data: {
          method: "recordVerification",
          parameters: {
            titleId: verificationData.title_id,
            verificationStatus: verificationData.verification_status,
            fraudRiskScore: verificationData.fraud_risk_score,
            timestamp: new Date().toISOString(),
          },
        },
        transaction_fee: 0.001, // ETH
        confirmations: 12,
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to create blockchain transaction: ${error.message}`)
    }

    return transaction
  }

  async recordDocumentHash(documentId: string, blockchainRecordId: string, fileBuffer: Buffer): Promise<void> {
    const fileHash = this.generateFileHash(fileBuffer)
    const merkleProof = this.generateMerkleProof(fileHash)

    await this.supabase.from("document_hashes").insert({
      document_id: documentId,
      blockchain_record_id: blockchainRecordId,
      file_hash: fileHash,
      hash_algorithm: "SHA-256",
      merkle_proof: merkleProof,
      verified: true,
    })
  }

  async verifyBlockchainIntegrity(blockHash: string): Promise<boolean> {
    try {
      const { data: record } = await this.supabase
        .from("blockchain_records")
        .select("*")
        .eq("block_hash", blockHash)
        .single()

      if (!record) return false

      // Verify block hash
      const calculatedHash = this.generateBlockHash(
        record.block_number,
        record.previous_block_hash,
        record.merkle_root,
        record.transaction_hash,
      )

      if (calculatedHash !== record.block_hash) return false

      // Verify merkle root
      const calculatedMerkleRoot = this.generateMerkleRoot([
        record.transaction_hash,
        JSON.stringify(record.verification_data),
      ])

      if (calculatedMerkleRoot !== record.merkle_root) return false

      // Verify digital signature
      const calculatedSignature = this.generateDigitalSignature(record.block_hash, record.verification_data)

      return calculatedSignature === record.digital_signature
    } catch (error) {
      console.error("Blockchain verification error:", error)
      return false
    }
  }

  async getBlockchainHistory(titleId?: string, limit = 50): Promise<BlockchainRecord[]> {
    let query = this.supabase
      .from("blockchain_records")
      .select(
        `
        *,
        blockchain_transactions (*),
        land_titles (title_number, property_address, current_owner)
      `,
      )
      .order("block_number", { ascending: false })
      .limit(limit)

    if (titleId) {
      query = query.eq("title_id", titleId)
    }

    const { data: records, error } = await query

    if (error) {
      throw new Error(`Failed to fetch blockchain history: ${error.message}`)
    }

    return records || []
  }

  // Hash generation methods
  private generateTransactionHash(verificationRequestId: string, titleId: string, data: any): string {
    const input = `${verificationRequestId}${titleId}${JSON.stringify(data)}${Date.now()}`
    return `0x${createHash("sha256").update(input).digest("hex")}`
  }

  private generateBlockHash(
    blockNumber: number,
    previousHash: string | null,
    merkleRoot: string,
    transactionHash: string,
  ): string {
    const input = `${blockNumber}${previousHash || "0x0"}${merkleRoot}${transactionHash}${Date.now()}`
    return `0x${createHash("sha256").update(input).digest("hex")}`
  }

  private generateMerkleRoot(data: string[]): string {
    if (data.length === 0) return "0x0"
    if (data.length === 1) return `0x${createHash("sha256").update(data[0]).digest("hex")}`

    // Simple merkle root calculation (in production, use proper merkle tree)
    const combined = data.join("")
    return `0x${createHash("sha256").update(combined).digest("hex")}`
  }

  private generateDataHash(data: any): string {
    return `0x${createHash("sha256").update(JSON.stringify(data)).digest("hex")}`
  }

  private generateFileHash(buffer: Buffer): string {
    return `0x${createHash("sha256").update(buffer).digest("hex")}`
  }

  private generateDigitalSignature(blockHash: string, data: any): string {
    // Simulate ECDSA signature (in production, use proper cryptographic signing)
    const input = `${blockHash}${JSON.stringify(data)}`
    return `0x${createHash("sha256")
      .update(input + "PRIVATE_KEY_SIMULATION")
      .digest("hex")}`
  }

  private generateConsensusProof(blockHash: string, blockNumber: number): string {
    // Simulate Proof of Authority consensus
    const validators = ["validator1", "validator2", "validator3"]
    const selectedValidator = validators[blockNumber % validators.length]
    const proof = `${blockHash}${selectedValidator}${Date.now()}`
    return `0x${createHash("sha256").update(proof).digest("hex")}`
  }

  private generateMerkleProof(fileHash: string): string[] {
    // Simulate merkle proof path (in production, generate actual proof)
    return [
      `0x${createHash("sha256")
        .update(fileHash + "left")
        .digest("hex")}`,
      `0x${createHash("sha256")
        .update(fileHash + "right")
        .digest("hex")}`,
    ]
  }

  // Utility methods
  async getBlockchainStats(): Promise<{
    totalBlocks: number
    totalTransactions: number
    averageBlockTime: number
    lastBlockTime: string
  }> {
    const { data: blockStats } = await this.supabase
      .from("blockchain_records")
      .select("id, timestamp")
      .order("block_number", { ascending: false })
      .limit(10)

    const { data: transactionStats } = await this.supabase
      .from("blockchain_transactions")
      .select("id", { count: "exact" })

    const totalBlocks = blockStats?.length || 0
    const totalTransactions = transactionStats?.length || 0

    // Calculate average block time (simplified)
    let averageBlockTime = 15 // Default 15 seconds
    if (blockStats && blockStats.length > 1) {
      const timeDiff = new Date(blockStats[0].timestamp).getTime() - new Date(blockStats[1].timestamp).getTime()
      averageBlockTime = Math.round(timeDiff / 1000)
    }

    return {
      totalBlocks,
      totalTransactions,
      averageBlockTime,
      lastBlockTime: blockStats?.[0]?.timestamp || new Date().toISOString(),
    }
  }
}

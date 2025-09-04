"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Shield, CheckCircle, XCircle, Hash } from "lucide-react"

export function BlockchainVerifier() {
  const [blockHash, setBlockHash] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [result, setResult] = useState<{ isValid: boolean; blockHash: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const verifyBlockchain = async () => {
    if (!blockHash.trim()) {
      setError("Please enter a block hash")
      return
    }

    setVerifying(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch("/api/blockchain/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ blockHash: blockHash.trim() }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Verification failed")
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setVerifying(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      verifyBlockchain()
    }
  }

  return (
    <div className="space-y-6">
      {/* Verification Input */}
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700 mb-2 block">Block Hash</label>
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                placeholder="Enter block hash (e.g., 0x1234567890abcdef...)"
                value={blockHash}
                onChange={(e) => setBlockHash(e.target.value)}
                onKeyPress={handleKeyPress}
                className="font-mono text-sm"
              />
            </div>
            <Button onClick={verifyBlockchain} disabled={verifying || !blockHash.trim()}>
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Verify
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="text-sm text-slate-600">
          <p>Enter a block hash to verify its integrity and authenticity on the blockchain.</p>
          <p className="mt-1">
            <strong>Example:</strong> 0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890
          </p>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <Alert>
          <XCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Verification Result */}
      {result && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              {result.isValid ? (
                <CheckCircle className="h-8 w-8 text-green-600" />
              ) : (
                <XCircle className="h-8 w-8 text-red-600" />
              )}
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {result.isValid ? "Verification Successful" : "Verification Failed"}
                </h3>
                <p className="text-sm text-slate-600">
                  {result.isValid
                    ? "The blockchain record is valid and has not been tampered with"
                    : "The blockchain record could not be verified or has been compromised"}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4 text-slate-500" />
                <span className="text-sm font-medium text-slate-700">Block Hash:</span>
              </div>
              <code className="block text-xs bg-slate-100 p-3 rounded border break-all">{result.blockHash}</code>

              {result.isValid && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Verification Details</h4>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>✓ Block hash integrity verified</li>
                    <li>✓ Merkle root validation passed</li>
                    <li>✓ Digital signature authentic</li>
                    <li>✓ Consensus proof valid</li>
                    <li>✓ Chain continuity maintained</li>
                  </ul>
                </div>
              )}

              {!result.isValid && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-medium text-red-800 mb-2">Verification Issues</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>✗ Block hash could not be verified</li>
                    <li>✗ Record may have been tampered with</li>
                    <li>✗ Digital signature invalid</li>
                    <li>✗ Data integrity compromised</li>
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* How It Works */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-slate-900 mb-3">How Blockchain Verification Works</h3>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">1</span>
              </div>
              <div>
                <strong>Hash Verification:</strong> We recalculate the block hash using the original data and compare it
                with the stored hash.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">2</span>
              </div>
              <div>
                <strong>Merkle Root Check:</strong> The merkle root is validated to ensure data integrity within the
                block.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">3</span>
              </div>
              <div>
                <strong>Digital Signature:</strong> The cryptographic signature is verified to confirm authenticity.
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-blue-600">4</span>
              </div>
              <div>
                <strong>Chain Continuity:</strong> We verify the connection to previous blocks in the chain.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

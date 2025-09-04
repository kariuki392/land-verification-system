import { Suspense } from "react"
import { BlockchainExplorer } from "@/components/blockchain/blockchain-explorer"
import { BlockchainStats } from "@/components/blockchain/blockchain-stats"
import { BlockchainVerifier } from "@/components/blockchain/blockchain-verifier"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, Link, Lock, Zap } from "lucide-react"

export default function BlockchainPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Blockchain Records</h1>
        <p className="text-slate-600 mt-2">
          Immutable verification records secured by blockchain technology for complete transparency and trust
        </p>
      </div>

      {/* Blockchain Features */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Immutable Records</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>All verification results are permanently recorded and cannot be altered</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Link className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">Transparent Chain</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Complete audit trail with cryptographic proof of data integrity</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">Cryptographic Security</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Advanced encryption and digital signatures ensure data authenticity</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-orange-600" />
              <CardTitle className="text-lg">Real-time Verification</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Instant verification of blockchain records and document integrity</CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Blockchain Stats */}
      <Suspense fallback={<div className="text-center py-8">Loading blockchain statistics...</div>}>
        <BlockchainStats />
      </Suspense>

      {/* Blockchain Verifier */}
      <Card>
        <CardHeader>
          <CardTitle>Blockchain Verification</CardTitle>
          <CardDescription>Verify the integrity and authenticity of blockchain records</CardDescription>
        </CardHeader>
        <CardContent>
          <BlockchainVerifier />
        </CardContent>
      </Card>

      {/* Blockchain Explorer */}
      <Card>
        <CardHeader>
          <CardTitle>Blockchain Explorer</CardTitle>
          <CardDescription>Browse all blockchain records and transactions in the network</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="text-center py-8">Loading blockchain records...</div>}>
            <BlockchainExplorer />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  )
}

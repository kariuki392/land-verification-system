"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Loader2, Search, Shield, Link, Clock, FileText, CheckCircle, Copy, ChevronDown, ChevronUp } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface BlockchainRecord {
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
  land_titles: {
    title_number: string
    property_address: string
    current_owner: string
  }
  blockchain_transactions: Array<{
    id: string
    transaction_type: string
    from_address: string
    to_address: string
    data_hash: string
    transaction_fee: number
  }>
}

interface BlockchainStats {
  totalBlocks: number
  totalTransactions: number
  averageBlockTime: number
  lastBlockTime: string
}

export function BlockchainExplorer() {
  const [records, setRecords] = useState<BlockchainRecord[]>([])
  const [stats, setStats] = useState<BlockchainStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchBlockchainData()
  }, [])

  const fetchBlockchainData = async () => {
    try {
      const response = await fetch("/api/blockchain/history")
      if (!response.ok) {
        throw new Error("Failed to fetch blockchain data")
      }

      const data = await response.json()
      setRecords(data.history)
      setStats(data.stats)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const filteredRecords = records.filter(
    (record) =>
      record.block_hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.transaction_hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.land_titles.title_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.land_titles.property_address.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const truncateHash = (hash: string, length = 10) => {
    return `${hash.slice(0, length)}...${hash.slice(-6)}`
  }

  const getVerificationStatusColor = (status: string) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-800"
      case "suspicious":
        return "bg-yellow-100 text-yellow-800"
      case "fraudulent":
        return "bg-red-100 text-red-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-slate-500 mr-2" />
        <span className="text-slate-600">Loading blockchain records...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {/* Network Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Link className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium">Total Blocks</span>
              </div>
              <div className="text-2xl font-bold">{stats.totalBlocks.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium">Transactions</span>
              </div>
              <div className="text-2xl font-bold">{stats.totalTransactions.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium">Block Time</span>
              </div>
              <div className="text-2xl font-bold">{stats.averageBlockTime}s</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium">Network Status</span>
              </div>
              <div className="text-lg font-bold text-green-600">Active</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by block hash, transaction hash, or title number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Button onClick={fetchBlockchainData} variant="outline">
          <Shield className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Blockchain Records */}
      <div className="space-y-4">
        {filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Shield className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No blockchain records found</p>
          </div>
        ) : (
          filteredRecords.map((record) => (
            <Card key={record.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Link className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Block #{record.block_number}</CardTitle>
                      <CardDescription>{record.land_titles.title_number}</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Confirmed
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedRecord(expandedRecord === record.id ? null : record.id)}
                    >
                      {expandedRecord === record.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="text-sm font-medium text-slate-700 mb-1">Property Address</div>
                    <div className="text-sm text-slate-600">{record.land_titles.property_address}</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-700 mb-1">Timestamp</div>
                    <div className="text-sm text-slate-600">
                      {formatDistanceToNow(new Date(record.timestamp), { addSuffix: true })}
                    </div>
                  </div>
                </div>

                {/* Hash Info */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">Block Hash:</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-slate-100 px-2 py-1 rounded">{truncateHash(record.block_hash)}</code>
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(record.block_hash)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">Transaction Hash:</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-slate-100 px-2 py-1 rounded">
                        {truncateHash(record.transaction_hash)}
                      </code>
                      <Button variant="ghost" size="sm" onClick={() => copyToClipboard(record.transaction_hash)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Verification Status */}
                {record.verification_data && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-sm font-medium text-slate-700">Verification Status:</span>
                    <Badge className={getVerificationStatusColor(record.verification_data.verification_status)}>
                      {record.verification_data.verification_status}
                    </Badge>
                    {record.verification_data.fraud_risk_score && (
                      <span className="text-sm text-slate-600">
                        Risk: {record.verification_data.fraud_risk_score.toFixed(1)}%
                      </span>
                    )}
                  </div>
                )}

                {/* Expanded Details */}
                {expandedRecord === record.id && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-4">
                      {/* Technical Details */}
                      <div>
                        <h4 className="font-medium text-slate-900 mb-3">Technical Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-slate-700">Merkle Root:</span>
                            <code className="block text-xs bg-slate-100 p-2 rounded mt-1 break-all">
                              {record.merkle_root}
                            </code>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Previous Block:</span>
                            <code className="block text-xs bg-slate-100 p-2 rounded mt-1 break-all">
                              {record.previous_block_hash || "Genesis Block"}
                            </code>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Gas Used:</span>
                            <span className="block mt-1">{record.gas_used.toLocaleString()}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Digital Signature:</span>
                            <code className="block text-xs bg-slate-100 p-2 rounded mt-1 break-all">
                              {truncateHash(record.digital_signature, 20)}
                            </code>
                          </div>
                        </div>
                      </div>

                      {/* Transactions */}
                      {record.blockchain_transactions && record.blockchain_transactions.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-900 mb-3">Transactions</h4>
                          <div className="space-y-2">
                            {record.blockchain_transactions.map((tx) => (
                              <div key={tx.id} className="border rounded-lg p-3 bg-slate-50">
                                <div className="flex items-center justify-between mb-2">
                                  <Badge variant="outline">{tx.transaction_type.replace("_", " ")}</Badge>
                                  <span className="text-sm text-slate-600">Fee: {tx.transaction_fee} ETH</span>
                                </div>
                                <div className="text-xs space-y-1">
                                  <div>
                                    <span className="font-medium">From:</span> {truncateHash(tx.from_address)}
                                  </div>
                                  <div>
                                    <span className="font-medium">To:</span> {truncateHash(tx.to_address)}
                                  </div>
                                  <div>
                                    <span className="font-medium">Data Hash:</span> {truncateHash(tx.data_hash)}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Verification Data */}
                      {record.verification_data && (
                        <div>
                          <h4 className="font-medium text-slate-900 mb-3">Verification Results</h4>
                          <div className="bg-slate-50 p-4 rounded-lg">
                            <pre className="text-xs text-slate-700 whitespace-pre-wrap">
                              {JSON.stringify(record.verification_data, null, 2)}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

import { Suspense } from "react"
import { DocumentUpload } from "@/components/documents/document-upload"
import { DocumentList } from "@/components/documents/document-list"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, FileText, Shield, Zap } from "lucide-react"

export default function UploadPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Document Upload & Verification</h1>
        <p className="text-slate-600 mt-2">
          Upload your land title documents for AI-powered verification and OCR processing
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg">Secure Upload</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Upload PDFs, images, and scanned documents with enterprise-grade security</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              <CardTitle className="text-lg">OCR Processing</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>Advanced optical character recognition extracts text with high accuracy</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-600" />
              <CardTitle className="text-lg">AI Verification</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Machine learning algorithms verify document authenticity and extract key data
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Upload Documents
          </CardTitle>
          <CardDescription>
            Drag and drop your files or click to browse. Supported formats: PDF, JPEG, PNG, TIFF (max 10MB)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DocumentUpload />
        </CardContent>
      </Card>

      {/* Document List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Documents</CardTitle>
          <CardDescription>View and manage your uploaded documents and their processing status</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="text-center py-8">Loading documents...</div>}>
            <DocumentList />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  )
}

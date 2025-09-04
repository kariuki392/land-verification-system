"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileText, AlertCircle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface UploadedFile {
  id: string
  name: string
  size: number
  status: "uploading" | "processing" | "completed" | "error"
  progress: number
  error?: string
}

export function DocumentUpload() {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [documentType, setDocumentType] = useState<string>("")

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!documentType) {
        alert("Please select a document type first")
        return
      }

      for (const file of acceptedFiles) {
        const fileId = Math.random().toString(36).substr(2, 9)

        // Add file to state with uploading status
        setFiles((prev) => [
          ...prev,
          {
            id: fileId,
            name: file.name,
            size: file.size,
            status: "uploading",
            progress: 0,
          },
        ])

        try {
          // Create form data
          const formData = new FormData()
          formData.append("file", file)
          formData.append("documentType", documentType)

          // Upload file
          const response = await fetch("/api/upload-document", {
            method: "POST",
            body: formData,
          })

          if (!response.ok) {
            const error = await response.json()
            throw new Error(error.error || "Upload failed")
          }

          const result = await response.json()

          // Update file status to processing
          setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "processing", progress: 100 } : f)))

          // Simulate processing completion after delay
          setTimeout(() => {
            setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, status: "completed" } : f)))
          }, 5000)
        } catch (error) {
          console.error("Upload error:", error)
          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileId
                ? { ...f, status: "error", error: error instanceof Error ? error.message : "Upload failed" }
                : f,
            ),
          )
        }
      }
    },
    [documentType],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/tiff": [".tiff", ".tif"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: true,
  })

  const removeFile = (fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId))
  }

  return (
    <div className="space-y-6">
      {/* Document Type Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700">Document Type</label>
        <Select value={documentType} onValueChange={setDocumentType}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select document type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title_deed">Title Deed</SelectItem>
            <SelectItem value="survey_map">Survey Map</SelectItem>
            <SelectItem value="tax_record">Tax Record</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
          isDragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 hover:border-slate-400",
          !documentType && "opacity-50 cursor-not-allowed",
        )}
      >
        <input {...getInputProps()} disabled={!documentType} />
        <Upload className="h-12 w-12 text-slate-400 mx-auto mb-4" />
        {isDragActive ? (
          <p className="text-blue-600 font-medium">Drop the files here...</p>
        ) : (
          <div>
            <p className="text-slate-600 font-medium mb-2">Drag & drop files here, or click to select</p>
            <p className="text-sm text-slate-500">PDF, JPEG, PNG, TIFF up to 10MB each</p>
          </div>
        )}
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium text-slate-900">Uploaded Files</h3>
          {files.map((file) => (
            <div key={file.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-slate-500" />
                  <div>
                    <p className="font-medium text-slate-900">{file.name}</p>
                    <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {file.status === "uploading" && (
                    <div className="flex items-center gap-2 text-blue-600">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" />
                      <span className="text-sm">Uploading...</span>
                    </div>
                  )}
                  {file.status === "processing" && (
                    <div className="flex items-center gap-2 text-orange-600">
                      <div className="animate-spin h-4 w-4 border-2 border-orange-600 border-t-transparent rounded-full" />
                      <span className="text-sm">Processing...</span>
                    </div>
                  )}
                  {file.status === "completed" && (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                  {file.status === "error" && (
                    <div className="flex items-center gap-2 text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm">Error</span>
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(file.id)}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    Remove
                  </Button>
                </div>
              </div>

              {file.status === "uploading" && <Progress value={file.progress} className="h-2" />}

              {file.error && (
                <Alert className="mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{file.error}</AlertDescription>
                </Alert>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

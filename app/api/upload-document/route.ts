import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()

    // Check authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const documentType = formData.get("documentType") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/tiff"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          error: "Invalid file type. Please upload PDF, JPEG, PNG, or TIFF files.",
        },
        { status: 400 },
      )
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        {
          error: "File too large. Maximum size is 10MB.",
        },
        { status: 400 },
      )
    }

    // Generate unique filename
    const timestamp = Date.now()
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
    const uniqueFilename = `${user.id}/${timestamp}_${sanitizedName}`

    // Upload to Vercel Blob
    const blob = await put(uniqueFilename, file, {
      access: "public",
    })

    // Save document record to database
    const { data: document, error: dbError } = await supabase
      .from("documents")
      .insert({
        user_id: user.id,
        filename: uniqueFilename,
        original_filename: file.name,
        file_url: blob.url,
        file_size: file.size,
        file_type: file.type,
        document_type: documentType || "other",
        processing_status: "pending",
      })
      .select()
      .single()

    if (dbError) {
      console.error("Database error:", dbError)
      return NextResponse.json({ error: "Failed to save document record" }, { status: 500 })
    }

    // Trigger OCR processing (simulate for now)
    setTimeout(async () => {
      await processOCR(document.id, blob.url, file.type)
    }, 1000)

    return NextResponse.json({
      id: document.id,
      url: blob.url,
      filename: file.name,
      size: file.size,
      type: file.type,
      documentType: documentType,
      status: "pending",
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

// Simulate OCR processing
async function processOCR(documentId: string, fileUrl: string, fileType: string) {
  const supabase = createClient()

  try {
    // Update status to processing
    await supabase.from("documents").update({ processing_status: "processing" }).eq("id", documentId)

    // Simulate OCR processing delay
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Simulate extracted text based on document type
    const mockOCRText = generateMockOCRText(fileType)
    const confidence = Math.random() * 20 + 80 // 80-100% confidence

    // Update with OCR results
    await supabase
      .from("documents")
      .update({
        ocr_text: mockOCRText,
        ocr_confidence: confidence,
        processing_status: "completed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", documentId)
  } catch (error) {
    console.error("OCR processing error:", error)
    // Update status to failed
    await supabase.from("documents").update({ processing_status: "failed" }).eq("id", documentId)
  }
}

function generateMockOCRText(fileType: string): string {
  const mockTexts = [
    "DEED OF CONVEYANCE\n\nProperty Address: 123 Main Street, Springfield, IL 62701\nLegal Description: Lot 15, Block 3, Springfield Subdivision\nGrantor: John Smith\nGrantee: Jane Doe\nDate: March 15, 2024\nNotary: Sarah Johnson\nRecording Number: 2024-001234",
    "SURVEY CERTIFICATE\n\nProperty: 456 Oak Avenue, Springfield, IL 62702\nSurveyor: ABC Land Surveying\nDate: February 28, 2024\nLot Size: 0.25 acres\nBoundaries: North 100ft, South 100ft, East 109ft, West 109ft\nEasements: 10ft utility easement along rear property line",
    "TAX ASSESSMENT RECORD\n\nParcel ID: 123-456-789\nOwner: Robert Johnson\nProperty Address: 789 Pine Street, Springfield, IL 62703\nAssessed Value: $185,000\nTax Year: 2024\nTax Amount: $3,700\nPaid Status: Current",
  ]

  return mockTexts[Math.floor(Math.random() * mockTexts.length)]
}

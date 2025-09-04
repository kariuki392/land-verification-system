import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)

    const search = searchParams.get("search")
    const county = searchParams.get("county")
    const state = searchParams.get("state")
    const status = searchParams.get("status")
    const propertyType = searchParams.get("propertyType")
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    let query = supabase
      .from("land_titles")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    // Apply filters
    if (search) {
      query = query.or(
        `title_number.ilike.%${search}%,property_address.ilike.%${search}%,current_owner.ilike.%${search}%`,
      )
    }

    if (county) {
      query = query.eq("county", county)
    }

    if (state) {
      query = query.eq("state", state)
    }

    if (status) {
      query = query.eq("status", status)
    }

    if (propertyType) {
      query = query.eq("property_type", propertyType)
    }

    const { data: titles, error, count } = await query

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch land titles" }, { status: 500 })
    }

    return NextResponse.json({
      titles,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()

    // Check authentication and admin role
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user is admin
    const { data: profile } = await supabase.from("user_profiles").select("role").eq("user_id", user.id).single()

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const titleData = await request.json()

    const { data: title, error } = await supabase.from("land_titles").insert(titleData).select().single()

    if (error) {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to create land title" }, { status: 500 })
    }

    return NextResponse.json({ title }, { status: 201 })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

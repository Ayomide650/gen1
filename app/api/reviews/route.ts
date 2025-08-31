import { type NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceName = searchParams.get("device")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    let query = supabase
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1)

    if (deviceName) {
      query = query.eq("device_name", deviceName)
    }

    const { data: reviews, error } = await query

    if (error) {
      console.error("Error fetching reviews:", error)
      return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 })
    }

    return NextResponse.json({ reviews: reviews || [] })
  } catch (error) {
    console.error("Error in reviews API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, username, deviceName, rating, comment } = body

    // Validate required fields
    if (!userId || !username || !deviceName || !rating) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    // Use the RPC function to insert the review
    const { data, error } = await supabase.rpc("insert_review", {
      p_user_id: userId,
      p_username: username,
      p_device_name: deviceName,
      p_rating: rating,
      p_comment: comment || null,
    })

    if (error) {
      console.error("Error submitting review:", error)
      return NextResponse.json({ error: "Failed to submit review" }, { status: 500 })
    }

    if (data && data.success) {
      return NextResponse.json({
        success: true,
        message: "Review submitted successfully",
        reviewId: data.review_id,
      })
    } else {
      return NextResponse.json({ error: data?.error || "Failed to submit review" }, { status: 400 })
    }
  } catch (error) {
    console.error("Error in reviews POST API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

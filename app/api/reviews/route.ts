import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const rating = (body as { rating?: unknown } | null)?.rating;
  const comment = (body as { comment?: unknown } | null)?.comment;
  const restaurantId = (body as { restaurantId?: unknown } | null)?.restaurantId;

  if (!Number.isInteger(rating) || typeof rating !== "number" || rating < 1 || rating > 5) {
    return NextResponse.json(
      { error: "rating must be an integer from 1 to 5." },
      { status: 400 }
    );
  }

  if (typeof comment !== "string" || comment.trim().length === 0) {
    return NextResponse.json(
      { error: "comment must be a non-empty string." },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(restaurantId) ||
    typeof restaurantId !== "number" ||
    restaurantId < 1
  ) {
    return NextResponse.json(
      { error: "restaurantId must be a valid restaurant id." },
      { status: 400 }
    );
  }

  const existing = await sql.query(
    "SELECT id FROM restaurants WHERE id = $1",
    [restaurantId]
  );

  if (existing.length === 0) {
    return NextResponse.json(
      { error: "Restaurant not found." },
      { status: 400 }
    );
  }

  const inserted = await sql.query(
    "INSERT INTO reviews (restaurant_id, rating, comment) VALUES ($1, $2, $3) RETURNING id",
    [restaurantId, rating, comment.trim()]
  );

  const reviewId = inserted[0].id;

  return NextResponse.json({ success: true, reviewId }, { status: 201 });
}

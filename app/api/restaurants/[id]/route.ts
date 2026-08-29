import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

type Params = { id: string };

export async function GET(_request: Request, context: { params: Promise<Params> }) {
  const { id: idParam } = await context.params;
  const restaurantId = Number(idParam);

  if (!Number.isInteger(restaurantId) || restaurantId < 1) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const restaurant = await sql.query(
    "SELECT id, name, cuisine, area FROM restaurants WHERE id = $1",
    [restaurantId]
  );

  if (restaurant.length === 0) {
    return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });
  }

  const aggregate = await sql.query(
    "SELECT COUNT(*) AS total, ROUND(AVG(rating)::numeric, 1)::float AS avg FROM reviews WHERE restaurant_id = $1",
    [restaurantId]
  );

  const totalReviews = Number(aggregate[0].total);
  const averageRating = aggregate[0].avg;

  const latestRows = await sql.query(
    "SELECT id, rating, comment, created_at FROM reviews WHERE restaurant_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1",
    [restaurantId]
  );

  const latestRow = latestRows.length > 0 ? latestRows[0] : null;

  let latestReview = null;
  if (latestRow) {
    latestReview = {
      id: latestRow.id,
      rating: latestRow.rating,
      comment: latestRow.comment,
      createdAt: latestRow.created_at,
    };
  }

  let reviews: { id: number; rating: number; comment: string; createdAt: unknown }[] = [];

  if (latestRow) {
    const otherRows = await sql.query(
      "SELECT id, rating, comment, created_at FROM reviews WHERE restaurant_id = $1 AND id != $2 ORDER BY created_at DESC, id DESC",
      [restaurantId, latestRow.id]
    );

    reviews = otherRows.map((row) => ({
      id: row.id,
      rating: row.rating,
      comment: row.comment,
      createdAt: row.created_at,
    }));
  }

  return NextResponse.json({
    name: restaurant[0].name,
    cuisine: restaurant[0].cuisine,
    area: restaurant[0].area,
    averageRating,
    totalReviews,
    latestReview,
    reviews,
  });
}

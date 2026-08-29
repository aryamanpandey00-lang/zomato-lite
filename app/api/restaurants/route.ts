import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") ?? "").trim();

  const rows = await sql.query(
    `SELECT r.id, r.name, r.cuisine, r.area,
            COUNT(rev.id) AS total_reviews,
            ROUND(AVG(rev.rating)::numeric, 1)::float AS average_rating
     FROM restaurants r
     LEFT JOIN reviews rev ON rev.restaurant_id = r.id
     ${search ? "WHERE r.name ILIKE $1 OR r.cuisine ILIKE $1 OR r.area ILIKE $1" : ""}
     GROUP BY r.id, r.name, r.cuisine, r.area
     ORDER BY r.name ASC`,
    search ? [`%${search}%`] : []
  );

  const restaurants = rows.map((row) => ({
    id: row.id,
    name: row.name,
    cuisine: row.cuisine,
    area: row.area,
    totalReviews: Number(row.total_reviews),
    averageRating: row.average_rating,
  }));

  return NextResponse.json({ restaurants });
}

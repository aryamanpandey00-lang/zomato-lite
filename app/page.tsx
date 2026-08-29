"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  totalReviews: number;
  averageRating: number | null;
};

type ListResponse = { restaurants: Restaurant[] };

export default function Home() {
  const [search, setSearch] = useState("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const query = search.trim();
        const url = query
          ? `/api/restaurants?search=${encodeURIComponent(query)}`
          : "/api/restaurants";
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data: ListResponse = await res.json();
        if (!cancelled) {
          setRestaurants(data.restaurants);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load restaurants.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [search]);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Zomato Lite</h1>
        <p className="mt-1 text-neutral-500">Discover restaurants near you</p>
        <label htmlFor="search" className="sr-only">
          Search restaurants
        </label>
        <input
          id="search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, cuisine, or area…"
          className="mt-4 w-full max-w-md rounded-lg border border-neutral-300 p-2.5 text-sm"
        />
      </header>

      {loading && <p className="text-neutral-500">Loading restaurants…</p>}

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && restaurants.length === 0 && (
        <p className="text-neutral-500">
          No restaurants found for &ldquo;{search.trim()}&rdquo;.
        </p>
      )}

      {!loading && !error && restaurants.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <li
              key={restaurant.id}
              className="rounded-xl border border-neutral-200 p-5 shadow-sm transition hover:border-neutral-300 hover:shadow-md"
            >
              <Link href={`/restaurants/${restaurant.id}`} className="block">
                <h2 className="text-lg font-semibold">{restaurant.name}</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  {restaurant.cuisine} · {restaurant.area}
                </p>
                <div className="mt-4 flex items-center gap-2 text-sm">
                  <span className="inline-flex items-center rounded bg-green-600 px-2 py-0.5 font-semibold text-white">
                    {restaurant.averageRating !== null
                      ? restaurant.averageRating
                      : "N/A"}
                  </span>
                  <span className="text-neutral-500">
                    {restaurant.totalReviews}{" "}
                    {restaurant.totalReviews === 1 ? "review" : "reviews"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

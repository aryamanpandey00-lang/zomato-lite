"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type RestaurantDetail = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

type ReviewFormProps = {
  restaurantId: number;
  onSubmitted: () => void;
};

function ReviewForm({ restaurantId, onSubmitted }: ReviewFormProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(false);

    if (rating === null || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError("Please select a rating from 1 to 5.");
      return;
    }

    if (comment.trim().length === 0) {
      setError("Please write a comment.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim(), restaurantId }),
      });

      if (!res.ok) {
        let message = `Submission failed with status ${res.status}.`;
        try {
          const data = await res.json();
          if (data && typeof data.error === "string") {
            message = data.error;
          }
        } catch {
          // ignore parse errors, keep default message
        }
        setError(message);
        return;
      }

      setRating(null);
      setComment("");
      setSuccess(true);
      onSubmitted();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to submit review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mb-8 rounded-xl border border-neutral-200 p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
        Write a review
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="rating">
            Rating
          </label>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                onClick={() => setRating(value)}
                className={`h-10 w-10 rounded-lg border text-sm font-semibold transition ${
                  rating === value
                    ? "border-green-600 bg-green-600 text-white"
                    : "border-neutral-300 text-neutral-700 hover:border-neutral-400"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="comment">
            Comment
          </label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Share your experience…"
            className="w-full rounded-lg border border-neutral-300 p-2.5 text-sm"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-700">
            Review submitted successfully!
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit review"}
        </button>
      </form>
    </section>
  );
}

export default function RestaurantDetailPage() {
  const params = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<RestaurantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const restaurantId = Number(params.id);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/restaurants/${params.id}`);
      if (res.status === 404) {
        notFound();
        return;
      }
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data: RestaurantDetail = await res.json();
      setRestaurant(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load restaurant.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <p className="text-neutral-500">Loading restaurant…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </main>
    );
  }

  if (!restaurant) {
    return null;
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <Link
        href="/"
        className="mb-6 inline-block text-sm font-medium text-neutral-500 hover:text-neutral-900"
      >
        ← Back to restaurants
      </Link>

      <header className="mb-8">
        <h1 className="text-3xl font-bold">{restaurant.name}</h1>
        <p className="mt-1 text-neutral-600">
          {restaurant.cuisine} · {restaurant.area}
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm">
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
      </header>

      <ReviewForm restaurantId={restaurantId} onSubmitted={loadData} />

      {restaurant.latestReview && (
        <section className="mb-8 rounded-xl border border-neutral-200 p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Latest review
          </h2>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center rounded bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
              {restaurant.latestReview.rating} / 5
            </span>
            <span className="text-xs text-neutral-500">
              {formatDate(restaurant.latestReview.createdAt)}
            </span>
          </div>
          <p className="mt-2 text-neutral-800">
            {restaurant.latestReview.comment}
          </p>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-xl font-semibold">
          All reviews ({restaurant.totalReviews})
        </h2>
        {restaurant.reviews.length === 0 && !restaurant.latestReview ? (
          <p className="text-neutral-500">No reviews yet.</p>
        ) : (
          <ul className="space-y-4">
            {(restaurant.latestReview
              ? [restaurant.latestReview, ...restaurant.reviews]
              : restaurant.reviews
            ).map((review) => (
              <li
                key={review.id}
                className="rounded-xl border border-neutral-200 p-5"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
                    {review.rating} / 5
                  </span>
                  <span className="text-xs text-neutral-500">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-neutral-800">{review.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

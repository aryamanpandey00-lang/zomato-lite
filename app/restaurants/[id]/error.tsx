"use client";

import Link from "next/link";

export default function RestaurantError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
        <p className="font-medium">Something went wrong loading this restaurant.</p>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium"
          >
            Back to restaurants
          </Link>
        </div>
      </div>
    </main>
  );
}

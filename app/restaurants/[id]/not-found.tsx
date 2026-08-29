import Link from "next/link";

export default function RestaurantNotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <div className="rounded-xl border border-neutral-200 p-8 text-center">
        <h1 className="text-2xl font-bold">Restaurant not found</h1>
        <p className="mt-2 text-neutral-600">
          The restaurant you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
        >
          Back to restaurants
        </Link>
      </div>
    </main>
  );
}

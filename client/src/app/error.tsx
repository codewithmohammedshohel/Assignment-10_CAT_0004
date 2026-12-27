"use client";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-shell py-20 text-center">
      <h2 className="text-2xl font-bold">Something went wrong</h2>
      <p className="text-neutral/60 mt-2">{error.message || "An unexpected error occurred."}</p>
      <button className="btn btn-brand mt-5" onClick={reset}>Try again</button>
    </div>
  );
}

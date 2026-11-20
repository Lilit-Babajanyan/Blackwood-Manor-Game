"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="loading">
      <h1>The case could not be opened.</h1>
      <button onClick={reset}>Try again</button>
    </main>
  );
}

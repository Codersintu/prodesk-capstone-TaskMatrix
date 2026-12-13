"use client";

export default function WorkspaceError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {  

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080610] px-5 text-white">
      <section
        role="alert"
        className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/4 p-8 text-center shadow-2xl shadow-black/30"
      >
        <h1 className="text-2xl font-semibold">We couldn&apos;t load your workspace</h1>
        <p className="mt-3 leading-6 text-white/60">
          The workspace service may be temporarily unavailable or there may be a
          connection issue. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 cursor-pointer rounded-xl bg-violet-600 px-5 py-3 font-medium transition hover:bg-violet-500"
        >
          Try again
        </button>
      </section>
    </main>
  );
}

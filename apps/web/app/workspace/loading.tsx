export default function WorkspaceLoading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-[#080610] px-5 text-white"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-4 border-white/15 border-t-violet-400"
        />
        <div>
          <p className="font-medium">Loading your workspace</p>
          <p className="mt-1 text-sm text-white/60">
            Checking your workspace details. This may take a moment.
          </p>
        </div>
      </div>
    </main>
  );
}

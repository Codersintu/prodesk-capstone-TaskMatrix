export default function DangerZone() {
  return (
    <section
      aria-labelledby="danger-zone-heading"
      className="mt-4 rounded-md border border-red-950 bg-[#0b0b0b] px-4 sm:px-5"
    >
      <header className="py-3">
        <h2
          id="danger-zone-heading"
          className="text-sm font-semibold text-red-400"
        >
          Danger zone
        </h2>
        <p className="mt-1 text-[10px] text-[#929292]">
          These actions are permanent in a real app. Take a moment before you
          confirm.
        </p>
      </header>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[10px] font-medium text-white">
            Transfer ownership
          </h3>
          <p className="mt-0.5 text-[9px] text-[#929292]">
            Hand this workspace over to another member.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-md border border-[#252525] px-3 py-1.5 text-[9px] font-medium text-white transition hover:bg-[#151515]"
        >
          Transfer Ownership
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[10px] font-medium text-white">Leave workspace</h3>
          <p className="mt-0.5 text-[9px] text-[#929292]">
            You&apos;ll lose access to this workspace&apos;s projects and tasks.
          </p>
          <p className="mt-0.5 text-[9px] text-[#929292]">
            Owners can&apos;t leave. Transfer ownership first.
          </p>
        </div>
        <button
          type="button"
          disabled
          className="shrink-0 cursor-not-allowed rounded-md border border-[#202020] px-3 py-1.5 text-[9px] font-medium text-[#555]"
        >
          Leave Workspace
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#242424] py-3">
        <div className="min-w-0">
          <h3 className="text-[10px] font-medium text-white">Delete workspace</h3>
          <p className="mt-0.5 text-[9px] text-[#929292]">
            Permanently remove this workspace with all of its projects, tasks,
            and members.
          </p>
        </div>
        <button
          type="button"
          className="shrink-0 rounded-md bg-red-600 px-3 py-1.5 text-[9px] font-medium text-white transition hover:bg-red-500"
        >
          Delete Workspace
        </button>
      </div>
    </section>
  );
}

type RadioOptionProps = {
  name: string;
  value: string;
  title: string;
  description?: string;
  defaultChecked?: boolean;
};

function RadioOption({
  name,
  value,
  title,
  description,
  defaultChecked = false,
}: RadioOptionProps) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded-md border border-[#222] bg-[#090909] px-3 py-2 transition has-[:checked]:border-[#7057ef] has-[:checked]:bg-[#151222]">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-3 w-3 accent-[#806af4]"
      />
      <span className="min-w-0">
        <span className="block text-[10px] font-medium text-white">{title}</span>
        {description && (
          <span className="mt-0.5 block text-[9px] text-[#929292]">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export default function MembersPage() {
  return (
    <form className="space-y-3 py-4 text-white">
      <section
        aria-labelledby="default-role-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2 id="default-role-heading" className="text-sm font-semibold">
          Default role
        </h2>
        <p className="mt-1 text-[10px] text-[#929292]">
          The role pre-selected when you invite someone to this workspace.
        </p>
        <label
          htmlFor="default-member-role"
          className="mt-2 block text-[9px] text-[#a3a3a3]"
        >
          Role for new members
        </label>
        <select
          id="default-member-role"
          defaultValue="MEMBER"
          className="mt-1 block w-full rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[10px] text-white outline-none focus:border-[#7057ef] sm:w-48"
        >
          <option value="MEMBER">Member</option>
          <option value="ADMIN">Admin</option>
        </select>
      </section>

      <section
        aria-labelledby="project-permissions-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2 id="project-permissions-heading" className="text-sm font-semibold">
          Who can create projects
        </h2>
        <div className="mt-2 space-y-1">
          <RadioOption
            name="project-permissions"
            value="everyone"
            title="Everyone"
            description="All workspace members can create projects."
            defaultChecked
          />
          <RadioOption
            name="project-permissions"
            value="admins"
            title="Owner and Admins only"
            description="Members can only work on projects they're added to."
          />
        </div>
      </section>

      <section
        aria-labelledby="invitation-permissions-heading"
        className="rounded-md border border-[#222] bg-[#0b0b0b] p-4 sm:p-5"
      >
        <h2
          id="invitation-permissions-heading"
          className="text-sm font-semibold"
        >
          Who can invite members
        </h2>
        <div className="mt-2 space-y-1">
          <RadioOption
            name="invitation-permissions"
            value="everyone"
            title="Everyone"
            description="Any member can send invitations."
          />
          <RadioOption
            name="invitation-permissions"
            value="admins"
            title="Owner and Admins only"
          />
          <RadioOption
            name="invitation-permissions"
            value="owner"
            title="Owner only"
            defaultChecked
          />
        </div>
      </section>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          className="rounded-md bg-[#7057ef] px-3 py-2 text-[10px] font-medium text-white transition hover:bg-[#806af4]"
        >
          Save Changes
        </button>
        <button
          type="button"
          className="rounded-md border border-[#252525] bg-[#090909] px-3 py-2 text-[10px] font-medium text-white transition hover:bg-[#151515]"
        >
          Reset
        </button>
      </div>
    </form>
  );
}

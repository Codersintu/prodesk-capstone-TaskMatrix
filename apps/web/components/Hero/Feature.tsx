import {
  Activity,
  Bell,
  FolderKanban,
  LayoutGrid,
  ListTodo,
  UsersRound,
} from "lucide-react";
import FeatureCard from "./FeatureCard";

const features = [
  {
    icon: <LayoutGrid className="h-7 w-7" />,
    title: "Workspaces",
    description:
      "Keep every team or client in its own workspace and switch between them in one click.",
  },
  {
    icon: <FolderKanban className="h-7 w-7" />,
    title: "Projects",
    description:
      "Organize related work into projects and keep everyone aligned on what matters.",
  },
  {
    icon: <ListTodo className="h-7 w-7" />,
    title: "Task management",
    description:
      "Create, assign, and track tasks so your team always knows what needs to happen next.",
  },
  {
    icon: <UsersRound className="h-7 w-7" />,
    title: "Team collaboration",
    description:
      "Bring your team together with shared projects, clear ownership, and simple invitations.",
  },
  {
    icon: <Bell className="h-7 w-7" />,
    title: "Notifications",
    description:
      "Stay up to date on the task and project changes that need your attention.",
  },
  {
    icon: <Activity className="h-7 w-7" />,
    title: "Activity feed",
    description:
      "See recent updates across your workspaces and follow progress as it happens.",
  },
];

const includeTaskFeatures = [
  "My tasks",
  "Invitations",
  "Search",
  "Notification",
  "Activity feed",
  "Permissions",
];

export default function Feature() {
  return (
    <section
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-6xl px-6 py-24"
    >
      <div className="mb-14 text-center">
        <h1
          id="features-heading"
          className="text-3xl font-semibold tracking-tight text-white md:text-4xl"
        >
          Simple tools, built around how teams work
        </h1>
        <p className="mt-4 text-base text-[#a6a3ad] md:text-lg">
          No clutter and no learning curve. Just the features you&apos;ll use
          every day.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-center gap-3">
        <h2 className="mr-2 text-sm font-medium text-[#a6a3ad]">
          Also included:
        </h2>
        {includeTaskFeatures.map((feature) => (
          <span
            key={feature}
            className="rounded-full border border-[#292630] bg-[#0d0b13] px-4 py-2 text-sm text-[#d0cdd6]"
          >
            {feature}
          </span>
        ))}
      </div>
    </section>
  );
}
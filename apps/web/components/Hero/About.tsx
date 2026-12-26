"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Eye, Sparkles, UsersRound } from "lucide-react";
import type { LandingSection } from "../Navbar";

type AboutProps = {
  onSectionChange: (section: LandingSection) => void;
};

const principles = [
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: "Simplicity first",
    description:
      "Every feature has to earn its place. If it adds clutter, we leave it out.",
  },
  {
    icon: <UsersRound className="h-5 w-5" />,
    title: "Built for teams",
    description:
      "Work is a team effort, so sharing, assigning, and discussing are built into the core.",
  },
  {
    icon: <Eye className="h-5 w-5" />,
    title: "Clear by default",
    description:
      "Anyone should be able to open a project and understand what’s happening in seconds.",
  },
];

const team = [
  { initials: "SK", name: "Sintu Mahto", role: "Founder" },
  { initials: "TK", name: "Tripti Kashyap", role: "Engineering" },
  { initials: "ST", name: "Shiwani Tomar", role: "Design" },
  { initials: "AA", name: "Ankit Anand", role: "Product" },
];

const buttonClassName =
  "inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-2.5 text-sm transition hover:border-violet-300/60 hover:text-violet-200";

export default function About({ onSectionChange }: AboutProps) {
  const { data: session } = useSession();
  const getStartedHref = session ? "/workspace" : "/signin";

  return (
    <>
      <section
        aria-labelledby="about-heading"
        className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-20 pt-12 text-white"
      >
        <header className="mx-auto max-w-2xl text-center">
          <h1
            id="about-heading"
            className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl"
          >
            Work made simple
            <br />
            for every team
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#aaa6b4] md:text-base">
            We&apos;re building TaskMatrix to make project management feel
            clear and calm, not complicated.
          </p>
        </header>

        <section className="mt-16 grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="text-2xl font-semibold">Our story</h2>
            <p className="mt-4 text-sm leading-relaxed text-[#aaa6b4]">
              TaskMatrix started with a simple frustration: most project tools
              try to do everything, and end up being hard to use. Teams spend
              more time managing the tool than managing the work.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#aaa6b4]">
              So we focused on the essentials: workspaces, projects, tasks and
              the people behind them. A clean board, clear ownership and a
              place to talk about the work, with nothing standing in the way.
            </p>
          </div>
          <div className="rounded-xl border border-[#292630] bg-[#0d0b13] p-6 md:p-7">
            <p className="text-xs font-medium uppercase tracking-wide text-violet-300">
              Our mission
            </p>
            <p className="mt-3 text-xl font-semibold leading-snug">
              Help teams spend less time organizing work and more time doing it.
            </p>
          </div>
        </section>

        <section
          aria-label="TaskMatrix at a glance"
          className="mt-16 grid overflow-hidden rounded-xl border border-[#292630] bg-[#0b0910] sm:grid-cols-3"
        >
          <div className="px-5 py-6 text-center sm:border-r sm:border-[#292630]">
            <p className="text-4xl font-semibold text-violet-300">3</p>
            <p className="mt-2 text-xs text-[#aaa6b4]">
              board columns: Todo, In Progress, Done
            </p>
          </div>
          <div className="px-5 py-6 text-center sm:border-r sm:border-[#292630]">
            <p className="text-4xl font-semibold text-violet-300">3</p>
            <p className="mt-2 text-xs text-[#aaa6b4]">
              member roles: Owner, Admin, Member
            </p>
          </div>
          <div className="px-5 py-6 text-center">
            <p className="text-4xl font-semibold text-violet-300">1</p>
            <p className="mt-2 text-xs text-[#aaa6b4]">
              simple workflow from idea to done
            </p>
          </div>
        </section>

        <section className="mt-20">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              What we believe
            </h2>
            <p className="mt-3 text-sm text-[#aaa6b4]">
              The ideas that shape every decision we make.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {principles.map((principle) => (
              <article
                key={principle.title}
                className="rounded-xl border border-[#292630] bg-[#0d0b13] p-5"
              >
                <div
                  aria-hidden="true"
                  className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[#211b43] text-violet-300"
                >
                  {principle.icon}
                </div>
                <h3 className="font-semibold">{principle.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#aaa6b4]">
                  {principle.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-20">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight">
              Meet the team
            </h2>
            <p className="mt-3 text-sm text-[#aaa6b4]">
              A small team focused on making work feel lighter.
            </p>
          </div>
          <div className="mx-auto mt-8 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <article
                key={member.initials}
                className="rounded-xl border border-[#292630] bg-[#0d0b13] px-4 py-5 text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-linear-to-br from-[#7558f5] to-[#302080] text-sm font-semibold">
                  {member.initials}
                </div>
                <h3 className="mt-3 text-sm font-semibold">{member.name}</h3>
                <p className="mt-1 text-xs text-[#aaa6b4]">{member.role}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14 rounded-2xl border border-[#292630] bg-[radial-gradient(ellipse_at_top,#302064_0%,#110c24_48%,#0d0b13_100%)] px-6 py-12 text-center md:px-12">
          <h2 className="text-2xl font-semibold md:text-3xl">
            Want to try TaskMatrix with your team?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#c0bbcd]">
            Create a workspace in minutes and bring your projects, tasks and
            teammates together.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={getStartedHref}
              className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-[#32218d] px-5 py-2.5 text-sm font-medium transition hover:bg-[#4431b2]"
            >
              Get Started <span aria-hidden="true">→</span>
            </Link>
            <a href="mailto:" className={buttonClassName}>
              Contact us
            </a>
          </div>
        </section>
      </section>

      <footer className="relative z-10 border-t border-[#292630]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h2 className="font-semibold">TaskMatrix</h2>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#aaa6b4]">
              Simple project management for modern teams. Plan, assign and
              track work in one place.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold">Product</h3>
            <button
              type="button"
              onClick={() => onSectionChange("features")}
              className="mt-3 block text-xs text-[#aaa6b4] hover:text-white"
            >
              Features
            </button>
            <Link
              href={getStartedHref}
              className="mt-2 block text-xs text-[#aaa6b4] hover:text-white"
            >
              Get Started
            </Link>
          </div>
          <div>
            <h3 className="text-xs font-semibold">Company</h3>
            <button
              type="button"
              onClick={() => onSectionChange("about")}
              className="mt-3 block text-xs text-[#aaa6b4] hover:text-white"
            >
              About
            </button>
            <a
              href="mailto:"
              className="mt-2 block text-xs text-[#aaa6b4] hover:text-white"
            >
              Contact
            </a>
          </div>
          <div>
            <h3 className="text-xs font-semibold">Support</h3>
            <p className="mt-3 text-xs text-[#aaa6b4]">FAQ</p>
            <p className="mt-2 text-xs text-[#aaa6b4]">Get help</p>
          </div>
        </div>
        <div className="border-t border-[#292630]">
          <p className="mx-auto max-w-6xl px-6 py-4 text-xs text-[#777381]">
            © 2026 TaskMatrix. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}

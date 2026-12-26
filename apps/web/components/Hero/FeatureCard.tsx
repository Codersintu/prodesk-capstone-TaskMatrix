import type { ReactNode } from "react";

type FeatureCardProps = {
  icon: ReactNode;
  title: string;
  description: string;
};

export default function FeatureCard({
  icon,
  title,
  description,
}: FeatureCardProps) {
  return (
    <article className="h-full rounded-2xl border border-[#292630] bg-[#0d0b13] px-8 py-4">
      <div
        aria-hidden="true"
        className="mb-8 flex h-14 w-14 items-center justify-center rounded-xl bg-[#211b43] text-[#aaa0ff]"
      >
        {icon}
      </div>
      <h2 className="mb-3 text-xl font-semibold text-white">{title}</h2>
      <p className="leading-relaxed text-[#a6a3ad]">{description}</p>
    </article>
  );
}

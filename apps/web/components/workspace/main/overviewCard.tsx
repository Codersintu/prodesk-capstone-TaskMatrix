type OverviewCardProps = {
  title: string;
  value: number
};

export default function OverviewCard({ title, value}: OverviewCardProps) {
  return (
    <article className="rounded-md border border-[#222] bg-[#0b0b0b] p-3">
      <h2 className="text-xl font-normal text-[#b8b8b8]">{title}</h2>
      <p className="mt-1 text-2xl font-semibold leading-none text-white">{value}</p>
    </article>
  );
}


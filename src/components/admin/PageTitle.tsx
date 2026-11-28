export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h1 className="font-[family-name:var(--font-display)] text-3xl md:text-4xl">{children}</h1>
      {action}
    </div>
  );
}

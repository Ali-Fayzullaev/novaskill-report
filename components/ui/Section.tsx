type Props = {
  id: string;
  title: string;
  lead: React.ReactNode;
  children: React.ReactNode;
};

export function Section({ id, title, lead, children }: Props) {
  return (
    <section id={`${id}-section`} aria-labelledby={id} className="dashboard-section flex flex-col gap-6">
      <header className="max-w-[44rem]">
        <h2 id={id} className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-muted text-pretty">{lead}</p>
      </header>
      {children}
    </section>
  );
}

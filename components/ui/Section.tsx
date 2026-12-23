const sections = {
  growth: "01  /  Динамика обращений",
  speed: "02  /  Скорость ответа",
  funnel: "03  /  Воронка продаж",
  staffing: "04  /  Расчёт штата",
  recommendation: "05  /  План перехода",
};
type Props = {
  id: keyof typeof sections;
  title: string;
  lead: React.ReactNode;
  children: React.ReactNode;
  control?: React.ReactNode;
};

export function Section({ id, title, lead, children, control }: Props) {
  return (
    <section id={id + "-section"} aria-labelledby={id} className="chapter">
      <div className="wrap">
        <header className="section-head reveal">
          <div>
            <p className="eyebrow">{sections[id]}</p>
            <h2 id={id}>
              {title.split(" ").map((word, i) => (
                <span key={i} className="word" style={{ animationDelay: i * 48 + "ms" }}>
                  {word}{" "}
                </span>
              ))}
            </h2>
            <p className="lead">{lead}</p>
          </div>
          {control}
        </header>
        {children}
      </div>
    </section>
  );
}

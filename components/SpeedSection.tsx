import { ParticleFigure } from "./ParticleFigure";
import { Counter } from "./ui/Counter";
import { EveningScene } from "./EveningScene";
import { CONTRACTOR, EVENING, SPEED } from "@/lib/data";
import { num } from "@/lib/format";

const shares = [
  { value: SPEED.within15MinPct, label: "Ответ за 15 минут" },
  { value: SPEED.within3WorkHoursPct, label: "Ответ за 3 рабочих часа" },
  { value: SPEED.automationFirstPct, label: "Сначала отвечает только автоматика" },
];

export function SpeedSection() {
  return (
    <section id="speed-section" aria-labelledby="speed">
      <EveningScene />
      <div className="wrap">
        <div className="speed-grid reveal">
          <div className="evening">
            <div className="share-ring">
              <ParticleFigure scene="ring" />
              <svg viewBox="0 0 120 120" aria-hidden>
                <circle cx="60" cy="60" r="55" />
                <circle cx="60" cy="60" r="55" pathLength="100" strokeDasharray={EVENING.sharePct + " 100"} />
              </svg>
            </div>
            <div>
              <h3>
                {EVENING.from}–{EVENING.to}
              </h3>
              <p>Вечерний пик контактов</p>
              <p>На остальное время суток приходится {100 - EVENING.sharePct}% контактов.</p>
            </div>
          </div>
          <div className="speed-list">
            <h3>Как быстро отвечают клиентам</h3>
            {shares.map((s) => (
              <div key={s.label}>
                <p>
                  {s.label}
                  <strong>
                    <Counter value={s.value + "%"} />
                  </strong>
                </p>
                <div className="meter">
                  <i style={{ width: s.value + "%" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <details className="workday">
          <summary>Как проходит день менеджера у подрядчика</summary>
          <p>
            На одного менеджера в среднем приходится {CONTRACTOR.calls} попыток звонка и {CONTRACTOR.messages}{" "}
            сообщений в день. Телефония фиксирует {CONTRACTOR.phoneMinutes} минут с учётом гудков. Общая
            активность — {num(CONTRACTOR.activityHours)} часа. График смен по часам неизвестен.
          </p>
        </details>
      </div>
    </section>
  );
}

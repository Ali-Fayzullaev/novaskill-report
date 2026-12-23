import { Counter } from "./ui/Counter";
import { Section } from "@/components/ui/Section";
import { CONTRACTOR, EVENING, SPEED } from "@/lib/data";
import { num } from "@/lib/format";

const { hours, minutes } = SPEED.medianFirstTouch;
const shares = [
  { value: SPEED.within15MinPct, label: "Ответ за 15 минут" },
  { value: SPEED.within3WorkHoursPct, label: "Ответ за 3 рабочих часа" },
  { value: SPEED.automationFirstPct, label: "Сначала отвечает только автоматика" },
];

export function SpeedSection() {
  return (
    <Section
      id="speed"
      title="Почти 9 часов до первого ответа"
      lead="За четыре вечерних часа приходит почти две трети контактов. В пилоте стоит проверить, сократит ли усиленная смена время ожидания."
    >
      <div className="speed-grid reveal">
        <div className="evening">
          <div className="share-ring">
            <svg viewBox="0 0 120 120" aria-hidden>
              <circle cx="60" cy="60" r="55" />
              <circle cx="60" cy="60" r="55" pathLength="100" strokeDasharray={EVENING.sharePct + " 100"} />
            </svg>
            <strong>
              <Counter value={EVENING.sharePct + "%"} />
            </strong>
          </div>
          <div>
            <h3>
              {EVENING.from}–{EVENING.to}
            </h3>
            <p>Вечерний пик</p>
            <p>На остальное время суток приходится {100 - EVENING.sharePct}% контактов.</p>
          </div>
        </div>
        <div className="speed-list">
          <h3>
            {hours} ч {minutes} мин <small>Медиана первого касания</small>
          </h3>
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
    </Section>
  );
}

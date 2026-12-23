import { Card } from "@/components/ui/Card";
import { Section } from "@/components/ui/Section";
import { EVENING, SPEED } from "@/lib/data";

const { hours, minutes } = SPEED.medianFirstTouch;

const SHARES = [
  { value: SPEED.within15MinPct, label: "получают ответ за 15 минут" },
  { value: SPEED.within3WorkHoursPct, label: "получают ответ за 3 рабочих часа" },
  { value: SPEED.automationFirstPct, label: "сообщений, где сначала отвечает только автоматика" },
];

const toDayPct = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return ((h * 60 + m) / (24 * 60)) * 100;
};

const HOURS = [
  { time: "00:00", align: "" },
  { time: "06:00", align: "-translate-x-1/2" },
  { time: "12:00", align: "-translate-x-1/2" },
  { time: "18:00", align: "-translate-x-1/2" },
  { time: "24:00", align: "-translate-x-full" },
];

const eveningStart = toDayPct(EVENING.from);
const eveningEnd = toDayPct(EVENING.to);

export function SpeedSection() {
  return (
    <Section
      id="speed"
      title="Клиенты пишут вечером, а ответа ждут почти 9 часов"
      lead="Человек подключается после автоматики позже или не подключается совсем."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">{EVENING.sharePct}%</p>
          <p className="mt-2 text-muted">
            контактов приходит за 4 часа, с {EVENING.from} до {EVENING.to}
          </p>
          <div className="mt-6 flex flex-col gap-5 text-sm text-muted">
            <div>
              <p>Сутки: на вечерний пик приходится 4 часа из 24</p>
              <div aria-hidden className="relative mt-2 h-6 rounded bg-track">
                <div
                  className="absolute inset-y-0 rounded bg-accent"
                  style={{ left: `${eveningStart}%`, width: `${eveningEnd - eveningStart}%` }}
                />
              </div>
              <div aria-hidden className="relative mt-1.5 h-4 text-xs tabular-nums">
                {HOURS.map(({ time, align }) => (
                  <span key={time} className={`absolute ${align}`} style={{ left: `${toDayPct(time)}%` }}>
                    {time}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p>
                Контакты: {EVENING.sharePct}% вечером, {100 - EVENING.sharePct}% в остальное время
              </p>
              <div aria-hidden className="mt-2 flex h-6 gap-0.5">
                <div className="rounded bg-accent" style={{ width: `${EVENING.sharePct}%` }} />
                <div className="flex-1 rounded bg-quiet" />
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {hours} ч {minutes} мин
          </p>
          <p className="mt-2 text-muted">медиана первого касания: половина клиентов ждёт не меньше</p>
          <ul className="mt-6 flex flex-col gap-4">
            {SHARES.map((share) => (
              <li key={share.label}>
                <p className="flex items-baseline gap-2 text-sm">
                  <span className="w-11 shrink-0 text-lg font-semibold">{share.value}%</span>
                  <span className="text-muted">{share.label}</span>
                </p>
                <div aria-hidden className="mt-1 h-2 rounded bg-track">
                  <div className="h-full rounded bg-[#8b919a]" style={{ width: `${share.value}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Section>
  );
}

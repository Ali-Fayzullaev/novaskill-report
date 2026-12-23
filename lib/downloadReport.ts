import pdfMake from "pdfmake/build/pdfmake";
import fonts from "pdfmake/build/vfs_fonts";
import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import { FUNNELS, MONTHS, CONTRACTOR, EVENING, SPEED, STAFFING, PROPOSAL } from "./data";
import { paidShare, staffing } from "./calc";
import { reserveRange, staffingRows } from "./staffingReport";
import { num, fixed } from "./format";
import { forecast, days, scenarioLink, type Scenario } from "./scenario";

const ink = "#17191b";
const orange = "#c23e10";
function heading(text: string): Content {
  return { text, fontSize: 19, bold: true, margin: [0, 12, 0, 5] };
}
function table(header: string[], rows: string[][], active = -1, compact = false): Content {
  return {
    fontSize: compact ? 10 : 11,
    table: {
      widths: compact ? ["*", 144, 54] : ["*", 124, 124],
      body: [header, ...rows].map((row, i) =>
        row.map((text) => ({
          text,
          bold: i === 0 || i === active + 1,
          color: i === 0 ? "#ffffff" : ink,
          fillColor: i === 0 ? ink : i === active + 1 ? "#ffe4d7" : i % 2 ? "#f2f3f1" : "#fafaf9",
          margin: compact ? [6, 1, 4, 1] : [6, 3, 4, 3],
        })),
      ),
    },
    layout: "noBorders",
  };
}
function title(text: string): Content {
  return { text, fontSize: 32, bold: true, characterSpacing: -0.9, margin: [0, 0, 0, 8] };
}
function note(text: string): Content {
  return { text, color: "#525557", fontSize: 10, margin: [0, 9, 0, 0] };
}
export function downloadReport(state: Scenario) {
  const { managers, reserve, month, funnel, stage } = state;
  const { selected, required, load, contractor, hours, permanent, missing, status } = forecast(state);
  const statuses = { deficit: "Дефицит", balance: "Баланс", reserve: "Резерв" };
  const { medianFirstTouch: t } = SPEED;
  const doc: TDocumentDefinitions = {
    pageSize: "A4",
    pageMargins: [40, 60, 40, 52],
    info: { title: "NovaSkill — свой отдел продаж" },
    defaultStyle: { fontSize: 11, lineHeight: 1.14, color: ink },
    header: {
      columns: [
        { text: "NovaSkill", color: orange, bold: true, fontSize: 17 },
        {
          text: "ОТДЕЛ ПРОДАЖ    /    ИЮНЬ — АВГУСТ 2026",
          alignment: "right",
          fontSize: 9,
          margin: [0, 6, 0, 0],
        },
      ],
      margin: [40, 25, 40, 0],
    },
    footer: (n, total) => ({
      columns: [
        { text: "Учебный отчёт · Условные данные CRM, телефонии и платформы курсов" },
        { text: n + " / " + total, alignment: "right", width: 50 },
      ],
      margin: [40, 14, 40, 0],
      fontSize: 9,
      color: "#5c5e60",
    }),
    content: [
      title("Свой отдел продаж"),
      {
        text: `Начните с вечерней смены. Для всего потока потребуется ${staffing.baseStaff} менеджеров на графике 5/2 или ${staffing.reserveMin}–${staffing.reserveMax} с резервом ${reserveRange}.`,
        color: orange,
        fontSize: 15,
        bold: true,
      },
      heading("Поток обращений в день"),
      table(
        ["Месяц", "Тёплые контакты", "Горячие заявки"],
        MONTHS.map((m) => [m.label, String(m.contactsPerDay), String(m.hotPerDay)]),
        MONTHS.findIndex((m) => m.id === month),
      ),
      heading("Скорость ответа"),
      `${EVENING.sharePct}% контактов приходят с ${EVENING.from} до ${EVENING.to}. Первого ответа ждут ${t.hours} ч ${t.minutes} мин по медиане. За 15 минут ответ получают ${SPEED.within15MinPct}%, за три рабочих часа — ${SPEED.within3WorkHoursPct}%. На ${SPEED.automationFirstPct}% сообщений сначала отвечает только автоматика.`,
      heading("Воронка из 100 обращений"),
      table(
        ["Этап", "Тёплые контакты", "Горячие заявки"],
        FUNNELS.hot.stages.map((s, i) => [
          i ? s.label : "Вход",
          String(FUNNELS.warm.stages[i].value),
          String(s.value),
        ]),
        stage,
      ),
      note(
        `Выбор в отчёте — ${FUNNELS[funnel].label.toLowerCase()}, на выделенном этапе остаётся ${FUNNELS[funnel].stages[stage].value} из 100.`,
      ),
      heading("Пилот на 1–2 месяца"),
      `Полностью оплачивают ${paidShare("hot")}% горячих заявок против ${paidShare("warm")}% тёплых контактов. Передайте горячие заявки своим менеджерам с ${PROPOSAL.eveningShift.from} до ${PROPOSAL.eveningShift.to}. Цель — ответ человека за ${PROPOSAL.hotResponseMinutes} минут. Оставьте подрядчику тёплые контакты и пики. Сравните скорость ответа и полные оплаты за 14 дней на сопоставимых заявках.`,
      { text: "", pageBreak: "before" },
      title("Расчёт смены"),
      {
        text: `${selected.label}  /  ${selected.contacts} контактов  /  ${num(hours)} ч работы`,
        color: orange,
        bold: true,
        fontSize: 16,
      },
      heading(`Нужно в смене — ${required} чел.`),
      `${statuses[status]}. Выбрано ${managers} чел. при нагрузке ${fixed(load)} ч на человека. ${missing ? "Дополнительно нужно " + missing + " чел." : "Смена покрывает расчётный объём."}`,
      heading("Сравнение при одинаковом потоке"),
      table(
        ["Показатель", "Своя команда", "Подрядчик"],
        [
          ["Менеджеров в смене", String(managers), num(CONTRACTOR.avgInShift)],
          ["Часов работы на человека", fixed(load), fixed(contractor)],
          ["Постоянный штат", String(permanent), String(CONTRACTOR.managers)],
        ],
      ),
      note(
        `Если смена превышает постоянный штат, нужно временное усиление. Зафиксированная активность подрядчика — ${num(CONTRACTOR.activityHours)} ч на менеджера в день.`,
      ),
      heading("Сценарии нагрузки"),
      table(
        ["День", "Часов работы", "Людей в смене"],
        days.map((d) => {
          const f = forecast({ ...state, day: d.id });
          return [d.label + " · " + d.contacts + " контактов", num(f.hours), String(f.required)];
        }),
        days.indexOf(selected),
      ),
      note(
        `Модель предполагает, что время работы растёт пропорционально числу контактов. База — ${STAFFING.workHoursPerDay} ч на ${days[0].contacts} контактов. Делим часы на ${STAFFING.usefulHoursPerShift} и округляем вверх. Часовой график и фактическое время обработки в пиковые дни неизвестны.`,
      ),
      heading("Постоянный штат на обычную неделю"),
      table(
        ["Показатель", "Расчёт", "Итог"],
        staffingRows.map(({ label, formula, result }) => [label, formula, result]),
        -1,
        true,
      ),
      note(
        `Выбран резерв ${reserve}%. Получаем ${num(staffing.baseStaffExact)} × ${fixed(1 + reserve / 100, 2)} ≈ ${permanent} чел. Округляем до ближайшего целого, минимум ${staffing.baseStaff}.`,
      ),
      {
        text: "Открыть этот сценарий в интерактивном отчёте",
        link: scenarioLink(location.href, state),
        color: orange,
        decoration: "underline",
        margin: [0, 8, 0, 0],
      },
    ],
  };
  return new Promise<void>((resolve) =>
    pdfMake
      .createPdf(doc, undefined, undefined, fonts as unknown as Record<string, string>)
      .download("NovaSkill-" + state.day + ".pdf", resolve),
  );
}

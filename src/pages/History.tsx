import { useMemo, useState } from "react";
import { format } from "date-fns";
import { enUS, ro } from "date-fns/locale";
import { DayPicker } from "react-day-picker";
import {
  getMonthRange,
  getTodayISO,
  API_DATE_FORMAT,
  timeToHHmm,
} from "../lib/date-utils";
import { useCheckInsMorning } from "../components/hooks/useCheckInsMorning";
import { useCheckInsEvening } from "../components/hooks/useCheckInsEvening";
import { PageTitle } from "../components/layout/PageTitle";
import { useTranslate } from "../i18n";
import type { TranslationKey } from "../i18n";
import type { CheckInMorning as CheckInMorningType } from "../types/database";
import type { CheckInEvening as CheckInEveningType } from "../types/database";

const dateFnsLocale = { en: enUS, ro };

interface HistoryTableRow {
  labelKey: TranslationKey;
  value: string;
  preWrap?: boolean;
}

function getMorningRows(
  m: CheckInMorningType | null,
  t: (key: TranslationKey) => string,
  timeToHHmmFn: (v: string | null | undefined) => string,
): HistoryTableRow[] {
  if (m == null) return [];
  const yes = t("checkInMorning.sleptWellYes");
  const no = t("checkInMorning.sleptWellNo");
  const rows: HistoryTableRow[] = [
    {
      labelKey: "checkInMorning.pillTaken",
      value:
        m.pill_taken === true
          ? `${yes} ${
              m.pill_taken_at != null ? timeToHHmmFn(m.pill_taken_at) : ""
            }`.trim()
          : m.pill_taken === false
          ? no
          : "-",
    },
    {
      labelKey: "checkInMorning.coffeeDrank",
      value:
        m.coffee_drank === true
          ? `${yes} ${
              m.coffee_drank_at != null ? timeToHHmmFn(m.coffee_drank_at) : ""
            }`.trim()
          : m.coffee_drank === false
          ? no
          : "-",
    },
    {
      labelKey: "checkInMorning.sleptWell",
      value:
        m.slept_well === true
          ? `${yes}${m.sleep_hours != null ? ` (${m.sleep_hours} h)` : ""}`
          : m.slept_well === false
          ? no
          : "-",
    },
    {
      labelKey: "checkInMorning.mood",
      value: m.mood != null ? String(m.mood) : "-",
    },
  ];
  const notes = (m.notes ?? "").trim();
  if (notes !== "") {
    rows.push({
      labelKey: "checkInMorning.notes",
      value: m.notes ?? "",
      preWrap: true,
    });
  }
  return rows;
}

function getEveningRows(e: CheckInEveningType | null): HistoryTableRow[] {
  if (e == null) return [];
  const rows: HistoryTableRow[] = [
    {
      labelKey: "checkInEvening.mood",
      value: e.mood != null ? String(e.mood) : "-",
    },
  ];
  const notes = (e.notes ?? "").trim();
  if (notes !== "") {
    rows.push({
      labelKey: "checkInEvening.notes",
      value: e.notes ?? "",
      preWrap: true,
    });
  }
  return rows;
}

export function History() {
  const { t, locale } = useTranslate();
  const localeForDate = dateFnsLocale[locale] ?? enUS;
  const todayISO = getTodayISO();
  const [date, setDate] = useState<Date | undefined>(new Date(todayISO));
  const [month, setMonth] = useState<Date>(() => new Date(todayISO));

  const { fromDate, toDate } = getMonthRange(month);
  const { checkIns, isLoading, error } = useCheckInsMorning({
    fromDate,
    toDate,
  });

  const selectedISO = date != null ? format(date, API_DATE_FORMAT) : todayISO;
  const { checkIns: morningForDay } = useCheckInsMorning({
    fromDate: selectedISO,
    toDate: selectedISO,
  });
  const { checkIns: eveningForDay } = useCheckInsEvening({
    fromDate: selectedISO,
    toDate: selectedISO,
  });

  const morning = morningForDay[0];
  const evening = eveningForDay[0];

  const weekday =
    date != null ? format(date, "EEEE", { locale: localeForDate }) : "";
  const weekdayCap =
    weekday.length > 0
      ? weekday.charAt(0).toUpperCase() + weekday.slice(1)
      : "";
  const dateShort = date != null ? format(date, "dd-MM-yy") : "";
  const morningRows = getMorningRows(morning, t, timeToHHmm);
  const eveningRows = getEveningRows(evening);

  const tableWrapperClass =
    "overflow-x-auto rounded-lg bg-base-200 max-w-md md:max-w-none md:w-full mx-auto";
  const sectionTitleClass = "text-lg font-semibold text-base-content mb-2";

  const pillTakenDates = useMemo(() => {
    return checkIns
      .filter((c) => c.pill_taken === true)
      .map((c) => new Date(c.date + "T00:00:00"));
  }, [checkIns]);

  if (isLoading) {
    return (
      <div data-history="loading" className="flex justify-center p-8">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }
  if (error) {
    return (
      <p data-history="error" className="text-error text-center p-4">
        {t("common.loadError")}: {error.message}
      </p>
    );
  }

  return (
    <div
      data-history="page"
      className="flex flex-col flex-1 min-h-0 max-w-lg md:max-w-2xl mx-auto px-4"
    >
      <div
        data-history="sticky-header"
        className="shrink-0 sticky top-0 z-10 bg-base-100 pb-4 border-b border-transparent"
      >
        <PageTitle title={t("history.title")} className="pt-2" />
        <div
          data-history="calendar-wrap"
          className="flex justify-center md:justify-start pt-2"
        >
          <DayPicker
            className="react-day-picker"
            mode="single"
            ISOWeek
            month={month}
            onMonthChange={setMonth}
            selected={date}
            onSelect={setDate}
            modifiers={{ pillTaken: pillTakenDates }}
            modifiersClassNames={{ pillTaken: "rdp-day_pill_taken" }}
          />
        </div>
      </div>

      <div
        data-history="scroll-area"
        className="flex-1 overflow-auto min-h-0 pt-4 space-y-6"
      >
        {date != null ? (
          <>
            <section data-history="section" data-history-part="morning">
              <h2 className={sectionTitleClass}>
                {dateShort} ({weekdayCap}) {t("history.morning")}
              </h2>
              <div
                data-history="table-wrapper"
                className={tableWrapperClass}
              >
                <table className="table w-full">
                  <tbody>
                    {morningRows.length > 0 ? (
                      morningRows.map((row) => (
                        <tr key={row.labelKey}>
                          <td className="whitespace-nowrap max-w-[50%] md:max-w-none">
                            {t(row.labelKey)}
                          </td>
                          <td
                            className={`break-words min-w-0${
                              row.preWrap === true ? " whitespace-pre-wrap" : ""
                            }`}
                          >
                            {row.value}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={2}
                          className="text-center text-base-content/70"
                        >
                          {t("history.noCheckIn")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
            <section data-history="section" data-history-part="evening">
              <h2 className={sectionTitleClass}>
                {dateShort} ({weekdayCap}) {t("history.evening")}
              </h2>
              <div
                data-history="table-wrapper"
                className={tableWrapperClass}
              >
                <table className="table w-full">
                  <tbody>
                    {eveningRows.length > 0 ? (
                      eveningRows.map((row) => (
                        <tr key={row.labelKey}>
                          <td className="whitespace-nowrap max-w-[50%] md:max-w-none">
                            {t(row.labelKey)}
                          </td>
                          <td
                            className={`break-words min-w-0${
                              row.preWrap === true ? " whitespace-pre-wrap" : ""
                            }`}
                          >
                            {row.value}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={2}
                          className="text-center text-base-content/70"
                        >
                          {t("history.noCheckIn")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}

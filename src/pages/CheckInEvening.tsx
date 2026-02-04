import { useState, useEffect } from "react";
import { useCheckInsEvening } from "../components/hooks/useCheckInsEvening";
import { getTodayISO, getTodayDisplay } from "../lib/date-utils";
import { PageTitle } from "../components/layout/PageTitle";
import {
  formLabelClass,
  formControlClass,
  stepBaseClass,
  stepPrimaryClass,
  moodOptions,
  moodHeartColors,
  textareaClass,
} from "../lib/form-classes";
import { useTranslate } from "../i18n";
import type { CheckInEvening as CheckInEveningType } from "../types/database";

interface CheckInEveningFormProps {
  existingCheckIn: CheckInEveningType | undefined;
  todayISO: string;
  upsertEveningCheckIn: (payload: {
    date: string;
    mood?: number | null;
    notes?: string | null;
  }) => Promise<unknown>;
  isUpdating: boolean;
  onSaved?: () => void;
}

function CheckInEveningForm({
  existingCheckIn,
  todayISO,
  upsertEveningCheckIn,
  isUpdating,
  onSaved,
}: CheckInEveningFormProps) {
  const { t } = useTranslate();
  const [mood, setMood] = useState<number | null>(
    () => existingCheckIn?.mood ?? null,
  );
  const [notes, setNotes] = useState(() => existingCheckIn?.notes ?? "");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void upsertEveningCheckIn({
      date: todayISO,
      mood: mood ?? null,
      notes: notes.trim() || null,
    }).then(
      () => onSaved?.(),
      () => {},
    );
  };

  const step1Filled = mood !== null;
  const step2Filled = notes.trim() !== "";

  return (
    <form
      data-check-in-evening="form"
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <ul
        data-check-in-evening="steps"
        className="steps steps-vertical w-full"
      >
        {/* Step 1: Mood */}
        <li
          data-check-in-evening="step"
          data-check-in-evening-part="mood"
          className={`${stepBaseClass} ${step1Filled ? stepPrimaryClass : ""}`}
          data-content={step1Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass}>{t("checkInEvening.mood")}</span>
            <div
              className="rating gap-1 justify-start w-full"
              role="radiogroup"
              aria-label={t("checkInEvening.mood")}
            >
              {moodOptions.map((n) => (
                <input
                  key={n}
                  type="radio"
                  name="mood"
                  value={n}
                  checked={mood === n}
                  onChange={() => setMood(n)}
                  className={`mask mask-heart ${moodHeartColors[n]}`}
                  aria-label={`${n}`}
                />
              ))}
            </div>
          </div>
        </li>

        {/* Step 2: Notes */}
        <li
          data-check-in-evening="step"
          data-check-in-evening-part="notes"
          className={`${stepBaseClass} ${step2Filled ? stepPrimaryClass : ""}`}
          data-content={step2Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass} id="notes-label">
              {t("checkInEvening.notes")}
            </span>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("checkInEvening.notesPlaceholder")}
              className={textareaClass}
              rows={3}
              aria-labelledby="notes-label"
            />
          </div>
        </li>
      </ul>

      <div
        data-check-in-evening="save-bar"
        className="fixed bottom-14 left-0 right-0 z-20 md:bottom-4 md:z-10 bg-base-100 md:bg-transparent p-4 flex justify-center"
      >
        <div
          data-check-in-evening="save-bar-inner"
          className="w-full max-w-lg md:max-w-2xl mx-auto px-4"
        >
          <button
            type="submit"
            className="btn btn-primary btn-block w-full md:btn-neutral-content md:bg-transparent md:text-primary"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <span className="loading loading-infinity loading-md" />
            ) : (
              t("checkInEvening.saveButton")
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export function CheckInEvening() {
  const { t } = useTranslate();
  const todayISO = getTodayISO();
  const { checkIns, isLoading, error, upsertEveningCheckIn, isUpdating } =
    useCheckInsEvening({ fromDate: todayISO, toDate: todayISO });

  const todayDisplay = getTodayDisplay();
  const existingCheckIn = checkIns[0];
  const [showSavedToast, setShowSavedToast] = useState(false);

  useEffect(() => {
    if (!showSavedToast) return;
    const id = setTimeout(() => setShowSavedToast(false), 3000);
    return () => clearTimeout(id);
  }, [showSavedToast]);

  if (isLoading) {
    return (
      <div
        data-check-in-evening="loading"
        className="flex justify-center p-8"
      >
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <p data-check-in-evening="error" className="text-error text-center p-4">
        {t("common.loadError")}: {error.message}
      </p>
    );
  }

  return (
    <div
      data-check-in-evening="page"
      className="relative space-y-6 max-w-lg md:max-w-2xl mx-auto px-4 pb-5 md:pb-0"
    >
      <PageTitle
        title={
          <>
            <span>{t("checkInEvening.title")}</span>
            <span className="max-md:hidden md:inline" aria-hidden="true">
              {t("checkInEvening.titleDateSeparator")}
            </span>
            <span className="inline-flex items-center gap-x-1 md:gap-x-2">
              {todayDisplay}
              {existingCheckIn != null ? (
                <span
                  className="badge badge-outline badge-success badge-xs size-5 min-w-5 min-h-5 p-0 rounded-full flex items-center justify-center text-xs bg-transparent"
                  title={t("checkInEvening.saved")}
                  aria-hidden
                >
                  ✓
                </span>
              ) : null}
            </span>
          </>
        }
        className="flex flex-col md:flex-row md:items-baseline md:justify-start md:gap-x-2 flex-wrap gap-y-1"
      />

      <div
        data-check-in-evening="toast"
        className="toast toast-top toast-end"
      >
        {showSavedToast ? (
          <div className="alert alert-success" role="status">
            <span>{t("checkInEvening.saved")}</span>
          </div>
        ) : null}
      </div>

      <CheckInEveningForm
        key={existingCheckIn?.id ?? todayISO}
        existingCheckIn={existingCheckIn}
        todayISO={todayISO}
        upsertEveningCheckIn={upsertEveningCheckIn}
        isUpdating={isUpdating}
        onSaved={() => setShowSavedToast(true)}
      />
    </div>
  );
}

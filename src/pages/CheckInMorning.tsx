import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useUserMedication } from "../components/hooks/useUserMedication";
import { useCheckInsMorning } from "../components/hooks/useCheckInsMorning";
import {
  getTodayISO,
  getTodayDisplay,
  getCurrentTimeHHmm,
  timeToHHmm,
} from "../lib/date-utils";
import { PageTitle } from "../components/layout/PageTitle";
import {
  formLabelClass,
  formControlClass,
  flexRowClass,
  inputJoinClass,
  stepBaseClass,
  stepPrimaryClass,
  selectJoinClass,
  moodOptions,
  moodHeartColors,
  sleepHoursOptions,
  textareaClass,
} from "../lib/form-classes";
import { useTranslate } from "../i18n";
import type { CheckInMorning as CheckInMorningType } from "../types/database";
import { useHomePillChoice } from "../contexts/use-home-pill-choice";

interface CheckInMorningFormProps {
  existingCheckIn: CheckInMorningType | undefined;
  pillTakenPreselect?: boolean;
  todayISO: string;
  upsertMorningCheckIn: (payload: {
    date: string;
    pill_taken: boolean | null;
    pill_taken_at?: string | null;
    coffee_drank?: boolean | null;
    coffee_drank_at?: string | null;
    slept_well?: boolean | null;
    sleep_hours?: number | null;
    mood?: number | null;
    notes?: string | null;
  }) => Promise<unknown>;
  isUpdating: boolean;
  onSaved?: () => void;
}

function CheckInMorningForm({
  existingCheckIn,
  pillTakenPreselect = false,
  todayISO,
  upsertMorningCheckIn,
  isUpdating,
  onSaved,
}: CheckInMorningFormProps) {
  const { t } = useTranslate();
  const { pillTaken: homePillTaken, setPillChoice } = useHomePillChoice();
  const preselectYes = pillTakenPreselect && existingCheckIn == null;
  const [pillTaken, setPillTaken] = useState<boolean | null>(
    () => existingCheckIn?.pill_taken ?? (preselectYes ? true : homePillTaken),
  );
  const [pillTakenAt, setPillTakenAt] = useState(() =>
    existingCheckIn?.pill_taken === true && existingCheckIn?.pill_taken_at
      ? timeToHHmm(existingCheckIn.pill_taken_at)
      : getCurrentTimeHHmm(),
  );
  const [coffeeDrank, setCoffeeDrank] = useState<boolean | null>(
    () => existingCheckIn?.coffee_drank ?? null,
  );
  const [coffeeDrankAt, setCoffeeDrankAt] = useState(() =>
    existingCheckIn?.coffee_drank === true && existingCheckIn?.coffee_drank_at
      ? timeToHHmm(existingCheckIn.coffee_drank_at)
      : getCurrentTimeHHmm(),
  );
  const [sleptWell, setSleptWell] = useState<boolean | null | undefined>(
    () => existingCheckIn?.slept_well,
  );
  const [sleepHours, setSleepHours] = useState<number | null>(
    () => existingCheckIn?.sleep_hours ?? null,
  );
  const [mood, setMood] = useState<number | null>(
    () => existingCheckIn?.mood ?? null,
  );
  const [notes, setNotes] = useState(() => existingCheckIn?.notes ?? "");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void upsertMorningCheckIn({
      date: todayISO,
      pill_taken: pillTaken,
      pill_taken_at: pillTaken === true ? pillTakenAt : null,
      coffee_drank: coffeeDrank,
      coffee_drank_at: coffeeDrank === true ? coffeeDrankAt : null,
      slept_well: sleptWell ?? null,
      sleep_hours: sleptWell === true ? sleepHours : null,
      mood: mood ?? null,
      notes: notes.trim() || null,
    }).then(
      () => onSaved?.(),
      () => {},
    );
  };

  const step1Filled =
    pillTaken !== null && (pillTaken === false || pillTakenAt.trim() !== "");
  const step2Filled =
    coffeeDrank !== null &&
    (coffeeDrank === false || coffeeDrankAt.trim() !== "");
  const step3Filled = sleptWell !== undefined && sleptWell !== null;
  const step4Filled = mood !== null;
  const step5Filled = notes.trim() !== "";

  return (
    <form
      data-check-in-morning="form"
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <ul
        data-check-in-morning="steps"
        className="steps steps-vertical w-full"
      >
        {/* Step 1: Pill taken + time */}
        <li
          data-check-in-morning="step"
          data-check-in-morning-part="pill"
          className={`${stepBaseClass} ${step1Filled ? stepPrimaryClass : ""}`}
          data-content={step1Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass}>
              {t("checkInMorning.pillTaken")}
            </span>
            <div className={flexRowClass}>
              <div className="join">
                <button
                  type="button"
                  className={`btn join-item ${pillTaken === true ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => {
                    setPillTaken(true);
                    setPillTakenAt(getCurrentTimeHHmm());
                    setPillChoice(true);
                  }}
                >
                  {t("checkInMorning.sleptWellYes")}
                </button>
                <button
                  type="button"
                  className={`btn join-item ${pillTaken === false ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => {
                    setPillTaken(false);
                    setPillChoice(false);
                  }}
                >
                  {t("checkInMorning.sleptWellNo")}
                </button>
                {pillTaken === true ? (
                  <input
                    type="time"
                    value={pillTakenAt}
                    onChange={(e) => setPillTakenAt(e.target.value)}
                    className={inputJoinClass}
                    aria-label={t("checkInMorning.pillTakenAt")}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </li>

        {/* Step 2: Coffee drunk + time */}
        <li
          data-check-in-morning="step"
          data-check-in-morning-part="coffee"
          className={`${stepBaseClass} ${step2Filled ? stepPrimaryClass : ""}`}
          data-content={step2Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass}>
              {t("checkInMorning.coffeeDrank")}
            </span>
            <div className={flexRowClass}>
              <div className="join">
                <button
                  type="button"
                  className={`btn join-item ${coffeeDrank === true ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => {
                    setCoffeeDrank(true);
                    setCoffeeDrankAt(getCurrentTimeHHmm());
                  }}
                >
                  {t("checkInMorning.sleptWellYes")}
                </button>
                <button
                  type="button"
                  className={`btn join-item ${coffeeDrank === false ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => setCoffeeDrank(false)}
                >
                  {t("checkInMorning.sleptWellNo")}
                </button>
                {coffeeDrank === true ? (
                  <input
                    type="time"
                    value={coffeeDrankAt}
                    onChange={(e) => setCoffeeDrankAt(e.target.value)}
                    className={inputJoinClass}
                    aria-label={t("checkInMorning.coffeeDrankAt")}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </li>

        {/* Step 3: Slept well (Yes/No) + hours select when Yes */}
        <li
          data-check-in-morning="step"
          data-check-in-morning-part="sleep"
          className={`${stepBaseClass} ${step3Filled ? stepPrimaryClass : ""}`}
          data-content={step3Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass}>
              {t("checkInMorning.sleptWell")}
            </span>
            <div className={flexRowClass}>
              <div className="join">
                <button
                  type="button"
                  className={`btn join-item ${sleptWell === true ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => setSleptWell(true)}
                >
                  {t("checkInMorning.sleptWellYes")}
                </button>
                <button
                  type="button"
                  className={`btn join-item ${sleptWell === false ? "btn-primary" : "btn-neutral-content"}`}
                  onClick={() => {
                    setSleptWell(false);
                    setSleepHours(null);
                  }}
                >
                  {t("checkInMorning.sleptWellNo")}
                </button>
                <select
                  value={sleepHours ?? ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSleepHours(v === "" ? null : parseInt(v, 10));
                  }}
                  className={selectJoinClass}
                  aria-label={t("checkInMorning.sleepHours")}
                >
                  <option value="">
                    {t("checkInMorning.sleepHoursPlaceholder")}
                  </option>
                  {sleepHoursOptions.map((h) => (
                    <option key={h} value={h}>
                      {h} h
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </li>

        {/* Step 4: Mood (DaisyUI rating – mask-heart, multiple colors) */}
        <li
          data-check-in-morning="step"
          data-check-in-morning-part="mood"
          className={`${stepBaseClass} ${step4Filled ? stepPrimaryClass : ""}`}
          data-content={step4Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass}>{t("checkInMorning.mood")}</span>
            <div
              className="rating gap-1 justify-start w-full"
              role="radiogroup"
              aria-label={t("checkInMorning.mood")}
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

        {/* Step 5: Notes */}
        <li
          data-check-in-morning="step"
          data-check-in-morning-part="notes"
          className={`${stepBaseClass} ${step5Filled ? stepPrimaryClass : ""}`}
          data-content={step5Filled ? "✓" : undefined}
        >
          <div className={formControlClass}>
            <span className={formLabelClass} id="notes-label">
              {t("checkInMorning.notes")}
            </span>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t("checkInMorning.notesPlaceholder")}
              className={textareaClass}
              rows={3}
              aria-labelledby="notes-label"
            />
          </div>
        </li>
      </ul>

      <div
        data-check-in-morning="save-bar"
        className="fixed bottom-14 left-0 right-0 z-20 md:bottom-4 md:z-10 bg-base-100 md:bg-transparent p-4 flex justify-center"
      >
        <div
          data-check-in-morning="save-bar-inner"
          className="w-full max-w-lg md:max-w-2xl mx-auto px-4"
        >
          <button
            type="submit"
            className="btn btn-primary btn-block w-full"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <span className="loading loading-infinity loading-md" />
            ) : (
              t("checkInMorning.saveButton")
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export function CheckInMorning() {
  const { t } = useTranslate();
  const location = useLocation();
  const pillTakenPreselect =
    (location.state as { pillTakenPreselect?: boolean } | null)
      ?.pillTakenPreselect === true;
  const todayISO = getTodayISO();
  const { medication, isLoading, error } = useUserMedication();

  const {
    checkIns,
    isLoading: isLoadingCheckIns,
    error: errorCheckIns,
    upsertMorningCheckIn,
    isUpdating,
  } = useCheckInsMorning({ fromDate: todayISO, toDate: todayISO });

  const todayDisplay = getTodayDisplay();
  const loading = isLoading || isLoadingCheckIns;
  const err = error ?? errorCheckIns;
  const existingCheckIn = checkIns[0];
  const [showSavedToast, setShowSavedToast] = useState(false);

  useEffect(() => {
    if (!showSavedToast) return;
    const id = setTimeout(() => setShowSavedToast(false), 3000);
    return () => clearTimeout(id);
  }, [showSavedToast]);

  if (loading) {
    return (
      <div
        data-check-in-morning="loading"
        className="flex justify-center p-8"
      >
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (err) {
    return (
      <p data-check-in-morning="error" className="text-error text-center p-4">
        {t("common.loadError")}: {err.message}
      </p>
    );
  }

  const medLabel =
    medication?.medication_name || medication?.dose
      ? `${medication.medication_name ?? ""} ${medication.dose ?? ""}`.trim()
      : null;

  return (
    <div
      data-check-in-morning="page"
      className="relative space-y-6 max-w-lg md:max-w-2xl mx-auto px-4 pb-5 md:pb-0"
    >
      {/* Top-right: medication label (tooltip), in line with h1 */}
      <div
        data-check-in-morning="medication-label"
        className="absolute top-0 right-4 z-10 flex flex-row items-center gap-2"
        aria-label={t("checkInMorning.medication")}
      >
        <span
          title={
            medLabel != null
              ? `${t("checkInMorning.medication")}: ${medLabel}`
              : t("checkInMorning.medication")
          }
        />
      </div>

      <PageTitle
        title={
          <>
            <span>{t("checkInMorning.title")}</span>
            <span className="max-md:hidden md:inline" aria-hidden="true">
              {t("checkInMorning.titleDateSeparator")}
            </span>
            <span className="inline-flex items-center gap-x-1 md:gap-x-2">
              {todayDisplay}
              {existingCheckIn != null ? (
                <span
                  className="badge badge-outline badge-success badge-xs size-5 min-w-5 min-h-5 p-0 rounded-full flex items-center justify-center text-xs bg-transparent"
                  title={t("checkInMorning.saved")}
                  aria-hidden
                >
                  ✓
                </span>
              ) : null}
            </span>
          </>
        }
        className="flex flex-col md:flex-row md:items-baseline md:justify-start md:gap-x-2 pr-32 flex-wrap gap-y-1"
      />

      <div
        data-check-in-morning="toast"
        className="toast toast-top toast-end"
      >
        {showSavedToast ? (
          <div className="alert alert-success" role="status">
            <span>{t("checkInMorning.saved")}</span>
          </div>
        ) : null}
      </div>

      <CheckInMorningForm
        key={existingCheckIn?.id ?? todayISO}
        existingCheckIn={existingCheckIn}
        pillTakenPreselect={pillTakenPreselect}
        todayISO={todayISO}
        upsertMorningCheckIn={upsertMorningCheckIn}
        isUpdating={isUpdating}
        onSaved={() => setShowSavedToast(true)}
      />
    </div>
  );
}

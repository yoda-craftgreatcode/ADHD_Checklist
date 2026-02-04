import { useState, useEffect, useCallback } from "react";
import { useUserMedication } from "../components/hooks/useUserMedication";
import {
  useUserReminders,
  type UpdateRemindersPayload,
} from "../components/hooks/useUserReminders";
import { useTranslate } from "../i18n";
import { PageTitle } from "../components/layout/PageTitle";
import { formLabelClass, formControlClass } from "../lib/form-classes";
import {
  requestPermissionAndSubscribe,
  saveSubscriptionToSupabase,
} from "../lib/push-subscribe";
import type { UserMedication, UserReminders } from "../types/database";

function SettingsForm({
  medication,
  updateMedication,
  isUpdating,
  onSaved,
}: {
  medication: UserMedication | null;
  updateMedication: (payload: {
    medication_name: string;
    dose: string;
  }) => Promise<unknown>;
  isUpdating: boolean;
  onSaved?: () => void;
}) {
  const { t } = useTranslate();
  const [medicationName, setMedicationName] = useState(
    medication?.medication_name ?? "",
  );
  const [dose, setDose] = useState(medication?.dose ?? "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void updateMedication({
      medication_name: medicationName.trim(),
      dose: dose.trim(),
    }).then(
      () => onSaved?.(),
      () => {},
    );
  }

  return (
    <div
      data-settings="card"
      data-settings-part="medication"
      className="card bg-base-100 border border-base-200 rounded-box shadow-sm"
    >
      <div className="card-body">
        <form
          data-settings="form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <section data-settings="section" data-settings-part="medication">
            <h2 className="text-lg font-semibold text-base-content mb-3">
              {t("settings.medicationSection")}
            </h2>
            <div className="space-y-4">
              <div className={formControlClass}>
                <label
                  htmlFor="settings-medication-name"
                  className={formLabelClass}
                >
                  {t("settings.medicationName")}
                </label>
                <input
                  id="settings-medication-name"
                  type="text"
                  value={medicationName}
                  onChange={(e) => setMedicationName(e.target.value)}
                  placeholder={t("settings.medicationNamePlaceholder")}
                  className="input input-bordered w-full"
                  aria-label={t("settings.medicationName")}
                />
              </div>
              <div className={formControlClass}>
                <label htmlFor="settings-dose" className={formLabelClass}>
                  {t("settings.dose")}
                </label>
                <input
                  id="settings-dose"
                  type="text"
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  placeholder={t("settings.dosePlaceholder")}
                  className="input input-bordered w-full"
                  aria-label={t("settings.dose")}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  t("settings.saveButton")
                )}
              </button>
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}

const REMINDERS_DEFAULTS: UpdateRemindersPayload = {
  morning_enabled: true,
  morning_time: "10:00",
  evening_enabled: true,
  evening_time: "17:00",
};

function RemindersCard({
  reminders,
  updateReminders,
  isUpdating,
  onSaved,
}: {
  reminders: UserReminders | null;
  updateReminders: (p: UpdateRemindersPayload) => Promise<unknown>;
  isUpdating: boolean;
  onSaved?: () => void;
}) {
  const { t } = useTranslate();
  const [morningEnabled, setMorningEnabled] = useState(
    reminders?.morning_enabled ?? REMINDERS_DEFAULTS.morning_enabled,
  );
  const [morningTime, setMorningTime] = useState(
    reminders?.morning_time ?? REMINDERS_DEFAULTS.morning_time,
  );
  const [eveningEnabled, setEveningEnabled] = useState(
    reminders?.evening_enabled ?? REMINDERS_DEFAULTS.evening_enabled,
  );
  const [eveningTime, setEveningTime] = useState(
    reminders?.evening_time ?? REMINDERS_DEFAULTS.evening_time,
  );
  const [subscribeStatus, setSubscribeStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [subscribeReason, setSubscribeReason] = useState<string>("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void updateReminders({
      morning_enabled: morningEnabled,
      morning_time: morningTime,
      evening_enabled: eveningEnabled,
      evening_time: eveningTime,
    }).then(
      () => onSaved?.(),
      () => {},
    );
  }

  const handleEnableNotifications = useCallback(async () => {
    setSubscribeStatus("loading");
    setSubscribeReason("");
    try {
      const result = await requestPermissionAndSubscribe();
      if (!result.ok) {
        setSubscribeStatus("error");
        if (result.reason === "permission_denied") {
          setSubscribeReason(t("settings.notificationPermissionDenied"));
        } else if (result.reason === "unsupported") {
          setSubscribeReason(t("settings.pushNotSupported"));
        } else if (result.reason === "no_vapid") {
          setSubscribeReason(t("settings.vapidNotConfigured"));
        } else {
          setSubscribeReason(result.message ?? String(result.reason));
        }
        return;
      }
      await saveSubscriptionToSupabase(result.subscription);
      setSubscribeStatus("success");
    } catch (err) {
      setSubscribeStatus("error");
      setSubscribeReason(err instanceof Error ? err.message : String(err));
    }
  }, [t]);

  return (
    <div
      data-settings="card"
      data-settings-part="reminders"
      className="card bg-base-100 border border-base-200 rounded-box shadow-sm"
    >
      <div className="card-body">
        <form
          data-settings="form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <section data-settings="section" data-settings-part="reminders">
            <h2 className="text-lg font-semibold text-base-content mb-3">
              {t("settings.remindersSection")}
            </h2>
            <p className="text-sm text-base-content/70 mb-4">
              {t("settings.remindersHint")}
            </p>
            <div className="space-y-4">
              <div className={formControlClass}>
                <label className="label cursor-pointer justify-start gap-3">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={morningEnabled}
                    onChange={(e) => setMorningEnabled(e.target.checked)}
                    aria-label={t("settings.morningReminder")}
                  />
                  <span className="label-text">{t("settings.morningReminder")}</span>
                </label>
                <input
                  type="time"
                  className="input input-bordered input-sm w-full max-w-[8rem] mt-1"
                  value={morningTime}
                  onChange={(e) => setMorningTime(e.target.value)}
                  aria-label={t("settings.reminderTime")}
                />
              </div>
              <div className={formControlClass}>
                <label className="label cursor-pointer justify-start gap-3">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={eveningEnabled}
                    onChange={(e) => setEveningEnabled(e.target.checked)}
                    aria-label={t("settings.eveningReminder")}
                  />
                  <span className="label-text">{t("settings.eveningReminder")}</span>
                </label>
                <input
                  type="time"
                  className="input input-bordered input-sm w-full max-w-[8rem] mt-1"
                  value={eveningTime}
                  onChange={(e) => setEveningTime(e.target.value)}
                  aria-label={t("settings.reminderTime")}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  t("settings.saveButton")
                )}
              </button>
            </div>
            <div className="mt-4 pt-4 border-t border-base-200">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleEnableNotifications}
                disabled={subscribeStatus === "loading"}
                aria-label={t("settings.enableNotifications")}
              >
                {subscribeStatus === "loading" ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  t("settings.enableNotifications")
                )}
              </button>
              {subscribeStatus === "success" && (
                <p className="text-sm text-success mt-2" role="status">
                  {t("settings.notificationsEnabled")}
                </p>
              )}
              {subscribeStatus === "error" && subscribeReason && (
                <p className="text-sm text-error mt-2" role="alert">
                  {subscribeReason}
                </p>
              )}
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}

export function Settings() {
  const { t, locale, setLocale } = useTranslate();
  const { medication, isLoading, error, updateMedication, isUpdating } =
    useUserMedication();
  const {
    reminders,
    isLoading: remindersLoading,
    updateReminders,
    isUpdating: remindersUpdating,
  } = useUserReminders();

  const [showSavedToast, setShowSavedToast] = useState(false);

  useEffect(() => {
    if (!showSavedToast) return;
    const id = setTimeout(() => setShowSavedToast(false), 3000);
    return () => clearTimeout(id);
  }, [showSavedToast]);

  if (isLoading) {
    return (
      <div data-settings="loading" className="flex justify-center p-8">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <p data-settings="error" className="text-error text-center p-4">
        {t("common.loadError")}: {error.message}
      </p>
    );
  }

  return (
    <div
      data-settings="page"
      className="max-w-lg md:max-w-2xl mx-auto px-4 space-y-8"
    >
      <PageTitle title={t("settings.title")} />

      <div data-settings="toast" className="toast toast-top toast-end">
        {showSavedToast ? (
          <div className="alert alert-success" role="status">
            <span>{t("settings.saved")}</span>
          </div>
        ) : null}
      </div>

      <SettingsForm
        key={medication?.updated_at ?? "initial"}
        medication={medication}
        updateMedication={updateMedication}
        isUpdating={isUpdating}
        onSaved={() => setShowSavedToast(true)}
      />

      <RemindersCard
        key={reminders?.updated_at ?? "initial"}
        reminders={remindersLoading ? null : reminders}
        updateReminders={updateReminders}
        isUpdating={remindersUpdating}
        onSaved={() => setShowSavedToast(true)}
      />

      <div
        data-settings="card"
        data-settings-part="language"
        className="card bg-base-100 border border-base-200 rounded-box shadow-sm"
      >
        <div className="card-body">
          <section data-settings="section" data-settings-part="language">
            <h2 className="text-lg font-semibold text-base-content mb-3">
              {t("settings.languageSection")}
            </h2>
            <div className="join">
              <button
                type="button"
                className={`btn join-item ${
                  locale === "en" ? "btn-primary" : "btn-neutral-content"
                }`}
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                aria-label={t("settings.languageEn")}
              >
                {t("settings.languageEn")}
              </button>
              <button
                type="button"
                className={`btn join-item ${
                  locale === "ro" ? "btn-primary" : "btn-neutral-content"
                }`}
                onClick={() => setLocale("ro")}
                aria-pressed={locale === "ro"}
                aria-label={t("settings.languageRo")}
              >
                {t("settings.languageRo")}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

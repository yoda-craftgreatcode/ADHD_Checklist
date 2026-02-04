import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslate } from "../i18n";
import { PageTitle } from "../components/layout/PageTitle";
import {
  formLabelClass,
  formControlClass,
  flexRowClass,
} from "../lib/form-classes";
import { useCheckInsMorning } from "../components/hooks/useCheckInsMorning";
import { getTodayISO } from "../lib/date-utils";
import { useHomePillChoice } from "../contexts/use-home-pill-choice";

export function Home() {
  const { t } = useTranslate();
  const navigate = useNavigate();
  const { pillTaken, setPillChoice } = useHomePillChoice();
  const todayISO = getTodayISO();
  const { checkIns, isLoading, error } = useCheckInsMorning({
    fromDate: todayISO,
    toDate: todayISO,
  });

  const existingCheckIn = checkIns[0];
  const showQuestion = !existingCheckIn && !isLoading && !error;

  useEffect(() => {
    if (!showQuestion && pillTaken !== null) {
      setPillChoice(null);
    }
  }, [showQuestion, pillTaken, setPillChoice]);

  function handleYes() {
    setPillChoice(true);
    navigate("/check-in-morning", { state: { pillTakenPreselect: true } });
  }

  function handleNo() {
    setPillChoice(false);
  }

  return (
    <div data-home="page" className="max-w-lg mx-auto px-4 space-y-6">
      <PageTitle title={t("home.title")} />

      {isLoading ? (
        <div data-home="loading" className="flex justify-center py-8">
          <span className="loading loading-spinner loading-lg" />
        </div>
      ) : error ? (
        <p data-home="error" className="text-error text-center p-4">
          {t("common.loadError")}: {error.message}
        </p>
      ) : showQuestion ? (
        <div
          data-home="card"
          className="card bg-base-100 border border-base-200 rounded-box shadow-sm"
        >
          <div
            data-home="card-body"
            className="card-body flex flex-col items-center justify-center py-8 text-center"
          >
            <div data-home="form-control" className={formControlClass}>
              <span className={`${formLabelClass} block !text-center`}>
                {t("home.pillQuestion")}
              </span>
              <div
                data-home="actions"
                className={`${flexRowClass} justify-center`}
              >
                <div className="join">
                  <button
                    type="button"
                    className={`btn join-item ${pillTaken === true ? "btn-primary" : "btn-neutral-content"}`}
                    onClick={handleYes}
                  >
                    {t("checkInMorning.sleptWellYes")}
                  </button>
                  <button
                    type="button"
                    className={`btn join-item ${pillTaken === false ? "btn-primary" : "btn-neutral-content"}`}
                    onClick={handleNo}
                  >
                    {t("checkInMorning.sleptWellNo")}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

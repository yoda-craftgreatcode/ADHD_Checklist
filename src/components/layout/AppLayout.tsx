import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  IconBug,
  IconChartAreaFilled,
  IconDatabasePlus,
  IconHistory,
  IconHomeFilled,
  IconLogout,
  IconMenu2,
  IconMoonFilled,
  IconSettingsFilled,
  IconSunset2Filled,
  IconToggleLeftFilled,
  IconToggleRightFilled,
  IconTrashFilled,
} from "@tabler/icons-react";
import { useQueryClient } from "@tanstack/react-query";
import { logout } from "../auth/logout";
import { resetAllUserData } from "../../lib/debug-reset";
import { seedDummyCheckIns } from "../../lib/seed-dummy-data";
import { useTheme } from "../../contexts/use-theme";
import { useTranslate, type TranslationKey } from "../../i18n";

const NAV_ITEMS: Array<{
  labelKey: TranslationKey;
  path: string;
  Icon: typeof IconHomeFilled;
  iconColor: string;
}> = [
  {
    labelKey: "layout.navHome",
    path: "/",
    Icon: IconHomeFilled,
    iconColor: "text-primary",
  },
  {
    labelKey: "layout.navCheckInMorning",
    path: "/check-in-morning",
    Icon: IconSunset2Filled,
    iconColor: "text-warning",
  },
  {
    labelKey: "layout.navCheckInEvening",
    path: "/check-in-evening",
    Icon: IconMoonFilled,
    iconColor: "text-info",
  },
  {
    labelKey: "layout.navHistory",
    path: "/history",
    Icon: IconHistory,
    iconColor: "text-secondary",
  },
  {
    labelKey: "layout.navCharts",
    path: "/charts",
    Icon: IconChartAreaFilled,
    iconColor: "text-accent",
  },
  {
    labelKey: "layout.navSettings",
    path: "/settings",
    Icon: IconSettingsFilled,
    iconColor: "text-base-content",
  },
];

const LOGOUT_ICON_COLOR = "text-error";

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const handler = () => setIsDesktop(mq.matches);
    handler();
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isDesktop;
}

interface AppLayoutProps {
  children: ReactNode;
  onLogout?: () => void;
}

export default function AppLayout({ children, onLogout }: AppLayoutProps) {
  const { t } = useTranslate();
  const navigate = useNavigate();
  const location = useLocation();
  const isDesktop = useIsDesktop();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";
  const handleLogout = onLogout ?? (() => logout(navigate));

  const showDebugFab = import.meta.env.DEV;

  async function handleDebugReset(): Promise<void> {
    const confirmed = window.confirm(t("layout.resetConfirm"));
    if (!confirmed) return;
    try {
      await resetAllUserData();
      await queryClient.invalidateQueries({ queryKey: ["check_ins_morning"] });
      await queryClient.invalidateQueries({ queryKey: ["check_ins_evening"] });
      await queryClient.invalidateQueries({ queryKey: ["user_medication"] });
      navigate("/", { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      window.alert(`${t("layout.resetError")}: ${message}`);
    }
  }

  async function handleSeedData(): Promise<void> {
    try {
      await seedDummyCheckIns();
      await queryClient.invalidateQueries({ queryKey: ["check_ins_morning"] });
      await queryClient.invalidateQueries({ queryKey: ["check_ins_evening"] });
      window.alert(t("layout.seedDataSuccess"));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      window.alert(`${t("layout.seedDataError")}: ${message}`);
    }
  }

  const handleNav = (path: string) => {
    if (path === "logout") {
      void handleLogout();
    } else {
      navigate(path);
    }
    const drawerCheckbox = document.getElementById(
      "app-drawer",
    ) as HTMLInputElement | null;
    if (drawerCheckbox) drawerCheckbox.checked = false;
  };

  const navLinks = (
    <>
      {NAV_ITEMS.map(({ labelKey, path, Icon, iconColor }) => (
        <li key={path}>
          <button
            type="button"
            onClick={() => handleNav(path)}
            className={
              location.pathname === path
                ? "btn btn-ghost btn-lg btn-active w-full justify-start gap-2 rounded-box"
                : "btn btn-ghost btn-lg w-full justify-start gap-2 rounded-box"
            }
          >
            <Icon size={22} className={`shrink-0 ${iconColor}`} />
            {t(labelKey)}
          </button>
        </li>
      ))}
      <li className="mt-auto flex flex-col gap-1">
        <button
          type="button"
          onClick={() => toggleTheme()}
          className="btn btn-ghost btn-lg w-full justify-start gap-2 rounded-box"
          aria-label={t("layout.themeToggle")}
        >
          {isLight ? (
            <IconToggleLeftFilled
              size={22}
              className="shrink-0 text-base-content"
            />
          ) : (
            <IconToggleRightFilled
              size={22}
              className="shrink-0 text-base-content"
            />
          )}
          {t("layout.themeToggle")}
        </button>
        <button
          type="button"
          onClick={() => handleNav("logout")}
          className="btn btn-ghost btn-lg w-full justify-start gap-2 rounded-box pt-2"
        >
          <IconLogout size={22} className={`shrink-0 ${LOGOUT_ICON_COLOR}`} />
          {t("layout.logout")}
        </button>
      </li>
    </>
  );

  return (
    <div className="drawer min-h-screen flex flex-col bg-base-100 relative">
      <input id="app-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col min-h-screen bg-base-100">
        {isDesktop ? (
          <div className="w-full max-w-5xl mx-auto flex flex-col flex-1 min-w-0">
            <header className="bg-base-200 sticky top-0 z-10 mt-4 flex items-center justify-between gap-4 px-4 py-2 rounded-box">
              <nav className="flex flex-wrap items-center gap-1">
                {NAV_ITEMS.map(({ labelKey, path, Icon, iconColor }) => (
                  <button
                    key={path}
                    type="button"
                    onClick={() => handleNav(path)}
                    className={
                      location.pathname === path
                        ? "btn btn-ghost btn-sm btn-active gap-1.5 rounded-box"
                        : "btn btn-ghost btn-sm gap-1.5 rounded-box"
                    }
                  >
                    <Icon size={18} className={`shrink-0 ${iconColor}`} />
                    {t(labelKey)}
                  </button>
                ))}
              </nav>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleTheme()}
                  className="btn btn-ghost btn-sm gap-1.5 rounded-box"
                  aria-label={t("layout.themeToggle")}
                  title={t("layout.themeToggle")}
                >
                  {isLight ? (
                    <IconToggleLeftFilled
                      size={18}
                      className="shrink-0 text-base-content"
                    />
                  ) : (
                    <IconToggleRightFilled
                      size={18}
                      className="shrink-0 text-base-content"
                    />
                  )}
                  {t("layout.themeToggle")}
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="btn btn-ghost btn-sm gap-1.5 rounded-box"
                >
                  <IconLogout
                    size={18}
                    className={`shrink-0 ${LOGOUT_ICON_COLOR}`}
                  />
                  {t("layout.logout")}
                </button>
              </div>
            </header>
            <main className="flex-1 my-4 p-4 w-full rounded-box">
              {children}
            </main>
          </div>
        ) : (
          <main className="flex-1 p-4 pb-20 w-full ">{children}</main>
        )}
        {!isDesktop && (
          <div className="dock dock-sm fixed bottom-0 left-0 right-0 z-10 bg-base-200 border-t-2 border-base-content/10 py-2">
            <label
              htmlFor="app-drawer"
              className="drawer-button cursor-pointer"
              aria-label={t("layout.menu")}
            >
              <IconMenu2
                size={22}
                className="size-[1.2em] shrink-0 text-base-content"
              />
              <span className="dock-label">{t("layout.menu")}</span>
            </label>
            <button
              type="button"
              onClick={() => handleNav("/")}
              className={location.pathname === "/" ? "dock-active" : ""}
              aria-label={t("layout.navHome")}
            >
              <IconHomeFilled
                size={22}
                className="size-[1.2em] shrink-0 text-primary"
              />
              <span className="dock-label">{t("layout.navHome")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav("/check-in-morning")}
              className={
                location.pathname === "/check-in-morning" ? "dock-active" : ""
              }
              aria-label={t("layout.navCheckInMorning")}
            >
              <IconSunset2Filled
                size={22}
                className="size-[1.2em] shrink-0 text-warning"
              />
              <span className="dock-label">
                {t("layout.navCheckInMorning")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleNav("/check-in-evening")}
              className={
                location.pathname === "/check-in-evening" ? "dock-active" : ""
              }
              aria-label={t("layout.navCheckInEvening")}
            >
              <IconMoonFilled
                size={22}
                className="size-[1.2em] shrink-0 text-base-content"
              />
              <span className="dock-label">
                {t("layout.navCheckInEvening")}
              </span>
            </button>
          </div>
        )}
      </div>
      {showDebugFab && (
        <div
          className="fab fixed bottom-20 right-4 z-30 md:bottom-4"
          aria-label={t("layout.debugMenu")}
        >
        <div
          tabIndex={0}
          role="button"
          className="btn btn-circle btn-primary btn-lg shadow-lg"
          aria-label={t("layout.debugMenu")}
          onClick={(e) => e.currentTarget.focus()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              e.currentTarget.focus();
            }
          }}
        >
          <IconBug size={24} className="shrink-0" aria-hidden />
        </div>
        <div>
          {t("layout.seedData")}
          <button
            type="button"
            onClick={() => void handleSeedData()}
            className="btn btn-circle btn-primary btn-sm"
            aria-label={t("layout.seedData")}
            title={t("layout.seedDataTitle")}
          >
            <IconDatabasePlus size={18} className="shrink-0" aria-hidden />
          </button>
        </div>
        <div>
          {t("layout.reset")}
          <button
            type="button"
            onClick={() => void handleDebugReset()}
            className="btn btn-circle btn-error btn-sm"
            aria-label={t("layout.reset")}
            title={t("layout.resetTitle")}
          >
            <IconTrashFilled size={18} className="shrink-0" aria-hidden />
          </button>
        </div>
        </div>
      )}
      {!isDesktop && (
        <div className="drawer-side z-20">
          <label
            htmlFor="app-drawer"
            aria-label={t("layout.close")}
            className="drawer-overlay"
          />
          <ul className="menu p-4 w-72 min-h-full bg-base-200 text-base-content text-lg rounded-box flex flex-col">
            {navLinks}
          </ul>
        </div>
      )}
    </div>
  );
}

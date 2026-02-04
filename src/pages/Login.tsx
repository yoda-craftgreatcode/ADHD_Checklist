import { PageTitle } from "../components/layout/PageTitle";
import { supabase } from "../lib/supabase";
import { useTranslate } from "../i18n";

async function handleGoogleLogin() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/` },
  });
  if (error) {
    console.error(error.message);
    return;
  }
  if (data?.url) window.location.href = data.url;
}

export default function Login() {
  const { t } = useTranslate();
  return (
    <div
      data-login="page"
      className="flex flex-col items-center justify-center min-h-screen"
    >
      <PageTitle
        title={t("login.title")}
        className="mb-6 text-center"
      />
      <div data-login="actions">
        <button
          type="button"
          onClick={handleGoogleLogin}
          className="btn btn-primary btn-lg w-full max-w-xs rounded-box"
        >
          {t("login.googleButton")}
        </button>
      </div>
    </div>
  );
}

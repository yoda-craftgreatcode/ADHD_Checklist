import { PageTitle } from "../components/layout/PageTitle";
import { useTranslate } from "../i18n";
import type { TranslationKey } from "../i18n";

interface PlaceholderPageProps {
  titleKey: TranslationKey;
}

export default function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslate();
  return (
    <div data-placeholder="page">
      <PageTitle
        title={t(titleKey)}
        className="mb-6 text-center"
      />
    </div>
  );
}

import { useTranslation } from "react-i18next";
import { SettingsTabs } from "./SettingsTabs";

export default function Settings() {
  const { t } = useTranslation();

  return (
    <>
      <div className="mb-4 max-w-4xl">
        <h1 className="text-3xl font-semibold mb-2" data-testid="text-settings-title">
          {t("settings.title")}
        </h1>
        <p className="text-muted-foreground">
          {t("settings.subtitle")}
        </p>
      </div>
      <div className="max-w-4xl">
        <SettingsTabs />
      </div>
    </>
  );
}

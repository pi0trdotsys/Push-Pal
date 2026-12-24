import { createFileRoute } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n/useLanguage";
import { AiPanel } from "@/components/ai-panel";
export const Route = createFileRoute("/insights")({ component: InsightsPage });
function InsightsPage() {
  const { t } = useLanguage();
  return (
    <main className="page space-y-7">
      <header>
        <p className="eyebrow text-accent">{t("progress.eyebrow")}</p>
        <h1 className="text-3xl font-extrabold mt-3">{t("progress.title")}</h1>
        <p className="text-muted-foreground text-sm mt-2">{t("progress.lead")}</p>
      </header>
      <AiPanel />
    </main>
  );
}

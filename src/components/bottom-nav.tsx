import { Link, useRouterState } from "@tanstack/react-router";
import { useLanguage } from "@/lib/i18n/useLanguage";
import { House, ChartNoAxesCombined, CalendarDays } from "lucide-react";
const ITEMS = [
  { to: "/", label: "nav.today", Icon: House },
  { to: "/insights", label: "nav.progress", Icon: ChartNoAxesCombined },
  { to: "/plan", label: "nav.plan", Icon: CalendarDays },
] as const;
export function BottomNav() {
  const { t } = useLanguage();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/session") return null;
  return (
    <nav aria-label={t("nav.label")} className="bottom-nav">
      {ITEMS.map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          className="nav-item"
          activeOptions={{ exact: to === "/" }}
          activeProps={{ className: "nav-item nav-active" }}
        >
          <Icon size={21} />
          <span>{t(label)}</span>
        </Link>
      ))}
    </nav>
  );
}

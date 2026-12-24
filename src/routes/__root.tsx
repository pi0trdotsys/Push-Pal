import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppUpdateDialog } from "../components/app-update";
import { BottomNav } from "../components/bottom-nav";
import { useUpdateBusy } from "../lib/app-update";
import { SERVER_LANGUAGE } from "../lib/i18n/language";
import { useLanguage } from "../lib/i18n/useLanguage";
import { refreshCalendar, useAppState } from "../lib/session-store";
import { consumeWidgetLaunch } from "../lib/widget-bridge";

function NotFoundComponent() {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{t("error.notFound")}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("error.notFoundText")}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("error.home")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const { t } = useLanguage();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{t("error.title")}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("error.text")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t("error.retry")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {t("error.home")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; mobile?: boolean }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "author", content: "PUSH" },
      { name: "theme-color", content: "#000000" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const mobile = useRouter().options.context?.mobile;
  const { lang } = useLanguage();
  // On the phone the <html> element comes from mobile/index.html.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  if (mobile) return <>{children}</>;
  return (
    <html lang={SERVER_LANGUAGE}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const app = useAppState();
  const { lang, t } = useLanguage();
  const training = useRouterState({ select: (s) => s.location.pathname === "/session" });
  useUpdateBusy(training);
  useEffect(() => {
    const launch = () => {
      void consumeWidgetLaunch().then((session) => {
        if (session) void router.navigate({ to: "/session" });
      });
    };
    launch();
    window.addEventListener("push-widget-start", launch);
    return () => window.removeEventListener("push-widget-start", launch);
  }, [router]);
  // Also passes the language to the widget.
  useEffect(refreshCalendar, [lang]);
  useEffect(() => {
    const id = window.setInterval(refreshCalendar, 30000);
    window.addEventListener("focus", refreshCalendar);
    document.addEventListener("visibilitychange", refreshCalendar);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", refreshCalendar);
      document.removeEventListener("visibilitychange", refreshCalendar);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-black flex justify-center">
        <div className="w-full max-w-[480px] min-h-dvh bg-background text-foreground font-sans flex flex-col">
          {app.storageError && (
            <p role="alert" className="notice m-4">
              {t("data.storageError")}
            </p>
          )}
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />

          <BottomNav />
          {/* Never by itself over a workout in progress. */}
          <AppUpdateDialog polish={lang === "pl"} quiet={training} />
        </div>
      </div>
    </QueryClientProvider>
  );
}

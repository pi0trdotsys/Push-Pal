import type { CapacitorConfig } from "@capacitor/cli";

/**
 * PUSH — konfiguracja Capacitor dla powłoki Android.
 *
 * `webDir` wskazuje na statyczny SPA eksport wygenerowany przez
 * `npm run build:mobile` (patrz `vite.mobile.config.ts`), a nie na standardowy
 * build serwerowy (`npm run build`), który celuje w Cloudflare/SSR i wymaga
 * runtime'u serwera, którego telefon nie odpali.
 */
const config: CapacitorConfig = {
  appId: "com.pushpal.app",
  appName: "Push Pal",
  webDir: "dist-mobile",
  backgroundColor: "#000000",
  android: {
    backgroundColor: "#000000",
  },
  plugins: {
    // Aplikacja jest zawsze ciemna, więc zegar i ikony paska stanu zostają białe także w jasnym trybie telefonu.
    // Strona ma `viewport-fit=cover`. Capacitor wie o tym od startu, więc logo na ekranie startowym nie przeskakuje.
    SystemBars: { style: "DARK", initialViewportFitValueHint: "cover" },
  },
};

export default config;

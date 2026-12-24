import { Capacitor, registerPlugin } from "@capacitor/core";
const backupFile = registerPlugin<{
  save(options: { name: string; content: string }): Promise<{ saved: boolean }>;
}>("BackupFile");
/**
 * Zapisuje kopię do pliku. W przeglądarce to zwykłe pobranie; WebView w Androidzie go nie
 * obsługuje, dlatego tam otwiera się systemowe okno wyboru miejsca zapisu.
 */
export async function saveBackupFile(
  name: string,
  content: string,
): Promise<"saved" | "cancelled" | "downloaded"> {
  if (Capacitor.isNativePlatform()) {
    const { saved } = await backupFile.save({ name, content });
    return saved ? "saved" : "cancelled";
  }
  const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "downloaded";
}

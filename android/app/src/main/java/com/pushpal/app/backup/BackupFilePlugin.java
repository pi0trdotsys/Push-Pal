package com.pushpal.app.backup;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Zapis kopii zapasowej przez systemowe okno wyboru miejsca. WebView nie obsługuje pobierania
 * przez {@code <a download>}, więc bez tej wtyczki przycisk eksportu nic nie robi.
 *
 * <p>Plik wybrany przez użytkownika (np. w Pobranych albo na Dysku) zostaje po odinstalowaniu
 * aplikacji. Nie wymaga to żadnych uprawnień.
 */
@CapacitorPlugin(name = "BackupFile")
public class BackupFilePlugin extends Plugin {

    private static final String PENDING_FILE = "backup-pending.json";

    @PluginMethod
    public void save(PluginCall call) {
        String content = call.getString("content", "");
        if (content.isEmpty()) {
            call.reject("Brak danych do zapisania.");
            return;
        }
        try (OutputStream output = new FileOutputStream(pendingFile())) {
            output.write(content.getBytes(StandardCharsets.UTF_8));
        } catch (IOException error) {
            call.reject("Nie udało się przygotować kopii.", error);
            return;
        }
        // Capacitor dopisuje dane wywołania do zapisanego stanu ekranu. Przy długiej historii
        // przekroczyłyby limit 1 MB i system zamknąłby aplikację po otwarciu okna wyboru.
        call.getData().remove("content");

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, call.getString("name", "push-pal.json"));
        try {
            startActivityForResult(call, intent, "onLocationChosen");
        } catch (ActivityNotFoundException error) {
            call.reject("Brak systemowego okna zapisu plików.", error);
        }
    }

    @ActivityCallback
    private void onLocationChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri target = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || target == null) {
            pendingFile().delete();
            finish(call, false);
            return;
        }
        // Miejsce zapisu może leżeć w chmurze, więc nie blokuj wątku interfejsu.
        getBridge().execute(() -> {
            try {
                copyPendingTo(target);
                finish(call, true);
            } catch (IOException | RuntimeException error) {
                call.reject("Nie udało się zapisać kopii w wybranym miejscu.", new Exception(error));
            } finally {
                pendingFile().delete();
            }
        });
    }

    private void copyPendingTo(Uri target) throws IOException {
        // "wt" obcina plik: krótsza kopia zapisana na dłuższej nie może zostawić jej końcówki.
        try (
            InputStream input = new FileInputStream(pendingFile());
            OutputStream output = getContext().getContentResolver().openOutputStream(target, "wt")
        ) {
            if (output == null) throw new IOException("Brak dostępu do " + target.getAuthority());
            byte[] buffer = new byte[8192];
            int read;
            while ((read = input.read(buffer)) != -1) output.write(buffer, 0, read);
        }
    }

    private void finish(PluginCall call, boolean saved) {
        JSObject data = new JSObject();
        data.put("saved", saved);
        call.resolve(data);
    }

    private File pendingFile() {
        return new File(getContext().getCacheDir(), PENDING_FILE);
    }
}
